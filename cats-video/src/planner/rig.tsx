import React from "react";
import {Cap, P, Sh, V, shade} from "./kit";

export const LEN = {thigh: 125, shin: 120, torso: 150, upper: 85, fore: 80, head: 62};

/** Two-bone IK. Returns the joint (knee/elbow) and the reachable end point. */
export const ik = (a: V, b: V, l1: number, l2: number, s: number): {j: V; e: V} => {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const d = Math.hypot(dx, dy) || 1e-6;
  const dd = Math.min(Math.max(d, Math.abs(l1 - l2) + 1), l1 + l2 - 0.5);
  const ux = dx / d, uy = dy / d;
  const x = (l1 * l1 - l2 * l2 + dd * dd) / (2 * dd);
  const h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  return {j: [a[0] + ux * x - uy * h * s, a[1] + uy * x + ux * h * s], e: [a[0] + ux * dd, a[1] + uy * dd]};
};

export interface Spec {
  hip: V; sh: V;
  ankles: [V, V]; hands: [V, V];
  ks?: number; es?: number;               // knee / elbow bend side
  knees?: [V | null, V | null];            // optional explicit knees
  headPos?: V; tilt?: number;              // degrees
  footAng?: [number, number];              // degrees, 0 = toes point forward (+x)
}
export interface Pose {
  hip: V; sh: V; head: V; tilt: number;
  knee: [V, V]; ankle: [V, V]; elbow: [V, V]; hand: [V, V]; footAng: [number, number];
}

export const makePose = (s: Spec): Pose => {
  const ks = s.ks ?? -1, es = s.es ?? 1;
  const knee: V[] = [], ankle: V[] = [], elbow: V[] = [], hand: V[] = [];
  for (let i = 0; i < 2; i++) {
    const L = ik(s.hip, s.ankles[i], LEN.thigh, LEN.shin, ks);
    const k = s.knees?.[i];
    knee.push(k ?? L.j); ankle.push(k ? s.ankles[i] : L.e);
    const A = ik(s.sh, s.hands[i], LEN.upper, LEN.fore, es);
    elbow.push(A.j); hand.push(A.e);
  }
  const dx = s.sh[0] - s.hip[0], dy = s.sh[1] - s.hip[1], l = Math.hypot(dx, dy) || 1;
  const head: V = s.headPos ?? [s.sh[0] + (dx / l) * LEN.head, s.sh[1] + (dy / l) * LEN.head];
  return {hip: s.hip, sh: s.sh, head, tilt: s.tilt ?? 0, knee: knee as [V, V], ankle: ankle as [V, V],
    elbow: elbow as [V, V], hand: hand as [V, V], footAng: s.footAng ?? [0, 0]};
};

/** Mirror a pose around a vertical axis so the figure faces left. */
export const mirror = (p: Pose, cx: number): Pose => {
  const m = (v: V): V => [2 * cx - v[0], v[1]];
  return {hip: m(p.hip), sh: m(p.sh), head: m(p.head), tilt: -p.tilt, knee: [m(p.knee[0]), m(p.knee[1])], ankle: [m(p.ankle[0]), m(p.ankle[1])],
    elbow: [m(p.elbow[0]), m(p.elbow[1])], hand: [m(p.hand[0]), m(p.hand[1])], footAng: [-p.footAng[0], -p.footAng[1]]};
};

export interface Look {
  skin: string; shirt: string; pants: string; shoe: string; hair: string;
  hat?: "toque" | "beret" | "cap" | "band" | "none";
  hatC?: string; apron?: string; sleeves?: boolean;
}
export const LOOKS: Record<string, Look> = {
  you:     {skin: P.skin, shirt: P.teal, pants: P.mus, shoe: P.bur, hair: P.hair, hat: "band", hatC: P.bur},
  dao:     {skin: P.skin, shirt: P.white, pants: P.br, shoe: P.br, hair: P.hair, hat: "toque", hatC: P.white, apron: P.bur},
  sweet:   {skin: "#F0C4A0", shirt: P.rose, pants: P.br, shoe: P.br, hair: "#2C1A12", hat: "beret", hatC: P.roseD, apron: P.white},
  barista: {skin: "#D9A07A", shirt: P.oli, pants: P.br, shoe: P.br, hair: "#2C1A12", hat: "cap", hatC: P.br, apron: P.br},
};

