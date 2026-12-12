import React from "react";
import { random } from "remotion";

const PALETTE = ["#FF4D8D", "#FFD23F", "#3EC1F3", "#7CE577", "#B57BFF", "#FF8A3D"];

type BurstProps = {
  f: number;
  start: number;
  x: number;
  y: number;
  count?: number;
  seed?: string;
  power?: number;
  life?: number;
};

/** Confetti explosion with gravity and tumbling pieces. */
export const Confetti: React.FC<BurstProps & { colors?: string[]; sizeScale?: number }> = ({
  f,
  start,
  x,
  y,
  count = 70,
  seed = "c",
  power = 34,
  life = 55,
  colors = PALETTE,
  sizeScale = 1,
}) => {
  const t = f - start;
  if (t < 0 || t > life) return null;
  return (
    <>
      {Array.from({ length: count }).map((_, i) => {
        const a = random(`${seed}a${i}`) * Math.PI * 2;
        const v = power * (0.45 + random(`${seed}v${i}`) * 0.75);
        const vx = Math.cos(a) * v;
        const vy = Math.sin(a) * v - power * 0.55;
        const px = x + vx * t * 0.9;
        const py = y + vy * t * 0.9 + 0.9 * t * t;
        const spin = t * (8 + random(`${seed}s${i}`) * 20);
        const w = (14 + random(`${seed}w${i}`) * 14) * sizeScale;
        const o = Math.min(1, (life - t) / 12);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: px,
              top: py,
              width: w,
              height: w * 0.55,
              borderRadius: i % 3 === 0 ? "50%" : 4,
              background: colors[i % colors.length],
              transform: `rotate(${spin}deg) scaleY(${Math.cos(spin / 20)})`,
              opacity: o,
              boxShadow: "0 2px 3px rgba(0,0,0,0.15)",
            }}
          />
        );
      })}
    </>
  );
};

const Star4: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100" style={{ overflow: "visible" }}>
    <path d="M0,-50 C6,-10 10,-6 50,0 C10,6 6,10 0,50 C-6,10 -10,6 -50,0 C-10,-6 -6,-10 0,-50Z" fill={color} />
    <circle r="12" fill="#fff" opacity="0.9" />
  </svg>
);

/** Twinkling sparkle stars scattered around a point. */
export const Sparkles: React.FC<BurstProps & { radius?: number }> = ({
  f,
  start,
  x,
  y,
  count = 10,
  seed = "s",
  radius = 260,
  life = 34,
}) => {
  const t = f - start;
  if (t < 0 || t > life) return null;
  return (
    <>
      {Array.from({ length: count }).map((_, i) => {
        const delay = random(`${seed}d${i}`) * 10;
        const tt = t - delay;
        if (tt < 0) return null;
        const a = random(`${seed}a${i}`) * Math.PI * 2;
        const r = radius * (0.35 + random(`${seed}r${i}`) * 0.65);
        const s = Math.sin(Math.min(1, tt / (life - delay)) * Math.PI);
        const size = 40 + random(`${seed}z${i}`) * 50;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + Math.cos(a) * r - size / 2,
              top: y + Math.sin(a) * r - size / 2 - tt * 1.2,
              transform: `scale(${s}) rotate(${tt * 6}deg)`,
              filter: "drop-shadow(0 0 10px rgba(255,255,200,0.9))",
            }}
          >
            <Star4 size={size} color={i % 2 ? "#FFE66D" : "#FFFFFF"} />
          </div>
        );
      })}
    </>
  );
};

/** Little dust puffs kicked up by a stomp. */
export const Dust: React.FC<BurstProps> = ({ f, start, x, y, count = 7, seed = "d", life = 22 }) => {
  const t = f - start;
  if (t < 0 || t > life) return null;
  const k = t / life;
  return (
    <>
      {Array.from({ length: count }).map((_, i) => {
        const dir = i - (count - 1) / 2;
        const size = 50 + random(`${seed}${i}`) * 50;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + dir * 38 * (0.4 + k * 1.6) - size / 2,
              top: y - size * 0.6 - k * 40 * random(`${seed}y${i}`),
              width: size * (0.6 + k),
              height: size * (0.6 + k),
              borderRadius: "50%",
              background: "radial-gradient(circle at 35% 35%, #fff8e6, #e8cfa0)",
              opacity: (1 - k) * 0.85,
            }}
          />
        );
      })}
    </>
  );
};

