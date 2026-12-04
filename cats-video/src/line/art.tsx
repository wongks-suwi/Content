import React from "react";
import {Easing, interpolate} from "remotion";

/* palette taken from the reference film: deep navy walls, cream rooms, coral pipes, tomato machines, teal + mustard accents */
export const C = {
  bg: "#EFE6D2", grid: "#E3D8BE", ink: "#121B3F", navy: "#16234A", navy2: "#24396B", navy3: "#31498A",
  orange: "#E8553A", yellow: "#E8AC2E", teal: "#2A9D8F", pink: "#F08B7E", coral: "#E8776B", coralL: "#F4A596",
  blue: "#3F6FD8", violet: "#6B5BD6", cocoa: "#7A3E1D", cocoaD: "#4F2610", milk: "#FFF3DA", skin: "#F4C09A",
  steel: "#6C7FA6", steelL: "#C3CCE0", green: "#3DBE7A", red: "#E23B2E", redD: "#A92A20", night: "#1F2F63",
  white: "#FFFFFF", cream: "#F3E3B8", cream2: "#D9CDAE", gold: "#E8AC2E", goldD: "#B98417", tealD: "#1C6F66",
};
export const ip = (f: number, i: number[], o: number[], e: (t: number) => number = Easing.inOut(Easing.cubic)) =>
  interpolate(f, i, o, {extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e});
export const out = Easing.out(Easing.cubic);
export const back = Easing.out(Easing.back(1.8));
export const bounce = Easing.out(Easing.bounce);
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

/* flat shape with a thin ink outline (no drop shadow: the reference is flat) */
export const Sh: React.FC<{d: string; fill?: string; sw?: number; sh?: number; op?: number; tf?: string; stroke?: string}> =
  ({d, fill = C.white, sw = 3.5, op = 1, tf, stroke = C.ink}) => (
    <path d={d} transform={tf} fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" opacity={op} />
  );

export const Rivets: React.FC<{x: number; y: number; n: number; gap?: number; c?: string; r?: number; vertical?: boolean}> = ({x, y, n, gap = 22, c = C.cream, r = 3.2, vertical}) => (
  <g fill={c}>{Array.from({length: n}).map((_, i) => <circle key={i} cx={vertical ? x : x + i * gap} cy={vertical ? y + i * gap : y} r={r} />)}</g>
);

export const Limb: React.FC<{d: string; c: string; w?: number}> = ({d, c, w = 20}) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke={C.ink} strokeWidth={w + 7} />
    <path d={d} stroke={c} strokeWidth={w} />
  </g>
);

/* pipe: ink outline, coloured core, highlight, flanges, optional flow dashes */
export const Pipe: React.FC<{d: string; c?: string; w?: number; f?: number; flow?: string; o?: number}> = ({d, c = C.coral, w = 26, f = 0, flow, o = 1}) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={o}>
    <path d={d} stroke={C.ink} strokeWidth={w + 8} />
    <path d={d} stroke={c} strokeWidth={w} />
    <path d={d} stroke="#fff" strokeWidth={3} opacity={0.28} transform="translate(-4 -4)" />
    {flow && <path d={d} stroke={flow} strokeWidth={w * 0.34} strokeDasharray="18 22" strokeDashoffset={-f * 3} />}
  </g>
);

export const Flow: React.FC<{d: string; f: number; c?: string; w?: number; o?: number}> = ({d, f, c = C.cream, w = 8, o = 1}) => (
  <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeDasharray="14 14" strokeDashoffset={-f * 2.6} opacity={o} />
);

