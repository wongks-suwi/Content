import React from "react";
import {Easing, spring, useCurrentFrame, useVideoConfig} from "remotion";
import {Cat} from "../Cat";
import {Backdrop, Bee, C, ip, Lolli, Pine, Sh, Spark, Stage, useLayout} from "../kit";

const lin = Easing.linear;

/* ───────── ฉาก 5: ข้ามลำธาร ท่อนไม้กลายเป็นกระดานหก ───────── */
export const S5: React.FC = () => {
  const f = useCurrentFrame();
  const {V, G, cs, hw, hh} = useLayout();
  const S = 4.2 * cs;
  const yB = G + 40, edge = V ? 250 : 300, Lh = 380;
  const P = {x: 0, y: yB - 28};
  const theta = (t: number) =>
    t < 112 ? 0 : t < 122 ? ip(t, [112, 122], [0, -13], Easing.out(Easing.quad)) : t < 130 ? -13 : -13 * Math.exp(-(t - 130) / 9) * Math.cos((t - 130) * 0.55);
  const th = theta(f);
  const toWorld = (lx: number, ly: number, t: number) => {
    const r = (theta(t) * Math.PI) / 180;
    return {x: P.x + lx * Math.cos(r) - ly * Math.sin(r), y: P.y + lx * Math.sin(r) + ly * Math.cos(r)};
  };
  const fuR = V ? 485 : 620, grR = V ? 380 : 470;
  /* ฟู */
  let fu = {x: ip(f, [0, 40], [-hw - 120, -edge - 30], Easing.out(Easing.quad)), y: yB, rot: 0};
  if (f >= 40 && f < 55) { const t = (f - 40) / 15; fu = {x: -edge - 30 + t * (edge + 30), y: yB - 56 * t - 120 * Math.sin(Math.PI * t), rot: -10}; }
  else if (f >= 55 && f < 70) { const t = (f - 55) / 15; fu = {x: t * fuR, y: yB - 56 * (1 - t) - 110 * Math.sin(Math.PI * t), rot: 8}; }
  else if (f >= 70) fu = {x: fuR, y: yB, rot: 0};
  /* เทา */
  const grWalkEnd = 56, launch = 124, land = 154;
  const gOnLog = f >= grWalkEnd && f < launch;
  const grLx = ip(f, [grWalkEnd, 110], [-(edge + 40), 250], lin);
  const w0 = toWorld(250, -28, launch);
  let grWorld = {x: ip(f, [6, 50], [-hw - 120, -edge - 40], Easing.out(Easing.quad)), y: yB, rot: 0, sq: 1};
  if (f >= launch) {
    const t = ip(f, [launch, land], [0, 1], lin);
    grWorld = {x: w0.x + (grR - w0.x) * t, y: w0.y + (yB - w0.y) * t - 330 * Math.sin(Math.PI * t), rot: 360 * t, sq: f >= land ? ip(f, [land, land + 4, land + 9], [0.7, 1.08, 1]) : 1};
  }
  /* ส้ม */
  const oBank = V ? -edge - 140 : -edge - 70;
  const orEnter = ip(f, [35, 80], [-hw - 260, oBank], Easing.out(Easing.quad));
  let orWorld = {x: orEnter, y: yB, sq: 1};
  if (f >= 104 && f < 112) { const t = (f - 104) / 8; orWorld = {x: oBank + t * (-290 - oBank), y: yB - 56 * t - 90 * Math.sin(Math.PI * t), sq: 1}; }
  const orOnLog = f >= 112;
  const orLx = f < 140 ? -290 : ip(f, [140, 180], [-290, 250], lin);
  const orSq = f >= 112 ? ip(f, [112, 116, 124], [0.78, 0.92, 1]) : 1;
  const wave = (k: number) => Math.sin(f * 0.12 + k) * 10;
  return (
    <Stage>
      <Backdrop scroll={600} sunY={G - 520} sunX={V ? 200 : 540} sunC={C.bur} />
      {/* ลำธาร */}
      <rect x={-edge} y={yB} width={edge * 2} height={hh - yB + 10} fill={C.teal} />
      <rect x={-edge} y={yB} width={edge * 2} height={30} fill={C.dtl} opacity=".5" />
      {[0, 1, 2, 3].map((r) => (
        <path key={r} d={`M${-edge} ${yB + 90 + r * 70} ${Array.from({length: 9}, (_, i) => `q${edge / 9} ${wave(r + i) > 0 ? -16 : 16} ${(edge * 2) / 18} 0 t${(edge * 2) / 18} 0`).join(" ")}`}
          stroke="#fff" strokeOpacity=".4" strokeWidth="6" fill="none" strokeLinecap="round" transform={`translate(${((f * 2 + r * 60) % 80) - 40} 0)`} />
      ))}
      {/* ฝั่ง */}
      <Sh fill={C.dirt} off={6}>{(p) => <path d={`M${-hw - 20} ${yB} H${-edge} V${hh + 20} H${-hw - 20} Z`} {...p} />}</Sh>
      <Sh fill={C.dirt} off={6}>{(p) => <path d={`M${hw + 20} ${yB} H${edge} V${hh + 20} H${hw + 20} Z`} {...p} />}</Sh>
      <rect x={-hw - 20} y={yB - 12} width={hw - edge + 20} height={26} fill={C.dol} />
      <rect x={edge} y={yB - 12} width={hw - edge + 20} height={26} fill={C.dol} />
      {/* ตัวละครบนฝั่ง */}
      {!gOnLog && f < launch && <Cat x={grWorld.x} y={grWorld.y} s={S * 0.95} type="grey" face={f > 40 ? "worry" : "open"} walk={f < 50 ? 0.9 : 0} shake={f >= 50 ? 3 : 0} phase={2} />}
      {f < 112 && <Cat x={orWorld.x} y={orWorld.y} s={S} type="orange" face={f < 85 ? "sleepy" : "wow"} walk={f < 80 ? 0.6 : 0} phase={4} />}
      <Cat x={fu.x} y={fu.y} s={S * 0.78} type="cream" face="happy" walk={f < 40 ? 1.3 : 0} rot={fu.rot} phase={0.5} squash={f >= 70 && f < 76 ? ip(f, [70, 72, 76], [0.8, 1.05, 1]) : 1} />
      {f >= launch && <Cat x={grWorld.x} y={grWorld.y} s={S * 0.95} type="grey" face={f >= land + 14 ? "happy" : "wow"} rot={grWorld.rot} squash={grWorld.sq} phase={2} />}
      {/* ท่อนไม้ */}
      <g transform={`translate(${P.x} ${P.y}) rotate(${th})`}>
        <Sh fill="#8A5A3A" off={6}>{(p) => <rect x={-Lh} y={-28} width={Lh * 2} height={56} rx={28} {...p} />}</Sh>
        <path d={`M${-Lh + 60} -8 H${-Lh + 200} M${40} 10 H${180} M${-120} -12 H${20}`} stroke="#6B4026" strokeWidth="5" strokeLinecap="round" />
        <ellipse cx={Lh - 8} cy="0" rx="16" ry="26" fill="#C59A6A" stroke={C.ink} strokeWidth="4" />
        <ellipse cx={-Lh + 8} cy="0" rx="16" ry="26" fill="#C59A6A" stroke={C.ink} strokeWidth="4" />
        {gOnLog && <Cat x={grLx} y={-28} s={S * 0.95} type="grey" face="worry" walk={f < 110 ? 0.45 : 0} shake={f < 110 ? 4 : 6} phase={2}
          squash={f >= 116 && f < launch ? ip(f, [116, launch], [1, 0.82]) : 1} />}
        {orOnLog && <Cat x={orLx} y={-28} s={S} type="orange" face={f < 140 ? "wow" : "happy"} walk={f >= 140 ? 0.7 : 0} squash={orSq} phase={4} />}
      </g>
      {f >= 112 && f < 132 && Array.from({length: 7}, (_, i) => {
        const t = (f - 112) / 20, a = (i - 3) * 0.35;
        return <circle key={i} cx={-Lh - 20 + Math.sin(a) * 110 * t} cy={yB - 40 * Math.cos(a) * 3.2 * t + 150 * t * t} r={14 - t * 6} fill="#BFE8F2" stroke={C.ink} strokeWidth="2" opacity={1 - t} />;
      })}
    </Stage>
  );
};

