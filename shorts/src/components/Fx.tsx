import React from "react";
import { AbsoluteFill, interpolate, useVideoConfig } from "remotion";
import { pop } from "../lib/timing";
import { FONT, Outlined } from "./Text";

const RINGS = ["#FFD23F", "#FF4D8D", "#3EC1F3", "#7CE577", "#B57BFF"];

/**
 * Bubble-burst wipe centred on a cut frame: colourful circles flood the screen
 * just before `at` and drain away just after, hiding the hard scene cut.
 */
export const BurstWipe: React.FC<{ f: number; at: number; variant?: number; x?: number; y?: number }> = ({
  f,
  at,
  variant = 0,
  x,
  y,
}) => {
  const { width, height } = useVideoConfig();
  const cx = x ?? width / 2;
  const cy = y ?? height / 2;
  const half = 7;
  if (f < at - half || f > at + half) return null;
  const k = f < at ? interpolate(f, [at - half, at], [0, 1]) : interpolate(f, [at, at + half], [1, 0]);
  const maxR = Math.hypot(width, height);
  const colors = RINGS.slice(variant % RINGS.length).concat(RINGS.slice(0, variant % RINGS.length));
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {colors.map((c, i) => {
        const delay = i * 0.12;
        const kk = Math.max(0, Math.min(1, (k - delay) / (1 - delay)));
        const r = maxR * kk * (1 - i * 0.12);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: cx - r,
              top: cy - r,
              width: r * 2,
              height: r * 2,
              borderRadius: "50%",
              background: c,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Quick white flash for impacts. */
export const Flash: React.FC<{ f: number; at: number; len?: number; color?: string }> = ({ f, at, len = 6, color = "#fff" }) => {
  if (f < at || f > at + len) return null;
  return <AbsoluteFill style={{ background: color, opacity: 1 - (f - at) / len }} />;
};

/** Round counter badge with an elephant, bumps when the number changes. */
export const CountBadge: React.FC<{ f: number; n: number; changedAt: number; x?: number; y?: number }> = ({
  f,
  n,
  changedAt,
  x = 870,
  y = 640,
}) => {
  if (n <= 0) return null;
  const k = pop(f, changedAt, 7, 260);
  const bump = 1 + 0.45 * (1 - k) * (f >= changedAt ? 1 : 0);
  return (
    <div
      style={{
        position: "absolute",
        left: x - 110,
        top: y - 110,
        width: 220,
        height: 220,
        borderRadius: "50%",
        background: "radial-gradient(circle at 35% 30%, #FFF59D, #FFC107 60%, #FF9800)",
        border: "10px solid #fff",
        boxShadow: "0 14px 0 rgba(42,22,96,0.3), 0 0 40px rgba(255,220,80,0.7)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        transform: `scale(${bump * Math.max(0.0001, Math.min(1, k * 3))}) rotate(${Math.sin(f / 6) * 6}deg)`,
      }}
    >
      <Outlined size={110} color="#fff" stroke="#E65100">
        {n}
      </Outlined>
      <span style={{ fontSize: 54, marginTop: -26 }}>🐘</span>
    </div>
  );
};

/** VHS-style rewind overlay for the flash-forward hook. */
export const Rewind: React.FC<{ f: number; start: number; end: number }> = ({ f, start, end }) => {
  const { height } = useVideoConfig();
  if (f < start || f > end) return null;
  const t = f - start;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          background: "repeating-linear-gradient(0deg, rgba(255,255,255,0.10) 0 3px, rgba(0,0,0,0.12) 3px 7px)",
          transform: `translateY(${(t * 37) % 14}px)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: ((t * 90) % (height + 200)) - 100,
          height: 70,
          background: "rgba(255,255,255,0.25)",
          filter: "blur(6px)",
        }}
      />
      <div style={{ position: "absolute", left: 70, top: height * 0.667, display: "flex", alignItems: "center", gap: 18 }}>
        <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 110, color: "#fff", textShadow: "0 0 20px #00E5FF" }}>
          ◀◀
        </span>
        <Outlined size={84} color="#fff" stroke="#00838F">
          REWIND
        </Outlined>
      </div>
    </AbsoluteFill>
  );
};
