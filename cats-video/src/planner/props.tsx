import React from "react";
import {G, P, Sh, T, W, H, V, ip} from "./kit";

/* ───────── room / backdrop ───────── */
export const Room: React.FC<{wall?: string; variant?: number; f?: number; kitchen?: boolean; bare?: boolean}> = ({wall = P.wall, variant = 0, f = 0, kitchen = false, bare = false}) => {
  const floor = kitchen ? "#C9A06B" : P.wood;
  return (
    <g>
      <rect x={0} y={0} width={W} height={G + 4} fill={wall} />
      {!bare && <>
      {/* big sun-window */}
      <g transform={`translate(${variant % 2 ? 1560 : 1380} 250)`}>
        <clipPath id="win"><path d="M-150 160 V-20 A150 150 0 0 1 150 -20 V160 Z" /></clipPath>
        <Sh fill={P.sky} off={8} sw={5}>{(p) => <path d="M-150 160 V-20 A150 150 0 0 1 150 -20 V160 Z" {...p} />}</Sh>
        <g clipPath="url(#win)">
          <circle cx={30} cy={10} r={62} fill={P.bur} />
          <path d="M-150 160 L-150 90 Q-60 40 20 100 Q90 60 150 100 L150 160Z" fill={P.oli} />
          <path d="M0 -140 V160 M-150 40 H150" stroke={P.cream} strokeWidth={10} />
        </g>
      </g>
      {/* starburst */}
      <g transform={`translate(${variant % 2 ? 1130 : 1760} ${variant % 2 ? 200 : 650}) rotate(${f * 0.15})`} opacity=".9">
        {[0, 45, 90, 135].map((a) => <path key={a} d="M0 -54 L7 0 L0 54 L-7 0Z" fill={a % 90 ? P.mus : P.bur} transform={`rotate(${a})`} stroke={P.ink} strokeWidth="2.5" />)}
        <circle r="9" fill={P.cream} stroke={P.ink} strokeWidth="2.5" />
      </g>
      {/* boomerang shape on wall */}
      <Sh fill={P.teal} off={6} sw={4}>{(p) => <path d={`M${variant % 2 ? 860 : 880} 150 q60 -70 140 -30 q-60 8 -92 70 q-30 -22 -48 -40Z`} {...p} />}</Sh>
      </>}
      {/* floor */}
      <rect x={-4} y={G} width={W + 8} height={H - G + 4} fill={floor} />
      <rect x={-4} y={G} width={W + 8} height={16} fill={P.woodD} opacity=".55" />
      {[G + 70, G + 140, G + 215].map((y, i) => <rect key={i} x={-4} y={y} width={W + 8} height={i === 1 ? 14 : 8} fill={P.woodD} opacity=".3" />)}
    </g>
  );
};

/* ───────── panel ───────── */
export const Panel: React.FC<{color: string; f: number; children: React.ReactNode}> = ({color, f, children}) => {
  const x = ip(f, [6, 22], [-820, 0]);
  return (
    <g transform={`translate(${x} 0)`}>
      <Sh fill={color} off={9} sw={5}>{(p) => <path d={`M-40 -10 H730 Q800 270 730 540 T730 1090 H-40 Z`} {...p} />}</Sh>
      <path d={`M-40 -10 H730 Q800 270 730 540 T730 1090 H-40 Z`} fill={P.cream} opacity=".07" />
      {children}
    </g>
  );
};

export const Pill: React.FC<{x: number; y: number; w: number; h?: number; fill: string; color?: string; size?: number; children: React.ReactNode}> = ({x, y, w, h = 56, fill, color = P.cream, size = 34, children}) => (
  <g transform={`translate(${x} ${y})`}>
    <Sh fill={fill} off={4} sw={3}>{(p) => <rect x={0} y={0} width={w} height={h} rx={h / 2} {...p} />}</Sh>
    <T x={w / 2} y={h / 2 + size * 0.36} size={size} fill={color} anchor="middle">{children}</T>
  </g>
);

