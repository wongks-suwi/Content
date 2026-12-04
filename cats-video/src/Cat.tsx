import React from "react";
import {useCurrentFrame} from "remotion";
import {C} from "./kit";

export type CatType = "orange" | "grey" | "cream";
export type Face = "open" | "sleep" | "sleepy" | "wow" | "happy" | "worry" | "fish";

const SK = {
  orange: {b: "#E58A2B", d: "#B5601A", l: "#F6D9A0"},
  grey: {b: "#6F8FA3", d: "#47657A", l: "#DCE6EA"},
  cream: {b: "#F1E2BF", d: "#B88A5B", l: "#FFF6E0"},
};
const DIM = {orange: {bw: 27, bh: 21, hr: 16}, grey: {bw: 12, bh: 27, hr: 12}, cream: {bw: 12, bh: 11, hr: 11}};

export const catMetrics = (type: CatType) => {
  const d = DIM[type];
  return {...d, hy: -2 * d.bh - d.hr * 0.55, cy: -d.bh, top: -(2 * d.bh + d.hr * 1.6 + d.hr * 0.55)};
};

type Props = {
  x: number; y: number; s: number; type: CatType; face?: Face; flip?: boolean; rot?: number;
  walk?: number; phase?: number; squash?: number; shake?: number;
  children?: (m: ReturnType<typeof catMetrics>) => React.ReactNode;
};

