// One Cup, One Year — a coffee farm in watercolour. Every frame is a pure function of t.
const QS = new URLSearchParams(location.search), VERT = QS.get('v') === '1';   // v=1 → 9:16 build (1080x1920): same film, panned window + native subtitles
const dcv = document.getElementById('c');
const cv = VERT ? Object.assign(document.createElement('canvas'), { width: 1920, height: 1080 }) : dcv, ctx = cv.getContext('2d');
let WX = 0;   // left edge of the visible window in the 1920-wide picture (vertical build)
window.DUR = 45;
let PAPER_IMG;

// ---------- timeline (one source for picture, voice, mix and subtitles) ----------
const VO = [
  // id, start, dur (replaced by the real TTS durations), English, Thai
  ['v01', 2.4, 3.549, 'Every cup begins as a blossom that lasts only three days.', 'ทุกถ้วยกาแฟเริ่มต้นจากดอกไม้ที่บานเพียงสามวัน'],
  ['v02', 10.9, 3.5, 'Then comes a year of rain, shade and mist, high on the mountain.', 'แล้วก็ต้องรอฝน ร่มเงา และหมอกตลอดทั้งปีบนเนินเขาสูง'],
  ['v03', 18.3, 3.454, 'Cherries ripen unevenly, so each one is picked by hand.', 'ผลกาแฟสุกไม่พร้อมกัน จึงต้องเก็บด้วยมือทีละผล'],
  ['v04', 34.1, 2.474, 'Inside each one, usually just two seeds.', 'ในแต่ละผลมักมีเมล็ดเพียงสองเมล็ด'],
  ['v05', 37.7, 2.665, 'Dried in the sun, roasted, ground, and poured.', 'ตากแดด คั่ว บด แล้วรินลงถ้วย'],
  ['v06', 42.0, 2.24, 'And somewhere, a new blossom opens.', 'และที่ไหนสักแห่ง ดอกใหม่กำลังบาน'],
];
const SHEET = { B: 9.7, C: 16.6, E: 37.2, F: 41.4 };          // page slides start here (0.8 s)
const MIST = [31.0, 33.4];                                      // mist wash to blank paper
const PICK0 = 24.9, PICKP = 1.6;                                // first pick, seconds between picks
const BURST = 24.6;

// ---------- colour ----------
const COL = {
  leaf1: '#4e6e3c', leaf2: '#6f8d5a', leaf3: '#8ea860', leafD: '#3d5a35', wood: '#6a5240', woodL: '#8a6d52',
  petal: '#ebe5d3', petalE: '#9fa98f', ye: '#c9b45a', red: '#c8442a', skin: '#c99a76', basket: '#b88a52', basketD: '#8e6738',
  coffee: '#5a3a26', cup: '#a9b9bd', cupD: '#7c8f95', sun: '#cf4f2c',
};
const RIPE = ['#8ea860', '#c6c04c', '#e0a63a', '#d9692f', '#c8442a'];
const ripeCol = u => { u = clamp(u); const x = u * 4, i = Math.min(3, Math.floor(x)); return mixc(RIPE[i], RIPE[i + 1], x - i); };
const BEANS = ['#a3b07e', '#cbb27a', '#b07a45', '#7a4a2a', '#3e2518'];

// ---------- small helpers ----------
const fade2 = (t, a, b, fi = .5, fo = .5) => ss(seg(t, a, a + fi)) * (1 - ss(seg(t, b - fo, b)));
const arcPts = (cx, cy, r, a0, a1, n = 14) => { const o = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; o.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return o; };
const ellPts = (cx, cy, rx, ry, rot = 0, n = 36, wob = 0) => { const o = []; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, k = 1 + wob * (vnoise(i * .7 + cx) - .5); const x = Math.cos(a) * rx * k, y = Math.sin(a) * ry * k; o.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]); } return o; };
function washPoly(c, pts, fill, a, passes = 3, jit = 5) {
  for (let p = 0; p < passes; p++) {
    c.beginPath(); pts.forEach(([x, y], i) => { const yy = y + (i % 3 === 0 ? rnd(-jit, jit) : 0); i ? c.lineTo(x, yy) : c.moveTo(x, yy); });
    c.closePath(); c.globalAlpha = a / passes * 1.6; c.fillStyle = fill; c.fill();
  }
  c.globalAlpha = 1;
}
let TX = [];   // text boxes visible in the current frame (for the reading-time check)
function hand(txt, x, y, p, o = {}) {
  if (p <= 0) return;
  ctx.save(); ctx.font = `${o.w || 500} ${o.size || 34}px Mali`; ctx.textAlign = o.align || 'left'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(txt).width, x0 = o.align === 'right' ? x - w : o.align === 'center' ? x - w / 2 : x;
  if ((o.a ?? .9) * ctx.globalAlpha > .15) TX.push({ id: txt, text: txt, x0, y0: y - 25, x1: x0 + w, y1: y + 25 });
  ctx.beginPath(); ctx.rect(x0 - 6, y - 50, (w + 12) * eo(p), 100); ctx.clip();
  ctx.shadowColor = rgba(PAPER, .95); ctx.shadowBlur = 12; ctx.fillStyle = rgba(o.col || INK, o.a ?? .9); ctx.fillText(txt, x, y); ctx.fillText(txt, x, y);
  ctx.restore();
}
function leader(x0, y0, x1, y1, p, bend = 20, a = .75) {
  if (p <= 0) return;
  const pts = qcurve(x0, y0, x1, y1, bend, 16), m = Math.max(1, Math.round(16 * clamp(p)));
  ctx.beginPath(); for (let i = 0; i <= m; i++) i ? ctx.lineTo(pts[i][0], pts[i][1]) : ctx.moveTo(pts[i][0], pts[i][1]);
  ctx.strokeStyle = rgba(INK, a); ctx.lineWidth = 1.6; ctx.lineCap = 'round'; ctx.stroke();
  if (p >= 1) { ctx.beginPath(); ctx.arc(x1, y1, 3, 0, 7); ctx.fillStyle = rgba(INK, a); ctx.fill(); }
}
function note(t, t0, t1, ax, ay, lx, ly, txt, o = {}) {
  const f = 1 - ss(seg(t, t1 - .5, t1)); if (t < t0 || f <= 0) return;
  ctx.globalAlpha = f;
  leader(lx + (o.lead ?? 0), ly + (o.ldy ?? 26), ax, ay, seg(t, t0, t0 + .6), o.bend ?? 18);
  hand(txt, lx, ly, seg(t, t0 + .3, t0 + 1.3), o);
  ctx.globalAlpha = 1;
}
function mistBand(y0, y1, a, col = PAPER) {
  if (a <= 0) return; const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, rgba(col, 0)); g.addColorStop(.5, rgba(col, a)); g.addColorStop(1, rgba(col, 0));
  ctx.fillStyle = g; ctx.fillRect(0, y0, W, y1 - y0);
}
function label(t, a, b, idx, text) {
  const f = fade2(t, a, b, .6, .5); if (f <= 0) return;
  const dy = (1 - eo(seg(t, a, a + .8))) * 12;
  ctx.save(); ctx.globalAlpha = f; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  ctx.font = '400 18px "IBM Plex Mono"'; ctx.letterSpacing = '3px'; ctx.fillStyle = rgba(INK, .62); ctx.fillText(idx, 90 + (VERT ? WX - 30 : 0), 100 + dy); ctx.letterSpacing = '0px';
  ctx.font = '400 46px "Noto Serif Thai"'; ctx.fillStyle = INK; ctx.fillText(text, 86 + (VERT ? WX - 30 : 0), 156 + dy);
  TX.push({ id: 'L' + idx, text: idx + ' ' + text, x0: 86, y0: 110, x1: 86 + ctx.measureText(text).width, y1: 170 });
  ctx.restore();
}