/* ───────── generic shapes ───────── */
const R: React.FC<{x: number; y: number; w: number; h: number; fill: string; rx?: number; off?: number; sw?: number}> = ({x, y, w, h, fill, rx = 0, off = 5, sw = 3.5}) => (
  <Sh fill={fill} off={off} sw={sw}>{(p) => <rect x={x} y={y} width={w} height={h} rx={rx} {...p} />}</Sh>
);
const E: React.FC<{cx: number; cy: number; rx: number; ry: number; fill: string; off?: number; sw?: number}> = ({cx, cy, rx, ry, fill, off = 4, sw = 3}) => (
  <Sh fill={fill} off={off} sw={sw}>{(p) => <ellipse cx={cx} cy={cy} rx={rx} ry={ry} {...p} />}</Sh>
);

/* ───────── gym equipment ───────── */
export const Kettlebell: React.FC<{c: V; s?: number}> = ({c, s = 1}) => (
  <g transform={`translate(${c[0]} ${c[1]}) scale(${s})`}>
    <Sh fill="none" off={3} sw={3}>{(p) => <path d="M-22 -28 Q-26 -62 0 -62 Q26 -62 22 -28" {...p} strokeWidth={12} stroke={P.ink} />}</Sh>
    <Sh fill={P.ink} off={3} sw={3}>{(p) => <circle cx={0} cy={0} r={34} {...p} />}</Sh>
    <circle cx={-11} cy={-10} r={8} fill={P.cream} opacity=".35" />
  </g>
);
export const Wheel: React.FC<{c: V}> = ({c}) => (
  <g transform={`translate(${c[0]} ${c[1]})`}>
    <Sh fill={P.ink} off={3} sw={3}>{(p) => <circle r={38} {...p} />}</Sh>
    <circle r={14} fill={P.bur} stroke={P.cream} strokeWidth={3} />
    <rect x={-44} y={-5} width={88} height={10} rx={5} fill={P.mus} stroke={P.ink} strokeWidth={2.5} />
  </g>
);
export const Mat: React.FC<{x: number; w: number; fill?: string}> = ({x, w, fill = P.bur}) => <R x={x} y={G - 8} w={w} h={16} fill={fill} rx={8} off={4} sw={3} />;
export const Table: React.FC<{x: number; w: number; top: number}> = ({x, w, top}) => (
  <g>
    <R x={x + 24} y={top + 20} w={20} h={G - top - 20} fill={P.woodD} off={4} sw={3} />
    <R x={x + w - 44} y={top + 20} w={20} h={G - top - 20} fill={P.woodD} off={4} sw={3} />
    <R x={x} y={top} w={w} h={26} fill={P.mus} rx={5} />
  </g>
);
export const Chair: React.FC<{x: number; seat: number}> = ({x, seat}) => (
  <g>
    <R x={x + 14} y={seat + 20} w={16} h={G - seat - 20} fill={P.woodD} off={4} sw={3} />
    <R x={x + 150} y={seat + 20} w={16} h={G - seat - 20} fill={P.woodD} off={4} sw={3} />
    <R x={x + 150} y={seat - 190} w={16} h={210} fill={P.woodD} off={4} sw={3} />
    <R x={x} y={seat} w={180} h={24} fill={P.teal} rx={5} />
  </g>
);
export const StepBox: React.FC<{x: number; w: number; h: number}> = ({x, w, h}) => (
  <g>
    <R x={x} y={G - h} w={w} h={h} fill={P.panelT} rx={8} />
    <R x={x - 6} y={G - h - 10} w={w + 12} h={16} fill={P.mus} rx={8} off={4} />
  </g>
);
export const Shadow: React.FC<{x: number; w: number}> = ({x, w}) => <ellipse cx={x} cy={G + 8} rx={w} ry={12} fill={P.ink} opacity=".22" />;

