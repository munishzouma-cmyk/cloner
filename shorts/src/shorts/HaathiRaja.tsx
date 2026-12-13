import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import songJson from "../songs/haathi-raja.json";
import timing from "../timing/haathi-raja.json";
import { Background, Camera, Grade } from "../components/Stage";
import { Sprite } from "../components/Sprite";
import { Confetti, DizzyStars, Dust, Hearts, Sparkles, Sunburst } from "../components/Particles";
import { BurstWipe, Rewind } from "../components/Fx";
import { Captions, HookTitle, Outlined } from "../components/Text";
import { LayoutProvider, PORTRAIT, World, useL } from "../lib/layout";
import { Song } from "../lib/song";
import { BAR, BEAT, bar, easeOut, hop, pop, prog, punch, shake, squash, sway, useBeatClock } from "../lib/timing";

const song = songJson as Song;

const CHAIR = { x: 540, y: 1660, h: 540 };
const SEAT_Y = CHAIR.y - CHAIR.h * 0.46;
const WOOD = ["#C0392B", "#E74C3C", "#F4D03F", "#A0522D", "#16A085"];
const CRUMBS = ["#F5B041", "#DC7633", "#F8C471", "#FAD7A0"];

const CUTS = [bar(1), bar(5), bar(7), bar(9)];
const WIDE = { wide: true, x0: -420, y0: 690 };

const lastBeat = (f: number) => f - (((f % BEAT) + BEAT) % BEAT);

/** The chair-breaking gag as a pure function of local time `t`, so it can also play in reverse. */
const Crash: React.FC<{ t: number; golu?: boolean }> = ({ t, golu = true }) => {
  const pick = useL();
  const fly = prog(t, 0, 16, easeOut);
  const fall = prog(t, 0, 6);
  const land = t >= 6 ? pop(t, 6, 5, 220) : 0;
  const k = t >= 6 ? Math.exp(-(t - 6) / 5) : 0;
  return (
    <>
      <Dust f={t} start={5} x={CHAIR.x} y={CHAIR.y + 10} count={11} seed="crash" life={28} />
      <Sprite
        name="chair"
        x={CHAIR.x - 30 - 300 * fly}
        y={CHAIR.y + 40 * fly}
        h={CHAIR.h}
        rot={-55 * fly}
        clip="inset(0 50% 0 0)"
        opacity={1 - prog(t, 18, 28)}
        shadow={false}
      />
      <Sprite
        name="chair"
        x={CHAIR.x + 30 + 300 * fly}
        y={CHAIR.y + 40 * fly}
        h={CHAIR.h}
        rot={60 * fly}
        clip="inset(0 0 0 50%)"
        opacity={1 - prog(t, 18, 28)}
        shadow={false}
      />
      {golu ? (
        <Sprite
          name="golu_fall"
          x={CHAIR.x}
          y={SEAT_Y + 40 + (CHAIR.y - SEAT_Y + 20) * fall}
          h={600}
          sx={1 + 0.22 * k}
          sy={1 - 0.2 * k * (land > 0 ? 1 : 0)}
          rot={Math.sin(t / 3) * 4}
        />
      ) : null}
      <Confetti f={t} start={0} x={CHAIR.x} y={SEAT_Y + 60} count={40} seed="wood" power={30} colors={WOOD} life={40} />
      <DizzyStars f={t} start={7} x={CHAIR.x} y={CHAIR.y - 560} life={200} />
      {t >= 1 && t < 26 ? (
        <div
          style={{
            position: "absolute",
            ...pick<React.CSSProperties>({ left: 0, right: 0, top: 700 }, { left: -320, width: 720, top: 960 }),
            display: "flex",
            justifyContent: "center",
            transform: `scale(${pop(t, 1, 6, 300)}) rotate(-10deg)`,
            opacity: 1 - prog(t, 20, 26),
          }}
        >
          <Outlined size={200} color="#FFE14D" stroke="#C2185B">
            धड़ाम!
          </Outlined>
        </div>
      ) : null}
    </>
  );
};

