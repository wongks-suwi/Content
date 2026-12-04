// Hand-drawn SVG building blocks (strings). No text anywhere: the pictures tell the story.
export const INK = "#4a3430";
export const ln = (extra = "") => `fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" ${extra}`;
const R = (s: number) => { let x = s; return () => (x = (x * 16807) % 2147483647) / 2147483647; };

export const bg = () => `<rect width="540" height="960" fill="#fff7ee"/><ellipse cx="90" cy="120" rx="260" ry="200" fill="#fbddcb" fill-opacity=".55" filter="url(#wash)"/><ellipse cx="470" cy="860" rx="230" ry="190" fill="#f3e3c9" fill-opacity=".9" filter="url(#wash)"/>`;
export const table = (y: number) => `<rect x="-20" y="${y}" width="600" height="400" fill="#e8cfae" filter="url(#wash)"/><path d="M-10 ${y} Q270 ${y - 12} 550 ${y}" ${ln('stroke-width="3"')}/>`;
export const shadow = (cx: number, cy: number, rx: number) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${rx * 0.12}" fill="#000" fill-opacity=".13" filter="url(#wash)"/>`;
export const seeds = (n: number, x0: number, y0: number, w: number, h: number, seed: number, c = "#2a2025") => {
  const r = R(seed); let o = "";
  for (let i = 0; i < n; i++) { const x = x0 + r() * w, y = y0 + r() * h; o += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="5" ry="3" fill="${c}" transform="rotate(${(r() * 180).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`; }
  return o;
};
let gid = 0;
// Glass cup, top-left (x,y), 280*s wide. fillh 0..1 liquid level.
export const glass = (x: number, y: number, s = 1, fillh = 0.8, col = "#4a3f44") => {
  const p = `M0 0 H280 L258 260 Q256 278 240 278 H40 Q24 278 22 260 Z`; const id = `gc${gid++ % 50}_${x}_${y}`;
  return `<g transform="translate(${x} ${y}) scale(${s})"><clipPath id="${id}"><path d="${p}"/></clipPath>
 <g clip-path="url(#${id})"><rect x="0" y="${278 - 278 * fillh}" width="280" height="${278 * fillh + 4}" fill="${col}" filter="url(#wash)"/>${fillh > 0.02 ? `<rect x="0" y="${278 - 278 * fillh}" width="280" height="10" fill="#7a6a72" fill-opacity=".5"/>` : ""}</g>
 <path d="${p}" ${ln('stroke="#fff" stroke-width="7" stroke-opacity=".9"')}/><path d="${p}" ${ln('stroke-width="3.5"')} filter="url(#rough)"/><path d="M30 28 L44 232" ${ln('stroke="#fff" stroke-width="8" stroke-opacity=".6"')}/></g>`;
};
export const slice = (x: number, y: number, rx = 40, ry = 15) => `<g filter="url(#rough)"><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#f6e3a1" stroke="${INK}" stroke-width="3.5"/><ellipse cx="${x}" cy="${y}" rx="${rx * 0.35}" ry="${ry * 0.35}" fill="#e6cb84"/></g>`;
export const banana = (x: number, y: number, r = 0, s = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" filter="url(#rough)"><path d="M-70 10 Q-20 70 70 -10 Q 20 40 -70 10Z" fill="#f4d35e" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M-70 10 l-8 -8" ${ln()}/><path d="M70 -10 l8 -6" ${ln('stroke-width="6"')}/></g>`;
export const spoon = (cx: number, cy: number) => `<g filter="url(#rough)"><path d="M${cx} ${cy} L${cx} ${cy - 150}" ${ln('stroke-width="9"')}/><ellipse cx="${cx}" cy="${cy + 8}" rx="22" ry="30" fill="#d8d2cc" stroke="${INK}" stroke-width="4"/></g>`;
export const clockFace = (hand = 0) => `<g filter="url(#rough)"><circle r="44" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M-12 -52 h24" ${ln()}/>${[0, 90, 180, 270].map((a) => `<path d="M0 -36 v6" ${ln('stroke-width="3"')} transform="rotate(${a})"/>`).join("")}<g transform="rotate(${hand})"><path d="M0 6 V-30" ${ln('stroke-width="4"')}/></g><circle r="4" fill="${INK}"/></g>`;
export const tofu = `<g filter="url(#rough)"><rect x="-85" y="-55" width="170" height="110" rx="16" fill="#fbf4e4" stroke="${INK}" stroke-width="4"/><path d="M-75 -35 h150" stroke="#e9dcc0" stroke-width="6"/></g>`;
export const carton = `<g filter="url(#rough)"><path d="M-65 -50 L-35 -90 H35 L65 -50 V55 H-65Z" fill="#fff" stroke="${INK}" stroke-width="4"/><rect x="-65" y="-25" width="130" height="38" fill="#9ec5e8"/></g>`;
export const seedBowl = `<g filter="url(#rough)"><ellipse cx="0" cy="0" rx="72" ry="30" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M-72 0 Q0 45 72 0 L60 35 Q0 67 -60 35Z" fill="#fff" stroke="${INK}" stroke-width="4"/></g>${seeds(40, -48, -24, 100, 24, 5)}`;
export const gelBox = `<g filter="url(#rough)"><rect x="-55" y="-60" width="110" height="120" rx="12" fill="#fff" stroke="${INK}" stroke-width="4"/><rect x="-55" y="-35" width="110" height="46" fill="#f3d9a8"/></g>`;
export const honeyJar = `<g filter="url(#rough)"><path d="M-55 20 h110 v100 q0 28 -28 28 h-54 q-28 0 -28 -28Z" fill="#e39a2d" fill-opacity=".9" stroke="${INK}" stroke-width="4" transform="translate(0 -80)"/><rect x="-60" y="-80" width="120" height="26" rx="8" fill="#c97d15" stroke="${INK}" stroke-width="4"/></g>`;
export const sparkle = (x: number, y: number, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" ${ln('stroke-width="3.5"')}><path d="M0 -18 V18 M-18 0 H18"/><path d="M-9 -9 L9 9 M-9 9 L9 -9" stroke-width="2.5"/></g>`;
export const snow = (x: number, y: number, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="#7fb0d8" stroke-width="5" stroke-linecap="round"><path d="M0 -17 V17 M-17 0 H17 M-12 -12 L12 12 M12 -12 L-12 12"/></g>`;