/* wall clock (sweep hand) */
export const Clock: React.FC<{x: number; y: number; r?: number; f: number; label?: string}> = ({x, y, r = 70, f, label}) => (
  <g transform={`translate(${x} ${y})`}>
    <Sh fill={P.cream} off={5} sw={4}>{(p) => <circle r={r} {...p} />}</Sh>
    {[...Array(12)].map((_, i) => <line key={i} x1={0} y1={-r + 8} x2={0} y2={-r + (i % 3 ? 16 : 24)} stroke={P.ink} strokeWidth={4} strokeLinecap="round" transform={`rotate(${i * 30})`} />)}
    <path d={`M0 0 L0 ${-r + 20}`} stroke={P.bur} strokeWidth={6} strokeLinecap="round" transform={`rotate(${f * 6})`} />
    <circle r={7} fill={P.ink} />
    {label && <T x={0} y={r + 44} size={34} fill={P.ink} anchor="middle">{label}</T>}
  </g>
);

/* ───────── kitchen ───────── */
export const Counter: React.FC<{x: number; w: number; top: number; color?: string}> = ({x, w, top, color = P.teal}) => (
  <g>
    <R x={x} y={top} w={w} h={G + 90 - top} fill={color} off={8} sw={4} />
    {[0.25, 0.5, 0.75].map((k) => <line key={k} x1={x + w * k} y1={top + 36} x2={x + w * k} y2={G + 90} stroke={P.ink} strokeWidth={3} opacity=".35" />)}
    <R x={x - 18} y={top - 22} w={w + 36} h={30} fill={P.cream} rx={6} off={6} />
  </g>
);

const Steam: React.FC<{x: number; y: number; f: number; n?: number}> = ({x, y, f, n = 3}) => (
  <g fill="none" stroke={P.cream} strokeWidth={7} strokeLinecap="round" opacity=".85">
    {[...Array(n)].map((_, i) => {
      const t = (f / 40 + i / n) % 1;
      const ox = (i - (n - 1) / 2) * 34;
      return <path key={i} transform={`translate(${x + ox} ${y - t * 60})`} opacity={Math.sin(Math.PI * t)}
        d={`M0 0 q-14 -18 0 -36 q14 -18 0 -36`} />;
    })}
  </g>
);

type F = {x: number; y: number; f: number; s?: number};
const wrapF = (x: number, y: number, s: number, ch: React.ReactNode) => <g transform={`translate(${x} ${y}) scale(${s})`}>{ch}</g>;

/** Rice porridge with pork, egg, ginger. (x,y) = bottom centre */
export const Porridge: React.FC<F> = ({x, y, f, s = 1.5}) => wrapF(x, y, s, <>
  <Steam x={0} y={-130} f={f} />
  <Sh fill={P.cream} off={5} sw={3.5}>{(p) => <path d="M-130 -80 Q-120 6 0 8 Q120 6 130 -80 Z" {...p} />}</Sh>
  <R x={-146} y={-96} w={292} h={22} fill={P.teal} rx={10} off={4} sw={3} />
  <E cx={0} cy={-98} rx={118} ry={20} fill={P.white} />
  <E cx={-36} cy={-102} rx={34} ry={14} fill={P.white} />
  <circle cx={-36} cy={-104} r={13} fill={P.mus} stroke={P.ink} strokeWidth={2.5} />
  {[[40, -100], [62, -96], [20, -92], [78, -104], [50, -108]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={6} fill={P.br} />)}
  {[[-80, -100], [-64, -92], [96, -98]].map(([a, b], i) => <path key={i} d={`M${a} ${b} l14 -6`} stroke={P.mus} strokeWidth={5} strokeLinecap="round" />)}
  <E cx={0} cy={22} rx={90} ry={12} fill={P.dirt} />
</>);

