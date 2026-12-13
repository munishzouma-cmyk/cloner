"""Procedural kids-pop backing track and cartoon sound effects (numpy only)."""

import numpy as np
from scipy.signal import butter, sosfilt

SR = 44100
rng = np.random.default_rng(7)


def t_(dur):
    return np.arange(int(dur * SR)) / SR


def env(dur, a=0.005, d=0.3, curve=6.0):
    t = t_(dur)
    e = np.exp(-curve * t / max(d, 1e-3))
    na = int(a * SR)
    if na:
        e[:na] *= np.linspace(0, 1, na)
    return e


def lp(x, fc, order=2):
    return sosfilt(butter(order, fc, "low", fs=SR, output="sos"), x)


def hp(x, fc, order=2):
    return sosfilt(butter(order, fc, "high", fs=SR, output="sos"), x)


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], "band", fs=SR, output="sos"), x)


def midi_hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


CHORDS = {
    "C": [48, 52, 55], "F": [53, 57, 60], "G": [55, 59, 62], "Am": [57, 60, 64],
    "Dm": [50, 53, 57], "Em": [52, 55, 59],
}


# ---------- instruments ----------

def kick():
    t = t_(0.32)
    f = 45 + 110 * np.exp(-t * 30)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 9) * 0.9 + 0.15 * np.exp(-t * 200) * rng.standard_normal(len(t))


def clap():
    n = rng.standard_normal(int(0.2 * SR))
    e = np.zeros_like(n)
    for k, off in enumerate([0, 0.011, 0.022]):
        i = int(off * SR)
        e[i:] += np.exp(-np.arange(len(e) - i) / SR * (60 if k < 2 else 18))
    return bp(n * e, 900, 5000) * 0.55


def hat(open_=False):
    d = 0.18 if open_ else 0.05
    n = rng.standard_normal(int(d * SR))
    return hp(n, 7000) * env(d, 0.001, d, 5) * 0.22


def shaker():
    n = rng.standard_normal(int(0.08 * SR))
    e = np.sin(np.linspace(0, np.pi, len(n))) ** 2
    return bp(n, 5000, 12000) * e * 0.12


def marimba(m, dur=0.45):
    t = t_(dur)
    f = midi_hz(m)
    y = np.sin(2 * np.pi * f * t) * np.exp(-t * 7) + 0.35 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 28)
    y[: int(0.002 * SR)] *= np.linspace(0, 1, int(0.002 * SR))
    return y * 0.32


def bell(m, dur=0.9):
    t = t_(dur)
    f = midi_hz(m)
    y = (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t * 6)
         + 0.2 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t * 12))
    return y * np.exp(-t * 4.5) * 0.16


def bass(m, dur=0.22):
    t = t_(dur)
    f = midi_hz(m)
    y = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t)
    y = np.tanh(1.6 * y) * env(dur, 0.004, dur, 3)
    return lp(y, 900) * 0.42


def pad(notes, dur):
    t = t_(dur)
    y = np.zeros_like(t)
    for m in notes:
        for det in (-0.08, 0.08):
            f = midi_hz(m + 12) * (1 + det / 100 * 3)
            y += 2 * ((t * f) % 1.0) - 1
    y = lp(y, 1400, 2) / (len(notes) * 2)
    a = np.minimum(1, t / 0.08) * np.minimum(1, (dur - t) / 0.1)
    return y * np.clip(a, 0, 1) * 0.09


# ---------- sound effects ----------