/* ───────── ฉาก 6: ส้มแตะรังผึ้ง ผึ้งไล่ ทุกตัววิ่งหนี ───────── */
export const S6: React.FC = () => {
  const f = useCurrentFrame();
  const {V, G, F, cs, hw} = useLayout();
  const S = 4.2 * cs;
  const g = f - 56;
  const sc = f < 35 ? 3.2 * (f - (f * f) / 70) : f < 56 ? 56 : 56 - (g < 20 ? 0.2 * g * g : 80 + 8 * (g - 20));
  const hx0 = V ? 150 : 380, tx0 = hx0 + 170;
  const shift = 56 - sc;
  const hiveX = hx0 + shift, treeX = tx0 + shift;
  const hiveY = F - 340 * cs;
  const run = f >= 52;
  const orX = f < 38 ? ip(f, [0, 38], [V ? -300 : -440, V ? 20 : 250], Easing.out(Easing.quad)) : f < 54 ? (V ? 20 : 250) : ip(f, [54, 110], [V ? 20 : 250, V ? -290 : -430], Easing.inOut(Easing.quad));
  const jumpT = f >= 40 && f < 54 ? (f - 40) / 14 : -1;
  const orY = jumpT >= 0 ? F - 150 * Math.sin(Math.PI * jumpT) : F;
  const grX = run ? ip(f, [54, 110], [V ? -80 : -40, V ? 10 : -60], Easing.inOut(Easing.quad)) : ip(f, [0, 30], [V ? -330 : -200, V ? -80 : -40], Easing.out(Easing.quad));
  const fuX = run ? ip(f, [54, 110], [V ? 250 : 470, V ? 290 : 300], Easing.inOut(Easing.quad)) : V ? 250 : 470;
  const shake = f >= 46 && f < 60 ? Math.sin(f * 2.2) * 8 : 0;
  const beeCount = 8;
  return (
    <Stage>
      <Backdrop scroll={sc} sunY={G - 450} sunX={V ? 120 : 420} sunC={C.mus} />
      {/* ต้นไม้รังผึ้ง */}
      <g transform={`translate(${treeX} ${G + 40})`}>
        <rect x="-34" y={-(G + 40 - (F - 620))} width="68" height={G + 40 - (F - 620)} fill={C.br} />
        <Sh fill={C.dol} off={9}>{(p) => <circle cx="0" cy={-(G + 40 - (F - 650))} r={V ? 250 : 270} {...p} />}</Sh>
        <path d={`M0 ${-(G + 40 - (F - 470))} Q-90 ${-(G + 40 - (F - 470)) - 20} ${-170} ${-(G + 40 - hiveY) - 60}`} stroke={C.br} strokeWidth="18" fill="none" strokeLinecap="round" />
      </g>
      <g transform={`translate(${hiveX} ${hiveY}) rotate(${shake})`}>
        <line x1="0" y1="-120" x2="0" y2="-60" stroke={C.br} strokeWidth="8" />
        <Sh fill={C.mus} off={6}>{(p) => <path d="M0 -70 C60 -70 78 -20 60 30 C45 78 18 100 0 100 C-18 100 -45 78 -60 30 C-78 -20 -60 -70 0 -70Z" {...p} />}</Sh>
        <path d="M-52 -10 q52 18 104 0 M-48 28 q48 18 96 0 M-32 62 q32 14 64 0" stroke={C.br} strokeWidth="6" fill="none" strokeLinecap="round" />
        <ellipse cx="0" cy="50" rx="16" ry="12" fill={C.br} />
      </g>
      <Cat x={fuX} y={F} s={S * 0.78} type="cream" face={run ? "happy" : "open"} flip={run} walk={run ? 1.8 : 1.2} phase={0.5} />
      <Cat x={grX} y={F} s={S * 0.95} type="grey" face={run ? "worry" : "open"} flip={run} walk={run ? 1.7 : f < 30 ? 1 : 0} phase={2} />
      <Cat x={orX} y={orY} s={S} type="orange" face={f < 40 ? "wow" : "wow"} flip={run} walk={run ? 2 : f < 38 ? 1.5 : 0} phase={4} rot={jumpT >= 0 ? -8 : 0}>
        {(m) => !run && f > 4 ? <g transform={`translate(${m.hr * 0.55} ${m.hy + m.hr * 0.5})`}>{[0, 1].map((i) => <path key={i} d={`M${6 + i * 8} ${-6 + Math.sin(f * 0.6 + i) * 2} q5 -3 9 0`} stroke={C.br} strokeWidth="1.2" fill="none" strokeLinecap="round" />)}</g> : null}
      </Cat>
      {f >= 48 && Array.from({length: beeCount}, (_, i) => {
        const t = ip(f, [48 + i * 2, 72 + i * 2], [0, 1], Easing.out(Easing.quad));
        const cx = fuX + 260 + (i % 4) * 70 + Math.sin((f + i * 7) * 0.3) * 20, cy = F - 220 + Math.floor(i / 4) * 90 + Math.sin(f * 0.4 + i) * 26;
        return <Bee key={i} x={hiveX + (cx - hiveX) * t} y={hiveY + 20 + (cy - hiveY - 20) * t} f={f + i * 3} flip={true} rot={Math.sin(f * 0.5 + i) * 10} />;
      })}
    </Stage>
  );
};

