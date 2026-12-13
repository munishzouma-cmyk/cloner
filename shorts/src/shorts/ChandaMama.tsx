import React from "react";
import { AbsoluteFill, Audio, random, staticFile } from "remotion";
import songJson from "../songs/chanda-mama.json";
import timing from "../timing/chanda-mama.json";
import { Background, Camera, Grade } from "../components/Stage";
import { Sprite, SpriteName } from "../components/Sprite";
import { Confetti, Hearts, Sparkles, Sunburst } from "../components/Particles";
import { BurstWipe, Flash } from "../components/Fx";
import { Bubble, Captions, HookTitle, Outlined } from "../components/Text";
import { LayoutProvider } from "../lib/layout";
import { Song } from "../lib/song";
import { BAR, BEAT, bar, easeOut, hop, pop, prog, punch, shake, squash, sway, useBeatClock } from "../lib/timing";

const song = songJson as Song;

/** Authored directly in 1920x1080 screen space (long-form only). */
const SCREEN = { wide: true, x0: 0, y0: 0 };

type Slot = { x: number; y: number; h: number };
const GOLU: Slot = { x: 600, y: 1010, h: 560 };
const FRIENDS: (Slot & { hue: number })[] = [
  { x: 1180, y: 995, h: 420, hue: 125 },
  { x: 1420, y: 995, h: 420, hue: 295 },
];
const BUNNY: Slot = { x: 1690, y: 1005, h: 470 };
const MOON_SOLO: Slot = { x: 1400, y: 640, h: 420 };
const MOON_TOP: Slot = { x: 980, y: 560, h: 360 };
const CUP_H = 120;
const GLOW = "rgba(255,236,160,0.85)";
const CLAY = ["#B5532A", "#D9783F", "#8E3B1B", "#E9A46A"];
const MILK = ["#FFFFFF", "#FFF8E7", "#FDF1D6"];
const CUTS = [bar(7), bar(11), bar(15)];
const CRASH = bar(5, 1.35);

const onBeat = (f: number) => Math.floor(f / BEAT);

const Stars: React.FC<{ f: number }> = ({ f }) => (
  <>
    {Array.from({ length: 70 }, (_, i) => {
      const x = random(`sx${i}`) * 1920;
      const y = random(`sy${i}`) * 560;
      const s = 3 + random(`ss${i}`) * 5;
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(f / (6 + random(`st${i}`) * 10) + i));
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x,
            top: y,
            width: s,
            height: s,
            borderRadius: "50%",
            background: "#FFF8D6",
            boxShadow: `0 0 ${s * 3}px rgba(255,248,214,0.9)`,
            opacity: tw,
          }}
        />
      );
    })}
  </>
);

const Moon: React.FC<{ f: number; name: SpriteName; at: Slot; scale?: number; rot?: number }> = ({ f, name, at, scale = 1, rot = 0 }) => {
  const bob = Math.sin(f / 12) * 12;
  const r = at.h * 0.75 * scale;
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: at.x - r,
          top: at.y - at.h * 0.5 * scale - r + bob,
          width: r * 2,
          height: r * 2,
          borderRadius: "50%",
          background: "radial-gradient(closest-side, rgba(255,240,180,0.55), rgba(255,240,180,0))",
        }}
      />
      <Sprite name={name} x={at.x} y={at.y + bob} h={at.h} scale={scale} rot={sway(f, 3) + rot} shadow={false} glow={GLOW} />
    </>
  );
};

/** A golden pua: a flat sweet pancake that can flip in the air. */
const Pua: React.FC<{ x: number; y: number; size?: number; flip?: number; rot?: number }> = ({ x, y, size = 90, flip = 0, rot = 0 }) => (
  <div
    style={{
      position: "absolute",
      left: x - size / 2,
      top: y - size / 2,
      width: size,
      height: size,
      borderRadius: "50%",
      background: "radial-gradient(circle at 40% 35%, #FFE08A, #F2A93B 55%, #B8641C)",
      boxShadow: "inset -6px -8px 12px rgba(120,50,0,0.35), 0 6px 10px rgba(40,10,60,0.3)",
      transform: `rotate(${rot}deg) scaleY(${Math.max(0.08, Math.abs(Math.cos(flip * Math.PI)))})`,
    }}
  />
);