/** Hairline cracks that spread across the chair as it complains. */
const Cracks: React.FC<{ amount: number }> = ({ amount }) => {
  if (amount <= 0) return null;
  const top = CHAIR.y - CHAIR.h;
  const paths = [
    "M 500 0 L 470 60 L 505 120 L 460 190 L 490 250",
    "M 590 150 L 620 210 L 585 270 L 630 340",
    "M 470 300 L 440 360 L 480 410 L 445 470",
    "M 600 330 L 640 400 L 600 470 L 650 530",
  ];
  return (
    <svg width={1080} height={CHAIR.h} viewBox={`0 0 1080 ${CHAIR.h}`} style={{ position: "absolute", left: 0, top }}>
      {paths.map((d, i) => {
        const a = Math.max(0, Math.min(1, amount * paths.length - i));
        return (
          <path
            key={i}
            d={d}
            stroke="#2b1200"
            strokeWidth={7}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray="1"
            strokeDashoffset={1 - a}
          />
        );
      })}
    </svg>
  );
};

const Spotlight: React.FC<{ on: number }> = ({ on }) =>
  on > 0 ? (
    <div
      style={{
        position: "absolute",
        left: -1000,
        top: -1000,
        width: 3080,
        height: 3920,
        background: "radial-gradient(ellipse 420px 620px at 1540px 2420px, rgba(255,250,210,0.0) 40%, rgba(20,0,40,0.45) 100%)",
        opacity: on,
      }}
    />
  ) : null;