/* ───────── ฉาก 7: หลบในพุ่มไม้ ตาสามคู่ ───────── */
export const S7: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {V, G, F, cs, hw} = useLayout();
  const S = 4.2 * cs;
  const exs = V ? [-230, 0, 210] : [-210, 0, 210];
  const eyeY = F - 70;
  const bees = Array.from({length: 5}, (_, i) => ({x: ip(f, [14, 80], [-hw - 100 - i * 90, hw + 300 - i * 90], lin), y: F - 430 - (i % 2) * 70 + Math.sin(f * 0.4 + i) * 20, i}));
  const lead = bees[0].x;
  const pop = spring({frame: f - 6, fps, config: {damping: 9}});
  const eyesOn = f >= 6 && f < 84;
  const rise = ip(f, [86, 102], [F + 170, F + 30], Easing.out(Easing.back(1.6)));
  return (
    <Stage>
      <Backdrop scroll={400} sunY={G - 450} sunX={V ? -100 : -400} sunC={C.mus} />
      {f >= 82 && [0, 1, 2].map((i) => {
        const cat = [{t: "orange" as const, s: S}, {t: "grey" as const, s: S * 0.95}, {t: "cream" as const, s: S * 0.78}][i];
        const d = [0, 4, 8][i];
        return <Cat key={i} x={exs[i]} y={ip(f, [86 + d, 102 + d], [F + 170, F + 30], Easing.out(Easing.back(1.6)))} s={cat.s} type={cat.t} face={f < 112 ? "worry" : "happy"} phase={i * 2} shake={f < 108 ? 2 : 0} />;
      })}
      {/* พุ่มไม้ */}
      <g>
        <Sh fill={C.dol} off={8}>{(p) => <ellipse cx="0" cy={F - 60} rx={V ? 470 : 540} ry="170" {...p} />}</Sh>
        <Sh fill={C.oli} off={8}>{(p) => <circle cx={V ? -300 : -380} cy={F - 100} r="130" {...p} />}</Sh>
        <Sh fill={C.oli} off={8}>{(p) => <circle cx={V ? 300 : 380} cy={F - 100} r="130" {...p} />}</Sh>
        <Sh fill={C.dol} off={8}>{(p) => <circle cx="0" cy={F - 130} r="160" {...p} />}</Sh>
        {[-260, -100, 90, 250].map((lx, i) => <ellipse key={i} cx={lx * (V ? 0.8 : 1)} cy={F - 150 + (i % 2) * 40} rx="30" ry="12" fill={C.oli} transform={`rotate(${i * 30 - 40} ${lx} ${F - 150})`} />)}
      </g>
      {eyesOn && exs.map((ex, k) => [-1, 1].map((sg) => {
        const bx = lead - 40 * k, dx = Math.max(-1, Math.min(1, (bx - ex) / 300)) * 8;
        const dy = Math.max(-1, Math.min(1, (F - 430 - eyeY) / 400)) * 8;
        return (
          <g key={`${k}${sg}`} transform={`translate(${ex + sg * 32} ${eyeY}) scale(${pop})`}>
            <circle r="20" fill="#fff" stroke={C.ink} strokeWidth="4" />
            <circle cx={dx} cy={dy} r="9" fill={C.ink} />
          </g>
        );
      }))}
      {bees.map((b) => f < 84 && <Bee key={b.i} x={b.x} y={b.y} f={f + b.i * 4} rot={Math.sin(f * 0.4 + b.i) * 8} />)}
      {f >= 108 && f < 140 && [0, 1, 2].map((i) => {
        const t = ip(f, [108 + i * 3, 128 + i * 3], [0, 1], Easing.out(Easing.quad));
        return <circle key={i} cx={exs[i] + 40 + t * 40} cy={F - 245 - t * 40} r={10 + t * 18} fill="#FFF6E0" opacity={(1 - t) * 0.9} stroke={C.ink} strokeWidth="2" />;
      })}
    </Stage>
  );
};