/* vessel (glass or jar) with liquid, thin outline */
export const Vessel: React.FC<{id: string; x: number; y: number; w: number; h: number; taper?: number; level: number; c: string; foam?: number; glass?: string; wob?: number; f?: number}> =
  ({id, x, y, w, h, taper = 10, level, c, foam = 0, glass = "#E6F0FF", wob = 0, f = 0}) => {
    const d = `M${x} ${y}L${x + taper} ${y + h - 8}Q${x + taper + 2} ${y + h} ${x + taper + 12} ${y + h}H${x + w - taper - 12}Q${x + w - taper - 2} ${y + h} ${x + w - taper} ${y + h - 8}L${x + w} ${y}Z`;
    const top = y + h - (h - 6) * level;
    return (
      <g>
        <path d={d} fill={glass} opacity={0.85} />
        <clipPath id={id}><path d={d} /></clipPath>
        <g clipPath={`url(#${id})`}>
          {level > 0 && <rect x={x - 4} y={top + Math.sin(f / 3) * wob} width={w + 8} height={h} fill={c} />}
          {foam > 0 && level > 0 && (
            <g>
              <rect x={x - 4} y={top - 6 - foam * 24} width={w + 8} height={foam * 24 + 12} fill={C.milk} />
              {Array.from({length: 7}).map((_, i) => <circle key={i} cx={x + 8 + i * (w - 16) / 6} cy={top - 6 - foam * 24} r={10 + (i % 3) * 3} fill={C.milk} />)}
            </g>
          )}
          <path d={`M${x + 14} ${y + 14}L${x + 20} ${y + h - 30}`} stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.6} />
        </g>
        <path d={d} fill="none" stroke={C.ink} strokeWidth={3.5} strokeLinejoin="round" />
      </g>
    );
  };

/* icons ----------------------------------------------------------------- */
export const Heart: React.FC<{x: number; y: number; s?: number; c?: string; o?: number; rot?: number}> = ({x, y, s = 1, c = C.pink, o = 1, rot = 0}) => (
  <path d="M0 22C-34 -2 -26 -30 -10 -30C-4 -30 0 -26 0 -20C0 -26 4 -30 10 -30C26 -30 34 -2 0 22Z" fill={c} stroke={C.ink} strokeWidth={3.5} strokeLinejoin="round" opacity={o} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} />
);
export const Spark: React.FC<{x: number; y: number; f: number; at: number; s?: number; c?: string}> = ({x, y, f, at, s = 1, c = C.gold}) => {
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
      <circle r={24} fill={C.teal} stroke={C.ink} strokeWidth={3.5} />
      <path d="M-11 1l8 9l15 -18" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};