const PuaFlip: React.FC<{ f: number; start: number; x: number; y: number }> = ({ f, start, x, y }) => {
  const t = prog(f, start, start + 12);
  if (f < start || t >= 1) return f >= start + 12 ? <Pua x={x} y={y} size={70} /> : null;
  return <Pua x={x + 20 * t} y={y - Math.sin(t * Math.PI) * 220} size={70} flip={t * 2} />;
};

const PuaRain: React.FC<{ f: number; start: number }> = ({ f, start }) => (
  <>
    {Array.from({ length: 16 }, (_, i) => {
      const t0 = start + i * 3;
      if (f < t0) return null;
      const t = f - t0;
      const x = 120 + random(`pr${i}`) * 1680;
      const y = -80 + t * t * 0.9 + t * 6;
      if (y > 1150) return null;
      return <Pua key={i} x={x + Math.sin(t / 5 + i) * 30} y={y} size={70 + random(`ps${i}`) * 30} flip={t / 14} rot={t * 6} />;
    })}
  </>
);

const Tears: React.FC<{ f: number; x: number; y: number }> = ({ f, x, y }) => (
  <>
    {[-1, 1].map((side) =>
      [0, 1, 2].map((k) => {
        const tt = (f + k * 7 + (side > 0 ? 3 : 0)) % 21;
        return (
          <div
            key={`${side}${k}`}
            style={{
              position: "absolute",
              left: x + side * (70 + tt * 7),
              top: y + tt * tt * 0.35 - 10 * Math.sin((tt / 21) * Math.PI),
              width: 26,
              height: 36,
              borderRadius: "50% 50% 50% 50% / 60% 60% 40% 40%",
              background: "linear-gradient(160deg, #e6fbff, #5cc8ff)",
              opacity: 1 - tt / 21,
            }}
          />
        );
      }),
    )}
  </>
);

const RainCloud: React.FC<{ f: number; x: number; y: number; k: number }> = ({ f, x, y, k }) => {
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${k})` }}>
      {[0, 1, 2, 3, 4].map((i) => {
        const tt = (f * 1.4 + i * 9) % 30;
        return (
          <div
            key={i}
            style={{ position: "absolute", left: -70 + i * 35, top: 30 + tt * 4, width: 8, height: 22, borderRadius: 4, background: "#7FC8FF", opacity: 1 - tt / 30 }}
          />
        );
      })}
      <div style={{ position: "relative", width: 220, height: 90, transform: "translate(-110px, -45px)" }}>
        {[
          [0, 30, 90],
          [50, 0, 110],
          [120, 20, 100],
        ].map(([l, t, s], i) => (
          <div key={i} style={{ position: "absolute", left: l, top: t, width: s, height: s, borderRadius: "50%", background: "#8A93B5", boxShadow: "inset -8px -10px 0 rgba(40,40,80,0.25)" }} />
        ))}
      </div>
    </div>
  );
};

const Cup: React.FC<{ x: number; y: number; rot?: number; scale?: number; clip?: string; z?: number }> = ({ x, y, rot = 0, scale = 1, clip, z }) => (
  <Sprite name="cup" x={x} y={y} h={CUP_H} rot={rot} scale={scale} clip={clip} shadow={false} z={z} />
);

const BrokenCup: React.FC<{ t: number; x: number; y: number }> = ({ t, x, y }) => {
  const fly = prog(t, 0, 10, easeOut);
  return (
    <>
      <Cup x={x - 20 - 90 * fly} y={y} rot={-80 * fly} clip="inset(0 50% 0 0)" />
      <Cup x={x + 20 + 90 * fly} y={y} rot={95 * fly} clip="inset(0 0 0 50%)" />
    </>
  );
};

const Taali: React.FC<{ f: number; at: number; x: number; y: number }> = ({ f, at, x, y }) => {
  if (f < at || f > at + 12) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, at, 6, 300)}) rotate(${Math.sin(at) * 12}deg)`, opacity: 1 - prog(f, at + 8, at + 12) }}>
      <Outlined size={96} color="#FFE14D" stroke="#C2185B">
        ताली!
      </Outlined>
    </div>
  );
};