export const Latte: React.FC<F> = ({x, y, f, s = 1.5}) => wrapF(x, y, s, <>
  <Steam x={0} y={-110} f={f} n={2} />
  <E cx={0} cy={0} rx={130} ry={22} fill={P.cream} />
  <Sh fill={P.white} off={5} sw={3.5}>{(p) => <path d="M-84 -90 L-66 -6 Q0 22 66 -6 L84 -90 Z" {...p} />}</Sh>
  <Sh fill="none" off={4} sw={3}>{(p) => <path d="M80 -74 Q130 -76 120 -40 Q112 -14 70 -22" {...p} strokeWidth={9} />}</Sh>
  <E cx={0} cy={-90} rx={84} ry={17} fill={P.br} />
  <path d="M0 -88 q-26 -14 -12 -22 q12 -4 12 8 q0 -12 12 -8 q14 8 -12 22z" fill={P.cream} />
  {/* soy-milk carton */}
  <g transform="translate(190 -8)">
    <R x={0} y={-134} w={82} h={134} fill={P.oli} off={5} sw={3.5} />
    <polygon points="0,-134 41,-172 82,-134" fill={P.dol} stroke={P.ink} strokeWidth={3} />
    <circle cx={41} cy={-84} r={24} fill={P.cream} stroke={P.ink} strokeWidth={3} />
    <T x={41} y={-74} size={28} fill={P.ink} anchor="middle">Ca</T>
  </g>
</>);

export const Lunch: React.FC<F> = ({x, y, f, s = 1.4}) => wrapF(x, y, s, <>
  <Steam x={-30} y={-96} f={f} />
  <E cx={0} cy={0} rx={190} ry={36} fill={P.cream} off={6} />
  <E cx={0} cy={-4} rx={150} ry={26} fill={P.white} off={3} sw={2.5} />
  <Sh fill={P.white} off={4} sw={3}>{(p) => <path d="M-134 -8 Q-120 -78 -64 -76 Q-8 -78 -4 -8 Z" {...p} />}</Sh>
  <Sh fill={P.bur} off={4} sw={3}>{(p) => <path d="M0 -10 Q10 -52 60 -50 Q116 -50 136 -18 Q120 14 40 14 Q6 10 0 -10Z" {...p} />}</Sh>
  {[[60, -30], [96, -24], [30, -12]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={7} fill={P.br} />)}
  {[[40, -40, 56, -62], [88, -42, 104, -64], [76, -8, 112, -6]].map(([a, b, c, d], i) => <path key={i} d={`M${a} ${b} L${c} ${d}`} stroke={P.dol} strokeWidth={8} strokeLinecap="round" />)}
  <circle cx={118} cy={-34} r={6} fill="#B02A1C" />
  <g transform="translate(150 -38)">
    <E cx={0} cy={0} rx={24} ry={30} fill={P.white} off={3} sw={2.5} />
    <circle cx={0} cy={4} r={11} fill={P.mus} />
  </g>
</>);

export const Dessert: React.FC<F> = ({x, y, f, s = 1.5}) => wrapF(x, y, s, <>
  <Steam x={0} y={-140} f={f} n={2} />
  <Sh fill={P.rose} off={5} sw={3.5}>{(p) => <path d="M-120 -72 Q-110 10 0 12 Q110 10 120 -72 Z" {...p} />}</Sh>
  <R x={-136} y={-88} w={272} h={22} fill={P.roseD} rx={10} off={4} sw={3} />
  {[-70, -20, 30, 80].map((a, i) => <R key={i} x={a - 22} y={-120 + (i % 2) * 8} w={44} h={40} fill={P.white} rx={8} off={3} sw={2.5} />)}
  {[[-60, -104], [-12, -98], [40, -108], [84, -96], [10, -118], [-40, -122]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={3.6} fill={P.ink} />)}
  {/* banana half */}
  <g transform="translate(176 -30) rotate(-12)">
    <Sh fill={P.gold} off={4} sw={3}>{(p) => <path d="M-64 0 Q0 40 66 -14 Q74 -26 62 -30 Q4 6 -58 -24 Q-76 -20 -64 0Z" {...p} />}</Sh>
    <path d="M-62 -22 q-10 -16 -22 -14" stroke={P.dol} strokeWidth={8} strokeLinecap="round" />
  </g>
  {/* milk jug */}
  <g transform="translate(-196 -2)">
    <Sh fill={P.white} off={4} sw={3}>{(p) => <path d="M-30 -96 L-36 -6 H36 L30 -96 Z" {...p} />}</Sh>
    <R x={-34} y={-116} w={68} h={24} fill={P.teal} rx={6} off={3} sw={3} />
  </g>
</>);

