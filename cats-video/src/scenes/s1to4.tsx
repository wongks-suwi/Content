import React from "react";
import {Easing, spring, useCurrentFrame, useVideoConfig} from "remotion";
import {Cat} from "../Cat";
import {Backdrop, C, ip, Pine, Sh, Spark, Stage, useLayout} from "../kit";

/* ───────── ฉาก 1: แมวเดินเข้าป่าตอนเช้า ───────── */
export const S1: React.FC = () => {
  const f = useCurrentFrame();
  const {V, F, cs, hw} = useLayout();
  const tx = V ? {fu: 370, gr: 60, or: -290} : {fu: 430, gr: 0, or: -440};
  const enter = (t0: number, to: number) => ip(f, [t0, t0 + 55], [-hw - 220, to], Easing.out(Easing.cubic));
  return (
    <Stage>
      <Backdrop scroll={f * 3.4} sunY={ip(f, [0, 120], [F - 200, F - 560])} sunX={V ? 160 : 500} />
      <Cat x={enter(0, tx.fu)} y={F} s={4.2 * cs * 0.78} type="cream" face="happy" walk={1.3} phase={0.5} />
      <Cat x={enter(14, tx.gr)} y={F} s={4.2 * cs * 0.95} type="grey" face="open" walk={0.9} phase={2} />
      <Cat x={enter(32, tx.or)} y={F} s={4.2 * cs} type="orange" face="sleepy" walk={0.6} phase={4} />
      <rect x={-2000} y={-2000} width={4000} height={4000} fill="#1a0d06" opacity={ip(f, [0, 10], [1, 0])} />
    </Stage>
  );
};

/* ───────── ฉาก 2: ส้มงีบ ลูกโอ๊คหล่น แผนที่ตก ───────── */
export const S2: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {V, G, F, cs, hw} = useLayout();
  const sx = V ? -170 : -120, gx = V ? 150 : 260, fx = V ? 370 : 560;
  const treeX = sx - (V ? 90 : 120);
  const S = 4.2 * cs;
  // acorn
  const aY = f < 42 ? -9999 : ip(f, [42, 54], [F - 780, F - 330 * cs], Easing.in(Easing.quad));
  const bounce = f >= 54 ? ip(f, [54, 70], [0, 1], Easing.out(Easing.quad)) : 0;
  const acornX = sx + 6 + bounce * 150;
  const acornY = f >= 54 ? F - 330 * cs - Math.sin(bounce * Math.PI) * 130 + bounce * 330 * cs : aY;
  // map scroll
  const mf = f - 66;
  const mapY = ip(f, [66, 88], [F - 800, F - 70 * cs], Easing.in(Easing.quad));
  const mapRot = ip(f, [66, 88], [-40, 12]);
  const squash = f >= 54 && f < 62 ? ip(f, [54, 57, 62], [1, 0.86, 1]) : 1;
  const eyeFace = f < 96 ? "sleep" : f < 112 ? "sleepy" : "sleep";
  const pop = spring({frame: f - 30, fps, config: {damping: 9}});
  const zf = f % 60;
  return (
    <Stage>
      <Backdrop scroll={0} sunY={F - 520} sunX={V ? 260 : 620} />
      {/* big tree */}
      <g transform={`translate(${treeX} ${G + 40})`}>
        <rect x="-38" y={-560} width="76" height="560" fill={C.br} />
        <Sh fill={C.teal} off={9}>{(p) => <circle cx="0" cy={-600} r={V ? 330 : 310} {...p} />}</Sh>
        <Sh fill={C.dtl} off={9}>{(p) => <circle cx={V ? 120 : 130} cy={-660} r={V ? 180 : 180} {...p} />}</Sh>
      </g>
      <Cat x={sx} y={F} s={S * 1.15} type="orange" face={eyeFace as any} squash={squash} />
      {f < 90 && <text x={sx + 150} y={F - 330 * cs - ip(zf, [0, 60], [0, 60])} fontSize="64" fontWeight={800} fill={C.br} opacity={ip(zf, [0, 10, 50, 60], [0, 1, 1, 0])}>z</text>}
      {f < 90 && <text x={sx + 210} y={F - 380 * cs - ip((zf + 25) % 60, [0, 60], [0, 60])} fontSize="46" fontWeight={800} fill={C.br} opacity={ip((zf + 25) % 60, [0, 10, 50, 60], [0, 1, 1, 0])}>z</text>}
      <Cat x={gx} y={F} s={S * 0.95} type="grey" face={f > 48 ? "worry" : "open"} flip phase={3} />
      <Cat x={fx} y={F - ip(pop, [0, 1], [0, 0])} s={S * 0.78} type="cream" face={f > 28 ? "wow" : "open"} flip phase={1}
        rot={f > 28 ? Math.sin(f * 0.8) * 4 : 0} />
      {f >= 42 && (
        <g transform={`translate(${acornX} ${acornY}) rotate(${f * 7})`}>
          <ellipse cx="0" cy="0" rx="24" ry="30" fill={C.mus} stroke={C.ink} strokeWidth="4" />
          <path d="M-26 -12 q26 -26 52 0 v-4 q-26 -22 -52 0z" fill={C.br} />
        </g>
      )}
      {f >= 54 && f < 62 && <><Spark x={sx - 40} y={F - 400 * cs} s={3} /><Spark x={sx + 70} y={F - 420 * cs} s={2.4} rot={20} /></>}
      {f >= 66 && (
        <g transform={`translate(${sx + 10} ${mapY}) rotate(${mapRot})`}>
          <rect x="-46" y="-34" width="92" height="68" rx="10" fill="#EAD9A8" stroke={C.ink} strokeWidth="4" />
          <path d="M-30 -14 H30 M-30 2 H14 M-30 18 H24" stroke={C.bur} strokeWidth="5" strokeLinecap="round" />
          <circle cx="-48" cy="0" r="9" fill={C.br} />
        </g>
      )}
    </Stage>
  );
};

