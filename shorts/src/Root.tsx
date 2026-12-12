import React from "react";
import { Composition } from "remotion";
import { EkMotaHaathi } from "./shorts/EkMotaHaathi";
import { HaathiRaja } from "./shorts/HaathiRaja";
import ekMotaHaathi from "./songs/ek-mota-haathi.json";
import haathiRaja from "./songs/haathi-raja.json";
import { FPS, HEIGHT, WIDTH, barsToFrames } from "./lib/timing";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="EkMotaHaathi" component={EkMotaHaathi} durationInFrames={barsToFrames(ekMotaHaathi.bars)} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="HaathiRaja" component={HaathiRaja} durationInFrames={barsToFrames(haathiRaja.bars)} fps={FPS} width={WIDTH} height={HEIGHT} />
  </>
);