// ---------- plant generators (local coordinates, y up = negative) ----------
function branchGen(o) {
  const S = [], L = [], nodes = [], N = 40;
  const path = qctrl(0, 0, -o.len * .5, o.bow, -o.len, o.rise, N);
  const trunk = mk(path, o.w, COL.wood, { prof: 'tip', nb: 4, a: .92 }); S.push(trunk, edgeOf(trunk, -1, 2.4, INK2, .7));
  for (let i = 0; i < o.nodes; i++) {
    const s = .1 + .84 * i / (o.nodes - 1), k = Math.round(s * N), [x, y] = path[k];
    const a0 = path[Math.max(0, k - 1)], a1 = path[Math.min(N, k + 1)], ang = Math.atan2(a1[1] - a0[1], a1[0] - a0[0]);
    nodes.push({ x, y, ang });
    for (const side of [-1, 1]) {
      const a = ang + side * rnd(.85, 1.12), len = rnd(150, 195) * o.sc, wd = rnd(54, 68) * o.sc;
      const ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len;
      const pts = qcurve(x, y, ex, ey, side * rnd(10, 26) * o.sc, 8);
      L.push(mk(pts, wd, pick([COL.leaf1, COL.leafD, COL.leaf2]), { prof: 'leaf', nb: 3, a: .9, rough: .12 }));
      L.push(mk(qcurve(x, y, x + (ex - x) * .96, y + (ey - y) * .96, side * rnd(10, 26) * o.sc, 8), 2.6, COL.leaf3, { prof: 'even', nb: 0, a: .55 }));
      L.push(mk(qcurve(x + (ex - x) * .1, y + (ey - y) * .1, x + (ex - x) * .8, y + (ey - y) * .8, side * 9, 8), wd * .34, COL.leaf3, { prof: 'leaf', nb: 2, a: .55, rough: .2 }));
    }
  }
  return { S, L, nodes, path };
}
function blossomGen(r, rot) {
  const S = [];
  for (let i = 0; i < 5; i++) {
    const a = rot + i * Math.PI * 2 / 5 + rnd(-.1, .1), l = r * rnd(.95, 1.1);
    S.push(mk(polar(0, 0, a, l, rnd(-4, 4), 6), r * .66, COL.petal, { prof: 'leaf', nb: 0, a: .95, rough: .1 }));
    S.push(mk(polar(0, 0, a - .12, l * .96, 3, 6), 1.8, COL.petalE, { prof: 'even', nb: 0, a: .75 }));
    S.push(mk(polar(0, 0, a + .12, l * .96, -3, 6), 1.8, COL.petalE, { prof: 'even', nb: 0, a: .6 }));
  }
  S.push(mk([[-r * .16, 0], [r * .16, 0]], r * .34, COL.ye, { prof: 'even', nb: 0, a: .9 }));
  for (let i = 0; i < 5; i++) { const a = rot + i * 1.2566 + .6; S.push(mk(polar(0, 0, a, r * .3, 0, 3), 3.4, '#8f8a3c', { prof: 'even', nb: 0, a: .85 })); }
  return S;
}
function cherryGen(r) {
  const S = [], a0 = rnd(0, 6);
  S.push(mk(arcPts(0, 0, r * .5, a0, a0 + 3.9, 16), r * .94, COL.red, { prof: 'even', nb: 2, a: .9, rough: .06 }));
  S.push(mk(arcPts(0, 0, r * .5, a0 + 3.2, a0 + 7.0, 16), r * .94, COL.red, { prof: 'even', nb: 2, a: .9, rough: .06 }));
  S.push(mk(arcPts(0, 0, r * .62, a0 + 1, a0 + 3.2, 10), r * .5, COL.red, { prof: 'even', nb: 0, a: .55, rough: .05 }));
  S.push(mk([[-r * .09, r * .8], [r * .09, r * .8]], r * .2, '#5b2a1d', { prof: 'even', nb: 0, a: .7 }));
  return S;
}
function beanGen(r, rot) {
  const S = [];
  S.push(mk(ellPts(0, 0, r * .56, r * .76, rot, 24).concat([[r * .56 * Math.cos(rot), r * .56 * Math.sin(rot)]]), r * .5, '#a3b07e', { prof: 'even', nb: 0, a: .9, rough: .05 }));
  S.push(mk(ellPts(0, 0, r * .3, r * .5, rot, 18), r * .7, '#a3b07e', { prof: 'even', nb: 0, a: .7, rough: .05 }));
  S.push(mk(qcurve(-Math.sin(rot) * r * .7, Math.cos(rot) * r * .7, Math.sin(rot) * r * .7, -Math.cos(rot) * r * .7, r * .1, 8), 2.6, '#4f5b40', { prof: 'even', nb: 0, a: .7 }));
  return S;
}
function shrubGen(sc) {
  const S = [], cols = [COL.leaf1, COL.leaf2, COL.leafD, COL.leaf3];
  clump(S, 0, -34 * sc, 36 * sc, 16, [COL.leafD, COL.leaf1], { sx: 1.35, sy: .75, l0: 14 * sc, l1: 26 * sc, w0: 7 * sc, w1: 13 * sc, a0: .7, a1: .9 });
  clump(S, -4 * sc, -42 * sc, 34 * sc, 20, cols, { sx: 1.3, sy: .8, l0: 14 * sc, l1: 26 * sc, w0: 7 * sc, w1: 13 * sc, dir: -1.6, spread: 1.2 });
  clump(S, 6 * sc, -52 * sc, 20 * sc, 8, [COL.leaf3], { sx: 1.1, sy: .7, l0: 12 * sc, l1: 20 * sc, w0: 6 * sc, w1: 10 * sc, a0: .5, a1: .75, dir: -1.3, spread: .9 });
  return S;
}
function shadeTree(sc) {
  const S = [], tr = mk(qcurve(0, 0, 4 * sc, -150 * sc, 2 * sc, 12), 15 * sc, COL.wood, { prof: 'trunk', nb: 3, a: .9 }); S.push(tr, edgeOf(tr, -1, 2, INK2, .6));
  S.push(mk(qcurve(2 * sc, -110 * sc, -50 * sc, -160 * sc, 6, 8), 7 * sc, COL.wood, { prof: 'tip', nb: 0, a: .85 }));
  S.push(mk(qcurve(2 * sc, -120 * sc, 56 * sc, -170 * sc, -6, 8), 7 * sc, COL.wood, { prof: 'tip', nb: 0, a: .85 }));
  const cols = ['#5d7d52', '#6f8d5a', '#4e6e3c', '#7f9a6c'];
  clump(S, 0, -170 * sc, 95 * sc, 46, cols, { sx: 1.7, sy: .38, l0: 16 * sc, l1: 30 * sc, w0: 8 * sc, w1: 14 * sc, a0: .6, a1: .88 });
  clump(S, 0, -182 * sc, 60 * sc, 18, [COL.leaf3, '#9db88a'], { sx: 1.6, sy: .34, l0: 14 * sc, l1: 24 * sc, w0: 7 * sc, w1: 12 * sc, a0: .45, a1: .7 });
  return S;
}
function basketGen() {
  const S = [];
  S.push(mk(ellPts(0, 0, 150, 38, 0, 40), 24, COL.basketD, { prof: 'even', nb: 2, a: .85, rough: .08 }));            // back rim (drawn first)
  return S;
}

