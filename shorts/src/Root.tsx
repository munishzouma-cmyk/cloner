import React from "react";
import { Composition } from "remotion";
import { ChandaMama } from "./shorts/ChandaMama";
import { EkMotaHaathi } from "./shorts/EkMotaHaathi";
import { GoluIntro, GoluOutro } from "./shorts/GoluCards";
import { GOLU_RHYMES_FRAMES, GoluRhymes } from "./shorts/GoluRhymes";
import { HaathiRaja } from "./shorts/HaathiRaja";
import chandaMama from "./songs/chanda-mama.json";
import ekMotaHaathi from "./songs/ek-mota-haathi.json";
import haathiRaja from "./songs/haathi-raja.json";
import intro from "./songs/intro.json";
import outro from "./songs/outro.json";
import { FPS, HEIGHT, WIDE_H, WIDE_W, WIDTH, barsToFrames } from "./lib/timing";

const ekFrames = barsToFrames(ekMotaHaathi.bars, ekMotaHaathi.bpm);
const hrFrames = barsToFrames(haathiRaja.bars, haathiRaja.bpm);
const wide = { fps: FPS, width: WIDE_W, height: WIDE_H };
const tall = { fps: FPS, width: WIDTH, height: HEIGHT };

export const RemotionRoot: React.FC = () => (
  <>
    {/* Long-form 1920x1080 YouTube videos */}
    <Composition id="GoluRhymes" component={GoluRhymes} durationInFrames={GOLU_RHYMES_FRAMES} {...wide} />
    <Composition id="EkMotaHaathiWide" component={EkMotaHaathi} defaultProps={{ wide: true }} durationInFrames={ekFrames} {...wide} />
    <Composition id="HaathiRajaWide" component={HaathiRaja} defaultProps={{ wide: true }} durationInFrames={hrFrames} {...wide} />
    <Composition id="ChandaMamaWide" component={ChandaMama} durationInFrames={barsToFrames(chandaMama.bars, chandaMama.bpm)} {...wide} />
    <Composition id="GoluIntro" component={GoluIntro} durationInFrames={barsToFrames(intro.bars, intro.bpm)} {...wide} />
    <Composition id="GoluOutro" component={GoluOutro} durationInFrames={barsToFrames(outro.bars, outro.bpm)} {...wide} />
    {/* 9:16 Shorts */}
    <Composition id="EkMotaHaathi" component={EkMotaHaathi} defaultProps={{ wide: false }} durationInFrames={ekFrames} {...tall} />
    <Composition id="HaathiRaja" component={HaathiRaja} defaultProps={{ wide: false }} durationInFrames={hrFrames} {...tall} />
  </>
);
