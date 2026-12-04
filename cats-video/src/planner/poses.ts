import {G, V, lerp, lerpV, wave, smooth, clamp} from "./kit";
import {makePose, Pose, LEN} from "./rig";

export const X0 = 1250;
const A_FLAT = 14; // ankle height above floor

export interface Extra { kb?: V; wheel?: V; foot?: V; step?: boolean; stepFoot?: number }
export interface Posed { pose: Pose; extra: Extra }

export const squat = (f: number): Posed => {
  const u = wave(f, 70);
  const hip: V = [X0 - 5 - 70 * u, G - 238 + 123 * u];
  const phi = 0.66 * u;
  const sh: V = [hip[0] + LEN.torso * Math.sin(phi), hip[1] - LEN.torso * Math.cos(phi)];
  const kb: V = [sh[0] + 66, sh[1] + 52];
  const hands: [V, V] = [[kb[0] - 14, kb[1] - 30], [kb[0] + 6, kb[1] - 34]];
  return {pose: makePose({hip, sh, ankles: [[X0 - 18, G - A_FLAT], [X0 + 14, G - A_FLAT]], hands, ks: -1, es: 1, tilt: 8 * u}), extra: {kb}};
};

export const TABLE = {x: X0 + 60, w: 290, top: G - 215};
export const pushup = (f: number): Posed => {
  const u = wave(f, 76);
  const F: V = [X0 - 330, G - 26], Hh: V = [X0 + 92, G - 224];
  const L = 395;
  const D = Math.hypot(Hh[0] - F[0], F[1] - Hh[1]);
  const d = lerp(150, 78, u);
  const psi = Math.acos(clamp((L * L + D * D - d * d) / (2 * L * D), -1, 1));
  const angFH = Math.atan2(F[1] - Hh[1], Hh[0] - F[0]);
  const al = angFH + psi;
  const sh: V = [F[0] + L * Math.cos(al), F[1] - L * Math.sin(al)];
  const hip: V = [F[0] + (sh[0] - F[0]) * (245 / L), F[1] + (sh[1] - F[1]) * (245 / L)];
  return {pose: makePose({hip, sh, ankles: [[F[0], F[1]], [F[0] + 22, F[1]]], hands: [[Hh[0] - 8, Hh[1]], [Hh[0] + 6, Hh[1]]], ks: -1, es: 1, footAng: [62, 62], tilt: -4}), extra: {}};
};

export const CHAIR = {x: X0 + 70, seat: G - 150};
export const row = (f: number): Posed => {
  const u = wave(f, 64);
  const hip: V = [X0 - 150, G - 222];
  const sh: V = [hip[0] + 141, hip[1] - 52];
  const down: V = [sh[0] + 6, sh[1] + 158];
  const up: V = [hip[0] + 36, hip[1] + 4];
  const hw = lerpV(down, up, u);
  const kb: V = [hw[0], hw[1] + 36];
  const sup: V = [CHAIR.x + 56, CHAIR.seat - 12];
  return {pose: makePose({hip, sh, ankles: [[X0 - 240, G - A_FLAT], [X0 - 70, G - A_FLAT]], hands: [sup, hw], ks: -1, es: 1, tilt: 14}), extra: {kb}};
};

export const bridge = (f: number): Posed => {
  const u = wave(f, 80, 0.16);
  const S: V = [X0 - 300, G - 34];
  const th = 0.75 * u;
  const hip: V = [S[0] + LEN.torso * Math.cos(th), S[1] - LEN.torso * Math.sin(th)];
  const kb: V = [hip[0] + 28, hip[1] - 50];
  const hands: [V, V] = [[kb[0] - 22, kb[1] - 6], [kb[0] + 6, kb[1] - 8]];
  return {pose: makePose({hip, sh: S, ankles: [[X0 + 20, G - A_FLAT], [X0 + 46, G - A_FLAT]], hands, ks: -1, es: -1, headPos: [S[0] - 62, S[1] - 6], tilt: -90}), extra: {kb}};
};

export const rollout = (f: number): Posed => {
  const u = wave(f, 92, 0.1);
  const K: V = [X0 - 200, G - 18];
  const W: V = [K[0] + 140 + 280 * u, G - 40];
  const beta = lerp(1.08, 0.2, u);
  const sh: V = [W[0] - 162 * Math.cos(beta), W[1] - 162 * Math.sin(beta)];
  // hip = intersection of thigh (125 from knee) and torso (150 from shoulder)
  const dx = sh[0] - K[0], dy = sh[1] - K[1];
  const d = Math.min(Math.hypot(dx, dy), 274);
  const a = (125 * 125 - 150 * 150 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, 125 * 125 - a * a));
  const ux = dx / Math.hypot(dx, dy), uy = dy / Math.hypot(dx, dy);
  const hip: V = [K[0] + ux * a + uy * h, K[1] + uy * a - ux * h];
  const ankle: V = [K[0] - 116, G - 16];
  return {pose: makePose({hip, sh, ankles: [ankle, [ankle[0] - 14, ankle[1]]], knees: [K, [K[0] - 14, K[1]]], hands: [[W[0] - 6, W[1]], [W[0] + 6, W[1]]], es: 1, footAng: [180, 180], tilt: 18 * (1 - u)}), extra: {wheel: W}};
};