/* ───────── ฉาก 3: แผนที่ขุมทรัพย์ ───────── */
export const S3: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {V, F, hh, cs} = useLayout();
  const ms = V ? 1.04 : 1.7;
  const draw = ip(f, [6, 50], [0, 1], Easing.inOut(Easing.quad));
  const xPop = spring({frame: f - 52, fps, config: {damping: 7}});
  const fishPop = spring({frame: f - 64, fps, config: {damping: 7}});
  const rise = ip(f, [34, 56], [420, 90], Easing.out(Easing.back(1.4)));
  const idea = f >= 78;
  const jump = f >= 96 ? Math.abs(Math.sin((f - 96) * 0.32)) * 60 * Math.max(0, 1 - (f - 96) / 24) : 0;
  const pathD = "M-390 210 C-310 20 -210 50 -100 130 S100 210 175 70 S300 -80 350 -175";
  const cx = V ? 300 : 480;
  return (
    <Stage bg="#C9A66B">
      <g transform={`translate(0 ${V ? -230 : -70}) rotate(${Math.sin(f * 0.07) * 0.8}) scale(${ms})`}>
        <rect x="-500" y="-300" width="1000" height="600" rx="14" fill="#F1E2BF" stroke={C.ink} strokeWidth="6" />
        <rect x="-482" y="-282" width="964" height="564" rx="8" fill="none" stroke={C.br} strokeWidth="2" strokeDasharray="4 8" opacity=".6" />
        <Pine x={-300} y={-70} s={1.5} /><Pine x={-170} y={-20} s={1.1} c={C.oli} dk={C.dol} /><Pine x={240} y={150} s={1.3} />
        <path d="M-20 -20 q40 -30 80 0 t80 0 t80 0" stroke={C.teal} strokeWidth="26" fill="none" strokeLinecap="round" opacity=".55" transform="translate(-40 60)" />
        <mask id="mdraw"><path d={pathD} stroke="#fff" strokeWidth="40" fill="none" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} /></mask>
        <path d={pathD} stroke={C.bur} strokeWidth="12" fill="none" strokeDasharray="26 20" strokeLinecap="round" mask="url(#mdraw)" />
        <circle cx="-390" cy="210" r="14" fill={C.teal} stroke={C.ink} strokeWidth="4" />
        <g transform={`translate(350 -175) scale(${xPop})`}>
          <path d="M-34 -34 L34 34 M34 -34 L-34 34" stroke={C.bur} strokeWidth="20" strokeLinecap="round" />
        </g>
        <g transform={`translate(350 -75) scale(${fishPop * 1.4})`}>
          <ellipse rx="34" ry="17" fill={C.mus} stroke={C.ink} strokeWidth="3" />
          <polygon points="30,0 56,-18 56,18" fill={C.mus} stroke={C.ink} strokeWidth="3" />
          <circle cx="-16" cy="-4" r="3.5" fill={C.ink} />
        </g>
      </g>
      <Cat x={-cx} y={hh + rise - jump} s={4.6 * cs} type="orange" face={idea ? "fish" : "wow"} walk={0} />
      <Cat x={0} y={hh + rise + 20} s={4.6 * cs} type="grey" face={f > 60 ? "happy" : "open"} phase={2} />
      <Cat x={cx} y={hh + rise - (f > 104 ? jump * 0.8 : 0)} s={4.6 * cs} type="cream" face="wow" phase={4} />
      {idea && f < 96 && (
        <g>
          <Spark x={-cx - 170} y={hh + 90 - 250} s={5} rot={10} /><Spark x={-cx + 190} y={hh + 90 - 270} s={4} rot={-10} />
          <Spark x={-cx} y={hh - 430} s={4.4} />
        </g>
      )}
    </Stage>
  );
};

