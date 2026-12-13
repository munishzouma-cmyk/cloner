import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import songJson from "../songs/ek-mota-haathi.json";
import timing from "../timing/ek-mota-haathi.json";
import { Background, Camera, Grade } from "../components/Stage";
import { Sprite, SpriteName } from "../components/Sprite";
import { Confetti, Dust, Sparkles, Sunburst, Sweat } from "../components/Particles";
import { BurstWipe, CountBadge, Flash } from "../components/Fx";
import { Bubble, Captions, HookTitle, Outlined } from "../components/Text";
import { HangingSpider, SpiderWeb } from "../components/Web";
import { LayoutProvider, PORTRAIT, World, useL } from "../lib/layout";
import { Song } from "../lib/song";
import { BAR, BEAT, bar, easeOut, hop, pop, prog, punch, shake, squash, sway, useBeatClock } from "../lib/timing";

const song = songJson as Song;

/** Golu + four recoloured friends (pink, mint, orange, lilac). */
const HUES = [0, 125, 295, 180, 65];

type Slot = { x: number; y: number; h: number };
const GROUP: Slot[] = [
  { x: 540, y: 1580, h: 600 },
  { x: 225, y: 1450, h: 470 },
  { x: 855, y: 1450, h: 470 },
  { x: 365, y: 1300, h: 360 },
  { x: 715, y: 1300, h: 360 },
];

const COUNT_FRAMES = [0, 11, 23, 34, 45];
const ARRIVALS = [bar(6, 1.5), bar(8, 3.4), bar(10, 3.4), bar(12, 3.4)];
const CUTS = [bar(1), bar(2), bar(7), bar(8), bar(9), bar(10), bar(11), bar(12), bar(13), bar(14), bar(18)];

const WEB = { cx: 540, cy: 1160, r: 470 };

const WIDE = { wide: true, x0: -420, y0: 600 };

const lastBeat = (f: number) => f - (((f % BEAT) + BEAT) % BEAT);

const countAt = (f: number) => {
  if (f < bar(1)) return COUNT_FRAMES.filter((c) => f >= c).length;
  return 1 + ARRIVALS.filter((a) => f >= a).length;
};

const changedAt = (f: number) => {
  const all = [bar(1), ...ARRIVALS].filter((a) => f >= a);
  return all[all.length - 1] ?? 0;
};

/** Draw order: back row first. */
const order = (k: number) => Array.from({ length: k }, (_, i) => i).sort((a, b) => GROUP[a].y - GROUP[b].y);

const Marching: React.FC<{ f: number; k: number; enter?: number; sprite?: SpriteName }> = ({ f, k, enter = 1, sprite = "golu_walk" }) => {
  const off = useL()(-900, -1400);
  return (
  <>
    {order(k).map((i) => {
      const s = GROUP[i];
      const ph = i * 2;
      const sq = squash(f, 0.06, ph);
      return (
        <React.Fragment key={i}>
          <Dust f={f} start={lastBeat(f + ph)} x={s.x - 40 + (1 - enter) * off} y={s.y} seed={`d${i}${lastBeat(f)}`} count={5} />
          <Sprite
            name={sprite}
            x={s.x + (1 - enter) * off}
            y={s.y - s.h * 0.05 * hop(f, ph)}
            h={s.h}
            hue={HUES[i]}
            rot={sway(f, 6, ph * 3)}
            sx={sq.sx}
            sy={sq.sy}
          />
        </React.Fragment>
      );
    })}
  </>
  );
};

const Stuck: React.FC<{ f: number; k: number; tremble?: number; lean?: number }> = ({ f, k, tremble = 1, lean = 0 }) => (
  <>
    {order(k).map((i) => {
      const s = GROUP[i];
      const name: SpriteName = i % 2 === 0 ? "golu_scared" : "golu_calling";
      return (
        <Sprite
          key={i}
          name={name}
          x={s.x + Math.sin(f * 1.4 + i) * 5 * tremble}
          y={s.y}
          h={s.h}
          hue={HUES[i]}
          flip={i % 2 === 1 && s.x > 540}
          rot={Math.sin(f / 3 + i) * 3 * tremble + lean * (s.x < 540 ? 1 : -1)}
        />
      );
    })}
  </>
);

