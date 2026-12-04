import React from "react";
import {Easing, interpolate} from "remotion";
import {C, Sh} from "../kit";
export {C, Sh};

export const W = 1920, H = 1080, G = 790; // canvas and floor line
export type V = [number, number];

export const P = {
  ...C,
  skin: "#E8B48A", skinD: "#C98F68", hair: "#4A3025", white: "#FFF6E0", rose: "#E39A8A", roseD: "#C0705F",
  panelT: "#1F5C58", panelB: "#A8421F", panelO: "#566329", panelK: "#4A3025",
  wall: "#F6D9A0", wall2: "#F3E5C3", wood: "#B9855A", woodD: "#8E5F3C",
};

export const ip = (f: number, i: number[], o: number[], e: (t: number) => number = Easing.inOut(Easing.cubic)) =>
  interpolate(f, i, o, {extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e});
export const pop = (f: number, at: number, dur = 12) => ip(f, [at, at + dur], [0, 1], Easing.out(Easing.back(1.7)));
export const fadeIn = (f: number, at: number, dur = 10) => ip(f, [at, at + dur], [0, 1], Easing.out(Easing.cubic));

/** 0→1→0 smooth cycle with optional hold at the top. */
export const wave = (f: number, period: number, hold = 0) => {
  const p = (((f % period) + period) % period) / period;
  const r = (1 - hold) / 2;
  if (p < r) return 0.5 - 0.5 * Math.cos((Math.PI * p) / r);
  if (p < r + hold) return 1;
  return 0.5 + 0.5 * Math.cos((Math.PI * (p - r - hold)) / r);
};
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const lerpV = (a: V, b: V, t: number): V => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
export const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
export const smooth = (t: number) => t * t * (3 - 2 * t);

export const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const f = (v: number) => Math.round(clamp(v * k, 0, 255)).toString(16).padStart(2, "0");
  return `#${f(r)}${f(g)}${f(b)}`;
};

/** Tapered capsule path between two points. */
export const capsule = (p1: V, p2: V, r1: number, r2: number) => {
  const dx = p2[0] - p1[0], dy = p2[1] - p1[1];
  const l = Math.hypot(dx, dy) || 1e-6;
  const nx = -dy / l, ny = dx / l;
  const a: V = [p1[0] + nx * r1, p1[1] + ny * r1], b: V = [p2[0] + nx * r2, p2[1] + ny * r2];
  const c: V = [p2[0] - nx * r2, p2[1] - ny * r2], d: V = [p1[0] - nx * r1, p1[1] - ny * r1];
  return `M${a[0]} ${a[1]} L${b[0]} ${b[1]} A${r2} ${r2} 0 0 0 ${c[0]} ${c[1]} L${d[0]} ${d[1]} A${r1} ${r1} 0 0 0 ${a[0]} ${a[1]} Z`;
};

export const Cap: React.FC<{a: V; b: V; r1: number; r2?: number; fill: string; off?: number; sw?: number}> = ({a, b, r1, r2, fill, off = 5, sw = 3.5}) => (
  <Sh fill={fill} off={off} sw={sw}>{(p) => <path d={capsule(a, b, r1, r2 ?? r1)} {...p} />}</Sh>
);

/** Text helpers (Kanit). */
export const T: React.FC<{x: number; y: number; size: number; fill?: string; weight?: 400 | 600; anchor?: "start" | "middle" | "end"; children: React.ReactNode; opacity?: number; spacing?: number}> =
  ({x, y, size, fill = P.cream, weight = 600, anchor = "start", children, opacity = 1, spacing = 0}) => (
    <text x={x} y={y} fontSize={size} fill={fill} fontWeight={weight} textAnchor={anchor} opacity={opacity} letterSpacing={spacing}
      style={{fontFamily: "Kanit, sans-serif"}}>{children}</text>
  );
