import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import introJson from "../songs/intro.json";
import outroJson from "../songs/outro.json";
import introTiming from "../timing/intro.json";
import outroTiming from "../timing/outro.json";
import { Background, Camera, Grade } from "../components/Stage";
import { Sprite, SpriteName } from "../components/Sprite";
import { Confetti, Hearts, Sparkles, Sunburst } from "../components/Particles";
import { Captions, FONT, Outlined } from "../components/Text";
import { LayoutProvider } from "../lib/layout";
import { Song } from "../lib/song";
import { BEAT, bar, hop, pop, prog, punch, squash, sway, useBeatClock, easeOut } from "../lib/timing";

const intro = introJson as Song;
const outro = outroJson as Song;

/** Intro and outro are authored directly in 1920x1080 screen space. */
const SCREEN = { wide: true, x0: 0, y0: 0 };

const HUES = [0, 125, 295, 180, 65];
const FRIENDS = [
  { x: 430, y: 1000, h: 440 },
  { x: 1490, y: 1000, h: 440 },
  { x: 660, y: 930, h: 330 },
  { x: 1260, y: 930, h: 330 },
];

const BigTitle: React.FC<{ f: number; at: number; text: string; sub: string; y: number }> = ({ f, at, text, sub, y }) => {
  if (f < at - 1) return null;
  const k = pop(f, at - 1, 7, 220);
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
        transform: `scale(${k}) rotate(${Math.sin(f / 5) * 2.5}deg)`,
      }}
    >
      <Outlined size={150} color="#FFE14D" stroke="#C2185B">
        {text}
      </Outlined>
      <Outlined size={62} color="#FFFFFF" stroke="#2a1660">
        {sub}
      </Outlined>
    </div>
  );
};

const Friends: React.FC<{ f: number; starts: number[]; dance?: boolean }> = ({ f, starts, dance = false }) => (
  <>
    {[2, 3, 0, 1].map((i) => {
      const s = FRIENDS[i];
      const ph = i % 2 ? BEAT / 2 : 0;
      const sq = squash(f, dance ? 0.09 : 0.05, ph);
      const name: SpriteName = dance && (Math.floor((f + ph) / BEAT) + i) % 2 === 0 ? "golu_jump" : "golu_ref";
      return (
        <React.Fragment key={i}>
          <Sprite
            name={name}
            x={s.x}
            y={s.y - s.h * (dance ? 0.14 : 0.04) * hop(f, ph)}
            h={s.h}
            hue={HUES[i + 1]}
            flip={s.x > 960}
            scale={pop(f, starts[i], 7, 220)}
            sx={sq.sx}
            sy={sq.sy}
            rot={sway(f, dance ? 9 : 5, i * 5)}
          />
          <Sparkles f={f} start={starts[i]} x={s.x} y={s.y - s.h * 0.6} seed={`fr${i}`} count={6} radius={120} life={20} />
        </React.Fragment>
      );
    })}
  </>
);

export const GoluIntro: React.FC = () => {
  const f = useBeatClock(intro.bpm);
  const sq = squash(f, 0.06);
  const golu: SpriteName = f < bar(1) ? "golu_calling" : f < bar(2) ? "golu_ref" : "golu_jump";
  const friendStarts = [bar(1), bar(1, 0.5), bar(1, 1), bar(1, 1.5)];
  return (
    <LayoutProvider value={SCREEN}>
      <AbsoluteFill style={{ background: "#7fd4ff" }}>
        <Camera zoom={1.02 + 0.04 * prog(f, 0, bar(4)) + punch(f, bar(3), 0.08, 14)} cy={700}>
          <Background name="bg_jungle" zoom={1.06} />
          <Sunburst f={f} x={960} y={560} size={1500} opacity={0.35} />
          <Friends f={f} starts={friendStarts} dance={f >= bar(2)} />
          <Sprite
            name={golu}
            x={960}
            y={1040 - 40 * hop(f) * (f >= bar(2) ? 2 : 1)}
            h={640}
            scale={pop(f, -2, 7, 200)}
            sx={sq.sx}
            sy={sq.sy}
            rot={sway(f, 6)}
          />
          <Hearts f={f} start={bar(0, 0.5)} x={960} y={520} count={8} seed="hi" />
          <Confetti f={f} start={bar(3)} x={960} y={300} count={90} seed="title" power={36} life={60} />
          <Sparkles f={f} start={bar(3, 0.2)} x={960} y={330} count={14} seed="titles" radius={600} />
        </Camera>
        <Grade />
        <Captions song={intro} timing={introTiming} f={f} y={24} />
        <BigTitle f={f} at={bar(3)} text="गोलू की राइम्स 🐘" sub="Hindi Nursery Rhymes for Kids" y={40} />
        <Audio src={staticFile("audio/intro.wav")} />
      </AbsoluteFill>
    </LayoutProvider>
  );
};