export const jump = (f: number): Posed => {
  const T = 34;
  const p = (((f % T) + T) % T) / T;
  const air = p > 0.3 && p < 0.7 ? Math.sin((Math.PI * (p - 0.3)) / 0.4) : 0;
  const crouch = p <= 0.3 ? 38 * Math.sin((Math.PI * p) / 0.3) : p >= 0.7 ? 38 * Math.sin((Math.PI * (p - 0.7)) / 0.3) : 0;
  const lift = 82 * air;
  const hip: V = [X0, G - 236 - lift + crouch];
  const sh: V = [hip[0] + 8, hip[1] - 148];
  const sw = Math.sin(2 * Math.PI * p);
  const hands: [V, V] = [[sh[0] + 20 + 70 * sw, sh[1] + 120 - 20 * Math.abs(sw)], [sh[0] + 30 - 60 * sw, sh[1] + 122]];
  const ay = G - A_FLAT - lift * 0.95;
  const tip = air > 0 || p > 0.62 || p < 0.06;
  return {pose: makePose({hip, sh, ankles: [[X0 - 20, ay], [X0 + 16, ay]], hands, ks: -1, es: 1, footAng: tip ? [55, 55] : [0, 0]}), extra: {foot: [X0, lift]}};
};

/** Warm-up: stepping on a stepper while circling the arms. */
export const STEP = {x: X0 + 10, w: 250, h: 56};
export const warm = (f: number): Posed => {
  const T = 44;
  const bob = Math.abs(Math.sin((Math.PI * f) / T));
  const foot = (i: number): V => {
    const p = ((((f + i * T / 2) % T) + T) % T) / T;       // 0..1
    const q = p < 0.5 ? p * 2 : (1 - p) * 2;             // up then down
    const s = smooth(q);
    const x = lerp(X0 - 70, STEP.x + 70, s);
    const y = G - A_FLAT - STEP.h * s - 40 * Math.sin(Math.PI * q) * (q < 1 ? 1 : 0);
    return [x, y];
  };
  const hip: V = [X0 - 8, G - 236 - 26 * bob];
  const sh: V = [hip[0] + 6, hip[1] - 148];
  const th = (2 * Math.PI * f) / 52;
  const hands: [V, V] = [[sh[0] + 160 * Math.cos(th), sh[1] + 160 * Math.sin(th)], [sh[0] + 160 * Math.cos(th + Math.PI), sh[1] + 160 * Math.sin(th + Math.PI)]];
  return {pose: makePose({hip, sh, ankles: [foot(0), foot(1)], hands, ks: -1, es: 1, footAng: [20, 20]}), extra: {step: true}};
};

export const fold = (f: number): Posed => {
  const u = smooth(clamp(f / 70, 0, 1)) * 0.92 + 0.08 * Math.sin(f / 9);
  const phi = (u * 112 * Math.PI) / 180;
  const hip: V = [X0 - 40 - 20 * u, G - 238];
  const sh: V = [hip[0] + LEN.torso * Math.sin(phi), hip[1] - LEN.torso * Math.cos(phi)];
  const target: V = [lerp(sh[0] + 20, X0 + 52, u), lerp(sh[1] + 150, G - 24, u)];
  return {pose: makePose({hip, sh, ankles: [[X0 - 22, G - A_FLAT], [X0 + 8, G - A_FLAT]], hands: [[target[0] - 8, target[1]], target], ks: -1, es: 1, tilt: 28 * u}), extra: {}};
};

/** Standing pose with options for chefs. */
export const stand = (f: number, x: number, o: {serve?: V; wave?: boolean; bobAmp?: number; phase?: number} = {}): Pose => {
  const ph = (o.phase ?? 0) + f / 14;
  const bob = (o.bobAmp ?? 5) * Math.sin(ph);
  const hip: V = [x, G - 240 + bob];
  const sh: V = [x + 4, hip[1] - 150];
  let hands: [V, V] = [[sh[0] - 10, sh[1] + 160], [sh[0] + 16, sh[1] + 158]];
  if (o.serve) hands = [[o.serve[0] - 14, o.serve[1] + 4 * Math.sin(ph)], [o.serve[0] + 10, o.serve[1] + 4 * Math.sin(ph)]];
  if (o.wave) hands[1] = [sh[0] + 80 + 24 * Math.sin(f / 3.2), sh[1] - 130];
  return makePose({hip, sh, ankles: [[x - 22, G - A_FLAT], [x + 16, G - A_FLAT]], hands, ks: -1, es: o.wave ? -1 : 1});
};
