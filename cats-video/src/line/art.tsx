import React from "react";
import {Easing, interpolate} from "remotion";

export const C = {
  bg: "#F5F1E8", grid: "#E6E0D1", ink: "#1B2A41", orange: "#FF6B2C", yellow: "#FFC93C", teal: "#12B5A0", pink: "#FF5C93",
  blue: "#2F80ED", violet: "#7B5CFA", cocoa: "#8B4A24", cocoaD: "#5E2F14", milk: "#FFF4DC", skin: "#F7C39A", steel: "#5C6B8A",
  steelL: "#C9D1E3", green: "#2DBE60", red: "#F0443A", night: "#1E2461", white: "#FFFFFF", cream: "#F6E2B3",
};
export const ip = (f: number, i: number[], o: number[], e: (t: number) => number = Easing.inOut(Easing.cubic)) =>
  interpolate(f, i, o, {extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e});
export const out = Easing.out(Easing.cubic);
export const back = Easing.out(Easing.back(1.8));
export const bounce = Easing.out(Easing.bounce);
export const lin = (t: number) => t;
export const pop = (f: number, at: number, d = 12) => ip(f, [at, at + d], [0, 1], back);
export const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0) / 4294967295; };
export const mix = (a: string, b: string, t: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join("");
};

export const rr = (x: number, y: number, w: number, h: number, r = 12) =>
  `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;
export const circ = (cx: number, cy: number, r: number) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
export const ell = (cx: number, cy: number, rx: number, ry: number) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;

/* flat shape with outline + hard offset shadow */
export const Sh: React.FC<{d: string; fill?: string; sw?: number; sh?: number; op?: number; tf?: string; stroke?: string}> =
  ({d, fill = C.white, sw = 5, sh = 8, op = 1, tf, stroke = C.ink}) => (
    <g transform={tf} opacity={op}>
      {sh > 0 && <path d={d} transform={`translate(${sh} ${sh})`} fill={C.ink} opacity={0.16} />}
      <path d={d} fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" />
    </g>
  );

export const Limb: React.FC<{d: string; c: string; w?: number}> = ({d, c, w = 22}) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke={C.ink} strokeWidth={w + 9} />
    <path d={d} stroke={c} strokeWidth={w} />
  </g>
);

export const Flow: React.FC<{d: string; f: number; c?: string; w?: number; o?: number}> = ({d, f, c = C.ink, w = 5, o = 1}) => (
  <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeDasharray="16 14" strokeDashoffset={-f * 2.2} opacity={o} />
);

export const Belt: React.FC<{x1: number; x2: number; y: number; f: number; id: string; sp?: number}> = ({x1, x2, y, f, id, sp = 2.4}) => {
  const w = x2 - x1;
  const off = (f * sp) % 56;
  const n = Math.ceil(w / 56) + 2;
  const ro = Math.floor(w / 84);
  return (
    <g>
      <Sh d={rr(x1, y, w, 36, 18)} fill={C.steel} sh={10} />
      <clipPath id={id}><rect x={x1 + 16} y={y + 5} width={w - 32} height={26} /></clipPath>
      <g clipPath={`url(#${id})`}>
        {Array.from({length: n}).map((_, i) => <path key={i} d={`M${x1 + i * 56 + off - 56} ${y + 9}l10 9l-10 9`} stroke={C.steelL} strokeWidth={4} fill="none" strokeLinecap="round" />)}
      </g>
      {Array.from({length: ro + 1}).map((_, i) => {
        const cx = x1 + 40 + i * ((w - 80) / ro);
        return (
          <g key={i}>
            <path d={`M${cx} ${y + 36}V${y + 120}`} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
            <circle cx={cx} cy={y + 62} r={15} fill={C.yellow} stroke={C.ink} strokeWidth={5} />
            <path d={`M${cx} ${y + 62}l${Math.cos(f * sp * 0.07) * 11} ${Math.sin(f * sp * 0.07) * 11}`} stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
          </g>
        );
      })}
      <path d={`M${x1 - 10} ${y + 120}H${x2 + 10}`} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
    </g>
  );
};