/** Golu's two friends plus the bunny, standing in their slots. */
const Crew: React.FC<{ f: number; dance?: boolean; cups?: "head" | "hands" | "none"; wave?: boolean; enter?: number[]; clap?: boolean }> = ({
  f,
  dance = false,
  cups = "none",
  wave = false,
  enter,
  clap = false,
}) => (
  <>
    {FRIENDS.map((s, i) => {
      const e = enter ? enter[i] : 1;
      const x = s.x + (1 - e) * 900;
      const lift = enter && e < 1 ? Math.sin(e * Math.PI * 2) * 60 : 0;
      const ph = i ? BEAT / 2 : 0;
      const sq = squash(f, dance ? 0.09 : 0.05, ph);
      const y = s.y - s.h * (dance ? 0.13 : 0.04) * hop(f, ph) - Math.abs(lift);
      const name: SpriteName = wave ? "golu_calling" : dance && (onBeat(f + ph) + i) % 2 === 0 ? "golu_jump" : "golu_ref";
      return (
        <React.Fragment key={i}>
          <Sprite name={name} x={x} y={y} h={s.h} hue={s.hue} flip sx={sq.sx} sy={sq.sy} rot={sway(f, dance ? 9 : 5, i * 6)} />
          {cups === "head" ? <Cup x={x} y={y - s.h * 0.93} rot={sway(f, 8, i * 4)} /> : null}
          {cups === "hands" ? <Cup x={x - 10} y={y - s.h * 0.2} scale={0.85} /> : null}
        </React.Fragment>
      );
    })}
    {(() => {
      const e = enter ? enter[2] : 1;
      const x = BUNNY.x + (1 - e) * 700;
      const y = BUNNY.y - BUNNY.h * (dance || clap ? 0.12 : 0.04) * hop(f, 4) - (enter && e < 1 ? Math.abs(Math.sin(e * Math.PI * 2)) * 60 : 0);
      const sq = squash(f, 0.07, 4);
      return (
        <>
          <Sprite name={clap ? "bunny_clap" : "bunny_invite"} x={x} y={y} h={BUNNY.h} sx={sq.sx} sy={sq.sy} rot={Math.sin(f / 4) * 6} />
          {cups === "head" ? <Cup x={x} y={y - BUNNY.h * 0.98} rot={Math.sin(f / 5) * 8} /> : null}
          {cups === "hands" ? <Cup x={x + 10} y={y - BUNNY.h * 0.33} scale={0.8} /> : null}
        </>
      );
    })()}
  </>
);

