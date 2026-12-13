import { Easing, interpolate, spring, useCurrentFrame } from "remotion";

export const FPS = 30;
/** Scene "world" size: every scene is authored in this portrait coordinate space. */
export const WIDTH = 1080;
export const HEIGHT = 1920;
/** Landscape (long-form YouTube) output size. */
export const WIDE_W = 1920;
export const WIDE_H = 1080;
/** Scene code is authored on a "beat clock" of 15 ticks per beat, independent of BPM and FPS. */
export const BEAT = 15;
export const BAR = BEAT * 4;
const framesPerBeat = (bpm: number) => (FPS * 60) / bpm;

/** Output frames needed for `bars` bars at `bpm`. */
export const barsToFrames = (bars: number, bpm: number) => Math.round(bars * 4 * framesPerBeat(bpm));

/** Current position on the beat clock (fractional ticks). */
export const useBeatClock = (bpm: number) => (useCurrentFrame() * BEAT) / framesPerBeat(bpm);

export const beat = (b: number) => Math.round(b * BEAT);
export const bar = (n: number, b = 0) => Math.round(n * BAR + b * BEAT);

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export const lerp = (from: number, to: number, t: number) => from + (to - from) * t;

/** 0→1 progress between two frames with optional easing. */
export const prog = (f: number, start: number, end: number, ease: (t: number) => number = Easing.linear) =>
  interpolate(f, [start, end], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

export const easeOut = Easing.out(Easing.cubic);
export const easeInOut = Easing.inOut(Easing.cubic);
export const easeBack = Easing.out(Easing.back(2.2));

/** Bouncy 0→1 spring that starts at `start`. */
export const pop = (f: number, start: number, damping = 9, stiffness = 180) =>
  f < start ? 0 : spring({ frame: f - start, fps: FPS, config: { damping, stiffness, mass: 0.7 } });

/** |sin| hop synced to the beat: 0 on the downbeat, 1 mid-beat. */
export const hop = (f: number, phase = 0) => Math.abs(Math.sin(((f + phase) / BEAT) * Math.PI));

/** Squash & stretch synced to the beat; strongest right on the downbeat. */
export const squash = (f: number, amount = 0.07, phase = 0) => {
  const p = (((f + phase) % BEAT) + BEAT) % BEAT;
  const k = Math.exp(-p / 3);
  return { sx: 1 + amount * k, sy: 1 - amount * k + amount * 0.6 * hop(f, phase) * 0.5 };
};

/** Elephant "jhoom" sway: slow side-to-side rock at half the beat rate. */
export const sway = (f: number, deg = 6, phase = 0) => Math.sin(((f + phase) / (BEAT * 2)) * Math.PI) * deg;

/** Decaying camera shake from `start`. */
export const shake = (f: number, start: number, strength = 18, decay = 14) => {
  if (f < start) return { x: 0, y: 0, r: 0 };
  const t = f - start;
  const k = strength * Math.exp(-t / decay);
  return { x: Math.sin(t * 2.7) * k, y: Math.cos(t * 3.3) * k * 0.8, r: Math.sin(t * 1.9) * k * 0.05 };
};

/** Punch zoom that snaps in and eases back to 1. */
export const punch = (f: number, start: number, amount = 0.12, len = 12) =>
  f < start || f > start + len ? 0 : amount * Math.exp(-((f - start) / len) * 3.2);
