import React from "react";
import {AbsoluteFill, Sequence, staticFile, useCurrentFrame} from "remotion";
import {Audio} from "@remotion/media";
import "./fonts";
import {C, ip, out} from "./art";
import {S1, S2, S3, S4, S5} from "./scenes";

export const SC = [
  {id: "s1", from: 0, d: 195, c: C.yellow, bg: "#FFF5D6", C: S1},
  {id: "s2", from: 195, d: 306, c: C.pink, bg: "#FFE4DA", C: S2},
  {id: "s3", from: 501, d: 201, c: C.violet, bg: C.night, C: S3},
  {id: "s4", from: 702, d: 156, c: C.green, bg: "#E1F5E6", C: S4},
  {id: "s5", from: 858, d: 192, c: C.blue, bg: "#DCEBFD", C: S5},
];
export const LINE_TOTAL = 1050;

const Scene: React.FC<{i: number}> = ({i}) => {
  const f = useCurrentFrame();
  const s = SC[i];
  const Body = s.C;
  const push = i === 1 ? 1 : ip(f, [0, s.d], [1, 1.05]);
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}}>
        <defs>
          <pattern id={`g${i}`} width={60} height={60} patternUnits="userSpaceOnUse"><path d="M60 0H0V60" fill="none" stroke={i === 2 ? "#ffffff14" : C.grid} strokeWidth={2} /></pattern>
        </defs>
        <rect width={1920} height={1080} fill={s.bg} />
        <rect width={1920} height={1080} fill={`url(#g${i})`} />
        <g transform={`translate(960 540) scale(${push}) translate(-960 -540)`}><Body f={f} /></g>
      </svg>
    </AbsoluteFill>
  );
};

/* progress track: five stations lit in turn */
const Track: React.FC = () => {
  const f = useCurrentFrame();
  const night = f >= SC[2].from && f < SC[3].from;
  const x0 = 700, x1 = 1220;
  const prog = ip(f, [0, LINE_TOTAL - 20], [0, 1], (t) => t);
  return (
    <svg width={1920} height={1080} style={{position: "absolute", inset: 0}}>
      <path d={`M${x0} 52H${x1}`} stroke={night ? "#ffffff44" : "#1B2A4133"} strokeWidth={10} strokeLinecap="round" />
      <path d={`M${x0} 52H${x0 + (x1 - x0) * prog}`} stroke={C.orange} strokeWidth={10} strokeLinecap="round" />
      {SC.map((s, i) => {
        const x = x0 + ((x1 - x0) * i) / 4;
        const on = f >= s.from;
        return <circle key={i} cx={x} cy={52} r={on ? 15 : 11} fill={on ? s.c : "#fff"} stroke={C.ink} strokeWidth={4} />;
      })}
    </svg>
  );
};

/* belt slats sweeping across at every cut */
const Slats: React.FC = () => {
  const f = useCurrentFrame();
  const ts = SC.slice(1).map((s) => s.from);
  const t = ts.find((x) => f >= x - 14 && f <= x + 14);
  if (t === undefined) return null;
  const k = ts.indexOf(t);
  const n = 12, w = 1920 / n;
  return (
    <svg width={1920} height={1080} style={{position: "absolute", inset: 0}}>
      {Array.from({length: n}).map((_, i) => {
        const d = i * 1.1;
        const grow = ip(f, [t - 14 + d, t - 2 + d], [0, 1], out);
        const shrink = ip(f, [t + 2 + d, t + 14 + d], [0, 1], out);
        const top = shrink * 1080, h = (grow - shrink) * 1080;
        if (h <= 0) return null;
        return <rect key={i} x={i * w - 1} y={top} width={w + 2} height={h} fill={i % 2 ? SC[k + 1].c : C.yellow} stroke={C.ink} strokeWidth={0} />;
      })}
      {Array.from({length: n}).map((_, i) => <path key={i} d={`M${i * w} 0V1080`} stroke={C.ink} strokeWidth={3} opacity={ip(f, [t - 6, t, t + 6], [0, 0.6, 0])} />)}
    </svg>
  );
};

export const Line: React.FC<{audio?: boolean}> = ({audio = true}) => (
  <AbsoluteFill style={{background: C.bg}}>
    {audio && <Audio src={staticFile("line.wav")} />}
    {SC.map((s, i) => <Sequence key={s.id} from={s.from} durationInFrames={s.d}><Scene i={i} /></Sequence>)}
    <Track />
    <Slats />
  </AbsoluteFill>
);