const Scene: React.FC<{ f: number }> = ({ f }) => {
  const b = Math.floor(f / BAR);
  const lf = f - b * BAR;
  const pick = useL();
  const offL = pick(-250, -650);
  const slideIn = pick(700, 1100);

  // ---------- Bar 0: flash-forward crash, then rewind ----------
  if (b === 0) {
    const t = lf < 30 ? lf : Math.max(0, 30 - (lf - 30) * 1.3);
    const sh = shake(t, 0, 26, 14);
    return (
      <Camera zoom={1.06 + punch(t, 0, 0.12, 14)} x={sh.x} y={sh.y} rot={sh.r} cy={1300}>
        <Background name="bg_room" zoom={1.06} />
        <Sprite name="bunny_invite" x={900} y={1680 - 50 * hop(t)} h={520} rot={Math.sin(t / 2) * 9} />
        <Crash t={t} />
      </Camera>
    );
  }

  // ---------- Bar 1: the king struts in ----------
  if (b === 1) {
    const t = prog(lf, 0, 40, easeOut);
    const sq = squash(f, 0.07);
    const x = offL + (440 - offL) * t;
    return (
      <Camera zoom={1.03 + 0.03 * prog(lf, 0, BAR)}>
        <Background name="bg_village" zoom={1.12} x={-40 * prog(lf, 0, BAR)} />
        <Dust f={f} start={lastBeat(f)} x={x - 40} y={1640} seed={`k${lastBeat(f)}`} />
        <Sprite name="golu_king" x={x} y={1640 - 34 * hop(f)} h={680} rot={sway(f, 7)} sx={sq.sx} sy={sq.sy} />
        <Sparkles f={f} start={bar(1, 0.3)} x={x + 40} y={1000} seed="crown" count={7} radius={130} />
      </Camera>
    );
  }

  // ---------- Bar 2: close-up trunk swing ----------
  if (b === 2) {
    const sq = squash(f, 0.06);
    return (
      <Camera zoom={1.42 + punch(lf, 7, 0.04) + punch(lf, 22, 0.04) + punch(lf, 37, 0.04)} cx={440} cy={1150}>
        <Background name="bg_village" zoom={1.12} x={-40} />
        <Sprite name="golu_king" x={440} y={1640 - 26 * hop(f)} h={680} rot={sway(f, 13)} sx={sq.sx} sy={sq.sy} />
        <Sparkles f={f} start={bar(2, 2)} x={480} y={980} seed="crown2" count={6} radius={120} />
      </Camera>
    );
  }

  // ---------- Bars 3-4: bunny peeks out of the door and hops over ----------
  if (b === 3 || b === 4) {
    const L = f - bar(3);
    const peek = pop(L, 30, 8, 200);
    const hopOut = prog(L, 75, 105, easeOut);
    const from = pick({ x: 700, y: 1170, h: 360 }, { x: 1150, y: 1560, h: 380 });
    const bx = from.x + (820 - from.x) * hopOut;
    const by = from.y + (1590 - from.y) * hopOut - Math.sin(hopOut * Math.PI) * 160;
    const bh = from.h + (540 - from.h) * hopOut;
    const sq = squash(f, 0.06);
    const gx = 440 - 140 * prog(L, 0, 50, easeOut);
    return (
      <Camera zoom={1.03 + 0.02 * hop(f)}>
        <Background name="bg_village" zoom={1.12} x={-40} />
        <Sprite name="bunny_invite" x={bx} y={by} h={bh} scale={peek} rot={Math.sin(f / 4) * 6} />
        <Dust f={f} start={lastBeat(f)} x={gx - 40} y={1660} seed={`g${lastBeat(f)}`} />
        <Sprite name="golu_king" x={gx} y={1660 - 30 * hop(f)} h={640} rot={sway(f, 7)} sx={sq.sx} sy={sq.sy} />
        <Sparkles f={f} start={bar(3, 2)} x={700} y={1000} seed="peek" count={7} radius={140} />
      </Camera>
    );
  }

  // ---------- Bar 5: "mere ghar bhi aao na" bunny close-up ----------
  if (b === 5) {
    return (
      <Camera zoom={1.22 + punch(lf, 0, 0.06)} cx={760} cy={1250}>
        <Background name="bg_village" zoom={1.12} x={-40} />
        <Sprite name="bunny_invite" x={780} y={1640 - 20 * hop(f)} h={760} rot={Math.sin(f / 5) * 5} />
        <Hearts f={f} start={bar(5, 0.3)} x={760} y={1000} count={9} />
        <Sparkles f={f} start={bar(5, 0.5)} x={760} y={1150} seed="inv" count={9} radius={300} />
      </Camera>
    );
  }

  // ---------- Bar 6: halwa puri hero shot ----------
  if (b === 6) {
    const k = pop(lf, -1, 7, 220);
    const sqg = squash(f, 0.1);
    return (
      <Camera zoom={1.03 + punch(lf, 0, 0.08)}>
        <Background name="bg_village" zoom={1.12} x={-40} blur={3} />
        <Sunburst f={f} x={540} y={1150} size={1500} opacity={0.55} />
        <Sprite name="golu_king" x={230} y={1700 - 60 * hop(f)} h={560} rot={sway(f, 10)} sx={sqg.sx} sy={sqg.sy} />
        <Sprite name="bunny_invite" x={880} y={1700 - 30 * hop(f, 7)} h={500} rot={Math.sin(f / 4) * 6} />
        <Sprite name="halwa_puri" x={540} y={1430 - 20 * Math.sin(f / 6)} h={520} scale={k} rot={Math.sin(f / 8) * 4} />
        <Sparkles f={f} start={bar(6)} x={540} y={1150} seed="food" count={12} radius={380} />
        <Hearts f={f} start={bar(6, 1)} x={230} y={1100} count={7} seed="gh" />
      </Camera>
    );
  }

  // ---------- Bar 7: welcome inside ----------
  if (b === 7) {
    const t = prog(lf, 0, 34, easeOut);
    const sq = squash(f, 0.07);
    return (
      <Camera zoom={1.03 + 0.03 * prog(lf, 0, BAR)}>
        <Background name="bg_room" zoom={1.06} />
        <Sprite name="bunny_invite" x={820} y={1660 - 24 * hop(f, 7)} h={580} rot={Math.sin(f / 4) * 6} />
        <Dust f={f} start={lastBeat(f)} x={offL + (350 - offL) * t - 40} y={1680} seed={`r${lastBeat(f)}`} />
        <Sprite name="golu_king" x={offL + (350 - offL) * t} y={1680 - 34 * hop(f)} h={640} rot={sway(f, 7)} sx={sq.sx} sy={sq.sy} />
        <Sparkles f={f} start={bar(7)} x={820} y={1200} seed="welcome" count={8} radius={220} />
      </Camera>
    );
  }

  // ---------- Bar 8: nom nom nom ----------
  if (b === 8) {
    const munches = [0.5, 1.5, 2.5, 3.5].map((m) => bar(8, m));
    const sq = squash(f, 0.08, 7);
    return (
      <Camera zoom={1.1 + munches.reduce((a, m) => a + punch(f, m, 0.035, 8), 0)} cx={480} cy={1300}>
        <Background name="bg_room" zoom={1.06} />
        <Sprite name="bunny_invite" x={860} y={1680 - 40 * hop(f)} h={520} rot={Math.sin(f / 3) * 7} />
        <Sprite name="golu_eat" x={470} y={1690} h={640} sx={sq.sx} sy={sq.sy} rot={Math.sin(f / 6) * 3} />
        <Sprite name="halwa_puri" x={300} y={1760} h={250} />
        {munches.map((m, i) => (
          <Confetti key={i} f={f} start={m} x={520} y={1300} count={14} seed={`cr${i}`} power={16} colors={CRUMBS} sizeScale={0.7} life={30} />
        ))}
        <Hearts f={f} start={bar(8, 0.5)} x={470} y={1050} count={8} seed="eat" />
      </Camera>
    );
  }

  // ---------- Bar 9: a tiny chair appears ----------
  if (b === 9) {
    const slide = prog(lf, 3, 16, easeOut);
    const wob = lf >= 16 ? Math.sin((lf - 16) / 1.6) * 8 * Math.exp(-(lf - 16) / 10) : 0;
    const zoom = 1.03 + 0.12 * prog(lf, 30, BAR, easeOut);
    return (
      <Camera zoom={zoom} cy={1400}>
        <Background name="bg_room" zoom={1.06} />
        <Spotlight on={prog(lf, 16, 26)} />
        <Sprite name="golu_king" x={220} y={1680 - 20 * hop(f)} h={620} rot={sway(f, 5)} />
        <Sprite name="bunny_invite" x={900} y={1680 - 20 * hop(f, 7)} h={520} rot={Math.sin(f / 4) * 6} />
        <Sprite name="chair" x={CHAIR.x + slideIn * (1 - slide)} y={CHAIR.y} h={CHAIR.h} rot={wob} />
        <Sparkles f={f} start={bar(9, 1)} x={CHAIR.x} y={CHAIR.y - 300} seed="chair" count={8} radius={220} />
      </Camera>
    );
  }

  // ---------- Bars 10-11: "kursi boli chatar patar!" ----------
  if (b === 10 || b === 11) {
    const L = f - bar(10);
    const jumpT = prog(L, 0, 10);
    const sat = L >= 10;
    const creaks = [bar(10, 2), bar(10, 3), bar(11), bar(11, 1), bar(11, 2), bar(11, 3)];
    let wob = 0;
    creaks.forEach((c, i) => {
      if (f >= c) wob += Math.sin((f - c) / 1.4) * (4 + i * 2.2) * Math.exp(-(f - c) / 9);
    });
    const landK = sat ? Math.exp(-(L - 10) / 5) : 0;
    const tension = prog(f, bar(10, 2), bar(12));
    const sh = shake(f, creaks[creaks.length - 1], 8, 10);
    return (
      <Camera zoom={1.08 + 0.14 * tension + punch(L, 10, 0.06)} cy={1400} x={sh.x + Math.sin(f * 2.3) * 6 * tension} y={sh.y}>
        <Background name="bg_room" zoom={1.06} />
        <Spotlight on={1} />
        <Sprite name="bunny_invite" x={900} y={1680 - 20 * hop(f, 7)} h={520} rot={Math.sin(f / 4) * 6} />
        <div style={{ position: "absolute", inset: 0, transformOrigin: `${CHAIR.x}px ${CHAIR.y}px`, transform: `rotate(${wob}deg)` }}>
          <Sprite name="chair" x={CHAIR.x} y={CHAIR.y} h={CHAIR.h} sy={1 - 0.12 * landK - 0.05 * tension} sx={1 + 0.06 * landK} />
          <Cracks amount={tension} />
          {sat ? (
            <Sprite name="golu_eat" x={CHAIR.x} y={SEAT_Y + 70 + 10 * landK} h={600} sx={1 + 0.12 * landK} sy={1 - 0.1 * landK} rot={Math.sin(f / 2) * 2 * tension} />
          ) : (
            <Sprite name="golu_king" x={220 + (CHAIR.x - 220) * jumpT} y={1680 - (1680 - SEAT_Y - 70) * jumpT - Math.sin(jumpT * Math.PI) * 260} h={620} rot={-20 * Math.sin(jumpT * Math.PI)} />
          )}
        </div>
        {creaks.map((c, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: i % 2 ? 640 : 150,
              top: 1000 + (i % 3) * 70,
              opacity: f >= c && f < c + 14 ? 1 : 0,
              transform: `scale(${pop(f, c, 6, 300)}) rotate(${i % 2 ? 10 : -10}deg)`,
            }}
          >
            <Outlined size={92 + i * 8} color="#FFB74D" stroke="#4E1A00">
              {i % 2 ? "पटर!" : "चटर!"}
            </Outlined>
          </div>
        ))}
      </Camera>
    );
  }

  // ---------- Bar 12: CRASH, giggles, a brand-new chair... (loops to the crash at frame 0) ----------
  const t = lf;
  const sh = shake(t, 0, 26, 14);
  const up = lf >= 27;
  const newChair = prog(lf, 33, 44, easeOut);
  const hopT = prog(lf, 45, 60);
  const gx = up ? 300 + (CHAIR.x - 300) * hopT : CHAIR.x;
  const gy = up ? 1680 - (1680 - SEAT_Y - 40) * hopT - Math.sin(hopT * Math.PI) * 240 : 0;
  return (
    <Camera zoom={1.06 + punch(t, 0, 0.12, 14)} x={sh.x} y={sh.y} rot={sh.r} cy={1300}>
      <Background name="bg_room" zoom={1.06} />
      <Sprite name="bunny_invite" x={900} y={1680 - 70 * hop(f) * (lf > 20 && lf < 45 ? 1 : 0.3)} h={520} rot={Math.sin(f / 2) * 9} />
      {lf < 33 ? <Crash t={t} golu={!up} /> : null}
      {newChair > 0 ? <Sprite name="chair" x={CHAIR.x + slideIn * (1 - newChair)} y={CHAIR.y} h={CHAIR.h} /> : null}
      {up ? <Sprite name="golu_king" x={gx} y={gy} h={620} rot={-15 * Math.sin(hopT * Math.PI)} /> : null}
      {lf >= 22 && lf < 45 ? (
        <div style={{ position: "absolute", left: 640, top: 1000, transform: `scale(${pop(lf, 22, 6, 300)}) rotate(8deg)` }}>
          <Outlined size={90} color="#FF9BD2" stroke="#6A1B4D">
            हि हि हि!
          </Outlined>
        </div>
      ) : null}
    </Camera>
  );
};

export const HaathiRaja: React.FC<{ wide?: boolean }> = ({ wide = false }) => {
  const f = useBeatClock(song.bpm);
  return (
    <LayoutProvider value={wide ? WIDE : PORTRAIT}>
      <AbsoluteFill style={{ background: "#ffd59e" }}>
        <World>
          <Scene f={f} />
        </World>
        <Grade />
        <Rewind f={f} start={32} end={bar(1) - 4} />
        {wide ? (
          <HookTitle f={f} start={-4} end={bar(1) - 2} text="हाथी राजा कहाँ चले? 👑" sub="Haathi Raja Kahan Chale" y={40} size={100} />
        ) : (
          <HookTitle f={f} start={-4} end={bar(1) - 2} text="आखिर तक देखो! 😂" sub="Wait for it…" y={170} size={100} />
        )}
        <Captions song={song} timing={timing} f={f} y={wide ? 24 : 230} />
        {CUTS.map((c, i) => (
          <BurstWipe key={c} f={f} at={c} variant={i + 1} />
        ))}
        <Audio src={staticFile("audio/haathi-raja.wav")} />
      </AbsoluteFill>
    </LayoutProvider>
  );
};
