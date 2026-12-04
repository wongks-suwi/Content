import React from "react";
import {AbsoluteFill, Easing, useCurrentFrame} from "remotion";
import "./fonts";
import {G, H, P, Sh, T, V, W, fadeIn, ip, lerp, pop} from "./kit";
import {Figure, LOOKS, Face, Pose, mirror} from "./rig";
import * as Q from "./poses";
import {Chair, Clock, Counter, Chair as _C, Kettlebell, Mat, Panel, Pill, Room, Shadow, StepBox, Table, Wheel, Porridge, Latte, Lunch, Dessert, Dinner, Milk} from "./props";
import {CHEF_NAME, Chef, EX, MEALS} from "./data";
void _C;

/* ─────────── frame wrapper: svg canvas, print grain, stripe wipe ─────────── */
const STRIPES = [P.teal, P.mus, P.bur];
const Wipe: React.FC<{f: number; d: number}> = ({f, d}) => (
  <g>
    {STRIPES.map((c, i) => {
      const out = ip(f, [i * 2, 11 + i * 2], [0, 1], Easing.inOut(Easing.cubic));      // reveal: slide right
      const inn = ip(f, [d - 12 + i * 2, d - 1 + i * 2], [0, 1], Easing.inOut(Easing.cubic)); // cover
      const x = f < d / 2 ? lerp(0, W + 400, out) : lerp(-W - 400, 0, inn);
      const vis = f < d / 2 ? out < 1 : inn > 0;
      return vis ? <g key={i} transform={`translate(${x} 0)`}><polygon points={`-120,0 ${W + 120},0 ${W - 60},${H} -300,${H}`} fill={c} stroke={P.ink} strokeWidth={4} transform={`translate(${(2 - i) * 0} 0)`} /></g> : null;
    })}
  </g>
);

export const Frame: React.FC<{d: number; children: (f: number) => React.ReactNode; start?: boolean}> = ({d, children, start = false}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{display: "block"}}>
        <defs>
          <pattern id="grain" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#4A3025" /><circle cx="6.5" cy="6.5" r=".8" fill="#4A3025" /></pattern>
          <radialGradient id="vig" cx="50%" cy="50%" r="75%"><stop offset="60%" stopColor="#000" stopOpacity="0" /><stop offset="100%" stopColor="#2a1408" stopOpacity=".3" /></radialGradient>
        </defs>
        {children(f)}
        <rect width={W} height={H} fill="url(#grain)" opacity=".09" />
        <rect width={W} height={H} fill="url(#vig)" />
        {!start && <Wipe f={f} d={d} />}
        {start && <Wipe f={f} d={d} />}
      </svg>
    </AbsoluteFill>
  );
};

/* ─────────── small text helpers ─────────── */
const Lines: React.FC<{x: number; y: number; size: number; lh: number; lines: readonly string[]; fill?: string; weight?: 400 | 600; f: number; at: number}> = ({x, y, size, lh, lines, fill = P.cream, weight = 600, f, at}) => {
  const o = fadeIn(f, at);
  return <g opacity={o} transform={`translate(${(1 - o) * -40} 0)`}>{lines.map((t, i) => <T key={i} x={x} y={y + i * lh} size={size} fill={fill} weight={weight}>{t}</T>)}</g>;
};
const Bullet: React.FC<{x: number; y: number; lines: readonly string[]; f: number; at: number; size?: number}> = ({x, y, lines, f, at, size = 38}) => {
  const s = pop(f, at, 12);
  return (
    <g opacity={Math.min(1, s * 1.4)} transform={`translate(${(1 - s) * -60} 0)`}>
      <Sh fill={P.mus} off={3} sw={2.5}>{(p) => <circle cx={x + 14} cy={y - 13} r={13} {...p} />}</Sh>
      {lines.map((t, i) => <T key={i} x={x + 46} y={y + i * (size + 10)} size={size} weight={400} fill={P.cream}>{t}</T>)}
    </g>
  );
};
const BigNum: React.FC<{x: number; y: number; size: number; fill: string; f: number; at: number; children: React.ReactNode; anchor?: "start" | "middle"}> = ({x, y, size, fill, f, at, children, anchor = "start"}) => {
  const s = pop(f, at, 14);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <T x={7} y={-5} size={size} fill={P.ink} opacity={0.55} anchor={anchor}>{children}</T>
      <T x={0} y={0} size={size} fill={fill} anchor={anchor}>{children}</T>
    </g>
  );
};