// ---------- build ----------
let G = {};
function build() {
  const g = G;
  // sheet A: the blossom branch
  g.A = withSeed(11, () => {
    const br = branchGen({ len: 1250, bow: -70, rise: -330, w: 40, nodes: 6, sc: 1.1 });
    const bl = [];
    br.nodes.forEach((n, i) => { for (let k = 0; k < (i % 2 ? 3 : 4); k++) { const r = rnd(50, 64); bl.push({ x: n.x + rnd(-52, 52), y: n.y + rnd(-44, 34), S: blossomGen(r, rnd(0, 1.2)), t0: 4.1 + i * .38 + k * .11, r }); } });
    return { br, bl };
  });
  // sheet C: the cherry branch
  g.C = withSeed(23, () => {
    const br = branchGen({ len: 1350, bow: -60, rise: -300, w: 40, nodes: 6, sc: 1.25 });
    const ch = [];
    br.nodes.forEach((n, i) => { for (let k = 0; k < 4; k++) { const r = rnd(36, 44); ch.push({ x: n.x + rnd(-80, 80), y: n.y + 50 + rnd(0, 70), r, S: cherryGen(r), st: .28 + rnd(0, .5), ln: .22 + rnd(0, .18), stem: mk(qcurve(n.x, n.y, 0, 0, 0, 2), 2, COL.woodL, { nb: 0, a: .7, prof: 'even' }) }); } });
    ch.forEach(c => { c.stem = mk(qcurve(c.x * .0 + c.x + rnd(-8, 8), c.y - c.r * .9, c.x, c.y - c.r, 2, 4), 2.4, COL.woodL, { nb: 0, a: .8, prof: 'even' }); });
    // the last three stay unripe, four are the ones we pick
    ch.forEach((c, i) => { c.keep = false; });
    const pickIdx = [];
    const front = ch.map((c, i) => [c.y, i]).sort((a, b) => b[0] - a[0]).slice(0, 4).map(a => a[1]);
    front.forEach(i => { ch[i].st = .3; ch[i].ln = .2; pickIdx.push(i); });
    [3, 9, 14, 20].forEach(i => { if (!pickIdx.includes(i)) ch[i].late = true; });
    return { br, ch, pickIdx };
  });
  // sheet D: the specimen
  g.D = withSeed(31, () => {
    const R = 215, S = [], P = [];
    const ring = (rx, ry, w, col, a, n = 2) => { for (let k = 0; k < n; k++) { const a0 = rnd(0, 6.28); S.push(mk(ellPts(0, 0, rx, ry, 0, 34).concat([[rx, 0]]).slice(), w, col, { prof: 'even', nb: 0, a, rough: .05 })); } };
    // outer skin: two overlapping arcs for a pooled edge
    S.push(mk(arcPts(0, 0, R * .9, .4, 4.2, 22), R * .22, '#b53a26', { prof: 'even', nb: 3, a: .92, rough: .05 }));
    S.push(mk(arcPts(0, 0, R * .9, 3.6, 6.9, 22), R * .22, '#b53a26', { prof: 'even', nb: 3, a: .92, rough: .05 }));
    const pulp = []; pulp.push(mk(arcPts(0, 0, R * .72, 0, 6.5, 26), R * .2, '#e6a07c', { prof: 'even', nb: 0, a: .85, rough: .06 })); pulp.push(mk(arcPts(0, 0, R * .55, 0, 6.5, 26), R * .12, '#efc9a4', { prof: 'even', nb: 0, a: .8, rough: .06 }));
    const muc = [mk(arcPts(0, 0, R * .47, 0, 6.5, 24), R * .1, '#efe0b4', { prof: 'even', nb: 0, a: .85, rough: .05 })];
    const parch = [mk(ellPts(0, 0, R * .42, R * .42, 0, 30), R * .06, '#c9b88a', { prof: 'even', nb: 0, a: .9, rough: .05 })];
    const beans = [];
    for (const sx of [-1, 1]) {
      const b = []; b.push(mk(ellPts(sx * R * .17, 0, R * .17, R * .33, 0, 26), R * .26, '#a3b07e', { prof: 'even', nb: 0, a: .9, rough: .05 }));
      b.push(mk(ellPts(sx * R * .17, 0, R * .09, R * .24, 0, 20), R * .2, '#b7c28f', { prof: 'even', nb: 0, a: .6, rough: .05 }));
      b.push(mk(qcurve(sx * R * .36, -R * .24, sx * R * .06, R * .02, sx * 6, 8), 3, '#5a6a46', { prof: 'even', nb: 0, a: .55 }));
      beans.push(b);
    }
    beans.push([mk(qcurve(0, -R * .3, 0, R * .3, 5, 10), 3.4, '#4f5b40', { prof: 'even', nb: 0, a: .8 })]);
    // the whole cherry beside it, with a stalk and a leaf
    const whole = cherryGen(150), stalk = [mk(qcurve(0, -140, 24, -230, 14, 8), 6, COL.woodL, { prof: 'tip', nb: 0 }), mk(qcurve(24, -228, 130, -262, -20, 10), 70, COL.leaf1, { prof: 'leaf', nb: 3, a: .9, rough: .12 })];
    return { skin: S, pulp, muc, parch, beans, whole, stalk, R };
  });
  // sheet E: drying bed and the roast ramp
  g.E = withSeed(41, () => {
    const beds = [];
    for (let row = 0; row < 3; row++) for (let i = 0; i < 18; i++) { const x = -280 + i * 32 + (row % 2) * 14, y = -30 + row * 26; beds.push({ x, y, S: beanGen(16, rnd(0, 3)), k: (i + row * 18) / 54 }); }
    const ramp = BEANS.map((c, i) => ({ c, S: beanGen(82, rnd(-.6, .6)) }));
    const sunS = (() => { const S = [mk(arcPts(0, 0, 40, 0, 4.2, 22), 76, COL.sun, { prof: 'even', nb: 3, a: .92, rough: .03 }), mk(arcPts(0, 0, 40, 3.6, 7.2, 22), 76, COL.sun, { prof: 'even', nb: 3, a: .92, rough: .03 })]; for (let k = 0; k < 6; k++) S.push(mk([[-70, -10 + k * 6], [70, -10 + k * 6]], 2, '#b8401f', { prof: 'even', nb: 0, a: .35 })); return S; })();
    return { beds, ramp, sunS };
  });
  // sheet F: cup
  g.F = withSeed(51, () => {
    const S = [];
    S.push(mk(ellPts(0, 0, 330, 70, 0, 40), 34, '#b9c7c9', { prof: 'even', nb: 2, a: .75, rough: .05 }));      // saucer
    const bowl = (r, a0, a1) => arcPts(0, -190, r, a0, a1, 22).map(([x, y]) => [x, -190 + (y + 190) * .95]);
    const body = [mk(bowl(165, .06, Math.PI - .06), 150, COL.cup, { prof: 'even', nb: 3, a: .92, rough: .04 }), mk(bowl(120, .2, Math.PI - .2), 80, COL.cup, { prof: 'even', nb: 2, a: .6, rough: .05 })];
    const handle = [mk(arcPts(205, -120, 70, -1.9, 1.9, 16), 24, COL.cupD, { prof: 'even', nb: 2, a: .85 })];
    const rim = [mk(ellPts(0, -190, 205, 52, 0, 40), 12, COL.cupD, { prof: 'even', nb: 2, a: .85, rough: .06 })];
    const liq = [mk(ellPts(0, -190, 182, 38, 0, 36), 44, COL.coffee, { prof: 'even', nb: 0, a: .92, rough: .05 }), mk(ellPts(-20, -192, 100, 18, 0, 28), 20, '#7b5238', { prof: 'even', nb: 0, a: .7 })];
    const steam = [0, 1, 2].map(i => mk(qctrl(-70 + i * 70, -230, -70 + i * 70 + (i - 1) * 26, -330, -70 + i * 70 - (i - 1) * 24, -450, 16), 15, '#8d9ea0', { prof: 'tip', nb: 2, a: .55, rough: .3 }));
    const bl = blossomGen(110, .3), stem = mk(qctrl(0, -520, 24, -420, 0, -330, 12), 7, COL.leaf1, { prof: 'tip', nb: 0, a: .9 });
    return { saucer: S, body, handle, rim, liq, steam, bl, stem };
  });
  // sheet B: the slope, pre-painted into long strips
  g.B = buildSlope();
}

