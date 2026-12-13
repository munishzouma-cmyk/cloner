import React from "react";
import { Img, random, staticFile } from "remotion";

type Pt = { x: number; y: number };

type WebProps = {
  f: number;
  cx: number;
  cy: number;
  r: number;
  /** How much the web is stretched by whatever is stuck in it (0 = relaxed). */
  bulge?: number;
  push?: Pt;
  /** Frame at which the web snaps apart (undefined = intact). */
  snapAt?: number;
  opacity?: number;
};

const SPOKES = 12;
const RINGS = 7;

/** Procedural cartoon spider web that can stretch around a body and snap apart. */
export const SpiderWeb: React.FC<WebProps> = ({ f, cx, cy, r, bulge = 0, push, snapAt, opacity = 1 }) => {
  const p = push ?? { x: cx, y: cy };
  const wobble = Math.sin(f / 5) * 0.012;
  const vert = (a: number, rr: number): Pt => {
    const x0 = cx + Math.cos(a) * rr;
    const y0 = cy + Math.sin(a) * rr;
    const dx = x0 - p.x;
    const dy = y0 - p.y;
    const d = Math.hypot(dx, dy) + 1e-3;
    const fall = Math.exp(-((d / (r * 0.9)) ** 2));
    const s = bulge * fall * r * 0.42;
    return { x: x0 + (dx / d) * s, y: y0 + (dy / d) * s * 0.8 + bulge * fall * 40 };
  };
  const angles = Array.from({ length: SPOKES }, (_, i) => (i / SPOKES) * Math.PI * 2 + 0.13 + wobble);
  const radii = Array.from({ length: RINGS }, (_, j) => r * (0.12 + (j / (RINGS - 1)) * 0.88));

  type Seg = { d: string; mid: Pt; w: number };
  const segs: Seg[] = [];
  angles.forEach((a) => {
    let prev: Pt = vert(a, 0);
    [...radii, r * 1.6].forEach((rr, j) => {
      const v = vert(a, rr);
      segs.push({ d: `M${prev.x},${prev.y} L${v.x},${v.y}`, mid: { x: (prev.x + v.x) / 2, y: (prev.y + v.y) / 2 }, w: j === RINGS ? 5 : 4 });
      prev = v;
    });
  });
  radii.forEach((rr) => {
    angles.forEach((a, i) => {
      const b = angles[(i + 1) % SPOKES] + (i + 1 === SPOKES ? Math.PI * 2 : 0);
      const v1 = vert(a, rr);
      const v2 = vert(b, rr);
      const c = vert((a + b) / 2, rr * 0.86);
      segs.push({ d: `M${v1.x},${v1.y} Q${c.x},${c.y} ${v2.x},${v2.y}`, mid: c, w: 3.2 });
    });
  });

  const snapT = snapAt !== undefined && f >= snapAt ? f - snapAt : -1;
  if (snapT > 34) return null;

  return (
    <svg
      width={1080}
      height={1920}
      style={{ position: "absolute", left: 0, top: 0, opacity, overflow: "visible" }}
      viewBox="0 0 1080 1920"
    >
      <defs>
        <filter id="webglow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g filter="url(#webglow)">
        {segs.map((s, i) => {
          let transform: string | undefined;
          let op = 0.92;
          if (snapT >= 0) {
            const dx = s.mid.x - cx;
            const dy = s.mid.y - cy;
            const d = Math.hypot(dx, dy) + 1;
            const v = 22 + random(`web${i}`) * 26;
            const tx = (dx / d) * v * snapT;
            const ty = (dy / d) * v * snapT + 0.8 * snapT * snapT;
            const rot = (random(`webr${i}`) - 0.5) * 30 * snapT;
            transform = `translate(${tx} ${ty}) rotate(${rot} ${s.mid.x} ${s.mid.y})`;
            op = Math.max(0, 0.92 * (1 - snapT / 34));
          }
          return (
            <path
              key={i}
              d={s.d}
              transform={transform}
              stroke="rgba(255,255,255,0.95)"
              strokeWidth={s.w}
              strokeLinecap="round"
              fill="none"
              opacity={op}
            />
          );
        })}
        {snapT < 0
          ? angles.slice(0, 8).map((a, i) => {
              const v = vert(a, radii[(i * 3) % RINGS]);
              const tw = 0.5 + 0.5 * Math.sin(f / 4 + i * 1.7);
              return <circle key={`d${i}`} cx={v.x} cy={v.y} r={6 + tw * 4} fill="#E8FDFF" opacity={0.6 + 0.4 * tw} />;
            })
          : null}
      </g>
    </svg>
  );
};

/** Cute spider dangling on a silk thread from the top of the frame. */
export const HangingSpider: React.FC<{ f: number; x: number; y: number; h?: number; drop?: number; giggle?: boolean }> = ({
  f,
  x,
  y,
  h = 260,
  drop = 1,
  giggle = true,
}) => {
  if (drop <= 0) return null;
  const yy = -h + (y + h) * drop + Math.sin(f / 7) * 10;
  const rot = giggle ? Math.sin(f / 2.5) * 6 : Math.sin(f / 9) * 4;
  return (
    <>
      <div style={{ position: "absolute", left: x - 2, top: -20, width: 4, height: yy + 40, background: "rgba(255,255,255,0.85)" }} />
      <div
        style={{
          position: "absolute",
          left: x,
          top: yy,
          height: h,
          transform: `translate(-50%, 0) rotate(${rot}deg)`,
          transformOrigin: "50% 0%",
        }}
      >
        <Img
          src={staticFile("img/spider.webp")}
          style={{ height: h, width: "auto", filter: "drop-shadow(0 10px 12px rgba(30,20,60,0.3))" }}
        />
      </div>
    </>
  );
};