/* ───────── ฉาก 8: ขุดหาสมบัติ ───────── */
export const S8: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {V, G, F, cs, hw} = useLayout();
  const S = 4.2 * cs;
  const hx = V ? -30 : 0, hy = F + 8;
  const fuX = hx - (V ? 250 : 300), grX = hx + (V ? 190 : 300), orX = V ? 390 : 640;
  const rx = ip(f, [8, 112], [30, V ? 150 : 170], lin);
  const clunk = f >= 120;
  const frz = clunk ? 0 : 1;
  const rock = (ph: number) => (clunk ? 0 : Math.sin(f * 0.55 + ph) * 7);
  const strokes = Array.from({length: 9}, (_, k) => 8 + k * 12);
  const clod = f >= 66 && f < 94 ? ip(f, [66, 94], [0, 1], Easing.out(Easing.quad)) : -1;
  const mound = ip(f, [94, 104], [0, 1], Easing.out(Easing.back(2)));
  const chest = spring({frame: f - 120, fps, config: {damping: 7}});
  const shovel = (cx: number, dirn: number, ph: number, sz: number) => {
    const a = clunk ? 28 * dirn : (Math.sin(f * 0.55 + ph) * 22 + 22) * dirn;
    return (
      <g transform={`translate(${cx + dirn * 70 * sz} ${F - 90 * sz}) rotate(${a})`}>
        <line x1="0" y1={-90 * sz} x2="0" y2={70 * sz} stroke="#8A5A3A" strokeWidth={9} strokeLinecap="round" />
        <Sh fill="#9AA5AB" off={3} sw={3}>{(p) => <path d={`M${-24 * sz} ${70 * sz} h${48 * sz} q0 ${50 * sz} ${-24 * sz} ${56 * sz} q${-24 * sz} ${-6 * sz} ${-24 * sz} ${-56 * sz}z`} {...p} />}</Sh>
      </g>
    );
  };
  return (
    <Stage>
      <Backdrop scroll={900} sunY={G - 460} sunX={V ? 150 : 520} sunC={C.mus} />
      {/* กากบาท */}
      <g transform={`translate(${hx} ${F + 14})`} opacity={ip(f, [0, 20], [1, 0])}>
        <path d="M-50 -22 L50 22 M50 -22 L-50 22" stroke={C.bur} strokeWidth="18" strokeLinecap="round" />
      </g>
      {/* หลุม */}
      <ellipse cx={hx} cy={hy} rx={rx * 1.25} ry={rx * 0.4} fill="#8C5A33" stroke={C.ink} strokeWidth="4" />
      <ellipse cx={hx} cy={hy + 4} rx={rx} ry={rx * 0.3} fill="#2A160C" />
      {clunk && (
        <g transform={`translate(${hx} ${hy + 4}) scale(${Math.min(1, chest)})`}>
          <rect x="-70" y="-26" width="140" height="40" rx="8" fill="#8A5A3A" stroke={C.ink} strokeWidth="4" />
          <rect x="-70" y="-26" width="140" height="12" fill={C.mus} stroke={C.ink} strokeWidth="3" />
        </g>
      )}
      <Cat x={fuX} y={F} s={S * 0.78} type="cream" face={clunk ? "wow" : "happy"} rot={rock(0)} phase={0.5} squash={clunk ? ip(f, [120, 123, 128], [0.8, 1.1, 1]) : 1} />
      <Cat x={grX} y={F} s={S * 0.95} type="grey" face={clunk ? "wow" : "open"} flip rot={rock(1.6) * 0.8} phase={2} squash={clunk ? ip(f, [120, 123, 128], [0.8, 1.1, 1]) : 1} />
      {shovel(fuX, 1, 0, cs * 0.8)}
      {shovel(grX, -1, 1.6, cs * 0.9)}
      <Cat x={orX} y={F} s={S} type="orange" face={clunk ? "wow" : "sleepy"} flip phase={4}>
        {(m) => mound > 0 ? <path d={`M${-14 * mound} ${m.hy - m.hr * 0.95} a${14 * mound} ${11 * mound} 0 0 1 ${28 * mound} 0z`} fill="#7A4B2A" stroke={C.ink} strokeWidth="1.2" /> : null}
      </Cat>
      {/* ดินกระเด็น */}
      {strokes.map((t0, k) => {
        const tt = f - t0;
        if (tt < 0 || tt > 26) return null;
        return [0, 1, 2, 3, 4].map((j) => {
          const dir = k % 2 === 0 ? -1 : 1;
          const vx = dir * (4 + j * 2.5), vy = 15 + j * 2.2;
          return <circle key={`${k}-${j}`} cx={hx + vx * tt} cy={hy - vy * tt + 0.55 * tt * tt} r={9 - j} fill="#7A4B2A" opacity={1 - tt / 30} />;
        });
      })}
      {clod >= 0 && <circle cx={hx + (orX - hx) * clod} cy={hy - 60 - Math.sin(clod * Math.PI) * 480 + clod * -(F - 330 - hy) * -1 * 0} r="26" fill="#7A4B2A" stroke={C.ink} strokeWidth="3" />}
      {clunk && f < 134 && <><Spark x={hx - 60} y={hy - 80} s={5} /><Spark x={hx + 70} y={hy - 110} s={4} rot={20} /></>}
    </Stage>
  );
};