function newStrip(par, extra = 0) { const c = document.createElement('canvas'); c.width = Math.ceil(W + 1500 * par + extra); c.height = H + 120; const x = c.getContext('2d'); return { cv: c, c: x, par }; }
const TREES = [];
function buildSlope() {
  const far = newStrip(.25), mid = newStrip(.55), main = newStrip(1);
  withSeed(61, () => {
    // far ridges
    const ridge = (x, a, b, c) => a + 90 * Math.sin(x * .0021 + b) + 55 * Math.sin(x * .0057 + c);
    for (const [dy, col, al, ph] of [[-70, '#bcc9c6', .5, 1], [0, '#a6b8b5', .6, 2.3]]) {
      const pts = []; for (let x = -20; x <= far.cv.width + 20; x += 14) pts.push([x, 330 + dy + ridge(x, 0, ph, ph * 2)]); pts.push([far.cv.width + 20, H + 100], [-20, H + 100]);
      washPoly(far.c, pts, col, al, 3, 4);
    }
    far.c.globalCompositeOperation = 'destination-out'; { const gr = far.c.createLinearGradient(0, 560, 0, 820); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)'); far.c.fillStyle = gr; far.c.fillRect(0, 560, far.cv.width, H + 120); } far.c.globalCompositeOperation = 'source-over';
    // mid hill with terrace hints and tiny shade trees
    const pts = []; for (let x = -20; x <= mid.cv.width + 20; x += 14) pts.push([x, 520 + 50 * Math.sin(x * .0031 + .6) + 35 * Math.sin(x * .0079)]); pts.push([mid.cv.width + 20, H + 100], [-20, H + 100]);
    washPoly(mid.c, pts, '#a9bb92', .72, 3, 4);
    for (let k = 0; k < 4; k++) { const p2 = pts.slice(0, -2).map(([x, y]) => [x, y + 60 + k * 52 + 9 * Math.sin(x * .01 + k)]); mid.c.beginPath(); p2.forEach(([x, y], i) => i ? mid.c.lineTo(x, y) : mid.c.moveTo(x, y)); mid.c.strokeStyle = rgba('#7f9a6c', .5); mid.c.lineWidth = 6; mid.c.stroke(); }
    for (let x = 80; x < mid.cv.width; x += rnd(130, 220)) { const y = 520 + 50 * Math.sin(x * .0031 + .6) + 35 * Math.sin(x * .0079) + rnd(20, 120); const S = []; clump(S, x, y - 30, 44, 22, ['#6f8d5a', '#7f9a6c', '#5d7d52'], { sx: 1.6, sy: .5, l0: 10, l1: 18, w0: 6, w1: 10, a0: .55, a1: .8 }); for (const s of S) drawS(mid.c, s, 1); }
    // main slope: soil terraces rising to the right, rows of shrubs, a few shade trees
    const top = x => 480 - x * .035 + 30 * Math.sin(x * .0045);
    const gp = []; for (let x = -20; x <= main.cv.width + 20; x += 12) gp.push([x, top(x)]); gp.push([main.cv.width + 20, H + 100], [-20, H + 100]);
    washPoly(main.c, gp, '#cdbd8c', .85, 3, 4);
    const TERR = 6;
    for (let k = 0; k < TERR; k++) {
      const y0 = 40 + k * 118, yy = x => top(x) + y0 + 18 * Math.sin(x * .0062 + k * 1.3);
      const band = []; for (let x = -20; x <= main.cv.width + 20; x += 12) band.push([x, yy(x)]); for (let x = main.cv.width + 20; x >= -20; x -= 12) band.push([x, yy(x) + 62 + k * 7]);
      washPoly(main.c, band, k % 2 ? '#bfa070' : '#c8a87a', .5, 3, 3);
      const edge = mk(band.slice(0, band.length / 2).map(([x, y]) => [x, y]).filter((p, i) => i % 2 === 0), 4, '#7a5c3c', { prof: 'even', nb: 2, a: .75, rough: .25 }); drawS(main.c, edge, 1);
    }
    for (let k = 0; k < TERR; k++) {
      const y0 = 40 + k * 118, yy = x => top(x) + y0 + 18 * Math.sin(x * .0062 + k * 1.3), sc = .72 + k * .13;
      for (let x = 30 + (k % 2) * 40; x < main.cv.width - 40; x += rnd(70, 110) * sc) {
        const S = shrubGen(sc), dy = yy(x) + 54 + k * 6;
        main.c.save(); main.c.translate(x, dy); for (const s of S) drawS(main.c, s, 1); main.c.restore();
      }
    }
    TREES.length = 0; for (const [x, k, sc] of [[360, 0, .9], [1160, 1, 1.0], [1900, 0, .85], [2300, 2, 1.1]]) { const y = top(x) + 40 + k * 118 + 50; TREES.push({ x, y, sc }); const S = shadeTree(sc); main.c.save(); main.c.translate(x, y); for (const s of S) drawS(main.c, s, 1); main.c.restore(); }
  });
  // hero shrub painted in stroke by stroke, close to the camera
  const hero = withSeed(62, () => { const S = []; for (let i = 0; i < 6; i++) { const a = -2.0 + i * .4; S.push(mk(polar(0, 0, a, 120 + rnd(0, 70), 8, 8), 9, COL.woodL, { prof: 'tip', nb: 0, a: .9 })); }
    clump(S, 0, -150, 130, 70, [COL.leaf1, COL.leafD, COL.leaf2, COL.leaf3], { sx: 1.3, sy: .85, l0: 34, l1: 60, w0: 16, w1: 28, a0: .75, a1: .95 }); return S; });
  return { far, mid, main, hero };
}