/** Hearts floating up and swaying. */
export const Hearts: React.FC<BurstProps> = ({ f, start, x, y, count = 8, seed = "h", life = 60 }) => {
  const t = f - start;
  if (t < 0 || t > life) return null;
  return (
    <>
      {Array.from({ length: count }).map((_, i) => {
        const delay = i * 4;
        const tt = t - delay;
        if (tt < 0) return null;
        const k = tt / (life - delay);
        const size = 50 + random(`${seed}${i}`) * 40;
        const sx = (random(`${seed}x${i}`) - 0.5) * 320;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + sx + Math.sin(tt / 6 + i) * 30,
              top: y - tt * 7,
              fontSize: size,
              transform: `scale(${Math.min(1, tt / 6)})`,
              opacity: 1 - k,
            }}
          >
            {i % 3 === 0 ? "💖" : i % 3 === 1 ? "❤️" : "💕"}
          </div>
        );
      })}
    </>
  );
};

/** Dizzy stars circling over a head. */
export const DizzyStars: React.FC<{ f: number; start: number; x: number; y: number; life?: number }> = ({
  f,
  start,
  x,
  y,
  life = 60,
}) => {
  const t = f - start;
  if (t < 0 || t > life) return null;
  return (
    <>
      {Array.from({ length: 5 }).map((_, i) => {
        const a = (t / 7 + (i / 5) * Math.PI * 2) % (Math.PI * 2);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + Math.cos(a) * 150 - 30,
              top: y + Math.sin(a) * 40 - 30,
              transform: `scale(${Math.min(1, t / 5) * (0.8 + 0.3 * Math.sin(a))})`,
              zIndex: Math.sin(a) > 0 ? 20 : 0,
            }}
          >
            <Star4 size={60} color="#FFD23F" />
          </div>
        );
      })}
    </>
  );
};

/** Radiating sunburst rays (spins slowly) — great behind a hero prop. */
export const Sunburst: React.FC<{ f: number; x: number; y: number; size?: number; opacity?: number }> = ({
  f,
  x,
  y,
  size = 1500,
  opacity = 0.5,
}) => (
  <div
    style={{
      position: "absolute",
      left: x - size / 2,
      top: y - size / 2,
      width: size,
      height: size,
      borderRadius: "50%",
      opacity,
      transform: `rotate(${f * 0.8}deg)`,
      background:
        "repeating-conic-gradient(from 0deg, rgba(255,240,150,0.9) 0deg 10deg, rgba(255,255,255,0) 10deg 22.5deg)",
      maskImage: "radial-gradient(circle, black 15%, transparent 70%)",
      WebkitMaskImage: "radial-gradient(circle, black 15%, transparent 70%)",
    }}
  />
);

/** Sweat drops flicking off a worried face. */
export const Sweat: React.FC<{ f: number; start: number; x: number; y: number }> = ({ f, start, x, y }) => {
  const t = f - start;
  if (t < 0 || t > 40) return null;
  return (
    <>
      {[-1, 1, -0.4].map((d, i) => {
        const tt = (t + i * 9) % 26;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + d * (60 + tt * 6),
              top: y - 20 * Math.sin((tt / 26) * Math.PI) + tt * 3,
              width: 30,
              height: 42,
              borderRadius: "50% 50% 50% 50% / 60% 60% 40% 40%",
              background: "linear-gradient(160deg, #e6fbff, #5cc8ff)",
              transform: `rotate(${d * 30}deg)`,
              opacity: 1 - tt / 26,
              boxShadow: "inset -4px -6px 8px rgba(0,80,160,0.25)",
            }}
          />
        );
      })}
    </>
  );
};