def sfx(kind, pitch=1.0):
    p = pitch
    if kind == "pop":
        t = t_(0.12)
        f = (500 + 1600 * np.exp(-t * 45)) * p
        y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 40)
        return y * 0.55
    if kind == "pop_out":
        t = t_(0.14)
        f = (400 + 1400 * (1 - np.exp(-t * 35))) * p
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 28) * 0.45
    if kind == "boing":
        t = t_(0.55)
        f = (180 + 140 * np.exp(-t * 6)) * p * (1 + 0.25 * np.sin(2 * np.pi * 14 * t) * np.exp(-t * 4))
        y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 5)
        y += 0.3 * np.sin(2 * 2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7)
        return y * 0.55
    if kind == "whoosh":
        d = 0.45
        n = rng.standard_normal(int(d * SR))
        t = t_(d)
        out = np.zeros_like(n)
        for i, (lo, hi) in enumerate([(300, 900), (700, 2000), (1500, 4000), (2500, 7000)]):
            w = np.exp(-((t / d - (0.2 + 0.18 * i)) ** 2) / 0.02)
            out += bp(n, lo, hi) * w
        return out * np.sin(np.pi * t / d) * 0.5
    if kind == "swish":
        d = 0.25
        n = rng.standard_normal(int(d * SR))
        t = t_(d)
        return bp(n, 1500, 6000) * np.sin(np.pi * t / d) ** 2 * 0.35
    if kind == "sparkle":
        out = np.zeros(int(0.9 * SR))
        for k, m in enumerate([84, 88, 91, 96, 100, 103]):
            b = bell(m, 0.6) * 0.9
            i = int(k * 0.055 * SR)
            out[i : i + len(b)] += b[: len(out) - i]
        return out
    if kind == "ding":
        return (bell(int(84 + 12 * np.log2(p)), 1.2) + 0.6 * bell(int(91 + 12 * np.log2(p)), 1.2)) * 1.4
    if kind == "trumpet":
        t = t_(0.7)
        f = (300 + 260 * np.minimum(1, t / 0.12)) * p * (1 + 0.02 * np.sin(2 * np.pi * 7 * t))
        ph = np.cumsum(f) / SR
        y = 2 * (ph % 1.0) - 1
        y = lp(np.tanh(2 * y), 2600) * np.minimum(1, t / 0.03) * np.exp(-np.maximum(t - 0.45, 0) * 12)
        return y * 0.42
    if kind == "fanfare":
        out = np.zeros(int(1.3 * SR))
        for k, m in enumerate([67, 72, 76, 79]):
            t = t_(0.5 if k < 3 else 0.8)
            f = midi_hz(m) * (1 + 0.01 * np.sin(2 * np.pi * 6 * t))
            y = 2 * ((np.cumsum(f) / SR) % 1.0) - 1
            y = lp(np.tanh(1.5 * y), 3000) * np.minimum(1, t / 0.02) * np.exp(-t * 2.5)
            i = int(k * 0.14 * SR)
            out[i : i + len(y)] += y[: len(out) - i] * 0.3
        return out
    if kind == "stomp":
        t = t_(0.3)
        f = 38 + 60 * np.exp(-t * 25)
        y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 14)
        y += lp(rng.standard_normal(len(t)), 400) * np.exp(-t * 30) * 0.6
        return y * 0.5
    if kind == "slide_down" or kind == "slide_up":
        t = t_(0.6)
        a, b = (1500, 350) if kind == "slide_down" else (350, 1500)
        f = (a + (b - a) * (t / 0.6)) * p * (1 + 0.03 * np.sin(2 * np.pi * 9 * t))
        y = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.25 * rng.standard_normal(len(t)) * 0.05
        return y * np.minimum(1, t / 0.03) * np.minimum(1, (0.6 - t) / 0.08) * 0.32
    if kind == "zoom_hit":
        t = t_(0.35)
        y = lp(rng.standard_normal(len(t)), 2500) * np.exp(-t * 18) * 0.5
        y += np.sin(2 * np.pi * np.cumsum(70 + 120 * np.exp(-t * 20)) / SR) * np.exp(-t * 10) * 0.5
        return y
    if kind == "rattle":
        out = np.zeros(int(0.6 * SR))
        for k in range(10):
            c = hp(rng.standard_normal(int(0.03 * SR)), 2500) * env(0.03, 0.001, 0.03, 6) * 0.35
            i = int(k * 0.055 * SR)
            out[i : i + len(c)] += c
        return out
    if kind == "stretch" or kind == "creak":
        d = 0.5 if kind == "stretch" else 0.32
        t = t_(d)
        f = (140 if kind == "creak" else 90) * p * (1 + 0.6 * t / d)
        pulses = (np.sin(2 * np.pi * np.cumsum(f) / SR) > 0.92).astype(float)
        y = bp(pulses + 0.05 * rng.standard_normal(len(t)), 300, 3500)
        return y * np.sin(np.pi * t / d) * (1.1 if kind == "creak" else 0.8)
    if kind == "snap" or kind == "crack":
        d = 0.6
        t = t_(d)
        n = rng.standard_normal(len(t))
        y = hp(n, 1200) * np.exp(-t * 35) * 0.9
        for k in range(5):
            i = int(rng.uniform(0.0, 0.12) * SR)
            c = hp(rng.standard_normal(int(0.02 * SR)), 2000) * np.exp(-np.arange(int(0.02 * SR)) / SR * 150)
            y[i : i + len(c)] += c * 0.8
        y += np.sin(2 * np.pi * np.cumsum(60 + 100 * np.exp(-t * 15)) / SR) * np.exp(-t * 8) * 0.6
        return y
    if kind == "thud":
        t = t_(0.5)
        y = np.sin(2 * np.pi * np.cumsum(40 + 70 * np.exp(-t * 18)) / SR) * np.exp(-t * 9)
        y += lp(rng.standard_normal(len(t)), 600) * np.exp(-t * 12) * 0.5
        return y * 0.8
    if kind == "drumroll":
        d = 1.0
        out = np.zeros(int(d * SR))
        k = 0
        tt = 0.0
        while tt < d - 0.05:
            c = bp(rng.standard_normal(int(0.06 * SR)), 180, 4000) * env(0.06, 0.001, 0.06, 5)
            i = int(tt * SR)
            c = c[: len(out) - i]
            out[i : i + len(c)] += c * (0.08 + 0.25 * tt / d)
            tt += 0.045 - 0.02 * tt / d
            k += 1
        return out
    if kind == "rewind":
        d = 1.4
        t = t_(d)
        f = 600 + 2400 * (t / d) ** 1.5
        y = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.15
        warble = bp(rng.standard_normal(len(t)), 800, 6000) * (0.5 + 0.5 * np.sin(2 * np.pi * 22 * t)) * 0.25
        return (y + warble) * np.minimum(1, t / 0.05) * np.minimum(1, (d - t) / 0.08)
    if kind == "munch":
        out = np.zeros(int(0.25 * SR))
        for k in range(3):
            c = bp(rng.standard_normal(int(0.05 * SR)), 900, 5000) * env(0.05, 0.001, 0.05, 5) * 0.45
            i = int(k * 0.06 * SR)
            out[i : i + len(c)] += c
        return out
    if kind == "slide_in":
        t = t_(0.5)
        n = bp(rng.standard_normal(len(t)), 200, 1500) * np.sin(np.pi * t / 0.5) * 0.3
        return n + sfx("boing", 1.6)[: len(t)] * 0.3 * (t > 0.3)
    if kind == "clap":
        return clap() * 1.3
    if kind == "sizzle":
        d = 1.2
        t = t_(d)
        y = hp(rng.standard_normal(len(t)), 3000) * 0.06
        pops = rng.random(len(t)) < 40 / SR
        y += hp(np.convolve(pops.astype(float), np.exp(-np.arange(200) / 25), "same"), 2000) * 0.5
        return y * np.minimum(1, t / 0.05) * np.minimum(1, (d - t) / 0.3)
    if kind == "glass":
        t = t_(0.6)
        y = sum(np.sin(2 * np.pi * f * p * t) * np.exp(-t * (9 + k * 3)) for k, f in enumerate([1850, 2630, 3720, 4410]))
        n = hp(rng.standard_normal(len(t)), 2500) * np.exp(-t * 30)
        return (0.18 * y + 0.5 * n) * 0.7
    raise ValueError(kind)