// ---------- shots ----------
const paperUnder = () => { ctx.globalAlpha = 1; ctx.drawImage(PAPER_IMG, 0, 0); };
function drawA(t) {
  const g = G.A, cam = ss(seg(t, 3.6, 10.2));
  // the question, written in a hand on blank paper
  const qf = 1 - ss(seg(t, 7.6, 8.8));
  ctx.save(); ctx.globalAlpha = qf; hand('ถ้วยกาแฟ… เริ่มต้นที่ไหน?', 140, 270, seg(t, .4, 2.3), { size: 62, w: 500, a: .88 }); ctx.restore();
  ctx.save();
  const sc = 1 + .5 * cam, cx = 1160, cy = 560; ctx.translate(cx, cy); ctx.scale(sc, sc); ctx.translate(-cx - 40 * cam, -cy + 40 * cam);
  const bx = 1960, by = 860, sk = .004 * Math.sin(t * 1.15);
  ctx.save(); ctx.transform(1, 0, sk, 1, bx, by);
  const pr = seg(t, 1.7, 3.8);
  drawList(ctx, g.br.S, pr);
  drawList(ctx, g.br.L, seg(t, 2.6, 5.4));
  for (const b of g.bl) { const p = seg(t, b.t0, b.t0 + 1.0); if (p <= 0) continue; ctx.save(); ctx.translate(b.x, b.y); ctx.scale(.55 + .45 * eo(p), .55 + .45 * eo(p)); drawList(ctx, b.S, p); ctx.restore(); }
  ctx.restore(); ctx.restore();
  // note on the hero blossom
  { const fx = 1960 + g.bl[8].x, fy = 860 + g.bl[8].y; const sx = 1160 + (fx - 1160 - 40 * cam - 0) * sc + 0, sy = 560 + (fy - 560 + 40 * cam - 0) * sc; note(t, 7.5, 12, sx - 40, sy - 20, sx - 330, sy - 230, 'ดอกบานแค่ราว 3 วัน', { size: 40, bend: -16 }); }
  label(t, 4.2, 9.6, '03 / 11', 'มีนาคม');
}
function slideX(t, t0) { return W * (1 - eio(seg(t, t0, t0 + .8))); }
function sheetShadow(x) { if (x <= 0 || x >= W) return; const g = ctx.createLinearGradient(x - 46, 0, x, 0); g.addColorStop(0, 'rgba(60,40,20,0)'); g.addColorStop(1, 'rgba(60,40,20,.16)'); ctx.fillStyle = g; ctx.fillRect(x - 46, 0, 46, H); }

function drawB(t) {
  const s = G.B, cam = monotone([[9.7, 0], [12, 140], [17.2, 1380]])(t);
  const layers = [[s.far, 10.2, 12.4], [s.mid, 10.9, 13.2], [s.main, 11.6, 14.4]];
  for (const [L, a, b] of layers) {
    const p = seg(t, a, b); if (p <= 0) continue;
    ctx.save(); ctx.beginPath(); ctx.moveTo(0, -10);
    const ex = -120 + p * (W + 360); for (let y = -10; y <= H + 10; y += 30) ctx.lineTo(ex + Math.sin(y * .02 + L.par * 9) * 40 + (vnoise(y * .03 + L.par * 5) - .5) * 80, y);
    ctx.lineTo(0, H + 10); ctx.closePath(); ctx.clip();
    ctx.drawImage(L.cv, -cam * L.par, 0);
    ctx.restore();
    if (L === s.far) { mistBand(300, 520, .5); } if (L === s.mid) { mistBand(520 + 22 * Math.sin(t * .5), 740, .55); }
  }
  // the hero shrub paints itself in, then breathes
  const hp = seg(t, 12.6, 15.0), hx = 460 + cam * .2, hy = 930;
  if (hp > 0) { ctx.save(); ctx.translate(hx, hy); const sk = hp >= 1 ? .01 * Math.sin(t * 1.15) : 0; ctx.transform(1, 0, sk, 1, 0, 0); drawList(ctx, s.hero, hp); ctx.restore(); }
  mistBand(620 + 30 * Math.sin(t * .4 + 1), 860, .38);
  note(t, 14.0, 17.2, hx + 60, hy - 200, hx + 330, hy - 420, 'ต้นกาแฟ', { size: 42, bend: 14 });
  { const tr = TREES[2], tx = tr.x - cam, ty = tr.y - 170 * tr.sc; note(t, 12.6, 16.2, tx, ty, tx - 380, ty - 120, 'ไม้ใหญ่ให้ร่มเงา', { size: 38, bend: -16 }); }
  { const g2 = ctx.createLinearGradient(0, 880, 0, 1080); g2.addColorStop(0, rgba(PAPER, 0)); g2.addColorStop(.45, rgba(PAPER, .9)); g2.addColorStop(1, rgba(PAPER, .95)); ctx.fillStyle = g2; ctx.globalAlpha = ss(seg(t, 11, 12)); ctx.fillRect(0, 880, W, 200); ctx.globalAlpha = 1; }
  label(t, 10.6, 16.6, '06 / 11', 'มิถุนายน');
}

