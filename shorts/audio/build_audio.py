"""Builds each song's soundtrack (recited vocals + backing track + SFX) and its caption word timings."""

import json
import os
import subprocess
import sys

import numpy as np
import soundfile as sf
from scipy.signal import fftconvolve

sys.path.insert(0, os.path.dirname(__file__))
from synth import backing_track, hp, lp, place, sfx  # noqa: E402
from voice import SR, shout, speak_line, speak_word  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SONGS = os.path.join(ROOT, "src", "songs")
TIMING = os.path.join(ROOT, "src", "timing")
OUT = os.path.join(ROOT, "public", "audio")
STEMS = os.path.join(ROOT, ".cache", "stems")


def room(x, sec=0.5, wet=0.06):
    n = int(sec * SR)
    ir = hp(np.random.default_rng(3).standard_normal(n) * np.exp(-np.arange(n) / SR * 9), 500)
    y = fftconvolve(x, ir)[: len(x)]
    y *= np.sqrt(np.mean(x**2) + 1e-12) / (np.sqrt(np.mean(y**2)) + 1e-12)
    return x + wet * y


def presence(x):
    """Gentle 2-5 kHz lift so consonants cut through the music."""
    return x + 0.35 * hp(lp(x, 5000), 2000)


def duck_curve(vox, depth):
    env = lp(np.abs(vox), 6)
    env = np.clip(env / (np.percentile(env, 99) + 1e-9), 0, 1)
    return 1 - depth * env


def norm(x, peak):
    return x * (peak / (np.abs(x).max() + 1e-9))


def build(song_id):
    song = json.load(open(os.path.join(SONGS, song_id + ".json")))
    spb = 60.0 / song["bpm"]
    bar_sec = 4 * spb
    total = song["bars"] * bar_sec
    n = int(total * SR)

    vox = np.zeros(n + SR)
    timing = {}
    for ln in song["lines"]:
        t0 = ln["bar"] * bar_sec
        if ln.get("kind") == "count":
            for w in ln["words"]:
                speak_word(w["t"], t0 + w["b"] * spb, vox, pitch="+40Hz")
            timing[str(ln["bar"])] = [w["b"] for w in ln["words"]] + [ln["words"][-1]["b"] + 0.7]
            continue
        start = t0 + ln.get("start", 0) * spb
        onsets, end = speak_line(ln["words"], start, (ln["bar"] + 1) * bar_sec - start, vox)
        # word onsets followed by the line's end, in beats from the start of the bar
        timing[str(ln["bar"])] = [round((o - t0) / spb, 3) for o in onsets + [end]]

    shouts = np.zeros_like(vox)
    for s in song.get("shouts", []):
        shout(s["text"], s["beat"] * spb, shouts, voice=s["voice"])

    fx = np.zeros_like(vox)
    for e in song["sfx"]:
        place(fx, sfx(e["type"], e.get("pitch", 1.0)), e["beat"] * spb, 1.0)

    drums, music = backing_track(song, total)
    drums, music = drums[: len(vox)], music[: len(vox)]

    if song_id == "haathi-raja":
        # tape-stop feel during the flash-forward rewind in bar 0
        g = np.ones(len(music))
        a, b = int(2 * spb * SR), int(4 * spb * SR)
        ramp = int(0.08 * SR)
        g[a:b] = 0.15
        g[a - ramp : a] = np.linspace(1, 0.15, ramp)
        drums *= g
        music *= g

    vox = room(presence(vox))
    all_vox = vox + shouts
    music *= duck_curve(all_vox, 0.5)
    drums *= duck_curve(all_vox, 0.3)

    mix = (norm(vox, 0.9) * 1.0 + norm(shouts, 0.8) * 0.8 + norm(fx, 0.75) * 0.42
           + norm(drums, 0.7) * 0.34 + norm(music, 0.7) * 0.28)[:n]
    f = int(0.006 * SR)
    mix[:f] *= np.linspace(0, 1, f)
    mix[-f:] *= np.linspace(1, 0, f)

    os.makedirs(STEMS, exist_ok=True)
    os.makedirs(OUT, exist_ok=True)
    os.makedirs(TIMING, exist_ok=True)
    for name, x in [("vox", vox), ("shouts", shouts), ("fx", fx), ("drums", drums), ("music", music)]:
        sf.write(os.path.join(STEMS, f"{song_id}-{name}.wav"), norm(x[:n], 0.9), SR)
    raw = os.path.join(STEMS, f"{song_id}-mix-raw.wav")
    sf.write(raw, np.tanh(mix * 1.1) / 1.1, SR)
    final = os.path.join(OUT, f"{song_id}.wav")
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af",
         "loudnorm=I=-14:TP=-1.0:LRA=9", "-ar", str(SR), "-ac", "2", final],
        check=True,
    )
    with open(os.path.join(TIMING, f"{song_id}.json"), "w") as fh:
        json.dump(timing, fh, ensure_ascii=False, indent=1)
        fh.write("\n")
    print(f"{song_id}: {song['bpm']} BPM, {total:.2f}s -> {final}")


if __name__ == "__main__":
    ids = sys.argv[1:] or [f[:-5] for f in sorted(os.listdir(SONGS)) if f.endswith(".json")]
    for sid in ids:
        build(sid)
