import React, { useId } from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export const INK = "#4a3430";
export const useT = () => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return f / fps; };
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const eo = (p: number) => 1 - Math.pow(1 - p, 3);
export const eio = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
export const back = (p: number) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); };

export const Html: React.FC<{ s: string }> = ({ s }) => <g dangerouslySetInnerHTML={{ __html: s }} />;

// Pops in with a little overshoot, anchored at (cx, cy)
export const Pop: React.FC<{ at: number; cx: number; cy: number; dur?: number; rise?: number; children: React.ReactNode }> = ({ at, cx, cy, dur = 0.5, rise = 0, children }) => {
  const t = useT(); const p = prog(t, at, at + dur); if (p <= 0) return null;
  const s = 0.55 + 0.45 * back(p);
  return (
    <g style={{ transformBox: "view-box", transformOrigin: `${cx}px ${cy}px`, scale: s, translate: `0px ${(1 - eo(p)) * rise}px`, opacity: clamp(p * 2.5) }}>
      {children}
    </g>
  );
};

// Painted-in reveal: a soft wipe from bottom/top/left/right
export const Wipe: React.FC<{ at: number; dur?: number; dir?: "up" | "down" | "right" | "left"; children: React.ReactNode }> = ({ at, dur = 0.7, dir = "up", children }) => {
  const t = useT(); const id = useId().replace(/:/g, "_"); const p = eio(prog(t, at, at + dur)); if (p <= 0) return null;
  const W = 540, H = 960;
  const rect = dir === "up" ? { x: -20, y: H * (1 - p), width: W + 40, height: H * p + 20 }
    : dir === "down" ? { x: -20, y: -20, width: W + 40, height: H * p + 20 }
    : dir === "right" ? { x: -20, y: -20, width: W * p + 20, height: H + 40 }
    : { x: W * (1 - p), y: -20, width: W * p + 20, height: H + 40 };
  return (<g><clipPath id={id}><rect {...rect} /></clipPath><g clipPath={`url(#${id})`}>{children}</g></g>);
};

// Camera: slow push-in / drift over the whole scene
export const Cam: React.FC<{ d: number; z0?: number; z1?: number; cx?: number; cy?: number; dx?: number; dy?: number; children: React.ReactNode }> = ({ d, z0 = 1, z1 = 1.06, cx = 270, cy = 480, dx = 0, dy = 0, children }) => {
  const t = useT(); const p = clamp(t / d);
  return (<g style={{ transformBox: "view-box", transformOrigin: `${cx}px ${cy}px`, scale: z0 + (z1 - z0) * p, translate: `${dx * p}px ${dy * p}px` }}>{children}</g>);
};

// A thick liquid stream along a path with head/tail progress (0..1)
export const Stream: React.FC<{ d: string; w: number; color: string; head: number; tail?: number; op?: number }> = ({ d, w, color, head, tail = 0, op = 0.95 }) => {
  if (head <= tail) return null;
  return <path d={d} pathLength={1} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={`${head - tail} 2`} strokeDashoffset={-tail} opacity={op} />;
};

export const Scene: React.FC<{ children: React.ReactNode; fadeIn?: number; fadeOut?: number; d: number }> = ({ children, fadeIn = 0.3, fadeOut = 0.35, d }) => {
  const t = useT();
  const op = interpolate(t, [0, fadeIn, d - fadeOut, d], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.linear });
  return (
    <div style={{ position: "absolute", inset: 0, background: "#fff7ee" }}>
      <svg viewBox="0 0 540 960" width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: op }}>
        <defs>
          <filter id="rough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale="5" /></filter>
          <filter id="wash" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="3" seed="9" result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale="9" result="d" /><feGaussianBlur in="d" stdDeviation="0.8" /></filter>
          <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="2" /><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .35  0 0 0 0 .25  0 0 0 .10 0" /></filter>
        </defs>
        {children}
        <rect width="540" height="960" filter="url(#grain)" fill="#000" />
      </svg>
    </div>
  );
};