/* ───────── ฉาก 9: เปิดหีบสมบัติ ───────── */
export const S9: React.FC = () => {
  const f = useCurrentFrame();
  const {V, F, cs, hh} = useLayout();
  const S = 4.2 * cs;
  const cc = V ? 0.95 : 1.45;
  const cy = F + 40;
  const wob = f < 40 ? Math.sin(f * 0.9) * 1.2 : 0;
  const closed = f < 44 ? 1 : ip(f, [44, 50], [1, 0], Easing.in(Easing.quad));
  const open = f < 50 ? 0 : ip(f, [50, 62], [0, 1], Easing.out(Easing.back(1.8)));
  const rays = ip(f, [48, 62], [0, 0.8]);
  const shk = f >= 48 && f < 58 ? Math.sin(f * 3) * 4 : 0;
  const wow = f >= 52;
  const gx = V ? 380 : 440;
  const fx = V ? 215 : 285;
  const glowY = cy - 150 * cc;
  return (
    <Stage bg="#2F1C12">
      <g transform={`translate(${shk} 0)`}>
        <rect x={-2000} y={F + 30} width="4000" height={hh} fill="#3E261A" />
        <g transform={`translate(0 ${glowY}) rotate(${f * 0.5})`} opacity={rays}>
          {Array.from({length: 12}, (_, i) => <polygon key={i} points={`0,0 ${Math.cos((i * 30 - 7) * Math.PI / 180) * 2200},${Math.sin((i * 30 - 7) * Math.PI / 180) * 2200} ${Math.cos((i * 30 + 7) * Math.PI / 180) * 2200},${Math.sin((i * 30 + 7) * Math.PI / 180) * 2200}`} fill={i % 2 ? C.gold : C.mus} opacity=".75" />)}
        </g>
        <circle cx="0" cy={glowY} r={open * 260} fill="#FFF3B0" opacity=".55" />
        <Cat x={-gx + (V ? 30 : 0)} y={F - 30} s={S} type="orange" face={wow ? "wow" : "worry"} shake={wow ? 0 : 3} phase={4} />
        <Cat x={gx} y={F - 30} s={S * 0.95} type="grey" face={wow ? "wow" : "worry"} flip shake={wow ? 0 : 3} phase={2} />
        <g transform={`translate(0 ${cy}) scale(${cc}) rotate(${wob})`}>
          {/* ฝาที่เปิดแล้ว (ด้านหลัง) */}
          <g opacity={open > 0 ? 1 : 0} transform={`translate(0 -150) scale(1 ${Math.max(0.001, open)})`}>
            <Sh fill="#6B4026" off={4} sw={3}>{(p) => <path d="M-150 0 L-128 -150 H128 L150 0 Z" {...p} />}</Sh>
            <path d="M-110 -10 L-96 -130 H96 L110 -10Z" fill="#8A5A3A" />
          </g>
          <ellipse cx="0" cy="-150" rx="140" ry="26" fill={C.gold} />
          <Sh fill="#8A5A3A" off={4} sw={3}>{(p) => <rect x="-150" y="-150" width="300" height="150" rx="10" {...p} />}</Sh>
          <rect x="-150" y="-150" width="300" height="22" fill={C.mus} stroke={C.ink} strokeWidth="3" />
          <rect x="-150" y="-30" width="300" height="22" fill={C.mus} stroke={C.ink} strokeWidth="3" />
          <rect x="-110" y="-150" width="18" height="150" fill={C.mus} opacity=".8" /><rect x="92" y="-150" width="18" height="150" fill={C.mus} opacity=".8" />
          <rect x="-20" y="-120" width="40" height="52" rx="6" fill={C.gold} stroke={C.ink} strokeWidth="3" />
          <circle cx="0" cy="-98" r="6" fill={C.ink} />
          {/* ฝาปิด */}
          <g transform={`translate(0 -150) scale(1 ${closed})`} opacity={closed > 0.02 ? 1 : 0}>
            <Sh fill="#A57045" off={4} sw={3}>{(p) => <path d="M-150 0 Q0 -160 150 0 Z" {...p} />}</Sh>
            <path d="M-110 -10 Q-100 -78 -88 -86 M110 -10 Q100 -78 88 -86" stroke={C.mus} strokeWidth="14" fill="none" />
          </g>
        </g>
        <Cat x={fx} y={F + 60} s={S * 0.78} type="cream" face={wow ? "wow" : "worry"} flip shake={wow ? 0 : 3} phase={0.5} squash={wow ? ip(f, [52, 55, 60], [0.85, 1.1, 1]) : 1} />
        {f >= 52 && [[-230, -300, 5, 0], [210, -380, 4, 15], [0, -480, 5, 30], [-80, -240, 3, 10], [120, -200, 3, 40], [320, -260, 4, 25]].map(([x, y, s, ph], i) => {
          const tw = Math.abs(Math.sin((f + ph) * 0.2));
          return <Spark key={i} x={x * (V ? 0.85 : 1)} y={glowY + y + 100} s={s * (0.4 + tw)} rot={f * 2} />;
        })}
      </g>
    </Stage>
  );
};