const Arrival: React.FC<{ f: number; idx: number; at: number }> = ({ f, idx, at }) => {
  const s = GROUP[idx];
  const from = useL()(700, 1100);
  const t = prog(f, at - 11, at, easeOut);
  if (f < at - 11) return null;
  const land = pop(f, at, 6, 260);
  return (
    <>
      <Sprite
        name="golu_jump"
        x={s.x + (1 - t) * from}
        y={s.y - Math.sin(t * Math.PI) * 220}
        h={s.h}
        hue={HUES[idx]}
        rot={(1 - t) * -25}
        sx={f >= at ? 1 + 0.18 * (1 - land) : 1}
        sy={f >= at ? 1 - 0.18 * (1 - land) : 1}
        z={5}
      />
      <Sparkles f={f} start={at} x={s.x} y={s.y - s.h * 0.5} seed={`arr${idx}`} />
      <Confetti f={f} start={at} x={s.x} y={s.y - s.h * 0.6} count={45} seed={`ac${idx}`} power={26} />
    </>
  );
};

const Scene: React.FC<{ f: number }> = ({ f }) => {
  const b = Math.floor(f / BAR);
  const lf = f - b * BAR;
  const pick = useL();
  const spider = pick({ x: 170, y: 540 }, { x: -150, y: 820 });
  const offL = pick(-250, -650);
  const bubbleY = pick(860, 930);

  // ---------- Bar 0: counting hook ----------
  if (b === 0) {
    const n = countAt(f);
    const cam = 1.04 + punch(f, COUNT_FRAMES[n - 1] ?? 0, 0.05, 10);
    return (
      <Camera zoom={cam} cy={1300}>
        <Background name="bg_jungle" zoom={1.1} />
        <Sunburst f={f} x={540} y={760} size={1300} opacity={0.35} />
        {order(5).map((i) => {
          const s = GROUP[i];
          const k = pop(f, COUNT_FRAMES[i] - 4, 7, 220);
          const sq = squash(f, 0.05, i * 2);
          return (
            <Sprite
              key={i}
              name={i === 0 ? "golu_ref" : "golu_jump"}
              x={s.x}
              y={s.y - s.h * 0.04 * hop(f, i * 2)}
              h={s.h}
              hue={HUES[i]}
              scale={k}
              sx={sq.sx}
              sy={sq.sy}
              rot={sway(f, 4, i * 5)}
            />
          );
        })}
        {COUNT_FRAMES.map((c, i) => (
          <Sparkles key={i} f={f} start={c} x={GROUP[i].x} y={GROUP[i].y - GROUP[i].h * 0.7} seed={`cs${i}`} count={6} radius={140} life={20} />
        ))}
        <div
          style={{
            position: "absolute",
            ...pick<React.CSSProperties>({ left: 0, right: 0, top: 520 }, { left: -400, width: 440, top: 700 }),
            display: "flex",
            justifyContent: "center",
            transform: `scale(${pop(f, COUNT_FRAMES[n - 1] - 1, 6, 300)}) rotate(${Math.sin(f / 3) * 6}deg)`,
          }}
        >
          <Outlined size={300} color={["#FFE14D", "#FF9BD2", "#7CF2FF", "#FFB74D", "#C6A6FF"][n - 1]} stroke="#2a1660">
            {n}
          </Outlined>
        </div>
      </Camera>
    );
  }

  // ---------- Bar 1: Golu struts in ----------
  if (b === 1) {
    const t = prog(lf, 0, 36, easeOut);
    const sq = squash(f, 0.07);
    return (
      <Camera zoom={1.02 + 0.04 * prog(lf, 0, BAR)}>
        <Background name="bg_jungle" zoom={1.14} x={-50 * prog(lf, 0, BAR)} />
        <Dust f={f} start={lastBeat(f)} x={offL + (540 - offL) * t - 40} y={1580} seed={`w${lastBeat(f)}`} />
        <Sprite name="golu_walk" x={offL + (540 - offL) * t} y={1580 - 34 * hop(f)} h={640} rot={sway(f, 7)} sx={sq.sx} sy={sq.sy} />
      </Camera>
    );
  }

  // ---------- Bar 2: walks into the web, spider drops ----------
  if (b === 2) {
    const hit = 30;
    const t = prog(lf, 0, hit, easeOut);
    const impact = lf >= hit ? pop(lf, hit, 4, 200) : 0;
    const k = lf >= hit ? Math.exp(-(lf - hit) / 6) : 0;
    const sh = shake(lf, hit, 16);
    return (
      <Camera zoom={1.03 + punch(lf, hit, 0.06)} x={sh.x} y={sh.y} rot={sh.r}>
        <Background name="bg_clearing" zoom={1.08} />
        {lf < hit ? (
          <Sprite name="golu_walk" x={offL + (540 - offL) * t} y={1580 - 34 * hop(f)} h={640} rot={sway(f, 7)} />
        ) : (
          <Sprite name="golu_scared" x={540} y={1580} h={640} sx={1 + 0.2 * k} sy={1 - 0.16 * k} rot={Math.sin(lf) * 3} />
        )}
        <SpiderWeb f={f} {...WEB} bulge={0.6 * impact} push={{ x: 540, y: 1250 }} />
        <HangingSpider f={f} x={spider.x} y={spider.y} h={200} drop={pop(lf, 37, 10, 120)} />
      </Camera>
    );
  }

  // ---------- Bar 3: "jaal ko dekha, dekh ke dara" close-up panic ----------
  if (b === 3) {
    const zin = prog(lf, 0, 6, easeOut) * (1 - prog(lf, 44, 56, easeOut));
    const sh = shake(lf, 22, 10, 22);
    return (
      <Camera zoom={1 + 0.8 * zin} cx={540} cy={1020} x={sh.x} y={sh.y} rot={sh.r}>
        <Background name="bg_clearing" zoom={1.08} />
        <Sprite name="golu_scared" x={540 + Math.sin(f * 1.6) * 6} y={1580} h={640} rot={Math.sin(f / 2) * 3} />
        <Sweat f={f} start={bar(3, 0.1)} x={540} y={880} />
        <SpiderWeb f={f} {...WEB} bulge={0.6} push={{ x: 540, y: 1250 }} />
        <HangingSpider f={f} x={spider.x} y={spider.y} h={200} />
        <div style={{ position: "absolute", left: pick(690, 760), top: pick(700, 880), transform: `scale(${pop(lf, 3, 6, 300)}) rotate(12deg)` }}>
          <Outlined size={170} color="#FF3D6E" stroke="#fff">
            !!
          </Outlined>
        </div>
      </Camera>
    );
  }

  // ---------- Bars 4-6: calls a friend, "idhar aa!" x3 ----------
  if (b >= 4 && b <= 6) {
    const L = f - bar(4);
    const peek = prog(L, 12, 24, easeOut);
    const run = prog(f, bar(6, 0.25), ARRIVALS[0], easeOut);
    const fx = pick(1250, 1650) - pick(290, 690) * peek - (960 - GROUP[2].x) * run;
    const camT = f >= bar(5) && f < bar(5, 2) ? 1 : f >= bar(5, 2) && f < bar(6) ? 2 : 0;
    const zoom = camT === 0 ? 1.02 : 1.22;
    const cx = camT === 1 ? 420 : camT === 2 ? 900 : 540;
    const p = punch(f, bar(5), 0.08) + punch(f, bar(5, 2), 0.08) + punch(f, bar(6), 0.08);
    const arrived = f >= ARRIVALS[0];
    const sq = squash(f, 0.05);
    return (
      <Camera zoom={zoom + p} cx={cx} cy={1150}>
        <Background name="bg_clearing" zoom={1.08} />
        <Sprite name="golu_calling" x={480} y={1580} h={620} rot={sway(f, 5)} sx={sq.sx} sy={sq.sy} />
        <SpiderWeb f={f} {...WEB} bulge={0.55 + 0.08 * Math.sin(f / 4)} push={{ x: 500, y: 1250 }} />
        {!arrived ? (
          <Sprite
            name="golu_ref"
            x={fx}
            y={1500 - (run > 0 ? Math.sin(run * Math.PI) * 120 : 26 * hop(f))}
            h={470}
            hue={HUES[1]}
            rot={run > 0 ? -12 : Math.sin(f / 5) * 8}
          />
        ) : (
          <Sprite name="golu_jump" x={GROUP[2].x} y={1500 - 30 * hop(f)} h={470} hue={HUES[1]} rot={sway(f, 5)} />
        )}
        <Sparkles f={f} start={bar(4, 0.75)} x={1000} y={1200} seed="peek" count={6} radius={150} />
        <Sparkles f={f} start={ARRIVALS[0]} x={GROUP[2].x} y={1250} seed="arr0" />
        <Confetti f={f} start={ARRIVALS[0]} x={GROUP[2].x} y={1200} count={50} seed="arr0c" power={28} />
        <HangingSpider f={f} x={spider.x} y={spider.y} h={200} />
        <Bubble f={f} start={bar(4, 3)} end={bar(5, 1.9)} x={330} y={bubbleY} text="इधर आ!" />
        <Bubble f={f} start={bar(5, 2)} end={bar(5, 3.9)} x={330} y={bubbleY} text="इधर आ!" />
        <Bubble f={f} start={bar(6)} end={bar(6, 3.5)} x={330} y={bubbleY} text="इधर आ!" />
      </Camera>
    );
  }

  // ---------- Bars 7-12: counting montage ----------
  if (b >= 7 && b <= 12) {
    const k = 2 + Math.floor((b - 7) / 2);
    if ((b - 7) % 2 === 0) {
      return (
        <Camera zoom={1.03 + punch(lf, 0, 0.05) + 0.02 * hop(f)}>
          <Background name="bg_jungle" zoom={1.16} x={60 - 120 * prog(lf, 0, BAR)} />
          <Marching f={f} k={k} />
        </Camera>
      );
    }
    const hitAt = Math.round(BEAT * 0.5);
    const impact = lf >= hitAt ? pop(lf, hitAt, 4, 200) : 0;
    const sh = shake(lf, hitAt, 12);
    const arriveAt = ARRIVALS[k - 1];
    return (
      <Camera zoom={1.03 + punch(lf, hitAt, 0.06)} x={sh.x} y={sh.y} rot={sh.r}>
        <Background name="bg_clearing" zoom={1.08} />
        <Stuck f={f} k={k} />
        <SpiderWeb f={f} {...WEB} bulge={(0.5 + 0.07 * k) * impact} push={{ x: 540, y: 1300 }} />
        <HangingSpider f={f} x={spider.x} y={spider.y} h={200} />
        <Bubble f={f} start={bar(b, 2.6)} end={bar(b, 3.9)} x={330} y={bubbleY} text="इधर आ!" />
        <Arrival f={f} idx={k} at={arriveAt} />
      </Camera>
    );
  }

  // ---------- Bar 13: five-elephant parade ----------
  if (b === 13) {
    return (
      <Camera zoom={1.03 + punch(lf, 0, 0.07) + 0.025 * hop(f)}>
        <Background name="bg_jungle" zoom={1.16} x={60 - 120 * prog(lf, 0, BAR)} />
        <Sunburst f={f} x={540} y={900} size={1500} opacity={0.25} />
        <Marching f={f} k={5} />
      </Camera>
    );
  }

  // ---------- Bars 14-15: all five stuck, then they break the web ----------
  if (b === 14 || b === 15) {
    const L = f - bar(14);
    const hit = 15;
    const enter = prog(L, 0, hit, easeOut);
    const snap = bar(15, 3);
    const strain = prog(f, bar(15), snap);
    const impact = L >= hit ? pop(L, hit, 4, 180) : 0;
    const sh1 = shake(L, hit, 18);
    const sh2 = shake(f, snap, 30, 16);
    const strainShake = f < snap ? Math.sin(f * 2.1) * 8 * strain : 0;
    const snapped = f >= snap;
    return (
      <Camera
        zoom={1.03 + punch(L, hit, 0.07) + punch(f, snap, 0.14, 16) + 0.05 * strain * (snapped ? 0 : 1)}
        x={sh1.x + sh2.x + strainShake}
        y={sh1.y + sh2.y}
        rot={sh1.r + sh2.r}
      >
        <Background name="bg_clearing" zoom={1.08} />
        {L < hit ? (
          <Marching f={f} k={5} enter={enter} />
        ) : snapped ? (
          order(5).map((i) => {
            const s = GROUP[i];
            const up = pop(f, snap + i, 6, 160);
            return (
              <Sprite key={i} name="golu_jump" x={s.x} y={s.y - 160 * Math.sin(Math.min(1, (f - snap) / 18) * Math.PI)} h={s.h} hue={HUES[i]} scale={0.9 + 0.1 * up} rot={sway(f, 8, i * 4)} />
            );
          })
        ) : (
          <Stuck f={f} k={5} tremble={1 + 2 * strain} lean={10 * strain} />
        )}
        <SpiderWeb
          f={f}
          {...WEB}
          r={WEB.r + 40}
          bulge={(0.95 + 0.6 * strain) * impact + 0.08 * Math.sin(f / 2) * strain}
          push={{ x: 540, y: 1320 }}
          snapAt={snap}
        />
        <HangingSpider f={f} x={spider.x} y={spider.y - (snapped ? 70 : 0)} h={200} />
        <Confetti f={f} start={snap} x={540} y={1100} count={110} seed="snap" power={42} life={60} />
        <Sparkles f={f} start={snap} x={540} y={1000} count={14} seed="snaps" radius={420} />
        <Flash f={f} at={snap} len={7} />
        {f >= snap ? (
          <div style={{ position: "absolute", ...pick<React.CSSProperties>({ left: 0, right: 0, top: 640 }, { left: 1060, width: 460, top: 760 }), display: "flex", justifyContent: "center", transform: `scale(${pop(f, snap, 6, 280)}) rotate(-8deg)` }}>
            <Outlined size={190} color="#FFE14D" stroke="#C2185B">
              टूटा!
            </Outlined>
          </div>
        ) : null}
      </Camera>
    );
  }

  // ---------- Bars 16-17: "tod diya!" dance party ----------
  if (b === 16 || b === 17) {
    const p = punch(f, bar(16), 0.1) + punch(f, bar(16, 2), 0.1) + punch(f, bar(17), 0.1);
    return (
      <Camera zoom={1.04 + p + 0.03 * hop(f)}>
        <Background name="bg_clearing" zoom={1.08} />
        <Sunburst f={f} x={540} y={1000} size={1700} opacity={0.4} />
        {order(5).map((i) => {
          const s = GROUP[i];
          const ph = i % 2 === 0 ? 0 : BEAT / 2;
          const sq = squash(f, 0.1, ph);
          return (
            <Sprite
              key={i}
              name={i === 0 ? "golu_jump" : (Math.floor((f + ph) / BEAT) + i) % 2 === 0 ? "golu_jump" : "golu_ref"}
              x={s.x + Math.sin((f + i * 7) / 9) * 14}
              y={s.y - s.h * 0.16 * hop(f, ph)}
              h={s.h}
              hue={HUES[i]}
              sx={sq.sx}
              sy={sq.sy}
              rot={sway(f, 10, i * 6)}
            />
          );
        })}
        <Confetti f={f} start={bar(16)} x={540} y={700} count={70} seed="t1" power={30} />
        <Confetti f={f} start={bar(16, 2)} x={300} y={800} count={60} seed="t2" power={30} />
        <Confetti f={f} start={bar(17)} x={780} y={800} count={60} seed="t3" power={30} />
        <Sparkles f={f} start={bar(17, 2)} x={540} y={1050} count={14} seed="t4" radius={420} />
        <HangingSpider f={f} x={spider.x} y={spider.y - 40} h={200} />
      </Camera>
    );
  }

  // ---------- Bar 18: friends whoosh away, Golu pops out -> loops to frame 0 ----------
  const leaveL = prog(f, bar(18), bar(18, 0.6), easeOut);
  const leaveR = prog(f, bar(18, 1), bar(18, 1.6), easeOut);
  const jump = f >= bar(18, 2.5) ? Math.sin(prog(f, bar(18, 2.5), bar(18, 3.4)) * Math.PI) : 0;
  const out = 1 - prog(f, bar(18, 3.55), bar(18, 3.98), easeOut);
  const sq = squash(f, 0.06);
  return (
    <Camera zoom={1.04}>
      <Background name="bg_jungle" zoom={1.1} />
      {[3, 4, 1, 2].map((i) => {
        const s = GROUP[i];
        const t = i === 1 || i === 3 ? leaveL : leaveR;
        const dir = s.x < 540 ? -1 : 1;
        return (
          <Sprite key={i} name="golu_jump" x={s.x + dir * pick(1000, 1400) * t} y={s.y - 200 * Math.sin(t * Math.PI)} h={s.h} hue={HUES[i]} rot={dir * 30 * t} />
        );
      })}
      <Sprite name="golu_ref" x={540} y={1580 - 260 * jump - 20 * hop(f)} h={600} scale={out} sx={sq.sx} sy={sq.sy} rot={sway(f, 4)} />
    </Camera>
  );
};

export const EkMotaHaathi: React.FC<{ wide?: boolean }> = ({ wide = false }) => {
  const f = useBeatClock(song.bpm);
  const n = countAt(f);
  return (
    <LayoutProvider value={wide ? WIDE : PORTRAIT}>
      <AbsoluteFill style={{ background: "#7fd4ff" }}>
        <World>
          <Scene f={f} />
        </World>
        <Grade />
        <HookTitle f={f} start={-4} end={bar(1) - 2} text="कितने हाथी? 🐘" sub="Count with me!" y={wide ? 40 : 170} />
        <Captions song={song} timing={timing} f={f} y={wide ? 24 : 230} />
        {f >= bar(1) && f < bar(18) ? <CountBadge f={f} n={n} changedAt={changedAt(f)} {...(wide ? { x: 1790, y: 150 } : {})} /> : null}
        {CUTS.map((c, i) => (
          <BurstWipe key={c} f={f} at={c} variant={i} />
        ))}
        <Audio src={staticFile("audio/ek-mota-haathi.wav")} />
      </AbsoluteFill>
    </LayoutProvider>
  );
};