/* glass / jar with liquid inside */
export const Vessel: React.FC<{id: string; x: number; y: number; w: number; h: number; taper?: number; level: number; c: string; foam?: number; glass?: string; wob?: number; f?: number}> =
  ({id, x, y, w, h, taper = 10, level, c, foam = 0, glass = "#DDEBFF", wob = 0, f = 0}) => {
    const d = `M${x} ${y}L${x + taper} ${y + h - 8}Q${x + taper + 2} ${y + h} ${x + taper + 12} ${y + h}H${x + w - taper - 12}Q${x + w - taper - 2} ${y + h} ${x + w - taper} ${y + h - 8}L${x + w} ${y}Z`;
    const top = y + h - (h - 6) * level;
    return (
      <g>
        <path d={d} transform="translate(8 8)" fill={C.ink} opacity={0.16} />
        <path d={d} fill={glass} opacity={0.75} />
        <clipPath id={id}><path d={d} /></clipPath>
        <g clipPath={`url(#${id})`}>
          {level > 0 && <rect x={x - 4} y={top + Math.sin(f / 3) * wob} width={w + 8} height={h} fill={c} />}
          {foam > 0 && level > 0 && (
            <g>
              <rect x={x - 4} y={top - 6 - foam * 26} width={w + 8} height={foam * 26 + 12} fill={C.milk} />
              {Array.from({length: 7}).map((_, i) => <circle key={i} cx={x + 8 + i * (w - 16) / 6} cy={top - 6 - foam * 26} r={10 + (i % 3) * 3} fill={C.milk} stroke={C.ink} strokeWidth={0} />)}
            </g>
          )}
          <path d={`M${x + 14} ${y + 14}L${x + 20} ${y + h - 30}`} stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={0.6} />
        </g>
        <path d={d} fill="none" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      </g>
    );
  };

