import React from "react";
import { AbsoluteFill, Series, useCurrentFrame } from "remotion";
import chandaMama from "../songs/chanda-mama.json";
import ekMotaHaathi from "../songs/ek-mota-haathi.json";
import haathiRaja from "../songs/haathi-raja.json";
import intro from "../songs/intro.json";
import outro from "../songs/outro.json";
import { BurstWipe } from "../components/Fx";
import { barsToFrames } from "../lib/timing";
import { ChandaMama } from "./ChandaMama";
import { EkMotaHaathi } from "./EkMotaHaathi";
import { GoluIntro, GoluOutro } from "./GoluCards";
import { HaathiRaja } from "./HaathiRaja";

const PARTS = [
  { key: "intro", frames: barsToFrames(intro.bars, intro.bpm), el: <GoluIntro /> },
  { key: "ek-mota-haathi", frames: barsToFrames(ekMotaHaathi.bars, ekMotaHaathi.bpm), el: <EkMotaHaathi wide /> },
  { key: "haathi-raja", frames: barsToFrames(haathiRaja.bars, haathiRaja.bpm), el: <HaathiRaja wide /> },
  { key: "chanda-mama", frames: barsToFrames(chandaMama.bars, chandaMama.bpm), el: <ChandaMama /> },
  { key: "outro", frames: barsToFrames(outro.bars, outro.bpm), el: <GoluOutro /> },
];

export const GOLU_RHYMES_FRAMES = PARTS.reduce((a, p) => a + p.frames, 0);

const BOUNDARIES = PARTS.slice(0, -1).reduce<number[]>((acc, p) => [...acc, (acc[acc.length - 1] ?? 0) + p.frames], []);

/** Long-form 16:9 episode: intro, three rhymes, outro, with bubble wipes hiding each hand-off. */
export const GoluRhymes: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#7fd4ff" }}>
      <Series>
        {PARTS.map((p) => (
          <Series.Sequence key={p.key} durationInFrames={p.frames}>
            {p.el}
          </Series.Sequence>
        ))}
      </Series>
      {BOUNDARIES.map((at, i) => (
        <BurstWipe key={at} f={f} at={at} variant={i + 2} />
      ))}
    </AbsoluteFill>
  );
};
