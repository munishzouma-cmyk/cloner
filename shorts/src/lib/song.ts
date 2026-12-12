import { BAR, BEAT } from "./timing";

export type Word = { t: string; r: string; b: number; d: number; n: string[] };
export type Line = { bar: number; kind?: string; words: Word[] };
export type Song = {
  id: string;
  title: string;
  bpm: number;
  bars: number;
  lines: Line[];
};

export const songFrames = (s: Song) => s.bars * BAR;

/** The line whose bar contains frame `f` (lines own exactly one bar, longer words spill visually). */
export const lineAt = (s: Song, f: number): Line | undefined => s.lines.find((l) => f >= l.bar * BAR && f < (l.bar + 1) * BAR);

export const wordStart = (l: Line, w: Word) => l.bar * BAR + w.b * BEAT;
export const wordEnd = (l: Line, w: Word) => l.bar * BAR + (w.b + w.d) * BEAT;