/* "no": red ring + bar, like the stop sign in the reference; optional pictogram inside */
export const No: React.FC<{x: number; y: number; s?: number; f: number; at: number; r?: number; children?: React.ReactNode; bar?: boolean}> = ({x, y, s = 1, f, at, r = 46, children, bar}) => {
  const p = pop(f, at, 14);
  if (p <= 0) return null;
  const shake = f > at + 14 && f < at + 26 ? Math.sin((f - at) * 2.4) * 3 : 0;
  return (
    <g transform={`translate(${x + shake} ${y}) scale(${s * p})`}>
      {children ? (
        <>
          <circle r={r + 5} fill="#fff" stroke={C.ink} strokeWidth={3.5} />
          {children}
          <circle r={r} fill="none" stroke={C.red} strokeWidth={9} />
          <path d={`M${-r * 0.7} ${-r * 0.7}L${r * 0.7} ${r * 0.7}`} stroke={C.red} strokeWidth={9} strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle r={r} fill={C.red} stroke={C.ink} strokeWidth={3.5} />
          <rect x={-r * 0.62} y={-r * 0.16} width={r * 1.24} height={r * 0.32} rx={r * 0.06} fill="#fff" />
        </>
      )}
      {bar && <g />}
    </g>
  );
};
export const Bean: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 20}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <ellipse rx={20} ry={28} fill={C.cocoaD} stroke={C.ink} strokeWidth={3.5} />
    <path d="M0 -26Q-10 0 0 26" stroke={C.cream} strokeWidth={4} fill="none" strokeLinecap="round" />
  </g>
);
export const Pie: React.FC<{r: number; a: number; c: string; o?: number}> = ({r, a, c, o = 1}) => {
  const t = Math.min(0.9999, Math.max(0, a)) * 2 * Math.PI;
  const x = Math.sin(t) * r, y = -Math.cos(t) * r;
  return a <= 0 ? null : <path d={`M0 0L0 ${-r}A${r} ${r} 0 ${t > Math.PI ? 1 : 0} 1 ${x} ${y}Z`} fill={c} opacity={o} />;
};
/* timer dial (gold bezel) */
export const Clock: React.FC<{x: number; y: number; r?: number; f: number; at: number; dur: number; turns?: number; c?: string; o?: number}> = ({x, y, r = 56, f, at, dur, turns = 1, c = C.teal, o = 1}) => {
  const p = pop(f, at - 6, 12);
  const a = ip(f, [at, at + dur], [0, turns], Easing.inOut(Easing.quad));
  if (p <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${p})`} opacity={o}>
      <circle r={r + 7} fill={C.gold} stroke={C.ink} strokeWidth={3.5} />
      <circle r={r} fill={C.cream} stroke={C.ink} strokeWidth={3} />
      <Pie r={r - 4} a={a % 1.0001 === 0 && a > 0 ? 0.9999 : a % 1} c={c} o={0.9} />
      {Array.from({length: 12}).map((_, i) => <path key={i} d={`M0 ${-r + 6}v${i % 3 === 0 ? 11 : 6}`} transform={`rotate(${i * 30})`} stroke={C.ink} strokeWidth={3} strokeLinecap="round" />)}
      <path d={`M0 0L${Math.sin(a * 2 * Math.PI) * (r - 14)} ${-Math.cos(a * 2 * Math.PI) * (r - 14)}`} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
      <circle r={6} fill={C.red} stroke={C.ink} strokeWidth={2.5} />
    </g>
  );
};
/* round gauge with a needle: v 0..1 */
export const Dial: React.FC<{x: number; y: number; r?: number; v: number; f?: number; zone?: [number, number]; zc?: string; pin?: number}> = ({x, y, r = 56, v, zone = [0.8, 1], zc = C.teal, pin}) => {
  const ang = (t: number) => (-130 + t * 260) * Math.PI / 180;
  const pt = (t: number, rad: number) => `${Math.sin(ang(t)) * rad} ${-Math.cos(ang(t)) * rad}`;
  const arc = (a: number, b: number, rad: number) => `M${pt(a, rad)}A${rad} ${rad} 0 ${(b - a) * 260 > 180 ? 1 : 0} 1 ${pt(b, rad)}`;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r + 7} fill={C.gold} stroke={C.ink} strokeWidth={3.5} />
      <circle r={r} fill={C.cream} stroke={C.ink} strokeWidth={3} />
      <path d={arc(0, 1, r - 12)} stroke={C.cream2} strokeWidth={10} fill="none" strokeLinecap="round" />
      <path d={arc(zone[0], zone[1], r - 12)} stroke={zc} strokeWidth={10} fill="none" strokeLinecap="round" />
      {pin !== undefined && <path d={`M${pt(pin, r - 24)}L${pt(pin, r - 2)}`} stroke={C.red} strokeWidth={5} strokeLinecap="round" />}
      <path d={`M0 0L${pt(v, r - 18)}`} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
      <circle r={7} fill={C.red} stroke={C.ink} strokeWidth={2.5} />
    </g>
  );
};
export const Steam: React.FC<{x: number; y: number; f: number; n?: number; h?: number; c?: string}> = ({x, y, f, n = 3, h = 90, c = "#fff"}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const t = ((f / 46 + i / n) % 1);
      const dx = Math.sin(f / 9 + i * 2) * 8 + (i - (n - 1) / 2) * 24;
      return <path key={i} d={`M${x + dx} ${y - t * h}q12 -14 0 -28q-12 -14 0 -28`} stroke={c} strokeWidth={8} fill="none" strokeLinecap="round" opacity={Math.sin(Math.PI * t) * 0.9} />;
    })}
  </g>
);
export const Flame: React.FC<{x: number; y: number; s?: number; f: number; o?: number}> = ({x, y, s = 1, f, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s * (1 + Math.sin(f / 3) * 0.06)} ${s * (1 + Math.sin(f / 2.3) * 0.1)})`} opacity={o}>
    <path d="M0 -40Q26 -12 20 8Q16 24 0 26Q-16 24 -20 8Q-24 -4 -10 -18Q-6 -4 0 -4Q8 -18 0 -40Z" fill={C.orange} stroke={C.ink} strokeWidth={3.5} strokeLinejoin="round" />
    <path d="M0 -10Q12 4 8 14Q4 22 0 22Q-8 20 -8 12Q-6 4 0 -10Z" fill={C.gold} />
  </g>
);

