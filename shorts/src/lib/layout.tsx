import React, { createContext, useContext } from "react";
import { WIDE_H, WIDE_W } from "./timing";

/**
 * Scenes are authored in a 1080x1920 portrait world. In wide (16:9) mode the frame is a 1920x1080
 * window into that world whose top-left corner sits at world point (x0, y0).
 */
export type Layout = { wide: boolean; x0: number; y0: number };

export const PORTRAIT: Layout = { wide: false, x0: 0, y0: 0 };

const LayoutContext = createContext<Layout>(PORTRAIT);

export const LayoutProvider = LayoutContext.Provider;

export const useLayout = () => useContext(LayoutContext);

/** Pick a portrait or wide value. */
export const useL = () => {
  const l = useContext(LayoutContext);
  return <T,>(portrait: T, wide: T): T => (l.wide ? wide : portrait);
};

/** Places the portrait world so the wide window shows the right slice of it. */
export const World: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const l = useLayout();
  if (!l.wide) return <>{children}</>;
  return (
    <div style={{ position: "absolute", left: -l.x0, top: -l.y0, width: 1080, height: 1920 }}>
      {children}
    </div>
  );
};

/** World-space rectangle covered by the wide frame (plus a margin for camera shake/zoom). */
export const wideView = (l: Layout, margin = 80) => ({
  left: l.x0 - margin,
  top: l.y0 - margin,
  width: WIDE_W + margin * 2,
  height: WIDE_H + margin * 2,
});
