import React from "react";
import { loadFont } from "@remotion/google-fonts/Baloo2";
import { interpolate } from "remotion";
import { Line, Song, Timing, lineAt, wordEnd, wordStart } from "../lib/song";
import { useLayout } from "../lib/layout";
import { BAR, pop } from "../lib/timing";

const { fontFamily } = loadFont("normal", { weights: ["700", "800"], subsets: ["devanagari", "latin"] });

export const FONT = fontFamily;

type OutlinedProps = {
  children: React.ReactNode;
  size: number;
  color?: string;
  stroke?: string;
  strokeW?: number;
  style?: React.CSSProperties;
};

/** Chunky cartoon text: thick outline layer underneath a clean fill layer. */
export const Outlined: React.FC<OutlinedProps> = ({ children, size, color = "#fff", stroke = "#2a1660", strokeW, style }) => {
  const sw = strokeW ?? Math.round(size * 0.17);
  const base: React.CSSProperties = {
    fontFamily: FONT,
    fontWeight: 800,
    fontSize: size,
    lineHeight: 1.15,
    whiteSpace: "nowrap",
  };
  return (
    <span style={{ position: "relative", display: "inline-block", ...style }}>
      <span
        style={{
          ...base,
          position: "absolute",
          inset: 0,
          color: stroke,
          WebkitTextStroke: `${sw}px ${stroke}`,
          textShadow: `0 ${size * 0.08}px 0 ${stroke}, 0 ${size * 0.12}px ${size * 0.15}px rgba(0,0,0,0.35)`,
        }}
      >
        {children}
      </span>
      <span style={{ ...base, position: "relative", color }}>{children}</span>
    </span>
  );
};

const HIGHLIGHTS = ["#FFE14D", "#7CF2FF", "#FF9BD2", "#A8FF7A"];

/** Karaoke captions: Devanagari line + romanized line, sung word lights up and bounces. */
export const Captions: React.FC<{ song: Song; timing: Timing; f: number; y?: number }> = ({ song, timing, f, y = 300 }) => {
  const { wide } = useLayout();
  const line: Line | undefined = lineAt(song, f);
  if (!line || line.kind === "count") return null;
  const lf = f - Math.max(line.bar * BAR, wordStart(timing, line, 0) - 6);
  if (lf < 0) return null;
  const enter = pop(lf, 0, 11, 220);
  const toEnd = (line.bar + 1) * BAR - f;
  const exit = interpolate(toEnd, [0, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const hi = HIGHLIGHTS[line.bar % HIGHLIGHTS.length];
  const devaLen = line.words.reduce((a, w) => a + w.t.replace(/[\u093E-\u094D\u0901-\u0903\u093C]/g, "").length + 1, 0);
  const romanLen = line.words.reduce((a, w) => a + w.r.length + 1, 0);
  const devaSize = Math.min(wide ? 92 : 100, Math.floor((wide ? 2600 : 1500) / Math.max(devaLen, 1)));
  const romanSize = Math.min(wide ? 52 : 58, Math.floor((wide ? 2900 : 1700) / Math.max(romanLen, 1)));
  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        right: 40,
        top: y,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: wide ? 0 : 6,
        transform: `scale(${0.6 + 0.4 * enter})`,
        opacity: Math.min(enter * 1.5, exit),
      }}
    >
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 22 }}>
        {line.words.map((w, i) => {
          const s = wordStart(timing, line, i);
          const e = wordEnd(timing, line, i);
          const active = f >= s - 1 && f < e;
          const done = f >= e;
          const k = active ? pop(f, s - 1, 8, 260) : 0;
          return (
            <Outlined
              key={i}
              size={devaSize}
              color={active ? hi : done ? "#FFFFFF" : "rgba(255,255,255,0.92)"}
              style={{ transform: `translateY(${-14 * k}px) scale(${1 + 0.16 * k})` }}
            >
              {w.t}
            </Outlined>
          );
        })}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 14 }}>
        {line.words.map((w, i) => {
          const active = f >= wordStart(timing, line, i) - 1 && f < wordEnd(timing, line, i);
          return (
            <Outlined key={i} size={romanSize} color={active ? hi : "#FFFFFF"} stroke="#1d1150">
              {w.r}
            </Outlined>
          );
        })}
      </div>
    </div>
  );
};

/** Bubbly hook title that pops in and wiggles. */
export const HookTitle: React.FC<{ f: number; start: number; end: number; text: string; sub?: string; y?: number; size?: number }> = ({
  f,
  start,
  end,
  text,
  sub,
  y = 230,
  size = 120,
}) => {
  if (f < start || f > end) return null;
  const k = pop(f, start, 8, 240);
  const out = interpolate(f, [end - 6, end], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: y,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        transform: `scale(${k * out}) rotate(${Math.sin(f / 4) * 3}deg)`,
      }}
    >
      <Outlined size={size} color="#FFE14D" stroke="#C2185B">
        {text}
      </Outlined>
      {sub ? (
        <Outlined size={58} color="#FFFFFF" stroke="#2a1660">
          {sub}
        </Outlined>
      ) : null}
    </div>
  );
};

/** Speech bubble that pops out next to a character. */
export const Bubble: React.FC<{ f: number; start: number; end: number; x: number; y: number; text: string; tail?: "left" | "right" }> = ({
  f,
  start,
  end,
  x,
  y,
  text,
  tail = "left",
}) => {
  if (f < start || f > end) return null;
  const k = pop(f, start, 8, 260);
  const out = interpolate(f, [end - 5, end], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${k * out}) rotate(${Math.sin(f / 3) * 4}deg)`,
        background: "#fff",
        borderRadius: 60,
        padding: "16px 40px 22px",
        border: "8px solid #2a1660",
        boxShadow: "0 12px 0 rgba(42,22,96,0.35)",
      }}
    >
      <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 76, color: "#E91E63", whiteSpace: "nowrap" }}>{text}</span>
      <div
        style={{
          position: "absolute",
          bottom: -38,
          [tail === "left" ? "left" : "right"]: 60,
          width: 0,
          height: 0,
          borderLeft: "26px solid transparent",
          borderRight: "26px solid transparent",
          borderTop: "40px solid #2a1660",
        }}
      />
    </div>
  );
};