/* workers --------------------------------------------------------------- */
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
const pl = (a: P2[]) => `M${a[0][0]} ${a[0][1]}Q${a[1][0]} ${a[1][1]} ${a[2][0]} ${a[2][1]}`;
/* factory worker: white coat, red hard hat (barista) */
export const Barista: React.FC<{x: number; y: number; s?: number; f: number; mood?: Mood; night?: boolean; yawn?: number; armL?: P2[]; armR?: P2[]; flip?: boolean; legs?: boolean}> =
  ({x, y, s = 1, f, mood = "flat", night = false, yawn = 0, armL, armR, flip = false, legs = true}) => {
    const bob = Math.sin(f / 13) * 3;
    const L = armL ?? [[-56, -150], [-80, -90], [-66, -50]];
    const R = armR ?? [[56, -150], [80, -90], [66, -50]];
    return (
      <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
        {legs && <><Limb d="M-22 -40V-4" c={C.navy2} w={24} /><Limb d="M22 -40V-4" c={C.navy2} w={24} /><path d="M-44 4h30M14 4h30" stroke={C.ink} strokeWidth={9} strokeLinecap="round" /></>}
        <g transform={`translate(0 ${bob})`}>
          <Limb d={pl(L)} c="#fff" w={20} /><Limb d={pl(R)} c="#fff" w={20} />
          <circle cx={L[2][0]} cy={L[2][1]} r={11} fill={C.skin} stroke={C.ink} strokeWidth={3} />
          <circle cx={R[2][0]} cy={R[2][1]} r={11} fill={C.skin} stroke={C.ink} strokeWidth={3} />
          <Sh d={rr(-48, -190, 96, 160, 26)} fill="#fff" />
          <path d="M0 -190V-30" stroke={C.cream2} strokeWidth={3} />
          <rect x={14} y={-150} width={22} height={26} rx={4} fill={C.teal} stroke={C.ink} strokeWidth={3} />
          <Sh d={circ(0, -238, 46)} fill={C.skin} />
          <path d="M-48 -240Q-46 -292 0 -292Q46 -292 48 -240Z" fill={night ? C.violet : C.red} stroke={C.ink} strokeWidth={3.5} strokeLinejoin="round" />
          <path d="M-58 -240H58" stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
          {night && <><path d="M30 -270Q70 -250 60 -210" stroke={C.ink} strokeWidth={4} fill="none" strokeLinecap="round" /><circle cx={60} cy={-208 + Math.sin(f / 7) * 3} r={9} fill="#fff" stroke={C.ink} strokeWidth={3.5} /></>}
          <Face y={-226} mood={mood} f={f} yawn={yawn} />
        </g>
      </g>
    );
  };
/* inspector / coach: teal coat, gold hard hat */
export const Coach: React.FC<{x: number; y: number; s?: number; f: number; mood?: Mood; arm?: P2[]; flip?: boolean}> = ({x, y, s = 1, f, mood = "flat", arm, flip = false}) => {
  const bob = Math.sin(f / 15 + 1) * 3;
  const A = arm ?? [[62, -120], [96, -100], [84, -64]];
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <Limb d="M-26 -30V-4" c={C.navy2} w={24} /><Limb d="M26 -30V-4" c={C.navy2} w={24} />
      <path d="M-48 4h34M14 4h34" stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
      <g transform={`translate(0 ${bob})`}>
        <Limb d="M-62 -120Q-96 -90 -80 -56" c={C.teal} w={22} />
        <Limb d={pl(A)} c={C.teal} w={22} />
        <circle cx={-80} cy={-56} r={11} fill={C.skin} stroke={C.ink} strokeWidth={3} />
        <circle cx={A[2][0]} cy={A[2][1]} r={11} fill={C.skin} stroke={C.ink} strokeWidth={3} />
        <Sh d={ell(0, -96, 72, 86)} fill={C.teal} />
        <path d="M-30 -158L0 -130L30 -158" stroke={C.ink} strokeWidth={4} fill="none" />
        <circle cx={0} cy={-100 + Math.sin(f / 5) * 3} r={11} fill={C.gold} stroke={C.ink} strokeWidth={3.5} />
        <Sh d={circ(0, -236, 46)} fill={C.skin} />
        <path d="M-48 -240Q-46 -292 0 -292Q46 -292 48 -240Z" fill={C.gold} stroke={C.ink} strokeWidth={3.5} strokeLinejoin="round" />
        <path d="M-58 -240H58" stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
        <Face y={-226} mood={mood} f={f} />
      </g>
    </g>
  );
};
