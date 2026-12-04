import React from "react";
import {Easing} from "remotion";
import {Barista, Bean, C, Check, Clock, Coach, Dial, Flame, Heart, No, Pipe, Rivets, Sh, Spark, Steam, Vessel, back, bounce, hash, ip, mix, out, pop, rr} from "./art";

const BY = 840; // belt top
const qp = (a: [number, number], b: [number, number], c: [number, number], t: number): [number, number] => [
  (1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * b[0] + t * t * c[0],
  (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * b[1] + t * t * c[1],
];
const Blob: React.FC<{a: [number, number]; b: [number, number]; c: [number, number]; f: number; at: number; dur: number; col: string; r?: number}> = ({a, b, c, f, at, dur, col, r = 18}) => {
  const t = ip(f, [at, at + dur], [0, 1], Easing.inOut(Easing.quad));
  if (t <= 0 || t >= 1) return null;
  const [x, y] = qp(a, b, c, t);
  return <circle cx={x} cy={y} r={r} fill={col} stroke={C.ink} strokeWidth={3} />;
};
const Drip: React.FC<{x: number; y0: number; y1: number; f: number; at: number; col: string; r?: number}> = ({x, y0, y1, f, at, col, r = 10}) => {
  const t = ip(f, [at, at + 20], [0, 1], Easing.in(Easing.quad));
  const o = ip(f, [at, at + 3, at + 19, at + 20], [0, 1, 1, 0]);
  return o > 0 ? <path d={`M0 ${-r * 1.5}Q${r} 0 0 ${r}Q${-r} 0 0 ${-r * 1.5}Z`} fill={col} stroke={C.ink} strokeWidth={2.5} transform={`translate(${x} ${y0 + (y1 - y0) * t})`} opacity={o} /> : null;
};
/* hatched machine body */
const Machine: React.FC<{x: number; y: number; w: number; h: number; c?: string; hatch?: string; r?: number}> = ({x, y, w, h, c = C.red, hatch = "hr", r = 14}) => (
  <g>
    <Sh d={rr(x, y, w, h, r)} fill={c} />
    <path d={rr(x + 8, y + 8, w - 16, h - 16, r - 4)} fill={`url(#${hatch})`} opacity={0.5} />
    <Rivets x={x + 14} y={y + 12} n={Math.floor((w - 28) / 22) + 1} gap={22} />
    <Rivets x={x + 14} y={y + h - 12} n={Math.floor((w - 28) / 22) + 1} gap={22} />
  </g>
);
const Hopper: React.FC<{x: number; y: number; f: number; at: number; col: string; children?: React.ReactNode}> = ({x, y, f, at, col, children}) => {
  const p = pop(f, at - 14, 16);
  return (
    <g transform={`translate(${x} ${y - (1 - p) * 140}) `} opacity={p > 0 ? 1 : 0}>
      <path d="M0 -70V0" stroke={C.ink} strokeWidth={5} />
      <Sh d="M-44 0H44L22 106H-22Z" fill={col} />
      <Sh d="M-22 106h44v28h-44Z" fill={C.gold} />
      <g transform="translate(0 48)">{children}</g>
    </g>
  );
};
const Tag: React.FC<{x: number; y: number; n: number; f: number; at: number}> = ({x, y, n, f, at}) => {
  const p = pop(f, at, 12);
  return p > 0 ? (
    <g transform={`translate(${x} ${y}) scale(${p})`}>
      <circle r={26} fill={C.gold} stroke={C.ink} strokeWidth={3.5} />
      {Array.from({length: n}).map((_, i) => <circle key={i} cx={(i - (n - 1) / 2) * 13} cy={0} r={4.6} fill={C.ink} />)}
    </g>
  ) : null;
};

/* ═══════ S1 · work order room ═══════ */
export const S1: React.FC<{f: number}> = ({f}) => {
  const stampY = ip(f, [112, 122, 134], [0, 1, 0], Easing.inOut(Easing.quad));
  const wow = f > 112;
  const cupP = (at: number) => pop(f, at, 18);
  const need = (at: number, to: number) => ip(f, [at, at + 40], [0, to], Easing.out(Easing.cubic));
  return (
    <g>
      {/* hanging sign, pictograms only */}
      <g opacity={ip(f, [2, 14], [0, 1])} transform={`translate(-170 ${-(1 - ip(f, [2, 22], [0, 1], back)) * 80})`}>
        <path d="M820 160V212M1100 160V212" stroke={C.ink} strokeWidth={5} />
        <Sh d={rr(700, 206, 520, 104, 10)} fill={C.navy} />
        <Sh d={rr(712, 218, 496, 80, 6)} fill={C.cream} sw={3} />
        <g transform="translate(790 258)"><Sh d={rr(-34, -28, 68, 56, 8)} fill="#fff" sw={3} /><path d="M-34 -28H34V-10H-34Z" fill={C.coral} stroke={C.ink} strokeWidth={3} /><rect x={-6} y={0} width={12} height={14} fill={C.orange} /></g>
        <g transform="translate(960 258)">
          <path d="M-52 -26L-40 26H-16L-8 -26Z" fill={C.cocoa} stroke={C.ink} strokeWidth={3.5} strokeLinejoin="round" />
          <path d="M8 -26L16 26H40L52 -26Z" fill={C.milk} stroke={C.ink} strokeWidth={3.5} strokeLinejoin="round" />
        </g>
        <g transform="translate(1130 258)"><circle r={28} fill={C.gold} stroke={C.ink} strokeWidth={3.5} /><path d="M-30 28H30" stroke={C.ink} strokeWidth={5} strokeLinecap="round" /><path d="M-18 20Q0 -10 18 20Z" fill={C.coral} stroke={C.ink} strokeWidth={3} /></g>
      </g>
      {/* gauge board */}
      <g opacity={ip(f, [6, 20], [0, 1], out)} transform={`translate(${-(1 - ip(f, [4, 26], [0, 1], back)) * 600} 0)`}>
        <Sh d={rr(190, 350, 520, 330, 14)} fill={C.cream2} />
        <Sh d={rr(204, 364, 492, 302, 8)} fill={C.cream} sw={3} />
        <Rivets x={214} y={376} n={22} gap={22} c={C.goldD} />
        <Dial x={300} y={500} r={64} v={need(40, 0.92)} zone={[0.8, 1]} pin={0.94} />
        <Dial x={450} y={500} r={64} v={need(54, 0.72)} zone={[0.55, 0.85]} zc={C.blue} />
        <Dial x={600} y={500} r={64} v={need(68, 0.6)} zone={[0.45, 0.8]} zc={C.violet} />
        <g transform="translate(300 608)"><Flame x={0} y={0} s={0.7} f={f} /></g>
        <g transform="translate(450 608)"><path d="M8 -24L-14 6H0L-6 26L18 -6H3Z" fill={C.blue} stroke={C.ink} strokeWidth={3.5} strokeLinejoin="round" /></g>
        <g transform="translate(600 608) rotate(-30)"><path d="M-22 0H22" stroke={C.ink} strokeWidth={14} strokeLinecap="round" /><path d="M-22 0H22" stroke="#fff" strokeWidth={6} strokeLinecap="round" />{[[-22, -7], [-22, 7], [22, -7], [22, 7]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={8} fill="#fff" stroke={C.ink} strokeWidth={3} />)}</g>
        {[300, 450, 600].map((x, i) => <Check key={i} x={x} y={392} s={0.6} f={f} at={80 + i * 8} />)}
      </g>
      {/* stamp press */}
      <g>
        <path d="M450 160V250" stroke={C.ink} strokeWidth={8} />
        <Sh d={rr(400, 240, 100, 46, 8)} fill={C.gold} />
        <g transform={`translate(0 ${stampY * 330})`}>
          <path d="M450 286V330" stroke={C.ink} strokeWidth={14} strokeLinecap="round" />
          <Sh d={rr(406, 326, 88, 24, 6)} fill={C.red} />
        </g>
        <g transform="translate(450 520)" opacity={ip(f, [124, 128], [0, 1])}>
          <g transform={`scale(${ip(f, [124, 136], [2.2, 1], back)})`}>
            <circle r={76} fill="none" stroke={C.teal} strokeWidth={13} />
            <path d="M-34 4l22 24l48 -56" stroke={C.teal} strokeWidth={15} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      </g>
      <Coach x={780} y={BY} s={0.75} f={f} mood={f > 128 ? "happy" : "flat"} arm={[[62, -120], [112, -150], [150 + stampY * 20, -190 - stampY * 10]]} />
      {/* dispenser line */}
      <g opacity={ip(f, [16, 30], [0, 1])}>
        <Machine x={1010} y={330} w={380} h={290} />
        <Sh d={rr(1030, 352, 340, 80, 8)} fill={C.cream} sw={3} />
        <path d="M1050 392H1350" stroke={C.cream2} strokeWidth={4} strokeDasharray="12 10" />
        <Sh d="M1085 620h26v50h-26Z" fill={C.gold} /><Sh d="M1285 620h26v50h-26Z" fill={C.gold} />
        <Dial x={1200} y={500} r={34} v={0.5 + 0.2 * Math.sin(f / 9)} zone={[0.3, 0.7]} />
      </g>
      <Drip x={1098} y0={670} y1={770} f={f} at={52} col={C.cocoa} /><Drip x={1298} y0={670} y1={770} f={f} at={58} col={C.milk} />
      {[[1098, 36, C.cocoa, 0.74], [1298, 46, C.milk, 0.78]].map(([x, at, c, lv], i) => (
        <g key={i} transform={`translate(0 ${-(1 - cupP(at as number)) * 200})`} opacity={cupP(at as number) > 0 ? 1 : 0}>
          <Vessel id={`s1g${i}`} x={(x as number) - 48} y={BY - 130} w={96} h={130} level={ip(f, [(at as number) + 16, (at as number) + 48], [0, lv as number], out)} c={c as string} f={f} />
        </g>
      ))}
      <Steam x={1098} y={BY - 130} f={f} n={2} h={70} />
      <Barista x={1640} y={BY} s={0.75} f={f} mood={wow ? "wow" : "flat"} armR={wow ? [[56, -150], [96, -170], [112, -230 + Math.sin(f / 4) * 10]] : undefined} />
      <g opacity={ip(f, [92, 104], [0, 1])}>
        <path d="M1466 710L1474 840H1546L1554 710Z" fill="none" stroke={C.steel} strokeWidth={5} strokeDasharray="12 10" strokeLinejoin="round" />
        <No x={1510} y={650} s={0.85} f={f} at={106} r={40} />
      </g>
      <Spark x={1098} y={BY - 170} f={f} at={84} c={C.gold} /><Spark x={1298} y={BY - 170} f={f} at={92} c={C.pink} s={0.8} />
    </g>
  );
};

/* ═══════ S2 · cocoa line ═══════ */
export const S2: React.FC<{f: number}> = ({f}) => {
  const mixP = ip(f, [64, 125], [0, 1]);
  const ang = (f - 70) / 4.2;
  const T = ip(f, [118, 172], [0.08, 0.78], out);
  const boilStop = f > 172;
  const shake = f > 196 && f < 262 ? Math.sin(f * 1.5) * 12 : 0;
  const foam = ip(f, [200, 262], [0, 1]);
  const jarLevel = ip(f, [158, 196], [0, 0.78], out);
  const tilt = ip(f, [262, 286], [0, 58], out);
  const pourT = ip(f, [270, 300], [0, 1]);
  const glassL = ip(f, [272, 304], [0, 0.82], out);
  const cocoaMix = mix(C.milk, C.cocoa, 0.35);
  return (
    <g transform="translate(0 80)">
      {/* hoppers */}
      <g transform={`translate(0 ${-ip(f, [126, 150], [0, 360], Easing.in(Easing.cubic))})`}>
        <Hopper x={250} y={110} f={f} at={14} col={C.milk}><path d="M-12 -14h24v34h-24Z" fill="#fff" stroke={C.ink} strokeWidth={3} /></Hopper>
        <Hopper x={330} y={110} f={f} at={30} col={C.cocoa}><circle r={14} fill={C.cocoaD} stroke={C.ink} strokeWidth={3} /></Hopper>
        <Hopper x={410} y={110} f={f} at={46} col={C.gold}><path d="M0 -16Q14 4 0 16Q-14 4 0 -16Z" fill={C.orange} stroke={C.ink} strokeWidth={3} /></Hopper>
        <Hopper x={490} y={110} f={f} at={62} col="#fff">{[[-8, -6], [6, -2], [-2, 10]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={4} fill={C.ink} />)}</Hopper>
        <Drip x={250} y0={250} y1={610} f={f} at={14} col={C.milk} />
        <Drip x={330} y0={250} y1={610} f={f} at={30} col={C.cocoaD} />
        <Drip x={410} y0={250} y1={610} f={f} at={46} col={C.gold} />
        {[0, 1, 2].map((i) => <Drip key={i} x={470 + i * 10} y0={250} y1={610} f={f} at={62 + i * 5} col="#fff" r={5} />)}
      </g>
      {/* mixing tank */}
      <g>
        <path d="M370 330V430" stroke={C.ink} strokeWidth={10} />
        <Machine x={320} y={420} w={100} h={46} />
        <g transform={`translate(370 0)`}>
          <path d="M0 466V640" stroke={C.ink} strokeWidth={9} />
          <path d={`M${-Math.cos(ang) * 60} 640h${Math.cos(ang) * 120}`} stroke={C.ink} strokeWidth={9} strokeLinecap="round" opacity={f > 70 && f < 134 ? 1 : 0} />
        </g>
        <Machine x={240} y={590} w={260} h={170} hatch="hr" />
        <Sh d={rr(274, 620, 192, 110, 10)} fill={mix(C.milk, C.cocoa, ip(f, [34, 125], [0.1, 1]))} sw={3.5} />
        {[[-60, 4], [-20, 14], [26, 2], [62, 12], [0, -6]].map(([dx, dy], i) => {
          const r = (13 - mixP * 12) * (0.7 + hash("l" + i) * 0.6);
          return r > 0.8 ? <ellipse key={i} cx={370 + dx} cy={660 + dy} rx={r * 1.4} ry={r * 0.7} fill={C.cocoaD} opacity={ip(f, [44, 56], [0, 1])} /> : null;
        })}
        {f > 70 && f < 134 && <g><path d={`M${370 + Math.cos(ang) * 50} 700h-${Math.cos(ang) * 100}`} stroke={C.gold} strokeWidth={8} strokeLinecap="round" /></g>}
        <Tag x={370} y={560} n={1} f={f} at={12} />
      </g>
      <Spark x={290} y={560} f={f} at={122} /><Spark x={470} y={556} f={f} at={128} c={C.pink} s={0.8} />
      {/* boiler */}
      <g opacity={ip(f, [92, 110], [0, 1])}>
        <Sh d={rr(660, 730, 220, 30, 8)} fill={C.steel} />
        {!boilStop && <Flame x={770} y={708} s={1.3} f={f} />}
        <Machine x={660} y={560} w={220} h={170} c={C.coral} hatch="hc" />
        <Sh d={rr(690, 590, 160, 110, 10)} fill={C.cream} sw={3.5} />
        <clipPath id="boil2"><rect x={692} y={592} width={156} height={106} rx={8} /></clipPath>
        <g clipPath="url(#boil2)"><rect x={692} y={ip(f, [96, 120], [700, 626], out)} width={156} height={120} fill={C.milk} /></g>
        <Dial x={770} y={420} r={62} v={T} zone={[0.7, 0.82]} zc={C.teal} pin={0.8} />
        <path d="M770 482V560" stroke={C.ink} strokeWidth={9} />
        {f > 168 && <No x={930} y={430} s={1.1} f={f} at={170} r={44}>
          {[[-14, 8, 11], [10, -8, 14], [14, 14, 8], [-6, -16, 7]].map(([a, b, r], i) => <circle key={i} cx={a} cy={b} r={r} fill="#fff" stroke={C.ink} strokeWidth={3} />)}
        </No>}
        <Steam x={770} y={550} f={f} n={2} h={70} />
        <Tag x={770} y={530} n={2} f={f} at={96} />
      </g>
      <Check x={870} y={350} s={0.8} f={f} at={176} />
      {/* pipes into the shaker */}
      <Pipe d="M370 590V300H1180V470" c={C.coral} w={20} f={f} flow={f > 126 && f < 196 ? C.cocoa : undefined} o={ip(f, [118, 130], [0, 1])} />
      <Pipe d="M880 640H1000V470H1180" c={C.teal} w={20} f={f} flow={f > 176 && f < 210 ? C.milk : undefined} o={ip(f, [150, 160], [0, 1])} />
      <Blob a={[370, 590]} b={[370, 300]} c={[1180, 470]} f={f} at={134} dur={30} col={C.cocoa} r={16} />
      <Blob a={[880, 640]} b={[1000, 640]} c={[1180, 470]} f={f} at={176} dur={24} col="#fff" r={16} />
      {/* shaker */}
      <g opacity={ip(f, [96, 116], [0, 1])}>
        <Sh d={rr(1060, 500, 240, 36, 8)} fill={C.gold} />
        <path d="M1090 536V700M1270 536V700" stroke={C.ink} strokeWidth={7} />
      </g>
      {(() => {
        const jx = 1130, jy = 520, ox = 1180, oy = 740;
        const rot = f < 262 ? shake * 0.6 : tilt;
        return (
          <g transform={`translate(${f < 262 ? shake * 0.5 : tilt * 1.2} ${f < 262 ? shake * 0.4 : -tilt * 0.4}) rotate(${rot} ${ox} ${oy})`} opacity={ip(f, [96, 116], [0, 1])}>
            <Vessel id="jar2" x={jx} y={jy} w={100} h={220} taper={4} level={jarLevel} c={cocoaMix} foam={foam} glass="#E6F0FF" wob={3} f={f} />
            <Sh d={rr(jx - 6, jy - 24, 112, 26, 8)} fill={C.red} sw={3} />
          </g>
        );
      })()}
      {f > 196 && f < 262 && <g>{[-1, 1].map((s) => <path key={s} d={`M${1180 + s * 90} 600q${s * 18} 20 0 40M${1180 + s * 118} 590q${s * 18} 30 0 60`} stroke={C.red} strokeWidth={6} fill="none" strokeLinecap="round" />)}</g>}
      <g opacity={ip(f, [190, 202], [0, 1]) * (1 - ip(f, [262, 270], [0, 1]))}>
        <Clock x={1180} y={360} r={60} f={f} at={198} dur={62} c={C.teal} />
      </g>
      {/* glass */}
      <g transform={`translate(${ip(f, [296, 306], [0, 200], Easing.in(Easing.quad))} 0)`}>
        <Vessel id="glass2" x={1480} y={590} w={110} h={150} taper={8} level={glassL} c={cocoaMix} foam={ip(f, [286, 306], [0, 0.9])} f={f} />
      </g>
      {pourT > 0 && pourT < 1 && <path d={`M1424 560Q1440 650 1520 ${740 - 140 * glassL}`} stroke={cocoaMix} strokeWidth={14} fill="none" strokeLinecap="round" />}
      <g opacity={ip(f, [286, 300], [0, 1])} transform={`translate(1700 280) scale(${pop(f, 292, 16)})`}>
        <circle r={60} fill={C.gold} stroke={C.ink} strokeWidth={4} />
        {Array.from({length: 10}).map((_, i) => <path key={i} d="M0 -76v-26" transform={`rotate(${i * 36 + f * 1.5})`} stroke={C.orange} strokeWidth={8} strokeLinecap="round" />)}
        <path d="M0 0V-34M0 0l22 14" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
      </g>
      <Spark x={1560} y={540} f={f} at={296} c={C.pink} /><Spark x={1440} y={580} f={f} at={290} c={C.gold} s={0.8} />
    </g>
  );
};

/* ═══════ S3 · night cinnamon milk ═══════ */
export const S3: React.FC<{f: number}> = ({f}) => {
  const moon = ip(f, [4, 70], [330, 230], out);
  const stick = ip(f, [46, 76], [-240, 0], back);
  const tint = ip(f, [70, 160], [0, 0.55]);
  const cupX = ip(f, [100, 152], [0, 560], Easing.inOut(Easing.cubic));
  const yawn = Math.max(0, Math.sin(f / 22 - 0.4));
  const sip = f > 150;
  return (
    <g transform="translate(0 80)">
      {Array.from({length: 22}).map((_, i) => <path key={i} d="M0 -9Q1 -1 9 0Q1 1 0 9Q-1 1 -9 0Q-1 -1 0 -9Z" fill="#fff" opacity={ip(f, [6 + i * 2, 16 + i * 2], [0, 1]) * (0.5 + 0.5 * Math.sin(f / 9 + i))} transform={`translate(${160 + hash("sx" + i) * 1500} ${100 + hash("sy" + i) * 380}) scale(${1.2 + hash("ss" + i) * 1.4})`} />)}
      <g transform={`translate(1540 ${moon})`}>
        <circle r={104} fill={C.gold} opacity={0.2} /><circle r={78} fill={C.gold} stroke={C.ink} strokeWidth={4} />
        <circle cx={-24} cy={-10} r={13} fill="#D49A1E" /><circle cx={26} cy={22} r={9} fill="#D49A1E" /><circle cx={14} cy={-34} r={7} fill="#D49A1E" />
      </g>
      {/* tank on burner */}
      <g opacity={ip(f, [18, 34], [0, 1])}>
        <Sh d={rr(240, 730, 260, 30, 8)} fill={C.steel} />
        {f < 160 && <Flame x={370} y={708} s={1.2} f={f} />}
        <Machine x={250} y={560} w={240} h={170} c={C.coral} hatch="hc" />
        <Sh d={rr(274, 588, 192, 112, 10)} fill={C.cream} sw={3.5} />
        <clipPath id="tank3"><rect x={276} y={590} width={188} height={108} rx={8} /></clipPath>
        <g clipPath="url(#tank3)"><rect x={276} y={ip(f, [22, 46], [700, 620], out)} width={188} height={120} fill={mix(C.milk, "#E8A15B", tint)} /></g>
        <Steam x={370} y={550} f={f} n={2} h={80} />
        <g transform={`translate(${390 + Math.sin(f / 10) * 3} ${590 + stick})`}>
          <path d="M-60 40l120 -60" stroke={C.ink} strokeWidth={22} strokeLinecap="round" />
          <path d="M-60 40l120 -60" stroke={C.orange} strokeWidth={14} strokeLinecap="round" />
          <path d="M-30 26l60 -30" stroke={C.cocoaD} strokeWidth={4} strokeLinecap="round" />
        </g>
        <Tag x={370} y={540} n={1} f={f} at={20} />
      </g>
      <g opacity={ip(f, [78, 90], [0, 1])}>
        <Clock x={600} y={340} r={66} f={f} at={86} dur={60} turns={0.75} c={C.teal} />
      </g>
      <Clock x={770} y={380} r={44} f={f} at={140} dur={30} turns={0.35} c={C.coral} />
      <No x={760} y={600} s={1.2} f={f} at={56}><Bean x={0} y={0} s={1} /></No>
      <No x={960} y={600} s={1.2} f={f} at={76}><rect x={-22} y={-22} width={44} height={44} rx={8} fill="#fff" stroke={C.ink} strokeWidth={3.5} /></No>
      <Check x={760} y={500} s={0.9} f={f} at={100} /><Check x={960} y={500} s={0.9} f={f} at={116} />
      <g transform={`translate(${cupX} 0)`} opacity={ip(f, [96, 104], [0, 1])}>
        <Vessel id="cup3" x={600} y={640} w={104} h={120} taper={8} level={0.85} c={mix(C.milk, "#E8A15B", 0.5)} f={f} />
        <Steam x={652} y={630} f={f} n={2} h={70} />
      </g>
      <Barista x={1400} y={BY - 80} s={0.85} f={f} mood="sleepy" night yawn={sip ? 0 : yawn} armR={sip ? [[56, -150], [90, -200], [54, -238]] : [[56, -150], [90, -110], [70, -80]]} />
      {Array.from({length: 3}).map((_, i) => {
        const tt = (((f - 150) / 52 + i / 3)) % 1;
        return f > 150 ? <text key={i} x={1470 + tt * 60} y={500 - tt * 120} fontSize={36 + i * 12} fontFamily="Mali, sans-serif" fontWeight={500} fill="#fff" opacity={Math.sin(Math.PI * tt)}>z</text> : null;
      })}
      <Spark x={1300} y={520} f={f} at={165} c={C.gold} /><Spark x={1620} y={560} f={f} at={172} c={C.pink} s={0.9} />
    </g>
  );
};

/* ═══════ S4 · prep tonight + gate ═══════ */
export const S4: React.FC<{f: number}> = ({f}) => {
  const tray = ip(f, [0, 20], [-500, 0], back);
  const slot = (i: number) => 450 + i * 190;
  const items = [
    {at: 14, el: <g><Vessel id="s4a" x={-36} y={-130} w={72} h={130} taper={4} level={0.85} c={C.milk} f={f} /><g transform="translate(46 0)"><Vessel id="s4b" x={-36} y={-130} w={72} h={130} taper={4} level={0.85} c={C.milk} f={f} /></g></g>},
    {at: 34, el: <g><Sh d={rr(-34, -92, 68, 92, 12)} fill={C.cocoa} /><Sh d={rr(-40, -112, 80, 26, 8)} fill={C.pink} /></g>},
    {at: 54, el: <g><Sh d="M-34 0L-26 -76H26L34 0Z" fill={C.gold} /><Sh d={rr(-32, -100, 64, 26, 8)} fill={C.orange} /></g>},
    {at: 74, el: <g transform="rotate(-24)"><Sh d={rr(-70, -14, 140, 28, 14)} fill={C.orange} /><path d="M-48 -4h96" stroke={C.cocoaD} strokeWidth={4} strokeLinecap="round" /></g>},
  ];
  const rej = (at: number, end: number) => ip(f, [at, at + 12, end], [0, 1, 0], Easing.inOut(Easing.quad));
  const BYY = BY;
  return (
    <g>
      <g transform={`translate(${tray} 0)`}>
        <Machine x={330} y={BYY - 140 + 80} w={800} h={60} c={C.gold} hatch="hg" r={10} />
        {items.map((it, i) => {
          const p = ip(f, [it.at, it.at + 22], [0, 1], bounce);
          const o = ip(f, [it.at, it.at + 3], [0, 1]);
          return (
            <g key={i}>
              <g transform={`translate(${slot(i) - 20} ${BYY - 60 - (1 - p) * 520})`} opacity={o}>{it.el}</g>
              <Check x={slot(i) - 20} y={BYY - 280} f={f} at={it.at + 20} s={0.9} />
            </g>
          );
        })}
      </g>
      <g transform="translate(220 250)" opacity={ip(f, [4, 16], [0, 1])}>
        <path d="M0 0A90 90 0 1 0 90 90A68 68 0 0 1 0 0Z" fill={C.gold} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" transform="translate(-20 0) scale(0.95)" />
      </g>
      {/* inspection gate */}
      <g opacity={ip(f, [8, 22], [0, 1])}>
        <Sh d="M1250 330H1700V362H1250Z" fill={C.gold} />
        <path d="M1280 362V780M1670 362V780" stroke={C.ink} strokeWidth={14} strokeLinecap="round" />
        <Rivets x={1262} y={346} n={20} gap={22} c={C.goldD} />
      </g>
      <Coach x={1730} y={BYY} s={0.8} f={f} flip mood={f > 140 ? "happy" : "flat"} arm={[[62, -120], [110, -170 + Math.sin(f / 8) * 10], [90, -230]]} />
      <g transform={`translate(${1900 - rej(92, 118) * 440} 0)`} opacity={rej(92, 118) > 0 ? 1 : 0}>
        <Sh d="M1440 680H1520L1510 810H1450Z" fill={C.cocoaD} /><Sh d={rr(1520, 710, 30, 52, 12)} fill="#fff" />
      </g>
      <g transform={`translate(${1900 - rej(108, 134) * 420} 0)`} opacity={rej(108, 134) > 0 ? 1 : 0}>
        <Sh d={rr(1420, 710, 90, 100, 8)} fill="#fff" /><path d="M1420 730h90" stroke={C.blue} strokeWidth={14} />
      </g>
      <g transform={`translate(${1900 - rej(124, 148) * 410} 0)`} opacity={rej(124, 148) > 0 ? 1 : 0}>
        <path d="M1430 810Q1420 770 1450 760Q1440 730 1475 730Q1500 700 1520 730Q1550 740 1530 770Q1550 790 1520 810Z" fill="#fff" stroke={C.ink} strokeWidth={3.5} strokeLinejoin="round" />
      </g>
      <No x={1330} y={540} s={1} f={f} at={106} r={42}><Bean x={0} y={0} s={0.9} /></No>
      <No x={1480} y={540} s={1} f={f} at={122} r={42}><rect x={-18} y={-20} width={36} height={40} rx={6} fill="#fff" stroke={C.ink} strokeWidth={3.5} /><path d="M-18 -6h36" stroke={C.blue} strokeWidth={7} /></No>
      <No x={1630} y={540} s={1} f={f} at={138} r={42}><path d="M-22 18Q-24 -6 0 -8Q-12 -26 8 -24Q24 -26 22 -4Q30 12 22 18Z" fill="#fff" stroke={C.ink} strokeWidth={3.5} /></No>
      <Spark x={420} y={500} f={f} at={96} c={C.gold} /><Spark x={1060} y={510} f={f} at={104} c={C.pink} s={0.8} />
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
      <g transform="translate(800 540) scale(0.92)">
        <circle r={290} fill="#fff" stroke={C.ink} strokeWidth={5} />
        <circle r={236} fill={C.cocoa} stroke={C.ink} strokeWidth={5} />
        <circle r={236} fill={C.cream} opacity={ip(f, [10, 40], [0, 1])} />
        <clipPath id="foam5"><circle r={230} /></clipPath>
        <mask id="hm5"><rect x={-300} y={-300} width={600} height={600} fill="#fff" /><path d={HEART} transform="translate(0 -4) scale(0.92)" fill="#000" /></mask>
        <g clipPath="url(#foam5)">
          <g mask="url(#hm5)">
            <rect x={-240} y={-240} width={480} height={480} fill={C.cocoa} opacity={dust} />
            {Array.from({length: 60}).map((_, i) => <circle key={i} cx={(hash("a" + i) - 0.5) * 460} cy={(hash("b" + i) - 0.5) * 460} r={3 + hash("c" + i) * 5} fill={C.cocoaD} opacity={dust} />)}
          </g>
        </g>
        <g transform={`translate(0 ${paper - lift * 460}) rotate(${lift * -16}) scale(0.92)`} opacity={1 - ip(f, [150, 176], [0, 1])}>
          <path d={HEART} fill={C.pink} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
          <path d="M-96 -80Q-70 -110 -46 -104" stroke="#fff" strokeWidth={10} strokeLinecap="round" fill="none" opacity={0.6} />
        </g>
        <g transform={`translate(${210 + Math.sin(f / 2.6) * 8} ${-330 + Math.sin(f / 2) * 3})`} opacity={ip(f, [40, 52], [0, 1]) * (1 - ip(f, [112, 128], [0, 1]))}>
          <path d="M-70 0H70L50 54H-50Z" fill={C.steelL} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
          <path d="M60 14H170" stroke={C.ink} strokeWidth={18} strokeLinecap="round" /><path d="M60 14H170" stroke={C.steel} strokeWidth={9} strokeLinecap="round" />
        </g>
        {f > 52 && f < 118 && Array.from({length: 22}).map((_, i) => {
          const t = ((f / 18 + i / 22) % 1);
          return <circle key={i} cx={210 + (hash("d" + i) - 0.5) * 110 - t * 210} cy={-262 + t * 280} r={5 + hash("e" + i) * 4} fill={C.cocoaD} stroke={C.ink} strokeWidth={2} opacity={1 - t * 0.5} />;
        })}
        <g opacity={ip(f, [86, 100], [0, 1])} stroke={C.red} strokeWidth={10} strokeLinecap="round" fill="none">
          {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <path key={i} d={`M${a * (350 - brk * 30)} ${b * (350 - brk * 30) - b * 70}V${b * (350 - brk * 30)}H${a * (350 - brk * 30) - a * 70}`} />)}
        </g>
      </g>
      {/* phone on tripod */}
      <g>
        <path d="M1510 840V740M1450 840L1510 740L1570 840" stroke={C.ink} strokeWidth={9} strokeLinecap="round" fill="none" />
        <Sh d={rr(1420, 380, 180, 340, 26)} fill={C.navy} />
        <path d={rr(1434, 404, 152, 292, 14)} fill={C.violet} />
        <g transform="translate(1510 550)"><ellipse rx={50} ry={16} fill={C.cream} /><Heart x={0} y={-4} s={0.8 + Math.sin(f / 6) * 0.04} c={C.pink} o={ip(f, [170, 182], [0, 1])} /></g>
        <circle cx={1452} cy={426} r={9} fill={rec ? C.red : "#fff"} />
      </g>
      <Barista x={250} y={BY} s={0.85} f={f} mood={happy ? "happy" : "intense"}
        armR={happy ? [[56, -150], [90, -210], [108 + Math.sin(f / 4) * 8, -290]] : [[56, -150], [96, -170], [150, -150]]} />
      {[0, 1, 2].map((i) => <g key={i} opacity={ip(f, [150 + i * 6, 160 + i * 6], [0, 1])}><Flame x={1130 + i * 56} y={BY - 60 + (1 - pop(f, 150 + i * 6, 14)) * -40} s={0.55} f={f + i * 5} /></g>)}
      {f > 150 && Array.from({length: 11}).map((_, i) => {
        const t = ((f - 150 + i * 7) / 78) % 1;
        const x = 1510 + (i - 5) * 22 + Math.sin(f / 8 + i) * 14;
        return <Heart key={i} x={x} y={360 - t * 230} s={0.6 + hash("hs" + i) * 0.7} c={[C.pink, C.red, C.violet, C.blue, C.orange][i % 5]} o={Math.sin(Math.PI * t)} rot={Math.sin(f / 7 + i) * 14} />;
      })}
      <Spark x={620} y={330} f={f} at={158} c={C.gold} /><Spark x={980} y={340} f={f} at={166} c={C.pink} s={0.9} /><Spark x={800} y={640} f={f} at={176} c={C.blue} s={0.8} />
    </g>
  );
};
