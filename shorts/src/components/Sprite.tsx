import React from "react";
import { Img, staticFile } from "remotion";

export type SpriteName =
  | "golu_ref"
  | "golu_walk"
  | "golu_scared"
  | "golu_calling"
  | "golu_jump"
  | "golu_king"
  | "golu_fall"
  | "golu_eat"
  | "spider"
  | "bunny_invite"
  | "halwa_puri"
  | "chair";

export type SpriteProps = {
  name: SpriteName;
  /** Bottom-center anchor, in composition pixels. */
  x: number;
  y: number;
  h: number;
  flip?: boolean;
  rot?: number;
  sx?: number;
  sy?: number;
  scale?: number;
  hue?: number;
  opacity?: number;
  shadow?: boolean;
  clip?: string;
  z?: number;
};

export const Sprite: React.FC<SpriteProps> = ({
  name,
  x,
  y,
  h,
  flip = false,
  rot = 0,
  sx = 1,
  sy = 1,
  scale = 1,
  hue = 0,
  opacity = 1,
  shadow = true,
  clip,
  z,
}) => {
  if (scale <= 0.001 || opacity <= 0.001) return null;
  const filters = [
    hue ? `hue-rotate(${hue}deg) saturate(1.12)` : "",
    "drop-shadow(0px 14px 16px rgba(30,20,60,0.28))",
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <>
      {shadow ? (
        <div
          style={{
            position: "absolute",
            left: x,
            top: y,
            width: h * 0.62 * scale * sx,
            height: h * 0.075 * scale,
            transform: "translate(-50%, -55%)",
            borderRadius: "50%",
            background: "radial-gradient(closest-side, rgba(20,10,40,0.38), rgba(20,10,40,0))",
            opacity,
            zIndex: z,
          }}
        />
      ) : null}
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          height: h,
          transformOrigin: "50% 100%",
          transform: `translate(-50%, -100%) rotate(${rot}deg) scale(${(flip ? -1 : 1) * sx * scale}, ${sy * scale})`,
          opacity,
          zIndex: z,
        }}
      >
        <Img
          src={staticFile(`img/${name}.webp`)}
          style={{ height: h, width: "auto", display: "block", filter: filters, clipPath: clip }}
        />
      </div>
    </>
  );
};