export const Dinner: React.FC<F> = ({x, y, f, s = 1.3}) => wrapF(x, y, s, <>
  <Steam x={110} y={-122} f={f} n={2} />
  <E cx={0} cy={4} rx={240} ry={24} fill={P.cream} off={5} />
  {/* rice bowl */}
  <g transform="translate(-130 0)">
    <Sh fill={P.white} off={4} sw={3}>{(p) => <path d="M-60 -70 Q-120 -128 0 -134 Q120 -128 60 -70 Z" {...p} />}</Sh>
    <Sh fill={P.teal} off={4} sw={3}>{(p) => <path d="M-84 -74 Q-70 8 0 8 Q70 8 84 -74 Z" {...p} />}</Sh>
  </g>
  {/* soup bowl */}
  <g transform="translate(110 0)">
    <Sh fill={P.mus} off={4} sw={3}>{(p) => <path d="M-92 -86 Q-80 10 0 10 Q80 10 92 -86 Z" {...p} />}</Sh>
    <E cx={0} cy={-88} rx={92} ry={16} fill="#EFD9A0" />
    {[-44, 4, 48].map((a, i) => <R key={i} x={a - 14} y={-100 + (i % 2) * 6} w={28} h={24} fill={P.white} rx={5} off={2.5} sw={2.5} />)}
    {[[-20, -86], [30, -80], [-62, -84]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={5} fill={P.br} />)}
  </g>
  {/* fried fish */}
  <g transform="translate(-4 -150) rotate(-8)">
    <Sh fill={P.dirt} off={4} sw={3}>{(p) => <path d="M-56 0 Q-10 -34 46 -4 Q-10 34 -56 0Z" {...p} />}</Sh>
    <Sh fill={P.dirt} off={4} sw={3}>{(p) => <path d="M44 -4 L78 -26 L78 20 Z" {...p} />}</Sh>
    <circle cx={-34} cy={-4} r={4} fill={P.ink} />
    <path d="M-12 -14 q10 14 0 26 M8 -12 q10 14 0 24" stroke={P.ink} strokeWidth={2.5} fill="none" opacity=".5" />
  </g>
</>);

export const Milk: React.FC<F> = ({x, y, f, s = 1.6}) => wrapF(x, y, s, <>
  <Steam x={0} y={-150} f={f} n={2} />
  <E cx={0} cy={0} rx={96} ry={16} fill={P.cream} />
  <Sh fill="#FFFFFF" off={5} sw={3.5}>{(p) => <path d="M-52 -140 L-44 -6 Q0 12 44 -6 L52 -140 Z" {...p} />}</Sh>
  <path d="M-48 -112 H48 L44 -6 Q0 12 -44 -6Z" fill={P.white} />
  <Sh fill="none" off={4} sw={3}>{(p) => <path d="M50 -110 Q100 -112 92 -66 Q86 -40 46 -46" {...p} strokeWidth={9} />}</Sh>
  {/* moon & star on the wall */}
  <g transform="translate(-170 -190)">
    <path d="M0 -40 A44 44 0 1 0 38 26 A34 34 0 1 1 0 -40Z" fill={P.mus} stroke={P.ink} strokeWidth={3} />
  </g>
</>);
