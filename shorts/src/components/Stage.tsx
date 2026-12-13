import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { HEIGHT, WIDTH } from "../lib/timing";
import { useLayout, wideView } from "../lib/layout";

/** "bg_night" exists only as a wide (16:9) background. */
export type BgName = "bg_jungle" | "bg_clearing" | "bg_village" | "bg_room" | "bg_night";

/** Full-bleed background with its own (slower) parallax zoom. */
export const Background: React.FC<{ name: BgName; zoom?: number; x?: number; y?: number; blur?: number }> = ({
  name,
  zoom = 1,
  x = 0,
  y = 0,
  blur = 0,
}) => {
  const l = useLayout();
  const img = {
    objectFit: "cover",
    transform: `translate(${x}px, ${y}px) scale(${zoom})`,
    transformOrigin: "50% 60%",
    filter: blur ? `blur(${blur}px) saturate(1.08)` : "saturate(1.08)",
  } as const;
  if (l.wide) {
    return <Img src={staticFile(`img/${name}_wide.jpg`)} style={{ ...img, position: "absolute", ...wideView(l) }} />;
  }
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Img src={staticFile(`img/${name}.jpg`)} style={{ ...img, width: WIDTH, height: HEIGHT }} />
    </AbsoluteFill>
  );
};

export type CameraProps = {
  /** Point in composition space that the camera zooms towards. */
  cx?: number;
  cy?: number;
  zoom?: number;
  x?: number;
  y?: number;
  rot?: number;
  children: React.ReactNode;
};

export const Camera: React.FC<CameraProps> = ({ cx = WIDTH / 2, cy = HEIGHT / 2, zoom = 1, x = 0, y = 0, rot = 0, children }) => (
  <AbsoluteFill
    style={{
      transformOrigin: `${cx}px ${cy}px`,
      transform: `translate(${x}px, ${y}px) rotate(${rot}deg) scale(${zoom})`,
    }}
  >
    {children}
  </AbsoluteFill>
);

/** Soft vignette + warm bloom that gives every frame a polished, "rendered" finish. */
export const Grade: React.FC = () => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      background:
        "radial-gradient(ellipse at 50% 45%, rgba(255,240,200,0) 55%, rgba(40,10,60,0.28) 100%)",
    }}
  />
);