/* ───────── ฉาก 4: เดินข้ามเนินเขา ฟูลากส้ม ───────── */
export const S4: React.FC = () => {
  const f = useCurrentFrame();
  const {V, F, cs} = useLayout();
  const S = 4.2 * cs;
  const lag = V ? 80 : 170;
  const sBase = V ? -120 : -440;
  const sx = f < 70 ? sBase - ip(f, [0, 70], [0, lag]) : f < 100 ? sBase - lag : sBase - lag + ip(f, [100, 140], [0, lag + 120]);
  const pushed = f >= 100 && f < 142;
  const fuX = f < 64 ? (V ? 380 : 430) : f < 96 ? ip(f, [64, 90], [V ? 380 : 430, sBase - lag - 190 * cs], Easing.in(Easing.quad)) : sx - 190 * cs;
  const fuFlip = f >= 64 && f < 150;
  const speedBoost = f > 100 ? ip(f, [100, 140], [3.2, 6], Easing.linear) : 3.2;
  const scroll = f * 3.2 + (f > 100 ? ip(f, [100, 150], [0, 90]) : 0);
  const sweat = f > 20 ? (f % 40) : -1;
  return (
    <Stage>
      <Backdrop scroll={scroll} sunY={F - 560} sunX={V ? 150 : 480} sunC={C.mus} />
      <Cat x={V ? 170 : 0} y={F} s={S * 0.95} type="grey" face="open" walk={1} phase={2} />
      <Cat x={sx} y={F} s={S} type="orange" face={f < 60 ? "sleepy" : "worry"} walk={pushed ? 0.3 : f < 100 ? 0.45 : 0.8} phase={4}
        rot={pushed ? -4 : 0}>
        {(m) => sweat >= 0 && sweat < 30 && <path d={`M${m.hr * 0.9} ${m.hy - m.hr * 0.4 + sweat * 0.5} q-3 6 0 9 q3 -3 0 -9z`} fill="#6EC3E8" stroke={C.ink} strokeWidth=".8" />}
      </Cat>
      <Cat x={fuX} y={F} s={S * 0.78} type="cream" face={fuFlip && f < 100 ? "wow" : "happy"} flip={fuFlip && f < 100} walk={f >= 64 && f < 96 ? 1.7 : 1.2} phase={0.5}
        rot={pushed ? 6 : 0} />
    </Stage>
  );
};