const SubscribeButton: React.FC<{ f: number; at: number }> = ({ f, at }) => {
  if (f < at) return null;
  const k = pop(f, at, 7, 240);
  const press = f >= at + 30 && f < at + 38 ? 0.92 : 1;
  const subscribed = f >= at + 34;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 215,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        gap: 28,
        transform: `scale(${k * press})`,
      }}
    >
      <div
        style={{
          background: subscribed ? "#9e9e9e" : "#FF1F1F",
          color: "#fff",
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 64,
          padding: "18px 56px 22px",
          borderRadius: 999,
          border: "8px solid #fff",
          boxShadow: "0 12px 0 rgba(42,22,96,0.35)",
        }}
      >
        {subscribed ? "SUBSCRIBED ✓" : "SUBSCRIBE"}
      </div>
      <div style={{ fontSize: 90, transform: `rotate(${subscribed ? Math.sin(f / 1.5) * 18 : 0}deg)` }}>🔔</div>
    </div>
  );
};

export const GoluOutro: React.FC = () => {
  const f = useBeatClock(outro.bpm);
  const sq = squash(f, 0.08);
  const golu: SpriteName = f >= bar(2) && f < bar(3) ? "golu_calling" : (Math.floor(f / BEAT) % 2 === 0 ? "golu_jump" : "golu_ref");
  const gather = prog(f, 0, 20, easeOut);
  return (
    <LayoutProvider value={SCREEN}>
      <AbsoluteFill style={{ background: "#7fd4ff" }}>
        <Camera zoom={1.03 + punch(f, bar(1), 0.05) + punch(f, bar(3), 0.07, 14)} cy={700}>
          <Background name="bg_clearing" zoom={1.06} />
          <Sunburst f={f} x={960} y={560} size={1600} opacity={0.3} />
          <Friends f={f} starts={[0, 2, 4, 6]} dance />
          <Sprite
            name={golu}
            x={960 - 900 * (1 - gather)}
            y={1040 - 0.12 * 640 * hop(f)}
            h={640}
            sx={sq.sx}
            sy={sq.sy}
            rot={sway(f, 8)}
          />
          <Confetti f={f} start={bar(1)} x={500} y={300} count={60} seed="o1" power={30} />
          <Confetti f={f} start={bar(1, 2)} x={1420} y={300} count={60} seed="o2" power={30} />
          <Confetti f={f} start={bar(3)} x={960} y={250} count={90} seed="o3" power={36} life={60} />
          <Hearts f={f} start={bar(2)} x={960} y={500} count={10} seed="bye" />
        </Camera>
        <Grade />
        <Captions song={outro} timing={outroTiming} f={f} y={24} />
        {f >= bar(3) ? (
          <div style={{ position: "absolute", left: 0, right: 0, top: 40, display: "flex", justifyContent: "center", transform: `scale(${pop(f, bar(3), 7, 220)})` }}>
            <Outlined size={130} color="#FFE14D" stroke="#C2185B">
              फिर मिलेंगे! 👋
            </Outlined>
          </div>
        ) : null}
        <SubscribeButton f={f} at={bar(3, 0.5)} />
        <Audio src={staticFile("audio/outro.wav")} />
      </AbsoluteFill>
    </LayoutProvider>
  );
};
