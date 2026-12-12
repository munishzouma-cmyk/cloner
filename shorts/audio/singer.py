"""Turns Hindi neural TTS into on-beat, on-pitch kid-style singing with the WORLD vocoder."""

import asyncio
import hashlib
import os
import subprocess

import edge_tts
import numpy as np
import pyworld as pw
import soundfile as sf

SR = 44100
FP = 5.0
CACHE = os.path.join(os.path.dirname(__file__), "..", ".cache", "tts")

_NOTE = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def note_midi(n: str) -> int:
    name, octave = n[:-1], int(n[-1])
    semi = _NOTE[name[0]] + name.count("#") - name[1:].count("b")
    return 12 * (octave + 1) + semi


def note_hz(n: str) -> float:
    return 440.0 * 2 ** ((note_midi(n) - 69) / 12)


async def _stream(text, voice, rate, pitch):
    comm = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, boundary="WordBoundary")
    audio, words = b"", []
    async for ch in comm.stream():
        if ch["type"] == "audio":
            audio += ch["data"]
        elif ch["type"] == "WordBoundary":
            words.append((ch["offset"] / 1e7, (ch["offset"] + ch["duration"]) / 1e7, ch["text"]))
    return audio, words


def tts(text, voice="hi-IN-SwaraNeural", rate="-18%", pitch="+0Hz"):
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


def _analyze(x):
    f0, t = pw.harvest(x, SR, f0_floor=80, f0_ceil=750, frame_period=FP)
    sp = pw.cheaptrick(x, f0, t, SR)
    ap = pw.d4c(x, f0, t, SR)
    return f0, sp, ap


def _formant(sp, alpha):
    if alpha == 1.0:
        return sp
    bins = sp.shape[1]
    src = np.clip(np.arange(bins) / alpha, 0, bins - 1)
    lo = np.floor(src).astype(int)
    hi = np.minimum(lo + 1, bins - 1)
    fr = src - lo
    return sp[:, lo] * (1 - fr) + sp[:, hi] * fr


def sing_word(x, notes, target_sec, formant=1.07, vibrato=0.025):
    f0, sp, ap = _analyze(x)
    n = len(f0)
    voiced = f0 > 0
    n_target = max(int(round(target_sec * 1000 / FP)), 4)
    n_unv = n - int(voiced.sum())
    if voiced.sum() == 0 or n_target <= n_unv + 2:
        seg = np.full(n, n_target / n)
    else:
        seg = np.where(voiced, (n_target - n_unv) / voiced.sum(), 1.0)
    cum = np.concatenate([[0], np.cumsum(seg)])
    src = np.clip(np.searchsorted(cum, np.arange(n_target) + 0.5) - 1, 0, n - 1)
    sp2, ap2, v2 = sp[src], ap[src], voiced[src]

    f0n = np.zeros(n_target)
    vi = np.where(v2)[0]
    if len(vi):
        for part, nt in zip(np.array_split(vi, len(notes)), notes):
            f0n[part] = note_hz(nt)
        idx = np.arange(n_target)
        lf = np.full(n_target, np.nan)
        lf[vi] = np.log(f0n[vi])
        good = ~np.isnan(lf)
        lf = np.interp(idx, idx[good], lf[good])
        k = 7
        lf = np.convolve(np.pad(lf, k // 2, mode="edge"), np.ones(k) / k, mode="valid")
        tt = idx * FP / 1000
        depth = np.clip((tt - 0.2) / 0.2, 0, 1) * vibrato
        lf = lf + depth * np.sin(2 * np.pi * 5.8 * tt)
        f0n = np.where(v2, np.exp(lf), 0.0)
    sp2 = _formant(sp2, formant)
    return pw.synthesize(f0n, np.ascontiguousarray(sp2), np.ascontiguousarray(ap2), SR, FP)


def speak_shift(x, pitch=1.6, formant=1.18, speed=1.0):
    f0, sp, ap = _analyze(x)
    if speed != 1.0:
        n2 = int(len(f0) / speed)
        src = np.clip((np.arange(n2) * speed).astype(int), 0, len(f0) - 1)
        f0, sp, ap = f0[src], sp[src], ap[src]
    sp = _formant(sp, formant)
    return pw.synthesize(f0 * pitch, np.ascontiguousarray(sp), np.ascontiguousarray(ap), SR, FP)


def _lead_in(seg):
    f0, _ = pw.dio(seg, SR, frame_period=FP)
    vi = np.where(f0 > 0)[0]
    return 0.0 if len(vi) == 0 else min(vi[0] * FP / 1000, 0.09)


def _fade(y, ms=12):
    n = min(int(ms / 1000 * SR), len(y) // 2)
    if n > 0:
        y[:n] *= np.linspace(0, 1, n)
        y[-n:] *= np.linspace(1, 0, n)
    return y


def sing_line(words, start_sec, spb, out, voice="hi-IN-SwaraNeural", gain=1.0, formant=1.07, hold=0.94):
    """Place a sung line into `out`. words: [{t, b, d, n}] with beats relative to the line start."""
    text = " ".join(w["t"] for w in words)
    x, bounds = tts(text, voice=voice)
    segs = []
    if len(bounds) == len(words):
        for i, b in enumerate(bounds):
            s = int(max(b[0] - 0.02, 0) * SR)
            end_t = bounds[i + 1][0] if i + 1 < len(bounds) else min(b[1] + 0.12, len(x) / SR)
            segs.append(x[s : int(end_t * SR)])
    else:
        # TTS merged some words (e.g. number runs): synthesize each word on its own
        for w in words:
            xw, bw = tts(w["t"], voice=voice)
            s = int(max(bw[0][0] - 0.02, 0) * SR) if bw else 0
            e = int(min(bw[-1][1] + 0.12, len(xw) / SR) * SR) if bw else len(xw)
            segs.append(xw[s:e])
    for w, seg in zip(words, segs):
        if len(seg) < 600:
            continue
        lead = _lead_in(seg)
        y = sing_word(seg, w["n"], w["d"] * spb * hold + lead, formant=formant)
        y = _fade(y)
        rms = np.sqrt(np.mean(y**2)) + 1e-9
        y *= 0.12 / rms
        pos = max(int((start_sec + w["b"] * spb - lead) * SR), 0)
        e = min(pos + len(y), len(out))
        out[pos:e] += gain * y[: e - pos]


def shout(text, start_sec, out, voice, pitch=1.6, layers=1, gain=1.0):
    x, _ = tts(text, voice=voice, rate="-8%")
    nz = np.where(np.abs(x) > 0.01)[0]
    if len(nz):
        x = x[max(nz[0] - 200, 0) : nz[-1] + 2000]
    for k in range(layers):
        p = pitch * (1 + 0.06 * (k - (layers - 1) / 2))
        y = _fade(speak_shift(x, pitch=p, formant=1.15 + 0.03 * k))
        y *= 0.14 / (np.sqrt(np.mean(y**2)) + 1e-9)
        pos = int((start_sec + 0.018 * k) * SR)
        e = min(pos + len(y), len(out))
        out[pos:e] += gain * y[: e - pos] / max(1, layers**0.5)
