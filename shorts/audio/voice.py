"""Clear, natural Hindi nursery-rhyme recitation placed on the beat (no vocoder processing)."""

import asyncio
import hashlib
import os
import subprocess

import edge_tts
import numpy as np
import soundfile as sf

SR = 44100
VOICE = "hi-IN-SwaraNeural"
RATE = "-12%"
PITCH = "+25Hz"
CACHE = os.path.join(os.path.dirname(__file__), "..", ".cache", "tts")


async def _stream(text, voice, rate, pitch):
    comm = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, boundary="WordBoundary")
    audio, words = b"", []
    async for ch in comm.stream():
        if ch["type"] == "audio":
            audio += ch["data"]
        elif ch["type"] == "WordBoundary":
            words.append((ch["offset"] / 1e7, (ch["offset"] + ch["duration"]) / 1e7, ch["text"]))
    return audio, words


def tts(text, voice=VOICE, rate=RATE, pitch=PITCH):
    """Returns (mono float audio at SR, [(start_sec, end_sec, word)])."""
    os.makedirs(CACHE, exist_ok=True)
    key = hashlib.sha1(f"{text}|{voice}|{rate}|{pitch}".encode()).hexdigest()[:16]
    wav, meta = os.path.join(CACHE, key + ".wav"), os.path.join(CACHE, key + ".txt")
    if not os.path.exists(wav):
        audio, words = asyncio.run(_stream(text, voice, rate, pitch))
        mp3 = os.path.join(CACHE, key + ".mp3")
        open(mp3, "wb").write(audio)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", mp3, "-ac", "1", "-ar", str(SR), wav], check=True)
        with open(meta, "w") as f:
            for s, e, w in words:
                f.write(f"{s}\t{e}\t{w}\n")
    x, _ = sf.read(wav)
    words = []
    for ln in open(meta).read().splitlines():
        s, e, w = ln.split("\t")
        words.append((float(s), float(e), w))
    return x.astype(np.float64), words


def _fit(x, max_sec):
    """Pitch- and formant-preserving squeeze, only if a line would overrun its slot."""
    if len(x) / SR <= max_sec:
        return x, 1.0
    ratio = max_sec / (len(x) / SR)
    src, dst = os.path.join(CACHE, "_fit_in.wav"), os.path.join(CACHE, "_fit_out.wav")
    sf.write(src, x, SR)
    subprocess.run(["rubberband", "-q", "-F", "-3", "-t", f"{ratio:.4f}", src, dst], check=True)
    y, _ = sf.read(dst)
    return y.astype(np.float64), ratio


def _place(out, y, t_sec, gain=1.0):
    i = max(int(t_sec * SR), 0)
    e = min(i + len(y), len(out))
    out[i:e] += gain * y[: e - i]


def speak_line(words, start_sec, slot_sec, out, lead=0.06):
    """Recite a whole line starting at `start_sec`; returns (word onsets, line end) in seconds."""
    text = " ".join(w["t"] for w in words)
    x, bounds = tts(text)
    if not bounds:
        raise RuntimeError(f"no word timings for '{text}'")
    first, last_end = bounds[0][0], bounds[-1][1]
    seg = x[int(max(first - 0.03, 0) * SR) : int(min(last_end + 0.15, len(x) / SR) * SR)]
    seg, ratio = _fit(seg, slot_sec - lead - 0.05)
    _place(out, seg, start_sec + lead - 0.03 * ratio)
    onsets = [start_sec + lead + (b[0] - first) * ratio for b in bounds]
    if len(onsets) != len(words):
        # TTS merged or split words: spread the caption highlights evenly over the spoken span
        span = (last_end - first) * ratio
        onsets = [start_sec + lead + span * i / len(words) for i in range(len(words))]
    return onsets, start_sec + lead + (last_end - first) * ratio


def speak_word(text, at_sec, out, gain=1.0, pitch=PITCH):
    """Place a single word so its first word boundary lands exactly on `at_sec`."""
    x, bounds = tts(text, pitch=pitch)
    s = bounds[0][0] if bounds else 0.0
    e = bounds[-1][1] + 0.12 if bounds else len(x) / SR
    _place(out, x[int(max(s - 0.03, 0) * SR) : int(e * SR)], at_sec - 0.03, gain)


def shout(text, at_sec, out, voice=VOICE, pitch="+45Hz", rate="-5%", gain=1.0):
    x, bounds = tts(text, voice=voice, rate=rate, pitch=pitch)
    s = bounds[0][0] if bounds else 0.0
    _place(out, x[int(max(s - 0.03, 0) * SR) :], at_sec - 0.03, gain)