export type Face = "calm" | "effort" | "smile" | "wow" | "sleepy";

const Head: React.FC<{c: V; tilt: number; dir: number; look: Look; face: Face}> = ({c, tilt, dir, look, face}) => {
  const d = dir, R = 44;
  const X = (x: number) => x * d;
  return (
    <g transform={`translate(${c[0]} ${c[1]}) rotate(${tilt})`}>
      <Sh fill={look.hair} off={4} sw={3}>{(p) => <circle cx={X(-9)} cy={-9} r={R + 3} {...p} />}</Sh>
      <Sh fill={look.skin} off={4} sw={3}>{(p) => <circle cx={0} cy={0} r={R} {...p} />}</Sh>
      {/* nose */}
      <Sh fill={look.skin} off={3} sw={3}>{(p) => <circle cx={X(R + 3)} cy={7} r={9} {...p} />}</Sh>
      {/* ear */}
      <Sh fill={shade(look.skin, 0.88)} off={2.5} sw={2.5}>{(p) => <circle cx={X(-8)} cy={8} r={10} {...p} />}</Sh>
      {/* hair fringe */}
      <path d={`M${X(-R + 4)} ${-14} Q${X(-6)} ${-R - 12} ${X(R - 6)} ${-R + 14} Q${X(8)} ${-R + 4} ${X(-R + 4)} ${-14} Z`} fill={look.hair} />
      {/* eye + brow */}
      {face === "sleepy"
        ? <path d={`M${X(14)} -4 q${X(8)} 7 ${X(16)} 0`} stroke={P.ink} strokeWidth={3.5} fill="none" strokeLinecap="round" />
        : face === "wow"
          ? <><circle cx={X(22)} cy={-5} r={8} fill="#fff" stroke={P.ink} strokeWidth={2.5} /><circle cx={X(24)} cy={-5} r={3.6} fill={P.ink} /></>
          : <circle cx={X(22)} cy={-5} r={5} fill={P.ink} />}
      <path d={face === "effort" ? `M${X(11)} -19 L${X(33)} -12` : `M${X(12)} -17 L${X(32)} -18`} stroke={P.ink} strokeWidth={4} strokeLinecap="round" />
      {/* mouth */}
      {face === "smile" && <path d={`M${X(10)} 17 Q${X(24)} 32 ${X(38)} 15`} stroke={P.ink} strokeWidth={4} fill="none" strokeLinecap="round" />}
      {face === "calm" && <path d={`M${X(14)} 22 L${X(36)} 21`} stroke={P.ink} strokeWidth={4} strokeLinecap="round" />}
      {face === "sleepy" && <path d={`M${X(16)} 22 Q${X(25)} 27 ${X(34)} 22`} stroke={P.ink} strokeWidth={3.5} fill="none" strokeLinecap="round" />}
      {face === "wow" && <ellipse cx={X(26)} cy={22} rx={6} ry={8} fill={P.ink} />}
      {face === "effort" && <><path d={`M${X(12)} 20 L${X(38)} 20`} stroke={P.ink} strokeWidth={4} strokeLinecap="round" />
        <path d={`M${X(18)} 20 v6 M${X(26)} 20 v6 M${X(34)} 20 v6`} stroke={P.ink} strokeWidth={2} /></>}
      {/* hats */}
      {look.hat === "band" && <path d={`M${X(-R + 2)} ${-16} Q0 ${-26} ${X(R - 2)} ${-18}`} stroke={look.hatC} strokeWidth={10} fill="none" strokeLinecap="round" />}
      {look.hat === "toque" && (
        <g>
          <Sh fill={look.hatC!} off={4} sw={3}>{(p) => <rect x={-34} y={-R - 28} width={68} height={34} rx={6} {...p} />}</Sh>
          <Sh fill={look.hatC!} off={4} sw={3}>{(p) => <path d={`M-40 ${-R - 26} a22 22 0 0 1 20 -30 a24 24 0 0 1 40 0 a22 22 0 0 1 20 30 Z`} {...p} />}</Sh>
        </g>
      )}
      {look.hat === "beret" && (
        <Sh fill={look.hatC!} off={4} sw={3}>{(p) => <ellipse cx={X(-4)} cy={-R + 2} rx={50} ry={20} transform={`rotate(${-12 * d} ${X(-4)} ${-R + 2})`} {...p} />}</Sh>
      )}
      {look.hat === "cap" && (
        <g>
          <Sh fill={look.hatC!} off={4} sw={3}>{(p) => <path d={`M-42 -12 A42 40 0 0 1 42 -12 Z`} transform={`scale(${d} 1) translate(0 -8)`} {...p} />}</Sh>
          <Sh fill={shade(look.hatC!, 1.2)} off={3} sw={3}>{(p) => <rect x={X(10)} y={-20} width={44} height={10} rx={5} {...p} />}</Sh>
        </g>
      )}
    </g>
  );
};

