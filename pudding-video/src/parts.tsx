import React from "react";
import { INK, Html, Pop, clamp, eo, prog, useT, Stream } from "./anim";
import { glass, slice, ln, seeds } from "./art";

// seeded random
export const rnd = (s: number) => { let x = s; return () => (x = (x * 16807) % 2147483647) / 2147483647; };

// Particles that fall from an emitter box to a landing y; optionally stay where they land.
export const Fall: React.FC<{ n: number; a: number; b: number; x0: number; x1: number; y0: number; y1: number; r?: number; color: string; stay?: boolean; seed?: number; fall?: number; ellipse?: boolean }> = ({ n, a, b, x0, x1, y0, y1, r = 3, color, stay = false, seed = 7, fall = 0.45, ellipse = false }) => {
  const t = useT(); const R = rnd(seed); const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const x = x0 + R() * (x1 - x0), ty = y1 - R() * 6, rot = R() * 180, ti = a + ((b - a) * i) / n;
    const p = (t - ti) / fall; if (p < 0) continue;
    if (p >= 1 && !stay) continue;
    const y = p >= 1 ? ty : y0 + (ty - y0) * p * p;
    out.push(ellipse ? <ellipse key={i} cx={x} cy={y} rx={r * 1.6} ry={r} fill={color} transform={`rotate(${rot} ${x} ${y})`} /> : <circle key={i} cx={x} cy={y} r={r} fill={color} />);
  }
  return <g>{out}</g>;
};

export const Steam: React.FC<{ x: number; y: number; n?: number; from: number; to: number }> = ({ x, y, n = 3, from, to }) => {
  const t = useT(); if (t < from || t > to) return null;
  const fade = clamp(prog(t, from, from + 0.3)) * (1 - prog(t, to - 0.3, to));
  return (
    <g filter="url(#rough)" opacity={fade * 0.6}>
      {Array.from({ length: n }, (_, i) => {
        const ph = ((t * 0.9 + i * 0.37) % 1); const dy = -ph * 70;
        return <path key={i} d={`M${x + i * 34} ${y + dy} q-14 -26 0 -50 q14 -24 0 -50`} {...{ fill: "none", stroke: INK, strokeWidth: 5, strokeLinecap: "round" as const }} opacity={1 - ph * 0.8} />;
      })}
    </g>
  );
};

export const Clock: React.FC<{ x: number; y: number; s?: number; hand: number; at: number }> = ({ x, y, s = 1.4, hand, at }) => (
  <Pop at={at} cx={x} cy={y} dur={0.45}>
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Html s={`<g filter="url(#rough)"><circle r="44" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M-12 -52 h24" ${ln()}/>${[0, 90, 180, 270].map((a) => `<path d="M0 -36 v6" ${ln('stroke-width="3"')} transform="rotate(${a})"/>`).join("")}</g>`} />
      <g transform={`rotate(${hand})`}><path d="M0 6 V-30" {...{ fill: "none", stroke: INK, strokeWidth: 4, strokeLinecap: "round" as const }} /></g>
      <circle r="4" fill={INK} />
    </g>
  </Pop>
);

const DRIPS = [{ x: 168, len: 56 }, { x: 232, len: 96 }, { x: 298, len: 46 }, { x: 362, len: 76 }];

// The finished-pudding cup: glass + liquid + banana slices + honey + sesame. All parameters are progress values.
export const PuddingCup: React.FC<{ x?: number; y?: number; fill: number; slices?: number[]; honey?: number; sesame?: number; cupP?: number }> = ({ x = 130, y = 330, fill, slices = [], honey = 0, sesame = 0 }) => {
  const top = y + 278 * (1 - fill);
  const pos = [[x + 50, 10], [x + 112, 4], [x + 174, 10], [x + 236, 4]];
  return (
    <g>
      <Html s={glass(x, y, 1, fill)} />
      {slices.map((p, i) => {
        if (p <= 0) return null; const [sx, so] = i < 4 ? pos[i] : [x + 140, 18]; const dy = -(1 - eo(clamp(p))) * 150;
        const bounce = p > 0.8 ? Math.sin((p - 0.8) * 20) * 2 : 0;
        return <g key={i} style={{ translate: `0px ${dy + bounce}px` }} opacity={clamp(p * 4)}><Html s={slice(sx, y + so + 2, 42, 17)} /></g>;
      })}
      {honey > 0 && (
        <g filter="url(#rough)">
          <path d={`M${x + 18} ${top + 2} Q${x + 140} ${top - 16} ${x + 262} ${top + 2} L${x + 262} ${top + 14} Q${x + 140} ${top - 2} ${x + 18} ${top + 14}Z`} fill="#e39a2d" opacity={clamp(honey * 3)} />
          {DRIPS.map((d, i) => {
            const hp = clamp((honey - 0.25 - i * 0.08) / 0.5) ; const L = d.len * eo(hp); if (L <= 0) return null;
            return (<g key={i}><rect x={x + d.x - 130 + 18} y={top + 6} width={18} height={L} rx={9} fill="#e39a2d" /><ellipse cx={x + d.x - 130 + 27} cy={top + 6 + L} rx={11} ry={13} fill="#f6c463" opacity={hp > 0.8 ? 1 : 0} /></g>);
          })}
        </g>
      )}
      {sesame > 0 && <g opacity={clamp(sesame)}><Html s={seeds(14, x + 40, top - 6, 200, 34, 9)} /></g>}
    </g>
  );
};
export { Stream };
