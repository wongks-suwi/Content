import React from "react";
import {AbsoluteFill, staticFile, useCurrentFrame} from "remotion";
import {Audio} from "@remotion/media";
import "./fonts";
import {C, Pipe, Rivets, ip} from "./art";
import {S1, S2, S3, S4, S5} from "./scenes";

export const DX = 2100;
export const SC = [
  {id: "s1", from: 0, d: 195, C: S1, bg: C.cream},
  {id: "s2", from: 195, d: 306, C: S2, bg: C.cream},
  {id: "s3", from: 501, d: 201, C: S3, bg: C.night},
  {id: "s4", from: 702, d: 156, C: S4, bg: C.cream},
  {id: "s5", from: 858, d: 192, C: S5, bg: C.cream},
];
export const LINE_TOTAL = 1050;
const WORLD_W = DX * 5;

/* camera keyframes: [frame, world x, world y, zoom] — whip-pans along the line from room to room */
const rc = (i: number) => i * DX + 960;
const KEYS: [number, number, number, number][] = [
  [0, rc(0), 540, 1.0], [172, rc(0) + 30, 548, 1.05],
  [208, rc(1) - 120, 545, 1.25], [300, rc(1) - 120, 545, 1.25], [362, rc(1) + 0, 545, 1.25], [440, rc(1) + 74, 545, 1.25], [486, rc(1) + 74, 545, 1.25],
  [514, rc(2), 540, 1.0], [680, rc(2) + 24, 548, 1.04],
  [716, rc(3), 540, 1.0], [836, rc(3) + 20, 548, 1.04],
  [872, rc(4), 540, 1.0], [1050, rc(4) + 30, 552, 1.06],
];
const cam = (f: number) => {
  const ts = KEYS.map((k) => k[0]);
  return {
    x: ip(f, ts, KEYS.map((k) => k[1])),
    y: ip(f, ts, KEYS.map((k) => k[2])),
    k: ip(f, ts, KEYS.map((k) => k[3])),
  };
};

const Defs: React.FC = () => (
  <defs>
    {[["hr", C.red, C.redD], ["hc", C.coral, "#C9564B"], ["hg", C.gold, C.goldD]].map(([id, a, b]) => (
      <pattern key={id} id={id} width={14} height={14} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width={14} height={14} fill={a} /><rect width={4} height={14} fill={b} opacity={0.75} />
      </pattern>
    ))}
    <pattern id="dots" width={36} height={36} patternUnits="userSpaceOnUse"><circle cx={18} cy={18} r={1.8} fill="#00000018" /></pattern>
    <pattern id="grid" width={60} height={60} patternUnits="userSpaceOnUse"><path d="M60 0H0V60" fill="none" stroke="#ffffff10" strokeWidth={2} /></pattern>
  </defs>
);

const World: React.FC<{f: number}> = ({f}) => {
  const off = (f * 2.4) % 56;
  return (
    <g>
      <rect x={-600} y={-400} width={WORLD_W + 1200} height={2000} fill={C.navy} />
      <rect x={-600} y={-400} width={WORLD_W + 1200} height={2000} fill="url(#grid)" />
      {/* girders */}
      {[[40, 90], [1010, 70]].map(([y, h], i) => (
        <g key={i}>
          <rect x={-600} y={y} width={WORLD_W + 1200} height={h} fill="url(#hg)" stroke={C.ink} strokeWidth={4} />
          <Rivets x={-590} y={y + 14} n={Math.floor((WORLD_W + 1180) / 24)} gap={24} c={C.cream} />
          <Rivets x={-590} y={y + h - 14} n={Math.floor((WORLD_W + 1180) / 24)} gap={24} c={C.cream} />
        </g>
      ))}
      {/* long pipes under the rooms */}
      <Pipe d={`M-600 1052H${WORLD_W + 600}`} c={C.coral} w={20} f={f} flow={C.coralL} />
      {/* rooms */}
      {SC.map((s, i) => (
        <g key={s.id} transform={`translate(${i * DX} 0)`}>
          <rect x={90} y={130} width={1740} height={860} rx={22} fill={C.ink} />
          <rect x={104} y={144} width={1712} height={832} rx={14} fill={C.navy3} />
          <rect x={118} y={158} width={1684} height={804} rx={8} fill={s.bg} />
          <rect x={118} y={158} width={1684} height={804} rx={8} fill="url(#dots)" opacity={s.bg === C.night ? 0 : 1} />
          <Rivets x={104} y={176} n={34} gap={24} c={C.cream} r={3} vertical />
          <Rivets x={1816} y={176} n={34} gap={24} c={C.cream} r={3} vertical />
        </g>
      ))}
      {/* gap pipes between rooms */}
      {Array.from({length: 4}).map((_, i) => {
        const x = i * DX + 1830;
        return (
          <g key={i}>
            <Pipe d={`M${x + 80} 100V1060`} c={C.coral} w={34} f={f} flow={C.coralL} />
            <Pipe d={`M${x + 160} 100V1060`} c={C.red} w={34} />
            <Pipe d={`M${x + 230} 100V1060`} c={C.teal} w={22} f={f} flow="#fff" />
          </g>
        );
      })}
      {/* conveyor running through every room */}
      <g>
        <rect x={-300} y={840} width={WORLD_W + 600} height={30} rx={8} fill={C.navy2} stroke={C.ink} strokeWidth={4} />
        <clipPath id="belt"><rect x={-300} y={844} width={WORLD_W + 600} height={22} /></clipPath>
        <g clipPath="url(#belt)" fill="none" stroke={C.cream} strokeWidth={4} strokeLinecap="round">
          {Array.from({length: Math.ceil(WORLD_W / 56) + 14}).map((_, i) => <path key={i} d={`M${-300 + i * 56 + off} 849l9 6l-9 6`} />)}
        </g>
        {Array.from({length: Math.ceil(WORLD_W / 84)}).map((_, i) => (
          <g key={i}>
            <path d={`M${-290 + i * 84} 870V945`} stroke={C.ink} strokeWidth={6} />
            <circle cx={-290 + i * 84} cy={890} r={14} fill={C.gold} stroke={C.ink} strokeWidth={4} />
            <path d={`M${-290 + i * 84} 890l${Math.cos(f * 0.17) * 10} ${Math.sin(f * 0.17) * 10}`} stroke={C.ink} strokeWidth={3.5} strokeLinecap="round" />
          </g>
        ))}
        <path d={`M-300 945H${WORLD_W + 300}`} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
      </g>
    </g>
  );
};

export const Line: React.FC<{audio?: boolean}> = ({audio = true}) => {
  const f = useCurrentFrame();
  const c = cam(f);
  return (
    <AbsoluteFill style={{background: C.navy}}>
      {audio && <Audio src={staticFile("line.wav")} />}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}}>
        <Defs />
        <g transform={`translate(960 540) scale(${c.k}) translate(${-c.x} ${-c.y})`}>
          <World f={f} />
          {SC.map((s, i) => {
            if (Math.abs(c.x - rc(i)) > 2300) return null;
            const Body = s.C;
            return <g key={s.id} transform={`translate(${i * DX} 0)`}><Body f={Math.max(0, f - s.from)} /></g>;
          })}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