const Foot: React.FC<{a: V; ang: number; dir: number; fill: string}> = ({a, ang, dir, fill}) => {
  const r = (ang * Math.PI) / 180;
  const t: V = [a[0] + dir * 36 * Math.cos(r), a[1] + 36 * Math.sin(r) * (dir === 1 ? 1 : 1)];
  return <Cap a={[a[0], a[1]]} b={t} r1={15} r2={12} fill={fill} off={4} sw={3} />;
};

export const Figure: React.FC<{pose: Pose; look: Look; dir?: 1 | -1; face?: Face; sleeves?: boolean}> = ({pose, look, dir = 1, face = "calm"}) => {
  const {hip, sh, head, knee, ankle, elbow, hand, footAng} = pose;
  const far = (c: string) => shade(c, 0.84);
  const limb = (i: number, tone: (c: string) => string) => (
    <g>
      <Cap a={hip} b={knee[i]} r1={24} r2={19} fill={tone(look.pants)} />
      <Cap a={knee[i]} b={ankle[i]} r1={19} r2={14} fill={tone(look.skin)} />
      <Foot a={ankle[i]} ang={footAng[i]} dir={dir} fill={tone(look.shoe)} />
    </g>
  );
  const arm = (i: number, tone: (c: string) => string) => (
    <g>
      <Cap a={sh} b={elbow[i]} r1={16} r2={13} fill={tone(look.apron && look.shirt === P.white ? look.shirt : look.shirt)} />
      <Cap a={elbow[i]} b={hand[i]} r1={13} r2={11} fill={tone(look.skin)} />
      <circle cx={hand[i][0]} cy={hand[i][1]} r={13} fill={tone(look.skin)} />
    </g>
  );
  const apronEnd: V = [hip[0] + (sh[0] - hip[0]) * 0.78, hip[1] + (sh[1] - hip[1]) * 0.78];
  return (
    <g>
      {arm(0, far)}
      {limb(0, far)}
      <Cap a={hip} b={sh} r1={35} r2={31} fill={look.shirt} off={6} />
      {look.apron && <Cap a={[hip[0], hip[1]]} b={apronEnd} r1={27} r2={22} fill={look.apron} off={4} sw={3} />}
      <Cap a={sh} b={[sh[0] + (head[0] - sh[0]) * 0.8, sh[1] + (head[1] - sh[1]) * 0.8]} r1={13} fill={look.skin} off={3} sw={3} />
      <Head c={head} tilt={pose.tilt} dir={dir} look={look} face={face} />
      {limb(1, (c) => c)}
      {arm(1, (c) => c)}
    </g>
  );
};