// month strip, the ripening of the cherries and the picking
const MONTHS = ['มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.', 'ม.ค.'];
const csF = t => 1.08 + .06 * seg(t, 17.2, 24.4);
function monthU(t) { return ss(seg(t, 17.6, BURST + .2)); }
function ripenessOf(c, u, t) {
  if (c.late) return clamp(u * .45, 0, .42);                 // the late ones stay green-gold
  const r = clamp((u - c.st) / c.ln); return r < 1 ? r : 1;
}
function handPose(t) {
  const G2 = G.C, keys = [], cl = [];
  const pk = G2.pickIdx, bsk = G2.basket;
  const kx = [], ky = [], kc = [];
  kx.push([PICK0 - .8, 2100]); ky.push([PICK0 - .8, G2.cpos(pk[0]).y - 220]); kc.push([PICK0 - .8, 0]);
  pk.forEach((i, k) => {
    const T = PICK0 + k * PICKP, c = G2.cpos(i), b = G2.bpos(k);
    kx.push([T, c.x + 81], [T + .24, c.x + 81], [T + .82, b.x + 81], [T + .98, b.x + 81]);
    ky.push([T, c.y - 45], [T + .24, c.y - 45], [T + .82, b.y - 105], [T + .98, b.y - 105]);
    kc.push([T, 0], [T + .24, 1], [T + .82, 1], [T + .98, 0]);
  });
  const Te = PICK0 + 3 * PICKP + 1.0; kx.push([Te + .9, 2100]); ky.push([Te + .9, G2.bpos(3).y - 300]); kc.push([Te + .9, 0]);
  const f = k => monotone(k);
  const cc = (() => { let v = 0; for (let i = 0; i < kc.length - 1; i++) if (t >= kc[i][0] && t <= kc[i + 1][0]) { v = lerp(kc[i][1], kc[i + 1][1], ss(seg(t, kc[i][0], kc[i + 1][0]))); break; } return v; })();
  return { x: f(kx)(t), y: f(ky)(t), c: cc };
}
function drawHand(h) {
  withSeed(77, () => {
    ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(-.5); ctx.scale(1.5, 1.5);
    const k = h.c; const S = [];
    S.push(mk([[110, 0], [260, 0], [430, 0]], 84, '#6b7f93', { prof: 'even', nb: 0, a: .98, rough: .03, rib: .98 }));        // sleeve
    S.push(mk([[0, 0], [70, 0], [120, 0]], 66, COL.skin, { prof: 'even', nb: 2, a: .9, rough: .05 }));            // palm
    const fingers = [[-26, -9], [-12, -4], [4, 0], [20, 3]];
    fingers.forEach(([fy], i) => S.push(mk([[0, fy * .7], [-34, fy * lerp(1, .15, k)], [-62, fy * lerp(1.2, .05, k)]], 18, COL.skin, { prof: 'tip', nb: 0, a: .95, rough: .05 })));
    S.push(mk([[24, 28], [-8, 28 - 14 * k], [-48, lerp(26, 4, k)]], 17, '#bf8d68', { prof: 'tip', nb: 0, a: .92, rough: .05 }));
    for (const s of S) drawS(ctx, s, 1); ctx.restore();
  });
}
function drawBasket(t, pBasket) {
  const B = G.C.bk; if (pBasket <= 0) return; const p = pBasket;
  ctx.save(); ctx.translate(B.x, B.y);
  withSeed(81, () => {
    drawS(ctx, mk(ellPts(0, -4, 148, 36, 0, 36), 20, COL.basketD, { prof: 'even', nb: 2, a: .8, rough: .05 }), p);
    // heap of picked cherries (inside)
    G.C.pickIdx.forEach((ci, k) => { const T = PICK0 + k * PICKP + .98, f = ease(T, t); if (f <= 0) return; const bp = G.C.bpos(k); const c = G.C.ch[ci];
      const fall = eo(seg(t, T, T + .18)); const x = bp.x - B.x, y = lerp(bp.y - 60 - B.y, bp.y - 6 - B.y, fall); ctx.save(); ctx.translate(x, y); drawList(ctx, c.S, 1, ripeCol(1)); ctx.restore(); });
    // front of the basket: a wash and woven strokes
    const body = [[-150, 0], [150, 0], [118, 128], [-118, 128]]; ctx.save(); ctx.beginPath(); ctx.rect(-170, -10, 340, 170); ctx.clip();
    washPoly(ctx, body.map(([x, y]) => [x, y]), COL.basket, .78 * p, 3, 3);
    for (let r = 0; r < 5; r++) drawS(ctx, mk(qcurve(-140 + r * 3, 10 + r * 24, 140 - r * 3, 10 + r * 24, 10, 12), 5, r % 2 ? COL.basketD : '#9a7040', { prof: 'even', nb: 0, a: .6 }), p);
    for (let c2 = 0; c2 < 7; c2++) drawS(ctx, mk(qcurve(-120 + c2 * 40, 4, -100 + c2 * 33, 124, 2, 8), 3.4, COL.basketD, { prof: 'even', nb: 0, a: .45 }), p);
    ctx.restore();
    drawS(ctx, mk(arcPts(0, 0, 148, .05, Math.PI - .05, 20).map(([x, y]) => [x, y * .24]), 14, COL.basketD, { prof: 'even', nb: 2, a: .85, rough: .05 }), p);
  });
  ctx.restore();
}
const ease = (T, t) => t >= T ? 1 : 0;

function drawC(t) {
  const g = G.C, u = monthU(t), tilt = ss(seg(t, 26.6, 28.0));
  // a loose wash behind the branch whose hue is the season
  withSeed(5, () => { ctx.save(); ctx.globalAlpha = ss(seg(t, 17.0, 18.4)); const col = mixc('#dfe6c4', '#f0cf9c', clamp(u * 1.3)); const pts = ellPts(1010, 470, 780, 340, .05, 60, .22); washPoly(ctx, pts, col, .9, 3, 6); ctx.restore(); });
  ctx.save();
  const cs = csF(t), cx = 1010, cy = 560; ctx.translate(cx, cy); ctx.scale(cs, cs); ctx.translate(-cx, -cy);
  const bx = 1980, by = 820 - 0 * tilt, sk = .003 * Math.sin(t * 1.15);
  ctx.save(); ctx.transform(1, 0, sk, 1, bx, by);
  drawList(ctx, g.br.S, seg(t, 17.0, 18.2)); drawList(ctx, g.br.L, seg(t, 17.2, 19.4));
  g.ch.forEach((c, i) => {
    const p = seg(t, 18.6 + (i % 7) * .08, 19.6 + (i % 7) * .08); if (p <= 0) return;
    const picked = g.pickIdx.indexOf(i), k = picked, T = PICK0 + k * PICKP;
    if (k >= 0 && t >= T + .24) return;                          // picked: now on the hand or in the basket
    const r = ripenessOf(c, u, t), col = ripeCol(r); ctx.save(); ctx.translate(c.x, c.y);
    // a small shiver when the cherry is nearly ready
    drawS(ctx, c.stem, 1, null, .7 * p); ctx.restore(); ctx.save(); ctx.translate(c.x, c.y + 1.2 * Math.sin(t * 1.9 + i)); drawList(ctx, c.S, p, col); ctx.restore();
  });
  ctx.restore();
  ctx.restore();
  // basket, hand
  drawBasket(t, ss(seg(t, 24.2, 25.2)));
  // cherry travelling in the hand
  g.pickIdx.forEach((ci, k) => { const T = PICK0 + k * PICKP; if (t < T + .24 || t > T + .98) return; const h = handPose(t), c = g.ch[ci]; ctx.save(); ctx.translate(h.x - 81, h.y + 45); drawList(ctx, c.S, 1, ripeCol(1)); ctx.restore(); });
  if (t > PICK0 - .85 && t < PICK0 + 3 * PICKP + 2.0) drawHand(handPose(t));
  // the month strip
  const stripA = fade2(t, 17.8, 26.6, .6, .8);
  if (stripA > 0) {
    ctx.save(); ctx.globalAlpha = stripA; const x0 = 470, x1 = 1450, y = 900;
    drawS(ctx, withSeed(9, () => mk(qcurve(x0, y, x1, y, 0, 24), 5, INK2, { prof: 'even', nb: 3, a: .55 })), seg(t, 17.8, 19.0));
    ctx.font = '400 26px "Noto Serif Thai"'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    MONTHS.forEach((m, i) => { const x = lerp(x0, x1, i / 7); ctx.fillStyle = rgba(INK, .6 + .35 * (Math.abs(u * 7 - i) < .5 ? 1 : 0)); ctx.fillText(m, x, y + 40); ctx.beginPath(); ctx.arc(x, y, 3.2, 0, 7); ctx.fillStyle = rgba(INK, .55); ctx.fill(); });
    const mx = lerp(x0, x1, u); ctx.beginPath(); ctx.arc(mx, y, 11, 0, 7); ctx.fillStyle = rgba(ripeCol(u), .95); ctx.fill();
    ctx.restore();
  }
  { const cp = G.C.cpos(5); note(t, 20.8, 24.2, cp.x, cp.y - 10, cp.x - 520, cp.y - 330, 'สุกไม่พร้อมกัน', { size: 40, bend: -14 }); }
  note(t, 27.4, 30.8, G.C.bk.x + 40, G.C.bk.y + 60, G.C.bk.x + 200, G.C.bk.y + 150, 'เก็บด้วยมือ เฉพาะผลสุก', { size: 38, bend: 12, align: 'left' });
  label(t, 17.4, 24, '11 / 11', 'หน้าเก็บเกี่ยว');
}

