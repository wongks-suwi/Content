import React from "react";
import {AbsoluteFill, Easing, interpolate, useVideoConfig} from "remotion";

export const C = {
  cream: "#F3E5C3", mus: "#E0A526", bur: "#D2572B", teal: "#2F7F7A", oli: "#7A8B3A",
  br: "#4A3025", sky: "#F6D9A0", dtl: "#1F5C58", dol: "#566329", dirt: "#B9855A", ink: "#3A2519",
  gold: "#F4D26A",
};

export const ip = (
  f: number, inp: number[], out: number[],
  e: (t: number) => number = Easing.inOut(Easing.cubic),
) => interpolate(f, inp, out, {extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e});

export const useLayout = () => {
  const {width: W, height: H} = useVideoConfig();
  const V = H > W;
  const G = V ? 300 : 230; // ground horizon line (world y, 0 = screen centre)
  return {W, H, V, G, F: G + 70, cs: V ? 1.25 : 1, hw: W / 2, hh: H / 2};
};

/** Draws a shape twice: flat fill + slightly mis-registered outline (mid-century print look). */
export const Sh: React.FC<{fill: string; off?: number; sw?: number; children: (p: any) => React.ReactNode}> = ({fill, off = 7, sw = 4, children}) => (
  <>
    <g>{children({fill})}</g>
    <g transform={`translate(${off} ${-off * 0.7})`}>{children({fill: "none", stroke: C.ink, strokeWidth: sw, strokeLinejoin: "round"})}</g>
  </>
);

export const Stage: React.FC<{children: React.ReactNode; bg?: string; fade?: number}> = ({children, bg = C.sky}) => {
  const {W, H} = useLayout();
  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`${-W / 2} ${-H / 2} ${W} ${H}`} style={{display: "block"}}>
        <defs>
          <pattern id="grain" width="9" height="9" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1" fill="#4A3025" /><circle cx="6.5" cy="6.5" r=".8" fill="#4A3025" />
          </pattern>
          <radialGradient id="vig" cx="50%" cy="50%" r="75%">
            <stop offset="60%" stopColor="#000" stopOpacity="0" /><stop offset="100%" stopColor="#2a1408" stopOpacity=".28" />
          </radialGradient>
        </defs>
        <rect x={-W / 2 - 4} y={-H / 2 - 4} width={W + 8} height={H + 8} fill={bg} />
        {children}
        <rect x={-W / 2} y={-H / 2} width={W} height={H} fill="url(#grain)" opacity=".09" />
        <rect x={-W / 2} y={-H / 2} width={W} height={H} fill="url(#vig)" />
      </svg>
    </AbsoluteFill>
  );
};

export const Pine: React.FC<{x: number; y: number; s: number; c?: string; dk?: string}> = ({x, y, s, c = C.teal, dk = C.dtl}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x="-4" y="-30" width="8" height="30" fill={C.br} />
    <Sh fill={c} off={2} sw={1.5}>{(p) => <polygon points="-26,-26 26,-26 0,-78" {...p} />}</Sh>
    <Sh fill={dk} off={2} sw={1.5}>{(p) => <polygon points="-20,-52 20,-52 0,-96" {...p} />}</Sh>
  </g>
);
export const Lolli: React.FC<{x: number; y: number; s: number; c?: string}> = ({x, y, s, c = C.oli}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x="-3" y="-34" width="6" height="34" fill={C.br} />
    <Sh fill={c} off={2.5} sw={1.5}>{(p) => <circle cx="0" cy="-48" r="22" {...p} />}</Sh>
  </g>
);
export const Cloud: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="#FFF6E0" opacity=".92">
    <circle cx="-40" cy="0" r="32" /><circle cx="0" cy="-16" r="42" /><circle cx="46" cy="2" r="30" /><rect x="-70" y="0" width="140" height="32" rx="16" />
  </g>
);
export const Sun: React.FC<{x: number; y: number; r: number; c?: string}> = ({x, y, r, c = C.bur}) => (
  <Sh fill={c} off={8} sw={4}>{(p) => <circle cx={x} cy={y} r={r} {...p} />}</Sh>
);
export const Spark: React.FC<{x: number; y: number; s: number; rot?: number; c?: string}> = ({x, y, s, rot = 0, c = "#FFF6C8"}) => (
  <path d="M0 -10 Q1.5 -1.5 10 0 Q1.5 1.5 0 10 Q-1.5 1.5 -10 0 Q-1.5 -1.5 0 -10Z" fill={c} stroke={C.ink} strokeWidth={0.8}
    transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} />
);
export const Bee: React.FC<{x: number; y: number; f: number; s?: number; flip?: boolean; rot?: number}> = ({x, y, f, s = 2.6, flip = false, rot = 0}) => {
  const w = Math.sin(f * 2.1) * 0.5 + 0.5;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx="-1" cy="-6" rx="4.2" ry={2 + 3.4 * w} fill="#fff" opacity=".85" stroke={C.ink} strokeWidth=".6" />
      <ellipse cx="0" cy="0" rx="8" ry="5.5" fill={C.mus} stroke={C.ink} strokeWidth="1.3" />
      <path d="M-3 -5 v10 M2 -5.3 v10.6" stroke={C.ink} strokeWidth="2.2" />
      <circle cx="5" cy="-1" r="1.3" fill={C.ink} />
    </g>
  );
};

