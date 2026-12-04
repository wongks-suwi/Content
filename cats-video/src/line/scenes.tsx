import React from "react";
import {Easing} from "remotion";
import {Barista, Belt, C, Check, Clock, Coach, Flame, Flow, Heart, No, Bean, Sh, Spark, Steam, Vessel, back, bounce, hash, ip, mix, out, pop, rr} from "./art";

/* point on quadratic */
const qp = (a: [number, number], b: [number, number], c: [number, number], t: number): [number, number] => [
  (1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * b[0] + t * t * c[0],
  (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * b[1] + t * t * c[1],
];
const Blob: React.FC<{a: [number, number]; b: [number, number]; c: [number, number]; f: number; at: number; dur: number; col: string; r?: number}> = ({a, b, c, f, at, dur, col, r = 20}) => {
  const t = ip(f, [at, at + dur], [0, 1], Easing.inOut(Easing.quad));
  if (t <= 0 || t >= 1) return null;
  const [x, y] = qp(a, b, c, t);
  return <circle cx={x} cy={y} r={r * (1 - 0.3 * Math.abs(t - 0.5))} fill={col} stroke={C.ink} strokeWidth={4} />;
};
const Drip: React.FC<{x: number; y0: number; y1: number; f: number; at: number; col: string; r?: number}> = ({x, y0, y1, f, at, col, r = 11}) => {
  const t = ip(f, [at, at + 20], [0, 1], Easing.in(Easing.quad));
  const o = ip(f, [at, at + 3, at + 19, at + 20], [0, 1, 1, 0]);
  return o > 0 ? <path d={`M0 ${-r * 1.5}Q${r} 0 0 ${r}Q${-r} 0 0 ${-r * 1.5}Z`} fill={col} stroke={C.ink} strokeWidth={3} transform={`translate(${x} ${y0 + (y1 - y0) * t})`} opacity={o} /> : null;
};
const Belt1: React.FC<{f: number; id: string; x1?: number; x2?: number; y?: number}> = ({f, id, x1 = 60, x2 = 1860, y = 760}) => (
  <g opacity={ip(f, [0, 14], [0, 1])} transform={`translate(${-(1 - ip(f, [0, 22], [0, 1], out)) * 140} 0)`}><Belt x1={x1} x2={x2} y={y} f={f} id={id} /></g>
);
const Hopper: React.FC<{x: number; y: number; f: number; at: number; col: string; children?: React.ReactNode}> = ({x, y, f, at, col, children}) => {
  const p = pop(f, at - 14, 16);
  return (
    <g transform={`translate(${x} ${y - (1 - p) * 120}) `} opacity={p > 0 ? 1 : 0}>
      <Sh d="M-46 0H46L22 110H-22Z" fill={col} sh={7} />
      <path d="M-22 110h44v30h-44Z" fill={C.steelL} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      <g transform="translate(0 52)">{children}</g>
    </g>
  );
};

/* ═══════ S1 · work order ═══════ */
export const S1: React.FC<{f: number}> = ({f}) => {
  const tk = ip(f, [4, 30], [-700, 0], back);
  const bar = (at: number, to: number) => ip(f, [at, at + 36], [0, to], out);
  const stamp = ip(f, [118, 128], [0, 1], Easing.in(Easing.cubic));
  const wow = f > 112;
  const cupP = (at: number) => pop(f, at, 18);
  return (
    <g>
      <Belt1 f={f} id="b1" x1={760} />
      {/* ticket */}
      <g transform={`translate(${tk} 0) rotate(${Math.sin(f / 18) * 0.8} 480 400)`}>
        <Sh d={rr(250, 150, 460, 560, 26)} fill="#FFFDF6" sh={12} />
        <Sh d={rr(400, 128, 160, 44, 14)} fill={C.steel} sh={0} sw={5} />
        {/* calendar with one day highlighted + zzz */}
        <g transform="translate(310 220)">
          <Sh d={rr(0, 0, 150, 120, 14)} fill="#fff" sh={0} />
          <path d="M0 0H150V34H0Z" fill={C.pink} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
          {Array.from({length: 14}).map((_, i) => <rect key={i} x={14 + (i % 7) * 18} y={48 + Math.floor(i / 7) * 30} width={12} height={16} rx={3} fill={i === 3 ? C.orange : C.steelL} />)}
        </g>
        <g transform="translate(560 270)">
          <path d="M-40 14H40M-34 14V-6Q-30 -26 -4 -26H34V14" fill={C.violet} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
          {[0, 1].map((i) => <text key={i} x={14 + i * 22} y={-34 - i * 26} fontSize={26 + i * 8} fontFamily="Mali, sans-serif" fontWeight={500} fill={"#3B2A99"} opacity={0.6 + 0.4 * Math.sin(f / 8 + i)}>z</text>)}
        </g>
        <path d="M290 400H670" stroke={C.steelL} strokeWidth={4} strokeDasharray="10 10" />
        {/* two glasses icons */}
        <g transform="translate(360 440)">
          <path d="M-24 -34L-18 34H18L24 -34Z" fill={C.cocoa} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
          <g transform="translate(90 0)"><path d="M-24 -34L-18 34H18L24 -34Z" fill={C.milk} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" /></g>
        </g>
        <Check x={450} y={440} s={0.8} f={f} at={44} /><Check x={540} y={440} s={0.0} f={f} at={999} />
        {/* gauges */}
        {[{y: 536, ic: "flame", to: 0.95, col: C.green, at: 56}, {y: 600, ic: "bolt", to: 0.8, col: C.blue, at: 70}, {y: 664, ic: "bone", to: 0.7, col: C.violet, at: 84}].map(({y, ic, to, col, at}, i) => (
          <g key={i} transform={`translate(0 ${y})`}>
            <g transform="translate(306 0)">
              {ic === "flame" && <Flame x={0} y={4} s={0.8} f={f} />}
              {ic === "bolt" && <path d="M6 -26L-14 6H0L-6 28L16 -6H2Z" fill={C.blue} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />}
              {ic === "bone" && <g transform="rotate(-30)"><path d="M-22 0H22" stroke={C.ink} strokeWidth={14} strokeLinecap="round" /><path d="M-22 0H22" stroke="#fff" strokeWidth={6} strokeLinecap="round" /><circle cx={-22} cy={-7} r={8} fill="#fff" stroke={C.ink} strokeWidth={4} /><circle cx={-22} cy={7} r={8} fill="#fff" stroke={C.ink} strokeWidth={4} /><circle cx={22} cy={-7} r={8} fill="#fff" stroke={C.ink} strokeWidth={4} /><circle cx={22} cy={7} r={8} fill="#fff" stroke={C.ink} strokeWidth={4} /></g>}
            </g>
            <Sh d={rr(350, -18, 320, 36, 18)} fill="#fff" sh={0} sw={4} />
            <clipPath id={`gb${i}`}><rect x={350} y={-18} width={320} height={36} rx={18} /></clipPath>
            <g clipPath={`url(#gb${i})`}><rect x={350} y={-18} width={320 * bar(at, to)} height={36} fill={col} /></g>
            {i === 0 && <path d="M656 -30V30" stroke={C.red} strokeWidth={5} strokeLinecap="round" />}
          </g>
        ))}
      </g>
      {/* coach stamping */}
      <Coach x={150} y={760} s={1.1} f={f} mood={f > 128 ? "happy" : "flat"} arm={[[62, -120], [112 + stamp * 60, -170 + stamp * 80], [124 + stamp * 150, -190 + stamp * 140]]} />
      <g transform={`translate(560 430) scale(${ip(f, [126, 138], [2.4, 1], back)})`} opacity={ip(f, [126, 130], [0, 1])}>
        <circle r={64} fill="none" stroke={C.green} strokeWidth={12} />
        <path d="M-30 4l20 22l42 -50" stroke={C.green} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      {/* counter + barista */}
      <g opacity={ip(f, [18, 30], [0, 1])}>
        <Barista x={1720} y={760} s={1.25} f={f} mood={wow ? "wow" : "flat"} legs={false} armR={wow ? [[56, -150], [96, -170], [112, -230 + Math.sin(f / 4) * 10]] : undefined} />
        <Sh d={rr(1080, 600, 760, 160, 18)} fill={C.yellow} sh={10} />
        <path d="M1110 640H1810M1110 690H1810" stroke={C.ink} strokeWidth={4} opacity={0.18} />
      </g>
      {[[1190, 28, C.cocoa, 0.72], [1330, 40, C.milk, 0.76]].map(([x, at, c, lv], i) => (
        <g key={i} transform={`translate(0 ${-(1 - cupP(at as number)) * 160})`} opacity={cupP(at as number) > 0 ? 1 : 0}>
          <Vessel id={`s1g${i}`} x={x as number} y={470} w={90} h={130} level={ip(f, [(at as number) + 14, (at as number) + 44], [0, lv as number], out)} c={c as string} foam={i === 0 ? 0 : 0} f={f} glass="#DDEBFF" />
        </g>
      ))}
      <Steam x={1235} y={470} f={f} n={2} h={80} />
      {/* ghost third glass, ruled out */}
      <g opacity={ip(f, [92, 104], [0, 1])}>
        <path d="M1470 470L1478 600H1552L1560 470Z" fill="none" stroke={C.steel} strokeWidth={5} strokeDasharray="12 10" strokeLinejoin="round" />
        <No x={1515} y={450} s={0.8} f={f} at={106} r={40} />
      </g>
      <Check x={1235} y={430} s={0.0} f={f} at={999} />
      <Spark x={1190} y={440} f={f} at={80} c={C.yellow} /><Spark x={1380} y={450} f={f} at={88} c={C.pink} s={0.8} />
    </g>
  );
};

/* ═══════ S2 · cocoa line ═══════ */
export const S2: React.FC<{f: number}> = ({f}) => {
  const k = 1.28;
  const fx = ip(f, [96, 170, 240], [740, 1000, 1180]);
  const cx = 960 - fx * k, cy = 540 - 600 * k;
  const mixP = ip(f, [64, 125], [0, 1]);
  const ang = (f - 70) / 4.2;
  const T = ip(f, [118, 172], [0, 1], out);
  const boilStop = f > 172;
  const shake = f > 196 && f < 262 ? Math.sin(f * 1.5) * 12 : 0;
  const foam = ip(f, [200, 262], [0, 1]);
  const jarLevel = ip(f, [158, 196], [0, 0.78], out);
  const tilt = ip(f, [262, 286], [0, 58], out);
  const pourT = ip(f, [270, 300], [0, 1]);
  const glassL = ip(f, [272, 304], [0, 0.82], out);
  return (
    <g transform={`translate(${cx} ${cy}) scale(${k})`}>
      <Belt1 f={f} id="b2" x1={80} x2={2000} y={760} />
      {/* station 1 · mixing */}
      <g transform={`translate(0 ${-ip(f, [126, 150], [0, 320], Easing.in(Easing.cubic))})`}>
      <Hopper x={250} y={150} f={f} at={14} col={C.milk}><path d="M-12 -14h24v34h-24Z" fill="#fff" stroke={C.ink} strokeWidth={4} /></Hopper>
      <Hopper x={330} y={150} f={f} at={30} col={C.cocoa}><circle r={14} fill={C.cocoaD} stroke={C.ink} strokeWidth={4} /></Hopper>
      <Hopper x={410} y={150} f={f} at={46} col={C.yellow}><path d="M0 -16Q14 4 0 16Q-14 4 0 -16Z" fill={C.orange} stroke={C.ink} strokeWidth={4} /></Hopper>
      <Hopper x={490} y={150} f={f} at={62} col="#fff">{[[-8, -6], [6, -2], [-2, 10]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={4} fill={C.ink} />)}</Hopper>
      <Drip x={250} y0={290} y1={650} f={f} at={14} col={C.milk} />
      <Drip x={330} y0={290} y1={650} f={f} at={30} col={C.cocoaD} />
      <Drip x={410} y0={290} y1={650} f={f} at={46} col={C.yellow} />
      {[0, 1, 2].map((i) => <Drip key={i} x={470 + i * 10} y0={290} y1={650} f={f} at={62 + i * 5} col="#fff" r={5} />)}
      </g>
      {/* bowl */}
      <g transform="translate(370 0)" />
      <g>
        <path d="M250 640Q250 760 370 762Q490 760 490 640Z" transform="translate(8 8)" fill={C.ink} opacity={0.16} />
        <clipPath id="bowl2"><path d="M250 640Q250 760 370 762Q490 760 490 640Z" /></clipPath>
        <g clipPath="url(#bowl2)">
          <rect x={240} y={ip(f, [18, 66], [760, 664], out)} width={260} height={120} fill={mix(C.milk, C.cocoa, ip(f, [34, 125], [0.1, 1]))} />
        </g>
        <path d="M250 640Q250 760 370 762Q490 760 490 640Z" fill="#DDEBFF" opacity={0.25} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
        <ellipse cx={370} cy={640} rx={120} ry={20} fill="none" stroke={C.ink} strokeWidth={5} />
        {[[-60, 4], [-20, 14], [26, 2], [62, 12], [0, -2], [-84, 14]].map(([dx, dy], i) => {
          const r = (13 - mixP * 12) * (0.7 + hash("l" + i) * 0.6);
          return r > 0.8 ? <ellipse key={i} cx={370 + dx} cy={654 + dy} rx={r * 1.4} ry={r * 0.7} fill={C.cocoaD} opacity={ip(f, [44, 56], [0, 1])} /> : null;
        })}
        {f > 70 && f < 134 && <g>
          <path d={`M${370 + Math.cos(ang) * 40} ${656 + Math.sin(ang) * 8}L${470 + Math.cos(ang) * 12} 480`} stroke={C.ink} strokeWidth={14} strokeLinecap="round" />
          <path d={`M${370 + Math.cos(ang) * 40} ${656 + Math.sin(ang) * 8}L${470 + Math.cos(ang) * 12} 480`} stroke={C.yellow} strokeWidth={6} strokeLinecap="round" />
          <ellipse cx={370 + Math.cos(ang) * 40} cy={656 + Math.sin(ang) * 8} rx={20} ry={11} fill={C.yellow} stroke={C.ink} strokeWidth={4} />
        </g>}
      </g>
      <Spark x={290} y={600} f={f} at={122} /><Spark x={460} y={596} f={f} at={128} c={C.pink} s={0.8} />
      {/* station 2 · heat */}
      <g opacity={ip(f, [92, 110], [0, 1])}>
        <Sh d={rr(690, 730, 220, 30, 10)} fill={C.steel} sh={7} />
        {!boilStop && <Flame x={800} y={706} s={1.3} f={f} />}
        <Sh d={rr(700, 570, 200, 160, 20)} fill={C.steelL} sh={9} />
        <path d="M700 600Q650 600 650 640M900 600Q950 600 950 640" stroke={C.ink} strokeWidth={9} fill="none" strokeLinecap="round" />
        <clipPath id="pot2"><rect x={708} y={578} width={184} height={144} rx={12} /></clipPath>
        <g clipPath="url(#pot2)"><rect x={708} y={ip(f, [96, 120], [730, 626], out)} width={184} height={120} fill={C.milk} /></g>
        <Sh d={rr(962, 480, 40, 260, 20)} fill="#fff" sh={6} />
        <clipPath id="th2"><rect x={966} y={484} width={32} height={252} rx={16} /></clipPath>
        <g clipPath="url(#th2)"><rect x={966} y={736 - 40 - T * 160} width={32} height={300} fill={C.red} /></g>
        <circle cx={982} cy={760} r={26} fill={C.red} stroke={C.ink} strokeWidth={5} />
        <path d="M1010 576H1042" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
        <path d="M1042 576l16 -10v20Z" fill={C.green} stroke={C.ink} strokeWidth={3} />
        {f > 168 && <No x={800} y={440} s={1.15} f={f} at={170} r={44}>
          {[[-14, 8, 11], [10, -8, 14], [14, 14, 8], [-6, -16, 7]].map(([a, b, r], i) => <circle key={i} cx={a} cy={b} r={r} fill="#fff" stroke={C.ink} strokeWidth={3.5} />)}
        </No>}
        <Steam x={800} y={560} f={f} n={3} h={80} />
      </g>
      <Check x={982} y={460} s={0.8} f={f} at={176} />
      {/* transfers */}
      {f > 126 && f < 170 && <Flow d="M370 590Q640 330 1260 540" f={f} c={C.cocoa} o={ip(f, [126, 136, 160, 170], [0, 1, 1, 0])} />}
      <Blob a={[370, 600]} b={[640, 300]} c={[1260, 560]} f={f} at={134} dur={30} col={C.cocoa} r={24} />
      {f > 176 && f < 206 && <Flow d="M800 540Q1000 330 1260 540" f={f} c={C.steelL} o={ip(f, [176, 184, 198, 206], [0, 1, 1, 0])} />}
      <Blob a={[800, 540]} b={[1000, 300]} c={[1260, 560]} f={f} at={150} dur={30} col="#fff" r={24} />
      {/* station 3 · shake jar */}
      {(() => {
        const jx = 1210, jy = 560 + 0;
        const rot = f < 262 ? shake * 0.6 : tilt;
        const ox = 1260, oy = 740;
        return (
          <g transform={`translate(${f < 262 ? shake * 0.5 : tilt * 1.2} ${f < 262 ? shake * 0.4 : -tilt * 0.4}) rotate(${rot} ${ox} ${oy})`} opacity={ip(f, [96, 116], [0, 1])}>
            <Vessel id="jar2" x={jx} y={jy} w={100} h={180} taper={4} level={jarLevel} c={mix(C.milk, C.cocoa, 0.35)} foam={foam} glass="#E7EEFF" wob={3} f={f} />
            <Sh d={rr(jx - 6, jy - 24, 112, 26, 8)} fill={C.orange} sh={0} />
          </g>
        );
      })()}
      {f > 196 && f < 262 && <g>{[-1, 1].map((s) => <path key={s} d={`M${1260 + s * 90} 600q${s * 18} 20 0 40M${1260 + s * 118} 590q${s * 18} 30 0 60`} stroke={C.orange} strokeWidth={6} fill="none" strokeLinecap="round" />)}</g>}
      <g opacity={ip(f, [190, 202], [0, 1]) * (1 - ip(f, [262, 270], [0, 1]))}>
        <Clock x={1260} y={410} r={64} f={f} at={198} dur={62} c={C.violet} />
      </g>
      {/* station 4 · pour + out */}
      <g transform={`translate(${ip(f, [296, 306], [0, 240], Easing.in(Easing.quad))} 0)`}>
        <Vessel id="glass2" x={1560} y={600} w={110} h={150} taper={8} level={glassL} c={mix(C.milk, C.cocoa, 0.4)} foam={ip(f, [286, 306], [0, 0.9])} glass="#E7EEFF" f={f} />
        <Heart x={1615} y={567} s={0.0} />
      </g>
      {pourT > 0 && pourT < 1 && <path d={`M1560 ${580}Q1540 650 1596 ${740 - 140 * glassL}`} stroke={mix(C.milk, C.cocoa, 0.4)} strokeWidth={14} fill="none" strokeLinecap="round" />}
      <g opacity={ip(f, [286, 300], [0, 1])}>
        <g transform={`translate(1760 330) scale(${pop(f, 292, 16)})`}>
          <circle r={60} fill={C.yellow} stroke={C.ink} strokeWidth={6} />
          {Array.from({length: 10}).map((_, i) => <path key={i} d={`M0 -76v-26`} transform={`rotate(${i * 36 + f * 1.5})`} stroke={C.orange} strokeWidth={8} strokeLinecap="round" />)}
          <path d="M0 0V-34M0 0l22 14" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        </g>
      </g>
      <Spark x={1640} y={560} f={f} at={296} c={C.pink} /><Spark x={1520} y={600} f={f} at={290} c={C.yellow} s={0.8} />
      <Barista x={1110} y={760} s={0.0} f={f} />
    </g>
  );
};

/* ═══════ S3 · night cinnamon milk ═══════ */
export const S3: React.FC<{f: number}> = ({f}) => {
  const moon = ip(f, [4, 70], [330, 190], out);
  const stick = ip(f, [46, 76], [-240, 0], back);
  const tint = ip(f, [70, 160], [0, 0.55]);
  const cupX = ip(f, [100, 152], [0, 560], Easing.inOut(Easing.cubic));
  const yawn = Math.max(0, Math.sin(f / 22 - 0.4));
  const sip = f > 150;
  return (
    <g>
      <rect x={0} y={0} width={1920} height={1080} fill={C.night} opacity={ip(f, [0, 14], [0, 1])} />
      {Array.from({length: 26}).map((_, i) => <path key={i} d="M0 -9Q1 -1 9 0Q1 1 0 9Q-1 1 -9 0Q-1 -1 0 -9Z" fill="#fff" opacity={ip(f, [6 + i * 2, 16 + i * 2], [0, 1]) * (0.5 + 0.5 * Math.sin(f / 9 + i))} transform={`translate(${60 + hash("sx" + i) * 1800} ${40 + hash("sy" + i) * 480}) scale(${1.4 + hash("ss" + i) * 1.6})`} />)}
      <g transform={`translate(1500 ${moon})`}>
        <circle r={110} fill={C.yellow} opacity={0.2} /><circle r={80} fill={C.yellow} stroke={C.ink} strokeWidth={6} />
        <circle cx={-24} cy={-10} r={13} fill="#E5AF1B" /><circle cx={26} cy={22} r={9} fill="#E5AF1B" /><circle cx={14} cy={-34} r={7} fill="#E5AF1B" />
      </g>
      <Belt1 f={f} id="b3" />
      {/* stove + pot */}
      <g opacity={ip(f, [18, 34], [0, 1])}>
        <Sh d={rr(240, 730, 260, 30, 10)} fill={C.steel} sh={7} />
        {f < 160 && <Flame x={370} y={704} s={1.2} f={f} />}
        <Sh d={rr(250, 560, 240, 170, 22)} fill={C.violet} sh={9} />
        <path d="M250 590Q200 590 200 630M490 590Q540 590 540 630" stroke={C.ink} strokeWidth={9} fill="none" strokeLinecap="round" />
        <clipPath id="pot3"><rect x={258} y={568} width={224} height={154} rx={14} /></clipPath>
        <g clipPath="url(#pot3)">
          <rect x={258} y={ip(f, [22, 46], [730, 620], out)} width={224} height={120} fill={mix(C.milk, "#E8A15B", tint)} />
        </g>
        <Steam x={370} y={550} f={f} n={3} h={90} />
        <g transform={`translate(${390 + Math.sin(f / 10) * 3} ${470 + stick})`}>
          <path d="M-60 40l120 -60" stroke={C.ink} strokeWidth={22} strokeLinecap="round" />
          <path d="M-60 40l120 -60" stroke={C.orange} strokeWidth={13} strokeLinecap="round" />
          <path d="M-30 26l60 -30" stroke={C.cocoaD} strokeWidth={4} strokeLinecap="round" />
        </g>
      </g>
      <g opacity={ip(f, [78, 90], [0, 1])}>
        <Clock x={600} y={340} r={70} f={f} at={86} dur={60} turns={0.75} c={C.violet} />
        
      </g>
      <Clock x={770} y={380} r={46} f={f} at={140} dur={30} turns={0.35} c={C.teal} />
      {/* prohibition gates */}
      <No x={760} y={600} s={1.25} f={f} at={56}><Bean x={0} y={0} s={1} /></No>
      <No x={960} y={600} s={1.25} f={f} at={76}>
        <g><rect x={-22} y={-22} width={44} height={44} rx={8} fill="#fff" stroke={C.ink} strokeWidth={4} /><path d="M-8 -8l16 16M8 -8l-16 16" stroke={C.steelL} strokeWidth={0} /></g>
      </No>
      <Check x={760} y={500} s={0.9} f={f} at={100} /><Check x={960} y={500} s={0.9} f={f} at={116} />
      {/* travelling cup */}
      <g transform={`translate(${cupX} 0)`} opacity={ip(f, [96, 104], [0, 1])}>
        <Vessel id="cup3" x={600} y={640} w={104} h={120} taper={8} level={0.85} c={mix(C.milk, "#E8A15B", 0.5)} glass="#E7EEFF" f={f} />
        <Steam x={652} y={630} f={f} n={2} h={70} />
      </g>
      <Barista x={1560} y={760} s={1.25} f={f} mood="sleepy" night yawn={sip ? 0 : yawn} legs armR={sip ? [[56, -150], [90, -200], [54, -238]] : [[56, -150], [90, -110], [70, -80]]} />
      {Array.from({length: 3}).map((_, i) => {
        const t = ((f - 150) / 52 + i / 3);
        const tt = t % 1;
        return f > 150 ? <text key={i} x={1640 + tt * 60} y={420 - tt * 120} fontSize={36 + i * 12} fontFamily="Mali, sans-serif" fontWeight={500} fill="#fff" opacity={Math.sin(Math.PI * tt)}>z</text> : null;
      })}
      <Spark x={1430} y={520} f={f} at={165} c={C.yellow} /><Spark x={1700} y={480} f={f} at={172} c={C.pink} s={0.9} />
    </g>
  );
};

/* ═══════ S4 · prep tonight + coach's gate ═══════ */
export const S4: React.FC<{f: number}> = ({f}) => {
  const tray = ip(f, [0, 20], [-500, 0], back);
  const slot = (i: number) => 450 + i * 190;
  const items = [
    {at: 14, el: <g><Vessel id="s4a" x={-36} y={-130} w={72} h={130} taper={4} level={0.85} c={C.milk} f={f} /><g transform="translate(46 0)"><Vessel id="s4b" x={-36} y={-130} w={72} h={130} taper={4} level={0.85} c={C.milk} f={f} /></g></g>},
    {at: 34, el: <g><Sh d={rr(-34, -92, 68, 92, 12)} fill={C.cocoa} sh={5} /><Sh d={rr(-40, -112, 80, 26, 8)} fill={C.pink} sh={0} /><circle cx={50} cy={-12} r={0} /></g>},
    {at: 54, el: <g><Sh d="M-34 0L-26 -76H26L34 0Z" fill={C.yellow} sh={5} /><Sh d={rr(-32, -100, 64, 26, 8)} fill={C.orange} sh={0} /></g>},
    {at: 74, el: <g transform="rotate(-24)"><Sh d={rr(-70, -14, 140, 28, 14)} fill={C.orange} sh={5} /><path d="M-48 -4h96" stroke={C.cocoaD} strokeWidth={4} strokeLinecap="round" /></g>},
  ];
  const rej = (at: number, end: number) => ip(f, [at, at + 12, end], [0, 1, 0], Easing.inOut(Easing.quad));
  return (
    <g>
      <Belt1 f={f} id="b4" />
      <g transform={`translate(${tray} 0)`}>
        <Sh d={rr(340, 700, 780, 60, 18)} fill={C.steelL} sh={9} />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M${slot(i) - 80} 700V760`} stroke={C.ink} strokeWidth={4} opacity={i ? 1 : 0} />)}
        {items.map((it, i) => {
          const p = ip(f, [it.at, it.at + 22], [0, 1], bounce);
          const o = ip(f, [it.at, it.at + 3], [0, 1]);
          return (
            <g key={i}>
              <g transform={`translate(${slot(i) - 20} ${700 - (1 - p) * 520})`} opacity={o}>{it.el}</g>
              <Check x={slot(i) - 20} y={490} f={f} at={it.at + 20} s={0.9} />
            </g>
          );
        })}
      </g>
      <g transform="translate(180 200)" opacity={ip(f, [4, 16], [0, 1])}>
        <path d="M0 0A90 90 0 1 0 90 90A68 68 0 0 1 0 0Z" fill={C.yellow} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" transform="translate(-20 0) scale(0.95)" />
      </g>
      {/* coach gate */}
      <g opacity={ip(f, [8, 22], [0, 1])}>
        <Sh d="M1250 280H1700V300H1250Z" fill={C.yellow} sh={7} />
        <path d="M1280 300V700M1670 300V700" stroke={C.ink} strokeWidth={12} strokeLinecap="round" />
        <path d="M1255 300h40M1655 300h40" stroke={C.red} strokeWidth={18} strokeLinecap="round" />
        <No x={1475} y={220} s={0.9} f={f} at={20} r={0.01} />
      </g>
      <Coach x={1790} y={760} s={1.15} f={f} flip mood={f > 140 ? "happy" : "flat"} arm={[[62, -120], [110, -170 + Math.sin(f / 8) * 10], [90, -230]]} />
      {/* rejected items */}
      <g transform={`translate(${1900 - rej(92, 118) * 440} 0)`} opacity={rej(92, 118) > 0 ? 1 : 0}>
        <Sh d="M1440 600H1520L1510 730H1450Z" fill={C.cocoaD} sh={6} /><Sh d={rr(1520, 630, 30, 52, 12)} fill="#fff" sh={0} />
      </g>
      <g transform={`translate(${1900 - rej(108, 134) * 420} 0)`} opacity={rej(108, 134) > 0 ? 1 : 0}>
        <Sh d={rr(1420, 630, 90, 100, 8)} fill="#fff" sh={6} /><path d="M1420 650h90" stroke={C.blue} strokeWidth={14} />
      </g>
      <g transform={`translate(${1900 - rej(124, 148) * 410} 0)`} opacity={rej(124, 148) > 0 ? 1 : 0}>
        <path d="M1430 730Q1420 690 1450 680Q1440 650 1475 650Q1500 620 1520 650Q1550 660 1530 690Q1550 710 1520 730Z" fill="#fff" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      </g>
      <No x={1330} y={480} s={1} f={f} at={106} r={42}><Bean x={0} y={0} s={0.9} /></No>
      <No x={1480} y={480} s={1} f={f} at={122} r={42}><rect x={-18} y={-20} width={36} height={40} rx={6} fill="#fff" stroke={C.ink} strokeWidth={4} /><path d="M-18 -6h36" stroke={C.blue} strokeWidth={7} /></No>
      <No x={1630} y={480} s={1} f={f} at={138} r={42}><path d="M-22 18Q-24 -6 0 -8Q-12 -26 8 -24Q24 -26 22 -4Q30 12 22 18Z" fill="#fff" stroke={C.ink} strokeWidth={4} /></No>
      <Spark x={420} y={440} f={f} at={96} c={C.yellow} /><Spark x={1060} y={450} f={f} at={104} c={C.pink} s={0.8} />
    </g>
  );
};

/* ═══════ S5 · heart cocoa ═══════ */
const HEART = "M0 120C-170 -10 -120 -150 -50 -150C-18 -150 0 -124 0 -100C0 -124 18 -150 50 -150C120 -150 170 -10 0 120Z";
export const S5: React.FC<{f: number}> = ({f}) => {
  const paper = ip(f, [6, 36], [-520, 0], back);
  const lift = ip(f, [122, 160], [0, 1], Easing.in(Easing.cubic));
  const dust = ip(f, [50, 118], [0, 1]);
  const rec = Math.floor(f / 15) % 2 === 0;
  const happy = f > 150;
  const brk = ip(f, [88, 110], [0, 1], out);
  return (
    <g>
      <Belt1 f={f} id="b5" x1={60} x2={1860} y={880} />
      {/* top-down cup */}
      <g transform="translate(800 520)">
        <circle r={290} fill={C.ink} opacity={0.14} transform="translate(12 14)" />
        <circle r={290} fill="#fff" stroke={C.ink} strokeWidth={7} />
        <circle r={246} fill={C.yellow} stroke={C.ink} strokeWidth={6} opacity={0} />
        <circle r={236} fill={C.cocoa} stroke={C.ink} strokeWidth={6} />
        <circle r={236} fill={C.cream} opacity={ip(f, [10, 40], [0, 1])} stroke="none" />
        <clipPath id="foam5"><circle r={230} /></clipPath>
        <mask id="hm5"><rect x={-300} y={-300} width={600} height={600} fill="#fff" /><path d={HEART} transform="translate(0 -4) scale(0.92)" fill="#000" /></mask>
        <g clipPath="url(#foam5)">
          <g mask="url(#hm5)">
            <rect x={-240} y={-240} width={480} height={480} fill={C.cocoa} opacity={dust} />
            {Array.from({length: 60}).map((_, i) => <circle key={i} cx={(hash("a" + i) - 0.5) * 460} cy={(hash("b" + i) - 0.5) * 460} r={3 + hash("c" + i) * 5} fill={C.cocoaD} opacity={dust} />)}
          </g>
          <g opacity={ip(f, [150, 168], [0, 0.35])}><path d={HEART} transform="translate(0 -4) scale(0.92)" fill="none" stroke="#fff" strokeWidth={6} /></g>
        </g>
        {/* paper heart */}
        <g transform={`translate(0 ${paper - lift * 460}) rotate(${lift * -16}) scale(0.92)`} opacity={1 - ip(f, [150, 176], [0, 1])}>
          <path d={HEART} fill={C.pink} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
          <path d="M-96 -80Q-70 -110 -46 -104" stroke="#fff" strokeWidth={10} strokeLinecap="round" fill="none" opacity={0.6} />
        </g>
        {/* sifter */}
        <g transform={`translate(${210 + Math.sin(f / 2.6) * 8 - brk * 0} ${-330 + Math.sin(f / 2) * 3})`} opacity={ip(f, [40, 52], [0, 1]) * (1 - ip(f, [112, 128], [0, 1]))}>
          <path d="M-70 0H70L50 54H-50Z" fill={C.steelL} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
          <path d="M60 14H170" stroke={C.ink} strokeWidth={18} strokeLinecap="round" /><path d="M60 14H170" stroke={C.steel} strokeWidth={9} strokeLinecap="round" />
          {Array.from({length: 5}).map((_, i) => <path key={i} d={`M${-36 + i * 18} 62V${70 + (i % 2) * 6}`} stroke={C.cocoaD} strokeWidth={0} />)}
        </g>
        {f > 52 && f < 118 && Array.from({length: 22}).map((_, i) => {
          const t = ((f / 18 + i / 22) % 1);
          return <circle key={i} cx={210 + (hash("d" + i) - 0.5) * 110 - t * 210} cy={-262 + t * 280} r={5 + hash("e" + i) * 4} fill={C.cocoaD} stroke={C.ink} strokeWidth={2} opacity={1 - t * 0.5} />;
        })}
        {/* viewfinder corners */}
        <g opacity={ip(f, [86, 100], [0, 1])} stroke={C.red} strokeWidth={10} strokeLinecap="round" fill="none">
          {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <path key={i} d={`M${a * (360 - brk * 36)} ${b * (360 - brk * 36) - b * 70}V${b * (360 - brk * 36)}H${a * (360 - brk * 36) - a * 70}`} />)}
        </g>
      </g>
      {/* phone on tripod */}
      <g>
        <path d="M1510 880V760M1450 880L1510 760L1570 880" stroke={C.ink} strokeWidth={10} strokeLinecap="round" fill="none" />
        <Sh d={rr(1420, 400, 180, 340, 28)} fill={C.ink} sh={9} />
        <path d={rr(1434, 424, 152, 292, 14)} fill={C.violet} />
        <g transform="translate(1510 570)"><ellipse rx={50} ry={16} fill={C.cream} />
          <Heart x={0} y={-4} s={0.8 + Math.sin(f / 6) * 0.04} c={C.pink} o={ip(f, [170, 182], [0, 1])} /></g>
        <circle cx={1452} cy={446} r={9} fill={rec ? C.red : "#fff"} stroke="#fff" strokeWidth={2} />
        <circle cx={1530} cy={410} r={7} fill="#556" />
      </g>
      <Barista x={190} y={880} s={1.3} f={f} mood={happy ? "happy" : "intense"} legs={false}
        armR={happy ? [[56, -150], [90, -210], [108 + Math.sin(f / 4) * 8, -290]] : [[56, -150], [96, -170], [150, -150]]} />
      {/* 3 tiny flames vs endless hearts */}
      {[0, 1, 2].map((i) => <g key={i} opacity={ip(f, [150 + i * 6, 160 + i * 6], [0, 1])}><Flame x={1130 + i * 56} y={880 - 70 + (1 - pop(f, 150 + i * 6, 14)) * -40} s={0.55} f={f + i * 5} /></g>)}
      {f > 150 && Array.from({length: 11}).map((_, i) => {
        const t = ((f - 150 + i * 7) / 78) % 1;
        const x = 1510 + (i - 5) * 22 + Math.sin(f / 8 + i) * 14;
        return <Heart key={i} x={x} y={380 - t * 300} s={0.6 + hash("hs" + i) * 0.7} c={[C.pink, C.red, C.violet, C.blue, C.orange][i % 5]} o={Math.sin(Math.PI * t)} rot={Math.sin(f / 7 + i) * 14} />;
      })}
      <Spark x={620} y={330} f={f} at={158} c={C.yellow} /><Spark x={980} y={340} f={f} at={166} c={C.pink} s={0.9} /><Spark x={800} y={640} f={f} at={176} c={C.blue} s={0.8} />
    </g>
  );
};