/* ───────── ฉาก 10: ปลาทองคำ กอดแน่น พระอาทิตย์ตก ───────── */
export const S10: React.FC = () => {
  const f = useCurrentFrame();
  const {V, G, F, cs, hw, hh} = useLayout();
  const S = 4.2 * cs * 1.1;
  const zoom = ip(f, [0, 60], [1.2, 1], Easing.out(Easing.quad));
  const lick = f >= 34 && f < 54;
  const fs = V ? 1.7 : 1.55;
  const bodyY = F - 21 * S;
  const squeeze = 1 + Math.sin(f * 0.35) * 0.03;
  const ox = V ? 400 : 520;
  const irisR = ip(f, [62, 89], [1500, 0], Easing.inOut(Easing.quad));
  const hop = (ph: number) => Math.abs(Math.sin(f * 0.35 + ph)) * 22;
  return (
    <Stage bg="#F2B96B">
      <g transform={`translate(0 ${F - 150}) scale(${zoom}) translate(0 ${-(F - 150)})`}>
        <Sh fill={C.bur} off={9}>{(p) => <circle cx="0" cy={G - 40} r={V ? 430 : 400} {...p} />}</Sh>
        <Backdrop scroll={300} sunY={-5000} sky="none" sunC="none" far={C.dol} near={"#3F4A22"} />
        <rect x={-hw - 10} y={-3000} width={2 * hw + 20} height="6000" fill="#E8884A" opacity=".18" />
        <Cat x={-ox} y={F - hop(0)} s={S * 0.85} type="grey" face="happy" rot={Math.sin(f * 0.35) * 4} phase={2} />
        <Cat x={ox} y={F - hop(1.5)} s={S * 0.7} type="cream" face="happy" flip rot={Math.sin(f * 0.35 + 1.5) * 5} phase={0.5} />
        <Cat x={0} y={F} s={S} type="orange" face={lick ? "worry" : "happy"} squash={1 + Math.sin(f * 0.35) * 0.015}>
          {(m) => lick ? <path d={`M${-m.hr * 0.1} ${m.hy + m.hr * 0.5} q${m.hr * 0.1} ${m.hr * 0.5} ${m.hr * 0.3} 0z`} fill="#E57A8A" stroke={C.ink} strokeWidth="0.8" /> : null}
        </Cat>
        {/* ปลาทองคำ */}
        <g transform={`translate(0 ${bodyY - 8}) rotate(${Math.sin(f * 0.3) * 4}) scale(${fs * squeeze} ${fs})`}>
          <Sh fill={C.mus} off={4} sw={3}>{(p) => <polygon points="95,0 170,-52 170,52" {...p} />}</Sh>
          <Sh fill={C.mus} off={4} sw={3}>{(p) => <ellipse cx="0" cy="0" rx="110" ry="62" {...p} />}</Sh>
          <ellipse cx="-4" cy="22" rx="86" ry="30" fill={C.gold} />
          {[-50, -10, 30, 66].map((x, i) => <path key={i} d={`M${x} -34 q14 14 0 30 M${x + 18} -18 q14 14 0 30`} stroke={C.bur} strokeWidth="5" fill="none" strokeLinecap="round" opacity=".8" />)}
          <Sh fill={C.bur} off={3} sw={3}>{(p) => <path d="M-10 -58 q30 -44 60 -6z" {...p} />}</Sh>
          <circle cx="-72" cy="-12" r="13" fill="#fff" stroke={C.ink} strokeWidth="3" /><circle cx="-76" cy="-12" r="6" fill={C.ink} />
          <path d="M-108 8 q10 8 20 0" stroke={C.ink} strokeWidth="4" fill="none" strokeLinecap="round" />
        </g>
        {/* แขนกอด */}
        {[-1, 1].map((sg) => (
          <g key={sg} transform={`translate(${sg * 92 * fs * 0.8} ${bodyY + 6}) rotate(${sg * 40})`}>
            <ellipse cx="0" cy="0" rx={26 * S / 4.2} ry={58 * S / 4.2} fill="#E58A2B" stroke={C.ink} strokeWidth="5" />
          </g>
        ))}
        {[[-250, -340, 5], [250, -360, 4], [-120, -520, 4], [150, -520, 5], [330, -200, 3]].map(([x, y, s], i) => {
          const tw = Math.abs(Math.sin((f + i * 11) * 0.18));
          return <Spark key={i} x={x * (V ? 0.8 : 1)} y={F + y} s={s * (0.4 + tw)} rot={f * 2} />;
        })}
      </g>
      <path d={`M${-hw - 50} ${-hh - 50} H${hw + 50} V${hh + 50} H${-hw - 50} Z M0 ${F - 150} m${-irisR} 0 a${irisR} ${irisR} 0 1 0 ${2 * irisR} 0 a${irisR} ${irisR} 0 1 0 ${-2 * irisR} 0`} fill="#1a0d06" fillRule="evenodd" opacity={f >= 62 ? 1 : 0} />
    </Stage>
  );
};