def place(buf, y, t_sec, gain=1.0):
    i = int(t_sec * SR)
    if i >= len(buf) or i + len(y) <= 0:
        return
    if i < 0:
        y = y[-i:]
        i = 0
    e = min(i + len(y), len(buf))
    buf[i:e] += y[: e - i] * gain


def backing_track(song, total_sec):
    """Returns (drums, music) stems."""
    spb = 60.0 / song["bpm"]
    drums = np.zeros(int(total_sec * SR) + SR)
    music = np.zeros_like(drums)
    for bar, (cname, energy) in enumerate(zip(song["chords"], song["energy"])):
        halves = cname.split("|")
        for beat in range(4):
            ch = CHORDS[halves[0] if (len(halves) == 1 or beat < 2) else halves[1]]
            t0 = (bar * 4 + beat) * spb
            if energy >= 2 or beat in (0, 2):
                place(drums, kick(), t0, 0.9 if energy >= 2 else 0.6)
            if beat in (1, 3):
                place(drums, clap(), t0, 0.8 if energy >= 2 else 0.5)
            place(drums, hat(), t0 + spb / 2, 0.9)
            if energy >= 3:
                place(drums, shaker(), t0 + spb / 4, 0.9)
                place(drums, shaker(), t0 + 3 * spb / 4, 0.9)
            if energy >= 4 and beat == 3:
                place(drums, hat(True), t0 + spb / 2, 0.8)
            root = ch[0] - 12
            place(music, bass(root), t0, 1.0)
            place(music, bass(root + 12, 0.15), t0 + spb / 2, 0.7)
            arp = [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[1] + 24]
            place(music, marimba(arp[beat % 4]), t0, 0.8)
            place(music, marimba(arp[(beat + 2) % 4]), t0 + spb / 2, 0.55)
            if beat in (0, 2):
                place(music, pad(ch, spb * 2), t0, 1.0)
        if bar + 1 < len(song["chords"]) and song["energy"][bar + 1] > energy:
            place(drums, sfx("drumroll")[: int(spb * SR)], (bar * 4 + 3) * spb, 0.7)
    # kick sidechain duck on music
    duck = np.ones_like(music)
    nbeats = int(total_sec / spb) + 1
    dd = 1 - 0.35 * np.exp(-np.arange(int(spb * SR)) / SR * 14)
    for b in range(nbeats):
        i = int(b * spb * SR)
        e = min(i + len(dd), len(duck))
        duck[i:e] = dd[: e - i]
    return drums, music * duck