const Scene: React.FC<{ f: number }> = ({ f }) => {
  const b = Math.floor(f / BAR);
  const lf = f - b * BAR;
  const sq = squash(f, 0.06);
  const golu = (name: SpriteName, extra: Partial<React.ComponentProps<typeof Sprite>> = {}) => (
    <Sprite name={name} x={GOLU.x} y={GOLU.y - 26 * hop(f)} h={GOLU.h} sx={sq.sx} sy={sq.sy} rot={sway(f, 5)} {...extra} />
  );
  const sky = (
    <>
      <Background name="bg_night" zoom={1.06} />
      <Stars f={f} />
    </>
  );

  // ---------- Bar 0: the moon appears over the rooftop ----------
  if (b === 0) {
    const k = pop(lf, 6, 8, 160);
    return (
      <Camera zoom={1.02 + 0.03 * prog(lf, 0, BAR)} cx={960} cy={540}>
        {sky}
        <Sunburst f={f} x={MOON_SOLO.x} y={MOON_SOLO.y - 210} size={900 * k} opacity={0.25} />
        <Moon f={f} name="moon_happy" at={MOON_SOLO} scale={k} />
        <Sparkles f={f} start={6} x={MOON_SOLO.x} y={MOON_SOLO.y - 200} seed="mrise" count={12} radius={320} />
        {golu(lf < 20 ? "golu_ref" : "golu_calling")}
      </Camera>
    );
  }

  // ---------- Bar 1: "chanda mama door ke" ----------
  if (b === 1) {
    const far = 1 - 0.25 * Math.sin(prog(lf, 0, BAR) * Math.PI);
    return (
      <Camera zoom={1.03 + punch(lf, 0, 0.04)} cx={960} cy={540}>
        {sky}
        <Moon f={f} name="moon_happy" at={MOON_SOLO} scale={far} />
        {golu("golu_calling")}
        <Hearts f={f} start={bar(1, 0.5)} x={MOON_SOLO.x} y={MOON_SOLO.y - 250} count={6} seed="mh" />
      </Camera>
    );
  }

  // ---------- Bar 2: "pue pakaayein boor ke" (moon flips pue) ----------
  if (b === 2) {
    const pan = { x: MOON_SOLO.x - MOON_SOLO.h * 0.3, y: MOON_SOLO.y - MOON_SOLO.h * 0.12 };
    return (
      <Camera zoom={1.45 + punch(lf, 15, 0.03) + punch(lf, 30, 0.03) + punch(lf, 45, 0.03)} cx={MOON_SOLO.x - 120} cy={MOON_SOLO.y - 150}>
        {sky}
        <Moon f={f} name="moon_cook" at={MOON_SOLO} />
        {[15, 30, 45].map((s, i) => (
          <React.Fragment key={s}>
            <PuaFlip f={lf} start={s} x={pan.x - 30 + i * 30} y={pan.y} />
            <Sparkles f={f} start={bar(2) + s + 10} x={pan.x} y={pan.y - 40} seed={`pf${i}`} count={5} radius={90} life={16} />
          </React.Fragment>
        ))}
      </Camera>
    );
  }

  // ---------- Bar 3: "aap khaayein thaali mein" ----------
  if (b === 3) {
    const munch = squash(f, 0.08, 3);
    return (
      <Camera zoom={1.05} cx={960} cy={540}>
        {sky}
        <Sprite name="moon_thali" x={MOON_SOLO.x} y={MOON_SOLO.y} h={MOON_SOLO.h} sx={munch.sx} sy={munch.sy} shadow={false} glow={GLOW} />
        {[0.8, 1.8, 2.8].map((m, i) => (
          <Confetti key={i} f={f} start={bar(3, m)} x={MOON_SOLO.x - 40} y={MOON_SOLO.y - 220} count={12} seed={`mc${i}`} power={14} colors={["#F2A93B", "#FFE08A", "#B8641C"]} sizeScale={0.7} life={26} />
        ))}
        {golu("golu_ref", { rot: sway(f, 8) })}
      </Camera>
    );
  }

  // ---------- Bar 4: "munne ko dein pyaali mein" (cup floats down to Golu) ----------
  if (b === 4) {
    const t = prog(lf, 5, 30, easeOut);
    const from = { x: MOON_SOLO.x - 170, y: MOON_SOLO.y - 120 };
    const to = { x: GOLU.x + 10, y: GOLU.y - GOLU.h * 0.3 };
    const got = lf >= 30;
    return (
      <Camera zoom={1.03 + punch(lf, 30, 0.05)} cx={960} cy={540}>
        {sky}
        <Moon f={f} name="moon_happy" at={MOON_SOLO} />
        {!got && lf >= 5 ? (
          <>
            <Cup x={from.x + (to.x - from.x) * t} y={from.y + (to.y - from.y) * t - Math.sin(t * Math.PI) * 220} rot={Math.sin(t * 9) * 12} />
            <Sparkles f={f} start={bar(4) + 5 + Math.floor(t * 10) * 2} x={from.x + (to.x - from.x) * t} y={from.y + (to.y - from.y) * t - Math.sin(t * Math.PI) * 220} seed={`trail${Math.floor(t * 10)}`} count={4} radius={60} life={12} />
          </>
        ) : null}
        {golu(got ? "golu_cup" : "golu_ref", got ? { scale: 1 + 0.08 * (1 - pop(lf, 30, 6, 240)) } : {})}
        <Hearts f={f} start={bar(4) + 30} x={GOLU.x} y={GOLU.y - GOLU.h} count={8} seed="gotcup" />
      </Camera>
    );
  }

  // ---------- Bar 5: "pyaali gayi toot" ----------
  if (b === 5) {
    const slip = bar(5, 0.6);
    const fall = prog(f, slip, CRASH);
    const broke = f >= CRASH;
    const sh = shake(f, CRASH, 22, 12);
    const handY = GOLU.y - GOLU.h * 0.3;
    return (
      <Camera zoom={1.1 + punch(f, CRASH, 0.1, 14)} cx={GOLU.x} cy={760} x={sh.x} y={sh.y} rot={sh.r}>
        {sky}
        <Moon f={f} name="moon_happy" at={MOON_SOLO} />
        {f < slip ? golu("golu_cup") : golu("golu_scared", { rot: Math.sin(f / 2) * 3 })}
        {f >= slip && !broke ? <Cup x={GOLU.x + 10 + 60 * fall} y={handY + (GOLU.y + 15 - handY) * fall * fall} rot={200 * fall} /> : null}
        {broke ? <BrokenCup t={f - CRASH} x={GOLU.x + 70} y={GOLU.y + 15} /> : null}
        <Confetti f={f} start={CRASH} x={GOLU.x + 70} y={GOLU.y - 20} count={30} seed="shards" power={26} colors={CLAY} life={36} />
        <Confetti f={f} start={CRASH} x={GOLU.x + 70} y={GOLU.y - 20} count={30} seed="milk" power={22} colors={MILK} life={30} />
        <Flash f={f} at={CRASH} len={5} />
        {broke ? (
          <div style={{ position: "absolute", left: GOLU.x + 380, top: 420, transform: `translate(-50%, 0) scale(${pop(f, CRASH, 6, 300)}) rotate(-10deg)` }}>
            <Outlined size={170} color="#FFE14D" stroke="#C2185B">
              टूट!
            </Outlined>
          </div>
        ) : null}
      </Camera>
    );
  }

  // ---------- Bar 6: "munna gaya rooth" ----------
  if (b === 6) {
    return (
      <Camera zoom={1.35 + punch(lf, 0, 0.05)} cx={GOLU.x} cy={700}>
        {sky}
        <Sprite name="moon_happy" x={MOON_SOLO.x} y={MOON_SOLO.y} h={MOON_SOLO.h} rot={-12 + sway(f, 3)} shadow={false} glow={GLOW} />
        <BrokenCup t={20} x={GOLU.x + 230} y={GOLU.y + 15} />
        <Sprite name="golu_sad" x={GOLU.x} y={GOLU.y} h={GOLU.h} rot={Math.sin(f / 6) * 2} sx={1 + 0.02 * Math.sin(f / 3)} />
        <Tears f={f} x={GOLU.x - 15} y={GOLU.y - GOLU.h * 0.72} />
        <RainCloud f={f} x={GOLU.x} y={GOLU.y - GOLU.h - 70} k={pop(lf, 4, 8, 200)} />
        <Bubble f={f} start={bar(6, 2.8)} end={bar(6, 3.95)} x={GOLU.x + 300} y={GOLU.y - GOLU.h - 20} text="उहूँ!" />
      </Camera>
    );
  }

  // ---------- Bar 7: "laayenge nayi pyaaliyaan" (friends arrive with cups) ----------
  if (b === 7) {
    const enter = [prog(lf, 3, 18, easeOut), prog(lf, 10, 25, easeOut), prog(lf, 17, 32, easeOut)];
    return (
      <Camera zoom={1.03 + 0.02 * hop(f)} cx={960} cy={540}>
        {sky}
        <Moon f={f} name="moon_happy" at={MOON_TOP} />
        <BrokenCup t={20} x={GOLU.x + 230} y={GOLU.y + 15} />
        <Sprite name="golu_sad" x={GOLU.x} y={GOLU.y} h={GOLU.h} rot={Math.sin(f / 6) * 2} />
        <Crew f={f} cups="head" enter={enter} />
        {[18, 25, 32].map((s, i) => (
          <Sparkles key={s} f={f} start={bar(7) + s} x={i < 2 ? FRIENDS[i].x : BUNNY.x} y={880} seed={`land${i}`} count={6} radius={110} life={18} />
        ))}
      </Camera>
    );
  }

  // ---------- Bar 8: "baja baja ke taaliyaan" ----------
  if (b === 8) {
    const beats = [0, 1, 2, 3, 3.5].map((x) => bar(8, x));
    return (
      <Camera zoom={1.04 + beats.reduce((a, c) => a + punch(f, c, 0.035, 8), 0)} cx={960} cy={540}>
        {sky}
        <Moon f={f} name="moon_happy" at={MOON_TOP} />
        <Sprite name="golu_sad" x={GOLU.x} y={GOLU.y - 10 * hop(f)} h={GOLU.h} rot={sway(f, 4)} />
        <Crew f={f} cups="head" clap dance />
        {beats.map((c, i) => (
          <React.Fragment key={c}>
            <Taali f={f} at={c} x={i % 2 ? 1560 : 1120} y={360} />
            <Sparkles f={f} start={c} x={BUNNY.x} y={BUNNY.y - BUNNY.h * 0.55} seed={`clap${i}`} count={6} radius={100} life={12} />
          </React.Fragment>
        ))}
      </Camera>
    );
  }

  // ---------- Bar 9: "munne ko manaayenge" (a new cup cheers Golu up) ----------
  if (b === 9) {
    const walk = prog(lf, 0, 18, easeOut);
    const give = prog(lf, 18, 24, easeOut);
    const happy = f >= bar(9, 1.6);
    const pink = FRIENDS[0];
    const px = pink.x + (GOLU.x + 300 - pink.x) * walk;
    const headCup = { x: px, y: pink.y - pink.h * 0.93 };
    const hands = { x: GOLU.x + 10, y: GOLU.y - GOLU.h * 0.3 };
    return (
      <Camera zoom={1.08 + punch(f, bar(9, 1.6), 0.06)} cx={800} cy={600}>
        {sky}
        <Moon f={f} name="moon_happy" at={MOON_TOP} />
        <Sprite name="golu_jump" x={FRIENDS[1].x} y={FRIENDS[1].y - 20 * hop(f)} h={FRIENDS[1].h} hue={FRIENDS[1].hue} flip rot={sway(f, 6)} />
        <Sprite name="bunny_clap" x={BUNNY.x} y={BUNNY.y - 30 * hop(f, 4)} h={BUNNY.h} rot={Math.sin(f / 4) * 6} />
        <Sprite name="golu_ref" x={px} y={pink.y - 20 * hop(f)} h={pink.h} hue={pink.hue} flip rot={sway(f, 6)} />
        {!happy ? <Cup x={headCup.x + (hands.x - headCup.x) * give} y={headCup.y + (hands.y - headCup.y) * give - Math.sin(give * Math.PI) * 80} /> : null}
        {happy
          ? golu("golu_cup", { scale: 1 + 0.1 * (1 - pop(f, bar(9, 1.6), 6, 240)) })
          : <Sprite name="golu_sad" x={GOLU.x} y={GOLU.y} h={GOLU.h} rot={Math.sin(f / 6) * 2} />}
        <Hearts f={f} start={bar(9, 1.6)} x={GOLU.x} y={GOLU.y - GOLU.h} count={10} seed="cheer" />
        <Sparkles f={f} start={bar(9, 1.6)} x={GOLU.x} y={GOLU.y - GOLU.h * 0.6} seed="cheers" count={12} radius={260} />
      </Camera>
    );
  }

  // ---------- Bar 10: "hum doodh malaai khaayenge" ----------
  if (b === 10) {
    return (
      <Camera zoom={1.04 + punch(lf, 0, 0.07) + 0.02 * hop(f)} cx={960} cy={540}>
        {sky}
        <Sunburst f={f} x={MOON_TOP.x} y={MOON_TOP.y - 180} size={1300} opacity={0.3} />
        <Moon f={f} name="moon_happy" at={MOON_TOP} />
        <Crew f={f} cups="hands" dance />
        {golu("golu_cup", { y: GOLU.y - 50 * hop(f) })}
        <Confetti f={f} start={bar(10)} x={960} y={300} count={80} seed="milkparty" power={32} life={50} />
        <Hearts f={f} start={bar(10, 1.5)} x={GOLU.x} y={GOLU.y - GOLU.h} count={8} seed="malai" />
      </Camera>
    );
  }

  // ---------- Bars 11-14: sing-along reprise party ----------
  if (b >= 11 && b <= 14) {
    const moon: SpriteName = b === 12 ? "moon_cook" : b === 13 ? "moon_thali" : "moon_happy";
    const golName: SpriteName = b === 14 ? "golu_cup" : onBeat(f) % 2 === 0 ? "golu_jump" : "golu_ref";
    const zoom = b === 13 ? 1.18 : 1.04;
    const cx = b === 13 ? 1000 : 960;
    const p = b === 14 ? [0, 1, 2, 3].reduce((a, k) => a + punch(f, bar(14, k), 0.035, 8), 0) : punch(lf, 0, 0.05);
    return (
      <Camera zoom={zoom + p + 0.02 * hop(f)} cx={cx} cy={560} rot={b === 12 ? Math.sin(f / 20) * 1.2 : 0}>
        {sky}
        <Sunburst f={f} x={MOON_TOP.x} y={MOON_TOP.y - 180} size={1300} opacity={0.22} />
        <Moon f={f} name={moon} at={MOON_TOP} />
        <Crew f={f} dance clap={b === 14} cups={b === 14 ? "hands" : "none"} wave={b === 11 && lf < 30} />
        {golu(golName, { y: GOLU.y - 60 * hop(f) })}
        {b === 12 ? <PuaRain f={lf} start={4} /> : null}
        {b === 13
          ? [0.8, 1.8, 2.8].map((m, i) => (
              <Confetti key={i} f={f} start={bar(13, m)} x={MOON_TOP.x - 30} y={MOON_TOP.y - 190} count={12} seed={`gm${i}`} power={14} colors={["#F2A93B", "#FFE08A"]} sizeScale={0.7} life={24} />
            ))
          : null}
        {b === 14 ? [0, 1, 2, 3].map((k) => <Taali key={k} f={f} at={bar(14, k)} x={k % 2 ? 1560 : 380} y={380} />) : null}
        <Sparkles f={f} start={bar(b, 0.2)} x={960} y={600} seed={`rep${b}`} count={10} radius={600} />
      </Camera>
    );
  }

  // ---------- Bar 15: "tata chanda mama!" ----------
  if (b === 15) {
    return (
      <Camera zoom={1.04} cx={960} cy={540}>
        {sky}
        <Moon f={f} name="moon_happy" at={MOON_TOP} rot={Math.sin(f / 5) * 6} />
        <Crew f={f} wave />
        {golu("golu_calling")}
        <Hearts f={f} start={bar(15, 0.3)} x={MOON_TOP.x} y={MOON_TOP.y - 220} count={10} seed="tata" />
      </Camera>
    );
  }

  // ---------- Bar 16: good night ----------
  const z = prog(lf, 0, BAR, easeOut);
  return (
    <Camera zoom={1.04 + 0.5 * z} cx={MOON_TOP.x} cy={MOON_TOP.y - 160}>
      {sky}
      <Moon f={f} name="moon_happy" at={MOON_TOP} rot={Math.sin(f / 6) * 5} />
      <Crew f={f} wave />
      {golu("golu_calling")}
      <Sparkles f={f} start={bar(16, 1.5)} x={MOON_TOP.x} y={MOON_TOP.y - 180} seed="gn" count={14} radius={300} />
    </Camera>
  );
};

export const ChandaMama: React.FC = () => {
  const f = useBeatClock(song.bpm);
  return (
    <LayoutProvider value={SCREEN}>
      <AbsoluteFill style={{ background: "#1d1450" }}>
        <Scene f={f} />
        <Grade />
        <HookTitle f={f} start={-4} end={bar(1) - 2} text="चंदा मामा दूर के 🌙" sub="Chanda Mama Door Ke" y={40} size={110} />
        <Captions song={song} timing={timing} f={f} y={24} />
        {f >= bar(16, 1) ? (
          <div style={{ position: "absolute", left: 0, right: 0, top: 50, display: "flex", justifyContent: "center", transform: `scale(${pop(f, bar(16, 1), 7, 220)})` }}>
            <Outlined size={130} color="#FFE14D" stroke="#3A1C8C">
              शुभ रात्रि! 🌙
            </Outlined>
          </div>
        ) : null}
        {CUTS.map((c, i) => (
          <BurstWipe key={c} f={f} at={c} variant={i + 3} />
        ))}
        <Audio src={staticFile("audio/chanda-mama.wav")} />
      </AbsoluteFill>
    </LayoutProvider>
  );
};