const ux = (n: string) => 34 + n.replace(",", "").length * 52 + 30 + (n.includes(",") ? 14 : 0);

/* ─────────── characters ─────────── */
const Lineup: React.FC<{f: number; xs: number[]; s: number; ids: (keyof typeof LOOKS)[]; waveIdx?: number}> = ({f, xs, s, ids, waveIdx = 0}) => (
  <g>
    {xs.map((x, i) => {
      const left = i >= xs.length / 2;
      let pose: Pose = Q.stand(f, x, {phase: i * 1.7, wave: i === waveIdx});
      if (left) pose = mirror(pose, x);
      const k = ip(f, [14 + i * 6, 30 + i * 6], [0, 1], Easing.out(Easing.back(1.4)));
      return (
        <g key={i} transform={`translate(${x} ${G}) scale(${s * k}) translate(${-x} ${-G})`}>
          <Shadow x={x} w={90} />
          <Figure pose={pose} look={LOOKS[ids[i]]} dir={left ? -1 : 1} face={i === waveIdx ? "smile" : "calm"} />
        </g>
      );
    })}
  </g>
);

/* ─────────── 0 · title ─────────── */
export const Title: React.FC<{d: number}> = ({d}) => (
  <Frame d={d} start>{(f) => {
    const stats: [string, string, string][] = [["2,170", "kcal", "พลังงานรวม"], ["109", "g", "โปรตีน"], ["~1,000", "mg", "แคลเซียม"]];
    return (
      <g>
        <Room wall={P.wall2} variant={1} f={f} bare />
        <circle cx={960} cy={600} r={260} fill={P.mus} opacity=".4" />
        <circle cx={960} cy={600} r={175} fill={P.bur} opacity=".3" />
        {[[200, 520, 1], [1730, 540, -1], [340, 700, -1], [1590, 700, 1]].map(([x, y, r], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${f * 0.4 * r}) scale(1.4)`}>
            {[0, 45, 90, 135].map((a) => <path key={a} d="M0 -54 L7 0 L0 54 L-7 0Z" fill={a % 90 ? P.mus : P.bur} transform={`rotate(${a})`} stroke={P.ink} strokeWidth="2.5" />)}
          </g>
        ))}
        <g transform={`translate(0 ${(1 - pop(f, 6, 16)) * -200})`}>
          <T x={960} y={118} size={46} fill={P.bur} anchor="middle" spacing={6}>แพลนเนอร์</T>
          <T x={968} y={246} size={118} fill={P.ink} opacity={0.5} anchor="middle">วันศุกร์ที่ 4 ธ.ค. 2569</T>
          <T x={960} y={238} size={118} fill={P.panelT} anchor="middle">วันศุกร์ที่ 4 ธ.ค. 2569</T>
        </g>
        <g transform={`translate(0 ${(1 - pop(f, 22, 14)) * 80})`} opacity={pop(f, 22, 14)}>
          <Pill x={690} y={290} w={540} h={74} fill={P.bur} size={42}>ออกกำลังกาย: เวท A</Pill>
        </g>
        <Lineup f={f} xs={[560, 800, 1120, 1360]} s={0.64} ids={["you", "dao", "sweet", "barista"]} waveIdx={0} />
        {stats.map(([n, u, l], i) => {
          const k = pop(f, 50 + i * 12, 16);
          return (
            <g key={i} transform={`translate(${130 + i * 580} ${850 + (1 - k) * 220}) `}>
              <Sh fill={P.cream} off={7} sw={4}>{(p) => <rect x={0} y={0} width={520} height={170} rx={34} {...p} />}</Sh>
              <T x={34} y={118} size={92} fill={[P.panelT, P.bur, P.panelO][i]}>{n}</T>
              <T x={ux(n)} y={80} size={42} fill={P.ink}>{u}</T>
              <T x={ux(n)} y={128} size={38} weight={400} fill={P.br}>{l}</T>
            </g>
          );
        })}
      </g>
    );
  }}</Frame>
);

/* ─────────── 1 · warm-up ─────────── */
export const Warm: React.FC<{d: number}> = ({d}) => (
  <Frame d={d}>{(f) => {
    const {pose, extra} = Q.warm(f);
    void extra;
    return (
      <g>
        <Room wall={P.wall} variant={0} f={f} />
        <Clock x={1700} y={430} f={f} r={78} label="พัก 60–90 วิ" />
        <Shadow x={Q.X0} w={150} />
        <StepBox x={Q.STEP.x} w={Q.STEP.w} h={Q.STEP.h} />
        <Figure pose={pose} look={LOOKS.you} face="smile" />
        <Panel color={P.panelO} f={f}>
          <Pill x={70} y={100} w={290} fill={P.mus} color={P.ink} size={34}>เริ่มก่อนเวท A</Pill>
          <Lines x={70} y={250} size={110} lh={0} lines={["วอร์มอัพ"]} f={f} at={14} />
          <Bullet x={70} y={400} lines={["สเต็ปเปอร์ 3 นาที"]} f={f} at={26} size={44} />
          <Bullet x={70} y={500} lines={["หมุนไหล่ · หมุนสะโพก"]} f={f} at={40} size={44} />
          <Bullet x={70} y={610} lines={["พักระหว่างเซต", "60–90 วินาที"]} f={f} at={56} size={44} />
          <Pill x={70} y={820} w={470} fill={P.cream} color={P.panelO} size={32}>วอร์มอัพ → 6 ท่า → คูลดาวน์</Pill>
        </Panel>
      </g>
    );
  }}</Frame>
);

/* ─────────── 2–7 · exercises ─────────── */
const PANEL_COLORS = [P.panelT, P.panelB, P.panelO, P.panelK, P.panelT, P.panelB];
export const Exercise: React.FC<{i: number; d: number}> = ({i, d}) => (
  <Frame d={d}>{(f) => {
    const ex = EX[i];
    const g = Math.max(0, f - 8);
    const fn = [Q.squat, Q.pushup, Q.row, Q.bridge, Q.rollout, Q.jump][i];
    const {pose, extra} = fn(g);
    const face: Face = i === 3 ? "calm" : "effort";
    const lift = extra.foot ? extra.foot[1] : 0;
    return (
      <g>
        <Room wall={i % 2 ? P.wall2 : P.wall} variant={i} f={f} />
        {i === 1 && <Table x={Q.TABLE.x} w={Q.TABLE.w} top={Q.TABLE.top} />}
        {i === 2 && <Chair x={Q.CHAIR.x} seat={Q.CHAIR.seat} />}
        {(i === 3) && <Mat x={Q.X0 - 400} w={560} />}
        {(i === 4) && <Mat x={Q.X0 - 380} w={440} />}
        <Shadow x={i === 5 ? Q.X0 : Q.X0 - 40} w={i === 5 ? 110 - lift * 0.5 : 230} />
        {extra.kb && i !== 0 && <Kettlebell c={extra.kb} />}
        <Figure pose={pose} look={LOOKS.you} face={face} />
        {extra.kb && i === 0 && <Kettlebell c={extra.kb} />}
        {extra.wheel && <Wheel c={extra.wheel} />}
        <Panel color={PANEL_COLORS[i]} f={f}>
          <Pill x={70} y={92} w={260} fill={P.cream} color={P.ink} size={32}>ท่าที่ {ex.n} / 6</Pill>
          <Lines x={70} y={ex.lines.length > 1 ? 212 : 224} size={ex.lines.length > 1 ? 64 : 76} lh={74} lines={ex.lines} f={f} at={12} />
          {ex.sub && <Lines x={70} y={ex.lines.length > 1 ? 292 : 280} size={38} lh={0} lines={[ex.sub]} weight={400} f={f} at={18} />}
          <BigNum x={70} y={470} size={ex.reps.length > 6 ? 104 : 140} fill={P.mus} f={f} at={22}>{ex.reps}</BigNum>
          <T x={74} y={520} size={32} weight={400} fill={P.cream} opacity={fadeIn(f, 30)}>เซต × ครั้ง</T>
          {(() => {
            let y = 620;
            return ex.tips.map((t, k) => {
              const el = <Bullet key={k} x={70} y={y} lines={t} f={f} at={34 + k * 14} size={38} />;
              y += t.length * 48 + 36;
              return el;
            });
          })()}
        </Panel>
      </g>
    );
  }}</Frame>
);

/* ─────────── 8 · cool-down ─────────── */
export const Cool: React.FC<{d: number}> = ({d}) => (
  <Frame d={d}>{(f) => {
    const {pose} = Q.fold(Math.max(0, f - 8));
    return (
      <g>
        <Room wall={P.wall2} variant={0} f={f} />
        <Clock x={1700} y={430} f={f * 0.8} r={78} label="5 นาที" />
        <Shadow x={Q.X0} w={170} />
        <Figure pose={pose} look={LOOKS.you} face="sleepy" />
        <Panel color={P.panelT} f={f}>
          <Pill x={70} y={100} w={250} fill={P.mus} color={P.ink} size={34}>ปิดท้าย</Pill>
          <Lines x={70} y={270} size={104} lh={0} lines={["คูลดาวน์"]} f={f} at={14} />
          <Lines x={70} y={380} size={60} lh={0} lines={["ยืดเหยียด"]} f={f} at={24} weight={400} />
          <BigNum x={70} y={600} size={150} fill={P.mus} f={f} at={30}>5 นาที</BigNum>
          <Bullet x={70} y={720} lines={["ค่อย ๆ ลดจังหวะหายใจ"]} f={f} at={44} size={38} />
        </Panel>
      </g>
    );
  }}</Frame>
);

/* ─────────── 9–14 · meals ─────────── */
const DISH = {porridge: Porridge, latte: Latte, lunch: Lunch, dessert: Dessert, dinner: Dinner, milk: Milk};
const MEAL_PANEL: Record<Chef, string> = {dao: P.panelB, sweet: P.panelO, barista: P.panelK};
const CHEF_LOOK: Record<Chef, keyof typeof LOOKS> = {dao: "dao", sweet: "sweet", barista: "barista"};
const CTOP = G - 150;
const DS = {porridge: 1.15, latte: 1.2, lunch: 1.05, dessert: 1.15, dinner: 1.0, milk: 1.3};

export const Meal: React.FC<{i: number; d: number}> = ({i, d}) => (
  <Frame d={d}>{(f) => {
    const m = MEALS[i];
    const Dish = DISH[m.dish];
    const cx = 1060;
    const serve: V = [cx + 215, CTOP - 70];
    const pose = Q.stand(f, cx, {serve, phase: i});
    const dishIn = pop(f, 18, 16);
    const face: Face = f > 70 ? "smile" : "calm";
    return (
      <g>
        <Room wall={i % 2 ? P.wall : P.wall2} variant={i + 1} f={f} kitchen />
        <Shadow x={cx} w={100} />
        <Figure pose={pose} look={LOOKS[CHEF_LOOK[m.chef]]} face={face} />
        <Counter x={900} w={930} top={CTOP} color={i % 2 ? P.panelT : P.teal} />
        <g transform={`translate(0 ${(1 - dishIn) * -160})`} opacity={dishIn}>
          <Dish x={1560} y={CTOP - 18} f={f} s={DS[m.dish]} />
        </g>
        <Panel color={MEAL_PANEL[m.chef]} f={f}>
          <Pill x={70} y={86} w={m.tag.length > 6 ? 260 : 220} fill={P.cream} color={P.ink} size={36}>{m.tag}</Pill>
          <Pill x={m.tag.length > 6 ? 360 : 320} y={86} w={CHEF_NAME[m.chef].length > 6 ? 270 : 220} fill={P.mus} color={P.ink} size={32}>{CHEF_NAME[m.chef]}</Pill>
          <Lines x={70} y={230} size={m.menu[0].length > 18 ? 52 : 62} lh={74} lines={m.menu} f={f} at={12} />
          <Lines x={70} y={230 + m.menu.length * 74 + 14} size={m.detail.length > 36 ? 29 : 34} lh={0} lines={[m.detail]} weight={400} f={f} at={22} />
          <BigNum x={70} y={640} size={170} fill={P.mus} f={f} at={26}>{String(m.kcal)}</BigNum>
          <T x={74 + String(m.kcal).length * 94} y={640} size={48} fill={P.cream} opacity={fadeIn(f, 34)}>kcal</T>
          <BigNum x={70} y={790} size={104} fill={P.cream} f={f} at={34}>{String(m.p)}</BigNum>
          <T x={84 + String(m.p).length * 62} y={790} size={44} fill={P.cream} weight={400} opacity={fadeIn(f, 42)}>g โปรตีน</T>
          {m.note && <Lines x={70} y={900} size={34} lh={0} lines={[m.note]} weight={400} fill={P.gold} f={f} at={52} />}
          <Pill x={70} y={950} w={440} h={52} fill={P.cream} color={P.ink} size={28}>ใบสั่งงาน · เตรียมคืนนี้</Pill>
        </Panel>
      </g>
    );
  }}</Frame>
);

/* ─────────── 15 · mission ─────────── */
export const Mission: React.FC<{d: number}> = ({d}) => (
  <Frame d={d}>{(f) => {
    const arrowK = ip(f, [40, 60], [0, 1]);
    const dis = pop(f, 92, 16);
    const bob = Math.sin(f / 7) * 5;
    const pose = Q.stand(f, 1010, {serve: [1330, 520], phase: 0.4});
    return (
      <g>
        <Room wall={P.wall} variant={0} f={f} />
        {/* gear corner */}
        <g>
          <Mat x={1370} w={470} fill={P.panelT} />
          <Chair x={1430} seat={G - 150} />
          <Kettlebell c={[1700, G - 50 + bob * 0]} s={1.15} />
          <Wheel c={[1790, G - 40]} />
          <Sh fill="none" off={4} sw={3}>{(p) => <path d="M1380 530 Q1630 450 1860 530" {...p} strokeDasharray="14 12" strokeWidth={6} stroke={P.bur} />}</Sh>
          <T x={1625} y={430} size={44} fill={P.bur} anchor="middle" opacity={arrowK}>มุมเดียวกัน</T>
        </g>
        <Shadow x={1010} w={100} />
        <Figure pose={pose} look={LOOKS.you} face="smile" />
        <Clock x={1110} y={190} f={f * 1.2} r={72} />
        <T x={1110} y={316} size={34} fill={P.ink} anchor="middle" opacity={fadeIn(f, 30)}>พัก 60–90 วิ</T>
        {/* note card */}
        <g transform={`translate(0 ${(1 - pop(f, 8, 18)) * -300})`}>
          <Sh fill={P.panelT} off={9} sw={5}>{(p) => <rect x={70} y={70} width={870} height={520} rx={40} {...p} />}</Sh>
          <Pill x={110} y={106} w={330} fill={P.mus} color={P.ink} size={36}>ภารกิจ / โน้ต</Pill>
          <Lines x={110} y={236} size={54} lh={74} lines={["ก่อนเวท A วางเคตเทิลเบล", "เก้าอี้ ลูกกลิ้ง ไว้มุมเดียวกัน"]} f={f} at={18} />
          <Lines x={110} y={414} size={54} lh={74} lines={["+ ตั้งเวลาพัก 60–90 วิ"]} f={f} at={34} fill={P.gold} />
          <Lines x={110} y={500} size={34} lh={0} lines={["ก่อนเริ่ม ทุกอย่างพร้อมในมือ"]} f={f} at={46} weight={400} />
        </g>
        {/* disclaimer */}
        <g transform={`translate(0 ${(1 - dis) * 200})`} opacity={dis}>
          <Sh fill={P.cream} off={7} sw={4}>{(p) => <rect x={70} y={880} width={1780} height={140} rx={34} {...p} />}</Sh>
          <circle cx={150} cy={950} r={42} fill={P.bur} stroke={P.ink} strokeWidth={3} />
          <path d="M150 926 v48 M126 950 h48" stroke={P.cream} strokeWidth={14} strokeLinecap="round" />
          <T x={220} y={938} size={44} fill={P.ink}>ถ้ามีอาการเจ็บกระดูก ข้อ หรือเจ็บผิดปกติ ให้หยุดและปรึกษาแพทย์</T>
          <T x={220} y={992} size={36} weight={400} fill={P.br}>ค่าแคลอรี่เป็นค่าประมาณ</T>
        </g>
      </g>
    );
  }}</Frame>
);

/* ─────────── 16 · end / daily total ─────────── */
export const End: React.FC<{d: number}> = ({d}) => (
  <Frame d={d}>{(f) => {
    const maxK = 640;
    const cols: Record<Chef, string> = {dao: P.bur, sweet: P.rose, barista: P.br};
    const stats: [string, string, string][] = [["2,170", "kcal", "พลังงานรวม"], ["109", "g", "โปรตีน"], ["~1,000", "mg", "แคลเซียม"]];
    return (
      <g>
        <rect width={W} height={H} fill={P.wall2} />
        <circle cx={1500} cy={250} r={190} fill={P.mus} opacity=".35" />
        <Sh fill={P.teal} off={6} sw={4}>{(p) => <path d="M1180 120 q80 -90 190 -40 q-80 6 -124 90 q-40 -30 -66 -50Z" {...p} />}</Sh>
        <rect x={1130} y={G} width={800} height={H - G} fill={P.wood} />
        <T x={120} y={150} size={84} fill={P.panelT}>สรุปทั้งวัน</T>
        <T x={124} y={208} size={38} weight={400} fill={P.br}>พลังงานแต่ละมื้อ (kcal)</T>
        {MEALS.map((m, k) => {
          const bx = 130 + k * 160;
          const h = (m.kcal / maxK) * 340 * ip(f, [14 + k * 7, 40 + k * 7], [0, 1], Easing.out(Easing.back(1.2)));
          return (
            <g key={k}>
              <Sh fill={cols[m.chef]} off={5} sw={3.5}>{(p) => <rect x={bx} y={640 - h} width={118} height={h} rx={10} {...p} />}</Sh>
              <T x={bx + 59} y={640 - h - 16} size={36} fill={P.ink} anchor="middle" opacity={fadeIn(f, 40 + k * 7)}>{m.kcal}</T>
              <T x={bx + 59} y={690} size={28} weight={400} fill={P.ink} anchor="middle">{m.tag}</T>
            </g>
          );
        })}
        <rect x={110} y={642} width={980} height={6} fill={P.ink} />
        <Lineup f={f} xs={[1280, 1440, 1640, 1800]} s={0.58} ids={["you", "dao", "sweet", "barista"]} waveIdx={0} />
        {stats.map(([n, u, l], i) => {
          const k = pop(f, 60 + i * 10, 16);
          return (
            <g key={i} transform={`translate(${110 + i * 590} ${830 + (1 - k) * 260})`}>
              <Sh fill={P.panelT} off={7} sw={4}>{(p) => <rect x={0} y={0} width={540} height={170} rx={34} {...p} />}</Sh>
              <T x={34} y={118} size={92} fill={P.mus}>{n}</T>
              <T x={ux(n)} y={80} size={42} fill={P.cream}>{u}</T>
              <T x={ux(n)} y={128} size={38} weight={400} fill={P.cream}>{l}</T>
            </g>
          );
        })}
      </g>
    );
  }}</Frame>
);