function drawD(t) {
  const g = G.D, c0 = 33.4, cam = ss(seg(t, 34.0, 37.2));
  const zoom = 1 + .18 * cam; ctx.save(); const fx = 1130, fy = 520; ctx.translate(fx, fy); ctx.scale(zoom, zoom); ctx.translate(-fx - 40 * cam, -fy);
  // whole cherry on the left, cut cherry on the right
  const pw = seg(t, c0 + .2, c0 + 1.5); ctx.save(); ctx.translate(520, 600); const wb = ripeCol(1); drawList(ctx, g.stalk, seg(t, c0 + .1, c0 + 1.2)); drawList(ctx, g.whole, pw, wb); ctx.restore();
  ctx.save(); ctx.translate(1130, 560);
  const R = g.R;
  const cutP = seg(t, 34.7, 35.4);                                           // the cut: the sheet "tears" open
  drawList(ctx, g.skin, seg(t, c0 + .7, c0 + 2.2));
  drawList(ctx, g.pulp, seg(t, 34.5, 35.6)); drawList(ctx, g.muc, seg(t, 34.9, 35.7)); drawList(ctx, g.parch, seg(t, 35.2, 36.0));
  g.beans.forEach((b, i) => drawList(ctx, b, seg(t, 35.6 + i * .25, 36.4 + i * .25)));
  ctx.restore();
  ctx.restore();
  const sx = (x, y) => [fx + (x - fx - 40 * cam) * zoom, fy + (y - fy) * zoom];
  { const [x, y] = sx(1130 + 150, 560 - 150); note(t, 34.9, 37.5, x, y, x + 150, y - 150, 'เปลือก', { size: 40, bend: -10 }); }
  { const [x, y] = sx(1130 + 60, 560 + 40); note(t, 35.0, 37.5, x, y, x + 200, y + 190, 'สองเมล็ด', { size: 40, bend: 12 }); }
}

function drawE(t) {
  const g = G.E, t0 = 37.2;
  // sun stamped like a seal
  const sp = ss(seg(t, 37.9, 38.3)); if (sp > 0) { ctx.save(); ctx.translate(420, 250); ctx.scale((.7 + .3 * sp) * 1.5, (.7 + .3 * sp) * 1.5); ctx.globalAlpha = sp; drawList(ctx, g.sunS, 1); ctx.restore(); }
  // drying bed
  ctx.save(); ctx.translate(560, 700);
  const lp = seg(t, 38.0, 38.9);
  drawS(ctx, withSeed(3, () => mk(qcurve(-290, 74, 290, 74, 0, 12), 10, COL.wood, { prof: 'even', nb: 3, a: .9 })), lp);
  for (const x of [-270, 270]) drawS(ctx, withSeed(4 + x, () => mk(qcurve(x, 70, x + 6, 200, 0, 6), 12, COL.wood, { prof: 'even', nb: 2, a: .9 })), lp);
  g.beds.forEach(b => { const bp = seg(t, 38.3 + b.k * 1.0, 38.9 + b.k * 1.0); if (bp <= 0) return; ctx.save(); ctx.translate(b.x, b.y); const k2 = ss(seg(t, 38.6, 40.8)); drawList(ctx, b.S, bp, mixc(BEANS[0], BEANS[1], k2)); ctx.restore(); });
  ctx.restore();
  // the roast ramp: five quantised bands from green to dark
  g.ramp.forEach((b, i) => { const p = seg(t, 39.4 + i * .32, 40.0 + i * .32); if (p <= 0) return; ctx.save(); ctx.translate(1130 + i * 170, 640); drawList(ctx, b.S, p, b.c); ctx.restore(); });
  note(t, 38.0, 41.7, 560, 590, 520, 400, 'ตากแดด', { size: 42, bend: 10 });
  note(t, 39.0, 41.7, 1470, 590, 1400, 420, 'คั่ว', { size: 42, bend: 10 });
  // fine arrow from green to dark
  drawS(ctx, withSeed(6, () => mk(qcurve(1100, 800, 1840, 800, -10, 12), 3, INK2, { prof: 'even', nb: 0, a: .6 })), seg(t, 40.4, 41.2));
}

function drawF(t) {
  const g = G.F, cx = 960, cy = 720, pull = ss(seg(t, 41.6, 45));
  ctx.save(); ctx.translate(cx, cy + 40 * pull); const zs = 1.12 - .12 * pull; ctx.scale(zs, zs);
  drawList(ctx, g.saucer, seg(t, 41.6, 42.3)); drawList(ctx, g.handle, seg(t, 42.0, 42.6)); drawList(ctx, g.body, seg(t, 41.8, 42.8)); drawList(ctx, g.rim, seg(t, 42.4, 42.9)); drawList(ctx, g.liq, seg(t, 42.6, 43.1));
  // steam: three loose strokes rise
  g.steam.forEach((s, i) => { const p = seg(t, 42.9 + i * .22, 44.0 + i * .22), fade = 1 - .75 * ss(seg(t, 43.6, 44.4)); drawS(ctx, s, p, null, fade); });
  ctx.restore();
  // a new blossom opens above the steam; the brush lifts before the stem is finished
  const bp = seg(t, 43.4, 44.3); if (bp > 0) { ctx.save(); ctx.translate(cx + 10, cy - 560 * zs + 40 * pull + 130); const s2 = (.45 + .55 * eo(bp)) * 1.4; ctx.scale(s2, s2); ctx.globalAlpha = .5 * bp; ctx.beginPath(); ctx.arc(0, 0, 100, 0, 7); ctx.fillStyle = rgba('#a9b8bb', .6); ctx.fill(); ctx.globalAlpha = 1; drawList(ctx, g.bl, bp); ctx.restore(); }
  drawS(ctx, g.stem, .6 * seg(t, 44.0, 44.45), null, 0);
}

function drawSheet(t, t0, fn, withShadow = true) {
  const x = t0 == null ? 0 : slideX(t, t0); if (x >= W) return;
  ctx.save(); ctx.beginPath(); ctx.rect(x, 0, W - x, H); ctx.clip(); ctx.translate(x, 0);
  paperUnder(); fn(t); ctx.restore();
  if (x > 0 && withShadow) sheetShadow(x);
}
function drawMist(t) {
  const c = eio(seg(t, MIST[0], MIST[1])); if (c <= 0) return;
  for (const [lift, a] of [[120, .55], [0, 1]]) {
    const top = 1180 - c * 1400 - lift;
    ctx.save(); ctx.beginPath(); ctx.moveTo(-10, 1100);
    for (let x = -10; x <= W + 40; x += 40) ctx.lineTo(x, top + (vnoise(x * .006 + lift) - .5) * 160 + Math.sin(x * .01 + t) * 12);
    ctx.lineTo(W + 10, 1100); ctx.closePath(); ctx.clip(); ctx.globalAlpha = a; ctx.drawImage(PAPER_IMG, 0, 0); ctx.restore();
  }
}
function drawSubs(t) {
  for (const [id, s, d, en, th] of VO) {
    const a = s - .15, b = s + d + .45, f = ss(seg(t, a, a + .25)) * (1 - ss(seg(t, b - .35, b))); if (f <= 0) continue;
    ctx.save(); ctx.globalAlpha = f; ctx.font = '400 42px "Noto Serif Thai"'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.shadowColor = rgba(PAPER, .98); ctx.shadowBlur = 18; ctx.fillStyle = rgba(INK, .8); ctx.fillText(th, W / 2, 1000); ctx.fillText(th, W / 2, 1000); ctx.restore();
  }
}