export const Cat: React.FC<Props> = ({x, y, s, type, face = "open", flip = false, rot = 0, walk = 0, phase = 0, squash = 1, shake = 0, children}) => {
  const f = useCurrentFrame();
  const k = SK[type];
  const m = catMetrics(type);
  const {bw, bh, hr, hy, cy} = m;
  const wk = Math.min(walk, 1.6);
  const step = f * (0.3 + 0.17 * walk) + phase;
  const bob = walk > 0 ? -Math.abs(Math.sin(step)) * 6 * Math.min(wk, 1.3) : Math.sin(f * 0.09 + phase) * 0.9;
  const legA = walk > 0 ? Math.sin(step) * 5.5 * Math.min(wk, 1.3) : 0;
  const lift = (v: number) => (walk > 0 ? -Math.max(0, v) * 3.5 * Math.min(wk, 1.3) : 0);
  const tail = Math.sin(f * 0.12 + phase) * 12 + (walk > 0 ? -6 : 0) + (face === "worry" ? Math.sin(f * 1.5) * 4 : 0);
  const tilt = walk > 0 ? Math.sin(step) * 2.5 * Math.min(wk, 1.3) : 0;
  const shk = shake ? Math.sin(f * 2.2 + phase) * shake : 0;
  const blink = (f + Math.floor(phase * 13)) % 100 < 4;

  const st = (m: "f" | "s", c: string) => (m === "f" ? {fill: c} : {fill: "none", stroke: C.br, strokeWidth: 1.7, strokeLinejoin: "round" as const});
  const body = (md: "f" | "s") => (
    <>
      <ellipse cx="0" cy={cy} rx={bw} ry={bh} {...st(md, k.b)} />
      {md === "f" && <ellipse cx="0" cy={cy + bh * 0.25} rx={bw * 0.55} ry={bh * 0.6} fill={k.l} />}
    </>
  );
  const head = (md: "f" | "s") => (
    <>
      <polygon points={`${-hr},${hy - hr * 0.2} ${-hr * 0.95},${hy - hr * 1.55} ${-hr * 0.25},${hy - hr * 0.85}`} {...st(md, k.d)} />
      <polygon points={`${hr},${hy - hr * 0.2} ${hr * 0.95},${hy - hr * 1.55} ${hr * 0.25},${hy - hr * 0.85}`} {...st(md, k.d)} />
      <circle cx="0" cy={hy} r={hr} {...st(md, k.b)} />
    </>
  );
  const r = hr * 0.22;
  const eye = (ex: number) => {
    const ey = hy - 1;
    const line = {fill: "none", stroke: C.br, strokeWidth: 1.7, strokeLinecap: "round" as const};
    if (face === "sleep") return <path d={`M${ex - r * 1.4} ${ey} q${r * 1.4} ${r * 1.3} ${r * 2.8} 0`} {...line} />;
    if (face === "happy") return <path d={`M${ex - r * 1.4} ${ey + r * 0.6} q${r * 1.4} ${-r * 2} ${r * 2.8} 0`} {...line} strokeWidth={1.9} />;
    if (face === "sleepy")
      return (
        <g>
          <circle cx={ex} cy={ey} r={r * 1.45} fill="#fff" stroke={C.br} strokeWidth="1.1" />
          <circle cx={ex + r * 0.15} cy={ey + r * 0.55} r={r * 0.62} fill={C.br} />
          <path d={`M${ex - r * 1.45} ${ey + r * 0.1} a${r * 1.45} ${r * 1.45} 0 0 1 ${r * 2.9} 0 Z`} fill={k.b} stroke={C.br} strokeWidth="1.3" strokeLinejoin="round" />
        </g>
      );
    if (face === "wow")
      return (
        <g>
          <circle cx={ex} cy={ey} r={r * 1.7} fill="#fff" stroke={C.br} strokeWidth="1.2" />
          <circle cx={ex} cy={ey} r={r * 0.75} fill={C.br} />
        </g>
      );
    if (face === "worry")
      return (
        <g>
          <circle cx={ex} cy={ey} r={r * 1.35} fill="#fff" stroke={C.br} strokeWidth="1" />
          <circle cx={ex + Math.sin(f * 0.9) * 0.6} cy={ey + 1} r={r * 0.6} fill={C.br} />
          <path d={`M${ex - r * 1.4} ${ey - r * 2.2} l${r * 2.8} ${-r * 0.5}`} {...line} strokeWidth={1.2} transform={ex < 0 ? "" : `scale(-1 1) translate(${-2 * ex} 0)`} />
        </g>
      );
    if (face === "fish")
      return (
        <g>
          <ellipse cx={ex} cy={ey} rx={r * 2} ry={r * 1.2} fill={C.mus} stroke={C.br} strokeWidth=".8" />
          <polygon points={`${ex + r * 1.6},${ey} ${ex + r * 3},${ey - r * 1.2} ${ex + r * 3},${ey + r * 1.2}`} fill={C.mus} stroke={C.br} strokeWidth=".8" />
          <circle cx={ex - r * 0.8} cy={ey - r * 0.2} r={r * 0.3} fill={C.br} />
        </g>
      );
    return <ellipse cx={ex} cy={ey} rx={r} ry={blink ? r * 0.15 : r} fill={C.br} />;
  };
  const mouth =
    face === "wow" ? <ellipse cx="0" cy={hy + hr * 0.52} rx={hr * 0.22} ry={hr * 0.32} fill={C.br} />
    : face === "happy" ? <path d={`M${-hr * 0.35} ${hy + hr * 0.3} q${hr * 0.35} ${hr * 0.5} ${hr * 0.7} 0`} fill="#7B2D1E" stroke={C.br} strokeWidth="1.5" strokeLinecap="round" />
    : <path d={`M${-hr * 0.25} ${hy + hr * 0.4} l${hr * 0.25} ${hr * 0.15} l${hr * 0.25} ${-hr * 0.15}`} fill="none" stroke={C.br} strokeWidth="1.3" strokeLinecap="round" />;
  const nose = <polygon points={`-2.5,${hy + hr * 0.15} 2.5,${hy + hr * 0.15} 0,${hy + hr * 0.35}`} fill={C.bur} />;
  const stripes =
    type === "orange" ? <path d={`M-5 ${hy - hr * 0.95} v5 M0 ${hy - hr * 1.02} v5 M5 ${hy - hr * 0.95} v5`} stroke={k.d} strokeWidth="2" strokeLinecap="round" />
    : type === "cream" ? <circle cx={-hr * 0.5} cy={hy - hr * 0.55} r="4" fill={k.d} /> : null;
  const bstripes = type === "orange" ? <path d={`M${-bw * 0.7} ${cy - bh * 0.3} l5 8 M${bw * 0.7} ${cy - bh * 0.3} l-5 8`} stroke={k.d} strokeWidth="2.4" strokeLinecap="round" /> : null;

  return (
    <g transform={`translate(${x} ${y}) rotate(${rot + shk}) scale(${flip ? -s : s} ${s * squash})`}>
      <ellipse cx="0" cy="1" rx={bw * 0.95} ry="3.2" fill="#0003" />
      <g transform={`translate(0 ${bob})`}>
        <g transform={`rotate(${tail} ${bw - 3} ${cy + 4})`}>
          <path d={`M${bw - 3} ${cy + 4} q${bw * 0.9} -6 ${bw * 0.6} ${-bh * 1.3}`} fill="none" stroke={C.br} strokeWidth="7" strokeLinecap="round" />
          <path d={`M${bw - 3} ${cy + 4} q${bw * 0.9} -6 ${bw * 0.6} ${-bh * 1.3}`} fill="none" stroke={k.d} strokeWidth="4.4" strokeLinecap="round" />
        </g>
        <rect x={-bw * 0.55 + legA} y={-8 + lift(Math.sin(step))} width="7.5" height="8" fill={k.d} stroke={C.br} strokeWidth="1.2" />
        <rect x={bw * 0.55 - 7.5 - legA} y={-8 + lift(-Math.sin(step))} width="7.5" height="8" fill={k.d} stroke={C.br} strokeWidth="1.2" />
        <g>{body("f")}<g transform="translate(1.4 -1)">{body("s")}</g>{bstripes}</g>
        <g transform={`rotate(${tilt} 0 ${hy})`}>
          {head("f")}<g transform="translate(1.4 -1)">{head("s")}</g>
          {stripes}{eye(-hr * 0.42)}{eye(hr * 0.42)}{nose}{mouth}
          {children?.(m)}
        </g>
      </g>
    </g>
  );
};