/* icons ----------------------------------------------------------------- */
export const Heart: React.FC<{x: number; y: number; s?: number; c?: string; o?: number; rot?: number}> = ({x, y, s = 1, c = C.pink, o = 1, rot = 0}) => (
  <path d="M0 22C-34 -2 -26 -30 -10 -30C-4 -30 0 -26 0 -20C0 -26 4 -30 10 -30C26 -30 34 -2 0 22Z" fill={c} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" opacity={o} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} />
);
export const Spark: React.FC<{x: number; y: number; f: number; at: number; s?: number; c?: string}> = ({x, y, f, at, s = 1, c = C.yellow}) => {
  const t = ip(f, [at, at + 26], [0, 1], Easing.linear);
  if (t <= 0 || t >= 1) return null;
  const k = Math.sin(Math.PI * t) * s;
  return <path d="M0 -26Q3 -4 26 0Q3 4 0 26Q-3 4 -26 0Q-3 -4 0 -26Z" fill={c} stroke={C.ink} strokeWidth={3} strokeLinejoin="round" transform={`translate(${x} ${y}) rotate(${t * 80}) scale(${k})`} />;
};
export const Check: React.FC<{x: number; y: number; s?: number; f: number; at: number}> = ({x, y, s = 1, f, at}) => {
  const p = pop(f, at, 14);
  if (p <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * p})`}>
      <circle r={24} fill={C.green} stroke={C.ink} strokeWidth={4} />
      <path d="M-11 1l8 9l15 -18" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};
export const No: React.FC<{x: number; y: number; s?: number; f: number; at: number; r?: number; children?: React.ReactNode}> = ({x, y, s = 1, f, at, r = 46, children}) => {
  const p = pop(f, at, 14);
  if (p <= 0) return null;
  const shake = f > at + 14 && f < at + 26 ? Math.sin((f - at) * 2.4) * 3 : 0;
  return (
    <g transform={`translate(${x + shake} ${y}) scale(${s * p})`}>
      <circle r={r + 6} fill="#fff" stroke={C.ink} strokeWidth={4} />
      {children}
      <circle r={r} fill="none" stroke={C.red} strokeWidth={10} />
      <path d={`M${-r * 0.7} ${-r * 0.7}L${r * 0.7} ${r * 0.7}`} stroke={C.red} strokeWidth={10} strokeLinecap="round" />
    </g>
  );
};
export const Bean: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 20}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <ellipse rx={20} ry={28} fill={C.cocoaD} stroke={C.ink} strokeWidth={4} />
    <path d="M0 -26Q-10 0 0 26" stroke={C.cream} strokeWidth={4} fill="none" strokeLinecap="round" />
  </g>
);
export const Pie: React.FC<{r: number; a: number; c: string; o?: number}> = ({r, a, c, o = 1}) => {
  const t = Math.min(0.9999, Math.max(0, a)) * 2 * Math.PI;
  const x = Math.sin(t) * r, y = -Math.cos(t) * r;
  return a <= 0 ? null : <path d={`M0 0L0 ${-r}A${r} ${r} 0 ${t > Math.PI ? 1 : 0} 1 ${x} ${y}Z`} fill={c} opacity={o} />;
};
export const Clock: React.FC<{x: number; y: number; r?: number; f: number; at: number; dur: number; turns?: number; c?: string; o?: number}> = ({x, y, r = 56, f, at, dur, turns = 1, c = C.violet, o = 1}) => {
  const p = pop(f, at - 6, 12);
  const a = ip(f, [at, at + dur], [0, turns], Easing.inOut(Easing.quad));
  if (p <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${p})`} opacity={o}>
      <circle r={r + 6} fill={C.ink} opacity={0.16} transform="translate(8 8)" />
      <circle r={r} fill="#fff" stroke={C.ink} strokeWidth={5} />
      <Pie r={r - 4} a={a % 1.0001 === 0 && a > 0 ? 0.9999 : a % 1} c={c} o={0.9} />
      {Array.from({length: 12}).map((_, i) => <path key={i} d={`M0 ${-r + 7}v${i % 3 === 0 ? 10 : 5}`} transform={`rotate(${i * 30})`} stroke={C.ink} strokeWidth={3} strokeLinecap="round" />)}
      <path d={`M0 0L${Math.sin(a * 2 * Math.PI) * (r - 14)} ${-Math.cos(a * 2 * Math.PI) * (r - 14)}`} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
      <circle r={6} fill={C.ink} />
    </g>
  );
};
export const Steam: React.FC<{x: number; y: number; f: number; n?: number; h?: number; c?: string}> = ({x, y, f, n = 3, h = 90, c = "#fff"}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const t = ((f / 46 + i / n) % 1);
      const dx = Math.sin(f / 9 + i * 2) * 8 + (i - (n - 1) / 2) * 24;
      return <path key={i} d={`M${x + dx} ${y - t * h}q12 -14 0 -28q-12 -14 0 -28`} stroke={c} strokeWidth={9} fill="none" strokeLinecap="round" opacity={Math.sin(Math.PI * t) * 0.9} />;
    })}
  </g>
);
export const Flame: React.FC<{x: number; y: number; s?: number; f: number; o?: number}> = ({x, y, s = 1, f, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s * (1 + Math.sin(f / 3) * 0.06)} ${s * (1 + Math.sin(f / 2.3) * 0.1)})`} opacity={o}>
    <path d="M0 -40Q26 -12 20 8Q16 24 0 26Q-16 24 -20 8Q-24 -4 -10 -18Q-6 -4 0 -4Q8 -18 0 -40Z" fill={C.orange} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
    <path d="M0 -10Q12 4 8 14Q4 22 0 22Q-8 20 -8 12Q-6 4 0 -10Z" fill={C.yellow} />
  </g>
);

/* characters ------------------------------------------------------------ */
export type Mood = "flat" | "wow" | "happy" | "sleepy" | "intense";
const Face: React.FC<{y: number; mood: Mood; f: number; yawn?: number}> = ({y, mood, f, yawn = 0}) => {
  const blink = f % 100 < 4;
  return (
    <g>
      {mood === "sleepy" ? <path d={`M-20 ${y}q7 7 14 0M6 ${y}q7 7 14 0`} stroke={C.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
        : blink ? <path d={`M-20 ${y}h14M6 ${y}h14`} stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
        : mood === "wow" ? <><circle cx={-13} cy={y} r={9} fill="#fff" stroke={C.ink} strokeWidth={3} /><circle cx={13} cy={y} r={9} fill="#fff" stroke={C.ink} strokeWidth={3} /><circle cx={-12} cy={y} r={3.5} fill={C.ink} /><circle cx={14} cy={y} r={3.5} fill={C.ink} /></>
        : <><circle cx={-13} cy={y} r={4.5} fill={C.ink} /><circle cx={13} cy={y} r={4.5} fill={C.ink} /></>}
      {mood === "intense" && <path d={`M-24 ${y - 12}l16 6M24 ${y - 12}l-16 6`} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />}
      {mood === "happy" ? <path d={`M-12 ${y + 16}q12 14 24 0`} stroke={C.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
        : mood === "wow" ? <ellipse cx={0} cy={y + 20} rx={7} ry={10} fill={C.ink} />
        : mood === "sleepy" ? <ellipse cx={0} cy={y + 20} rx={6 + yawn * 4} ry={4 + yawn * 12} fill={C.ink} />
        : <path d={`M-10 ${y + 20}h20`} stroke={C.ink} strokeWidth={4} strokeLinecap="round" />}
    </g>
  );
};
type P2 = [number, number];
export const Barista: React.FC<{x: number; y: number; s?: number; f: number; mood?: Mood; night?: boolean; yawn?: number; armL?: P2[]; armR?: P2[]; flip?: boolean; legs?: boolean}> =
  ({x, y, s = 1, f, mood = "flat", night = false, yawn = 0, armL, armR, flip = false, legs = true}) => {
    const bob = Math.sin(f / 13) * 3;
    const L = armL ?? [[-56, -150], [-80, -90], [-66, -50]];
    const R = armR ?? [[56, -150], [80, -90], [66, -50]];
    const pl = (a: P2[]) => `M${a[0][0]} ${a[0][1]}Q${a[1][0]} ${a[1][1]} ${a[2][0]} ${a[2][1]}`;
    return (
      <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
        {legs && <><Limb d="M-24 -40V0" c={C.steel} w={26} /><Limb d="M24 -40V0" c={C.steel} w={26} /><path d="M-50 4h34M16 4h34" stroke={C.ink} strokeWidth={9} strokeLinecap="round" /></>}
        <g transform={`translate(0 ${bob})`}>
          <Limb d={pl(L)} c={C.skin} w={20} />
          <Limb d={pl(R)} c={C.skin} w={20} />
          <Sh d={rr(-48, -190, 96, 160, 28)} fill={C.teal} sh={6} />
          <Sh d={rr(-30, -190, 60, 70, 12)} fill={C.yellow} sh={0} sw={4} />
          <Sh d={circ(0, -238, 46)} fill={C.skin} sh={6} />
          <path d="M-46 -240Q-44 -290 0 -290Q44 -290 46 -240Q20 -256 -46 -240Z" fill={night ? C.violet : C.orange} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
          {night && <><path d="M30 -270Q70 -250 60 -210" stroke={C.ink} strokeWidth={5} fill="none" strokeLinecap="round" /><circle cx={60} cy={-208 + Math.sin(f / 7) * 3} r={9} fill="#fff" stroke={C.ink} strokeWidth={4} /></>}
          <Face y={-236} mood={mood} f={f} yawn={yawn} />
        </g>
      </g>
    );
  };
export const Coach: React.FC<{x: number; y: number; s?: number; f: number; mood?: Mood; arm?: P2[]; flip?: boolean}> = ({x, y, s = 1, f, mood = "flat", arm, flip = false}) => {
  const bob = Math.sin(f / 15 + 1) * 3;
  const A = arm ?? [[62, -120], [96, -100], [84, -64]];
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <Limb d="M-30 -30V0" c={C.steel} w={26} /><Limb d="M30 -30V0" c={C.steel} w={26} />
      <path d="M-56 4h40M16 4h40" stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
      <g transform={`translate(0 ${bob})`}>
        <Limb d={`M-62 -120Q-96 -90 -80 -56`} c={C.blue} w={22} />
        <Limb d={`M${A[0][0]} ${A[0][1]}Q${A[1][0]} ${A[1][1]} ${A[2][0]} ${A[2][1]}`} c={C.blue} w={22} />
        <Sh d={ell(0, -96, 76, 86)} fill={C.blue} sh={6} />
        <path d="M-30 -158L0 -130L30 -158" stroke={C.ink} strokeWidth={4} fill="none" />
        <circle cx={0} cy={-100 + Math.sin(f / 5) * 3} r={11} fill={C.yellow} stroke={C.ink} strokeWidth={4} />
        <Sh d={circ(0, -236, 46)} fill={C.skin} sh={6} />
        <path d="M-48 -240Q-44 -296 4 -292Q46 -288 48 -240Q20 -258 -48 -240Z" fill={C.orange} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
        <Face y={-232} mood={mood} f={f} />
      </g>
    </g>
  );
};