function render(t) {
  TX = [];
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  paperUnder();
  if (t < MIST[1]) {
    if (t < SHEET.C + .8) { drawA(t); }
    if (t >= SHEET.B && t < SHEET.C + .8) drawSheet(t, SHEET.B, drawB);
    if (t >= SHEET.C) drawSheet(t, SHEET.C, drawC);
    drawMist(t);
  } else if (t < SHEET.E + .8) { drawD(t); }
  if (t >= SHEET.E && t < SHEET.F + .8) drawSheet(t, SHEET.E, drawE);
  if (t >= SHEET.F) drawSheet(t, SHEET.F, drawF);
  if (!VERT) drawSubs(t);
}
const render0 = render;   // keep the picture function: assigning window.render overwrites the global name
window.render = VERT ? vrender : render;
// ---------- 9:16 build ----------
const PANKF = [[0,0],[5.5,0],[8,840],[9.7,840],[10.5,400],[16.6,400],[17.4,700],[23.5,700],[25,300],[31,300],[33.5,500],[37.2,500],[38,150],[39.2,150],[40.4,840],[41.4,840],[42.2,420],[45,420]];
function panX(t) {
  for (let i = 0; i < PANKF.length - 1; i++) { const [a, xa] = PANKF[i], [b, xb] = PANKF[i + 1]; if (t <= b) return xa + (xb - xa) * ss(seg(t, a, b)); }
  return PANKF[PANKF.length - 1][1];
}
let VWIN, VFADE;
function wrapTh(dctx, txt, maxW) {
  const seg2 = [...new Intl.Segmenter('th', { granularity: 'word' }).segment(txt)].map(x => x.segment), lines = []; let cur = '';
  for (const w of seg2) { if (cur && dctx.measureText(cur + w).width > maxW) { lines.push(cur.trim()); cur = w; } else cur += w; }
  if (cur.trim()) lines.push(cur.trim()); return lines;
}
function vrender(t) {
  WX = Math.round(panX(t)); render0(t);
  if (!VWIN) { VWIN = document.createElement('canvas'); VWIN.width = 1080; VWIN.height = 1080; }
  const d = dcv.getContext('2d'), w = VWIN.getContext('2d');
  d.setTransform(1, 0, 0, 1, 0, 0); d.globalAlpha = 1; d.globalCompositeOperation = 'source-over';
  d.drawImage(PAPER_IMG, 340, 0, 607, 1080, 0, 0, 1080, 1920);
  w.globalCompositeOperation = 'source-over'; w.clearRect(0, 0, 1080, 1080); w.drawImage(cv, WX, 0, 1080, 1080, 0, 0, 1080, 1080);
  w.globalCompositeOperation = 'destination-out';
  for (const [y0, y1, a0, a1] of [[0, 150, 1, 0], [930, 1080, 0, 1]]) { const g = w.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, `rgba(0,0,0,${a0})`); g.addColorStop(1, `rgba(0,0,0,${a1})`); w.fillStyle = g; w.fillRect(0, y0, 1080, y1 - y0); }
  d.drawImage(VWIN, 0, 420);
  for (const [id, s0, du, en, th] of VO) {
    const a = s0 - .15, b = s0 + du + .45, f = ss(seg(t, a, a + .25)) * (1 - ss(seg(t, b - .35, b))); if (f <= 0) continue;
    d.save(); d.globalAlpha = f; d.font = '400 50px "Noto Serif Thai"'; d.textAlign = 'center'; d.textBaseline = 'alphabetic';
    const L = wrapTh(d, th, 940); L.forEach((ln, i) => { const y = 1660 + (i - (L.length - 1) / 2) * 78; d.fillStyle = rgba(INK, .85); d.fillText(ln, 540, y); }); d.restore();
  }
}


// sound and cue events for the mixer
window.EV = [
  { t: .4, type: 'pencil', dur: 1.9 }, { t: 1.7, type: 'brush', dur: 2.0 }, { t: 2.6, type: 'brush', dur: 2.6 },
  ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => ({ t: 4.1 + i * .4, type: 'petal', pan: ((i % 5) - 2) / 3 })),
  { t: 7.5, type: 'pencil', dur: 1.2 },
  { t: SHEET.B, type: 'page' }, { t: 10.2, type: 'brush', dur: 2.2 }, { t: 10.9, type: 'brush', dur: 2.3 }, { t: 11.6, type: 'brush', dur: 2.8 }, { t: 12.6, type: 'brush', dur: 2.4 }, { t: 14.0, type: 'pencil', dur: 1.2 },
  { t: SHEET.C, type: 'page' }, { t: 17.0, type: 'brush', dur: 2.4 }, { t: 18.6, type: 'brush', dur: 1.8 }, { t: 20.8, type: 'pencil', dur: 1.2 },
  { t: BURST, type: 'glock' },
  ...[0, 1, 2, 3].map(k => ({ t: PICK0 + k * PICKP + .24, type: 'pluck' })), ...[0, 1, 2, 3].map(k => ({ t: PICK0 + k * PICKP + 1.16, type: 'drop', pan: -.4 })),
  { t: 27.4, type: 'pencil', dur: 1.4 },
  { t: MIST[0], type: 'mist', dur: 2.4 },
  { t: 33.6, type: 'brush', dur: 1.8 }, { t: 34.5, type: 'brush', dur: 1.6 }, { t: 34.9, type: 'tear' }, { t: 35.6, type: 'tick' }, { t: 35.85, type: 'tick' }, { t: 35.4, type: 'pencil', dur: 1.2 },
  { t: SHEET.E, type: 'page' }, { t: 37.9, type: 'stamp' }, { t: 38.3, type: 'brush', dur: 2.4 }, { t: 39.4, type: 'brush', dur: 1.6 }, { t: 39.0, type: 'pencil', dur: 1.0 }, { t: 40.6, type: 'pencil', dur: 0.8 },
  { t: SHEET.F, type: 'page' }, { t: 41.6, type: 'brush', dur: 1.4 }, { t: 42.6, type: 'pour', dur: 1.2 }, { t: 42.9, type: 'steam', dur: 1.8 }, { t: 43.4, type: 'petal' }, { t: 44.4, type: 'lift' },
];
window.TEXTS = t => TX;

(async () => {
  PAPER_IMG = new Image(); PAPER_IMG.src = 'paper.jpg'; await PAPER_IMG.decode();
  for (const f of ['400 42px "Noto Serif Thai"', '500 40px Mali', '400 18px "IBM Plex Mono"']) await document.fonts.load(f, 'ทดสอบ 03');
  // pick positions for the hand: cherry slots are in the transformed branch space; resolve to screen space
  withSeed(1, () => build());
  const C = G.C;
  C.cpos = i => { const c = C.ch[i]; const x0 = 1980 + c.x, y0 = 820 + c.y; const s = csF(PICK0), cx = 1010, cy = 560; return { x: cx + (x0 - cx) * s, y: cy + (y0 - cy) * s }; };
  C.bk = { x: 470, y: 780 };
  C.bpos = k => ({ x: C.bk.x - 50 + k * 34, y: C.bk.y });
  window.READY = true;
})();