const hillPoints = (hw: number, base: number, amp: number, wl: number, off: number, hh: number) => {
  let d = `M${-hw - 60} ${hh + 20}`;
  for (let x = -hw - 60; x <= hw + 60; x += 30) {
    const u = ((x + off) / wl) * Math.PI * 2;
    d += ` L${x} ${base - amp * (Math.sin(u) + 0.45 * Math.sin(u * 2.3 + 1))}`;
  }
  return d + ` L${hw + 60} ${hh + 20} Z`;
};
export const Hills: React.FC<{base: number; amp: number; wl: number; off: number; fill: string}> = ({base, amp, wl, off, fill}) => {
  const {hw, hh} = useLayout();
  return <Sh fill={fill} off={5} sw={3}>{(p) => <path d={hillPoints(hw, base, amp, wl, off, hh)} {...p} />}</Sh>;
};

const L = 2700;
const farItems = [80, 340, 640, 930, 1210, 1520, 1830, 2160, 2460].map((x, i) => ({x, k: i % 3}));
const nearItems = [250, 800, 1330, 1950, 2400].map((x, i) => ({x, k: i % 2}));
const tuftItems = [60, 420, 760, 1100, 1440, 1790, 2100, 2500, 300, 940, 1600, 2250];
const wrapX = (x0: number, off: number) => (((x0 - off) % L) + L) % L - L / 2;

/** Scrolling forest backdrop shared by several scenes. scroll = px the world has moved left. */
export const Backdrop: React.FC<{scroll: number; sunX?: number; sunY: number; sunC?: string; sky?: string; far?: string; near?: string; dusk?: boolean}> = ({
  scroll, sunX, sunY, sunC = C.bur, sky = C.sky, far = C.oli, near = C.dol, dusk = false,
}) => {
  const {W, H, V, G, hw, hh} = useLayout();
  const sx = sunX ?? (V ? 200 : 520);
  return (
    <g>
      <rect x={-hw - 5} y={-hh - 5} width={W + 10} height={H + 10} fill={sky} />
      <g transform={`translate(${-((scroll * 0.08) % 2400)} 0)`}>
        {[-1, 0, 1].map((k) => (
          <g key={k} transform={`translate(${k * 2400} 0)`}>
            <Cloud x={-600} y={G - 560} s={1.6} /><Cloud x={500} y={G - 420} s={1.2} /><Cloud x={1300} y={G - 640} s={1.5} /><Cloud x={-1200} y={G - 380} s={1} />
            {V && <><Cloud x={-200} y={G - 1000} s={1.8} /><Cloud x={900} y={G - 840} s={1.4} /><Cloud x={-900} y={G - 1100} s={1.5} /></>}
          </g>
        ))}
      </g>
      <Sun x={sx} y={sunY} r={V ? 150 : 140} c={sunC} />
      <Hills base={G - 50} amp={70} wl={900} off={scroll * 0.18} fill={far} />
      {farItems.map((it, i) => {
        const x = wrapX(it.x, scroll * 0.35);
        return it.k === 1
          ? <Lolli key={i} x={x} y={G - 20} s={V ? 3.4 : 2.4} c={far === C.oli ? C.dol : far} />
          : <Pine key={i} x={x} y={G - 20} s={V ? 3.2 : 2.2} c={C.oli} dk={C.dol} />;
      })}
      <Hills base={G + 10} amp={30} wl={700} off={scroll * 0.5} fill={near} />
      {nearItems.map((it, i) => {
        const x = wrapX(it.x, scroll * 0.7);
        return it.k === 0 ? <Pine key={i} x={x} y={G + 30} s={V ? 6.4 : 4.4} /> : <Lolli key={i} x={x} y={G + 30} s={V ? 6 : 4.2} c={C.oli} />;
      })}
      <rect x={-hw - 5} y={G + 28} width={W + 10} height={hh - G + 20} fill={C.dirt} />
      <rect x={-hw - 5} y={G + 22} width={W + 10} height={26} fill={C.dol} />
      <rect x={-hw - 5} y={G + 48} width={W + 10} height={10} fill={C.br} opacity=".35" />
      {V && [150, 330, 520].map((dy, i) => <rect key={i} x={-hw - 5} y={G + dy} width={W + 10} height={i === 1 ? 26 : 14} fill="#A8703F" opacity=".7" />)}
      {V && [0, 1, 2, 3, 4].map((i) => {
        const x = wrapX(200 + i * 520, scroll * 1.25);
        const y = G + 260 + (i % 3) * 130;
        return (
          <g key={`r${i}`} transform={`translate(${x} ${y})`}>
            <Sh fill="#9A7B5A" off={5} sw={3}>{(p) => <path d="M-46 0 Q-40 -44 0 -46 Q44 -44 52 0Z" {...p} />}</Sh>
          </g>
        );
      })}
      {V && [0, 1, 2, 3, 4, 5].map((i) => {
        const x = wrapX(100 + i * 430, scroll * 1.5);
        const y = G + 640 + (i % 2) * 90;
        return (
          <g key={`fl${i}`} transform={`translate(${x} ${y})`}>
            <path d="M0 0 V-60" stroke={C.dol} strokeWidth="6" strokeLinecap="round" />
            {[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 18} cy={-66 + Math.sin((a * Math.PI) / 180) * 18} r="12" fill={i % 2 ? C.bur : C.mus} stroke={C.ink} strokeWidth="2.5" />)}
            <circle cx="0" cy="-66" r="9" fill={C.cream} stroke={C.ink} strokeWidth="2.5" />
          </g>
        );
      })}
      {tuftItems.map((tx, i) => {
        const x = wrapX(tx, scroll * 1.0);
        const y = G + 110 + ((i * 97) % 160) + (V ? (i % 4) * 190 : 0);
        return (
          <g key={i} transform={`translate(${x} ${y})`} fill="none" stroke={C.dol} strokeWidth="5" strokeLinecap="round">
            <path d="M0 0 l-10 -22 M0 0 l0 -28 M0 0 l10 -22" />
          </g>
        );
      })}
    </g>
  );
};
