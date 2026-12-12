"""Builds the full soundtrack (sung vocals + backing track + SFX) for each song in src/songs."""

import json
import os
import subprocess
import sys

import numpy as np
import soundfile as sf
from scipy.signal import fftconvolve

sys.path.insert(0, os.path.dirname(__file__))
from singer import SR, shout, sing_line  # noqa: E402
from synth import backing_track, hp, place, sfx  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SONGS = os.path.join(ROOT, "src", "songs")
OUT = os.path.join(ROOT, "public", "audio")
STEMS = os.path.join(ROOT, ".cache", "stems")


def reverb(x, sec=0.9, wet=0.18):
    n = int(sec * SR)
    ir = np.random.default_rng(3).standard_normal(n) * np.exp(-np.arange(n) / SR * 6.5)
    ir = hp(ir, 400)
    y = fftconvolve(x, ir)[: len(x)]
    y *= np.sqrt(np.mean(x**2) + 1e-12) / (np.sqrt(np.mean(y**2)) + 1e-12)
    return x + wet * y


def doubler(x, ms=17, gain=0.35):
    d = int(ms / 1000 * SR)
    y = np.zeros_like(x)
    y[d:] = x[:-d]
    return x + gain * y


def compress(x, thresh=0.25, ratio=3.0):
    a = np.abs(x)
    over = a > thresh
    out = x.copy()
    out[over] = np.sign(x[over]) * (thresh + (a[over] - thresh) / ratio)
    return out


def build(song_id):
    song = json.load(open(os.path.join(SONGS, song_id + ".json")))
    spb = 60.0 / song["bpm"]
    total = song["bars"] * 4 * spb
    n = int(total * SR)

    vox = np.zeros(n + SR)
    for ln in song["lines"]:
        sing_line(ln["words"], ln["bar"] * 4 * spb, spb, vox)
    shouts = np.zeros_like(vox)
    for s in song.get("shouts", []):
        shout(s["text"], s["beat"] * spb, shouts, s["voice"], pitch=s.get("pitch", 1.6), layers=s.get("layers", 1))

    fx = np.zeros_like(vox)
    for e in song["sfx"]:
        place(fx, sfx(e["type"], e.get("pitch", 1.0)), e["beat"] * spb, 1.0)

    drums, music = backing_track(song, total)
    drums, music = drums[: len(vox)], music[: len(vox)]

    if song_id == "haathi-raja":
        # tape-stop feel during the flash-forward rewind in bar 0
        t = np.arange(len(music)) / SR
        g = np.ones_like(t)
        a, b = 2 * spb, 4 * spb
        m = (t >= a) & (t < b)
        g[m] = 0.15
        ramp = int(0.08 * SR)
        ia = int(a * SR)
        g[ia - ramp : ia] = np.linspace(1, 0.15, ramp)
        drums *= g
        music *= g

    vox = compress(reverb(doubler(vox)), 0.3, 2.5)
    shouts = reverb(shouts, wet=0.12)

    def norm(x, peak):
        return x * (peak / (np.abs(x).max() + 1e-9))

    mix = (norm(vox, 0.9) * 1.0 + norm(shouts, 0.8) * 0.85 + norm(fx, 0.75) * 0.5
           + norm(drums, 0.7) * 0.42 + norm(music, 0.7) * 0.36)
    mix = mix[:n]
    # loop-friendly: tiny fades so the wrap point never clicks
    f = int(0.006 * SR)
    mix[:f] *= np.linspace(0, 1, f)
    mix[-f:] *= np.linspace(1, 0, f)

    os.makedirs(STEMS, exist_ok=True)
    os.makedirs(OUT, exist_ok=True)
    for name, x in [("vox", vox), ("shouts", shouts), ("fx", fx), ("drums", drums), ("music", music)]:
        sf.write(os.path.join(STEMS, f"{song_id}-{name}.wav"), norm(x[:n], 0.9), SR)
    raw = os.path.join(STEMS, f"{song_id}-mix-raw.wav")
    sf.write(raw, np.tanh(mix * 1.2) / 1.2, SR)
    final = os.path.join(OUT, f"{song_id}.wav")
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af",
         "loudnorm=I=-14:TP=-1.0:LRA=9", "-ar", str(SR), "-ac", "2", final],
        check=True,
    )
    print(f"{song_id}: {total:.2f}s -> {final}")


if __name__ == "__main__":
    ids = sys.argv[1:] or [f[:-5] for f in sorted(os.listdir(SONGS)) if f.endswith(".json")]
    for sid in ids:
        build(sid)
