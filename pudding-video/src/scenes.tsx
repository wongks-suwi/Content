import React from "react";
import { Cam, Html, Pop, Scene, Stream, Wipe, clamp, eio, eo, prog, useT, INK } from "./anim";
import * as A from "./art";
import { Clock, Fall, PuddingCup, Steam } from "./parts";

type P = { d: number };
const BG = () => <Html s={A.bg()} />;

// 1 — hero: cup builds itself, honey ribbon, slices
export const S1: React.FC<P> = ({ d }) => {
  const t = useT();
  const fill = 0.92 * eo(prog(t, 0.3, 0.95));
  const slices = [0.8, 0.95, 1.1, 1.25].map((a) => prog(t, a, a + 0.3));
  const honey = prog(t, 1.45, 2.3);
  const top = 330 + 278 * 0.08;
  return (
    <Scene d={d}><BG />
      <Cam d={d} z0={1.0} z1={1.1} cx={270} cy={420}>
        <Wipe at={0.05} dur={0.5} dir="right"><Html s={A.table(622)} /></Wipe>
        <Wipe at={0.2} dur={0.4}><Html s={A.shadow(270, 626, 170)} /></Wipe>
        {t > 0.1 && <PuddingCup fill={fill} slices={slices} honey={honey} sesame={prog(t, 1.9, 2.3)} />}
        <Stream d={`M270 70 Q276 200 270 ${top + 2}`} w={14} color="#e39a2d" head={eo(prog(t, 1.0, 1.45))} tail={eo(prog(t, 1.5, 1.95))} />
        <Pop at={2.3} cx={70} cy={250} dur={0.4}><Html s={A.sparkle(70, 250, 1.3)} /></Pop>
        <Pop at={2.4} cx={460} cy={230} dur={0.4}><Html s={A.sparkle(460, 230, 1)} /></Pop>
      </Cam>
    </Scene>
  );
};

// 2 — ingredients land on the table one by one
export const S2: React.FC<P> = ({ d }) => {
  const items: { at: number; x: number; y: number; svg: string; sh: number; sc?: number }[] = [
    { at: 0.5, x: 150, y: 190, svg: A.tofu, sh: 85, sc: 1.1 },
    { at: 1.2, x: 395, y: 190, svg: A.carton, sh: 70, sc: 1.1 },
    { at: 1.9, x: 150, y: 420, svg: A.seedBowl, sh: 75, sc: 1.1 },
    { at: 2.6, x: 395, y: 420, svg: A.gelBox, sh: 58, sc: 1.1 },
    { at: 3.3, x: 395, y: 660, svg: A.banana(0, 0, -10, 1.3), sh: 90 },
    { at: 4.0, x: 150, y: 680, svg: A.honeyJar, sh: 62, sc: 1.1 },
  ];
  return (
    <Scene d={d}><BG />
      <Cam d={d} z0={1.0} z1={1.04}>
        <Html s={A.table(300)} />
        {items.map((it, i) => (
          <Pop key={i} at={it.at} cx={it.x} cy={it.y} rise={-70} dur={0.45}>
            <Html s={A.shadow(it.x, it.y + (i === 4 ? 40 : 66), it.sh * 1.1)} />
            <g transform={`translate(${it.x} ${it.y}) scale(${it.sc ?? 1})`}><Html s={it.svg} /></g>
          </Pop>
        ))}
      </Cam>
    </Scene>
  );
};

// 3 — sprinkle gelatin on milk, five-minute clock
export const S3: React.FC<P> = ({ d }) => {
  const t = useT();
  const sp = eio(prog(t, 0.3, 0.7)); const sx = 330 + (1 - sp) * 150, sy = 330 - (1 - sp) * 120; const rot = 28 + Math.sin(t * 14) * (t > 0.6 && t < 1.8 ? 6 : 0);
  return (
    <Scene d={d}><BG />
      <Cam d={d} z0={1.0} z1={1.06} cx={270} cy={560}>
        <Wipe at={0.0} dur={0.4} dir="right"><Html s={A.table(560)} /></Wipe>
        <Html s={A.shadow(270, 700, 190)} />
        <Wipe at={0.15} dur={0.45}>
          <Html s={`<g filter="url(#rough)"><path d="M90 560 H450 Q440 700 360 720 H180 Q100 700 90 560Z" fill="#fff" stroke="${INK}" stroke-width="4"/><ellipse cx="270" cy="560" rx="180" ry="38" fill="#fff8ee" stroke="${INK}" stroke-width="4"/><ellipse cx="270" cy="562" rx="156" ry="30" fill="#fdf6e8"/></g>`} />
        </Wipe>
        <g opacity={prog(t, 1.0, 2.0)}>{Array.from({ length: 30 }, (_, i) => <circle key={i} cx={205 + ((i * 37) % 130)} cy={553 + ((i * 23) % 28)} r={3} fill="#f0e0b8" />)}</g>
        {t > 0.3 && <g transform={`translate(${sx} ${sy}) rotate(${rot})`}><Html s={A.spoon(0, 0)} /></g>}
        <Fall n={34} a={0.6} b={1.8} x0={330} x1={350} y0={395} y1={560} r={3} color="#e3c88e" seed={3} fall={0.35} />
        <Clock x={120} y={170} hand={prog(t, 2.0, 2.8) * 330} at={1.8} />
      </Cam>
    </Scene>
  );
};

// 4 — blend tofu, milk and sesame
export const S4: React.FC<P> = ({ d }) => {
  const t = useT();
  const jar = "M150 250 H390 L360 600 H180Z";
  const level = eo(prog(t, 0.7, 1.4)); const blend = prog(t, 1.3, 2.8) > 0 && prog(t, 1.3, 2.8) < 1;
  const shake = blend ? Math.sin(t * 60) * 2 : 0;
  const swirl = (t - 1.3) * 80;
  const cube = prog(t, 0.5, 0.9);
  return (
    <Scene d={d}><BG />
      <Cam d={d} z0={1.0} z1={1.07} cx={270} cy={430}>
        <Html s={A.table(740)} /><Html s={A.shadow(270, 745, 150)} />
        <g style={{ translate: `${shake}px 0px` }}>
          <Wipe at={0.15} dur={0.5}>
            <Html s={`<g filter="url(#rough)"><rect x="170" y="600" width="200" height="120" rx="20" fill="#e8dcd0" stroke="${INK}" stroke-width="4"/><circle cx="270" cy="660" r="22" fill="#c2563b" stroke="${INK}" stroke-width="4"/></g>`} />
          </Wipe>
          <clipPath id="jarclip"><path d={jar} /></clipPath>
          <g clipPath="url(#jarclip)"><rect x="140" y={600 - 330 * level} width="260" height={340} fill="#8d8186" filter="url(#wash)" />
            {blend && [0, 1, 2].map((i) => <path key={i} d={`M170 ${430 + i * 55} q${55 + Math.sin(swirl / 10 + i) * 30} ${30} 200 0`} {...{ fill: "none", stroke: "#d8cfd2", strokeWidth: 6, strokeLinecap: "round" as const }} />)}
            {t > 1.0 && <Html s={A.seeds(14, 190, 440, 160, 120, 6, "#1c1518")} />}
          </g>
          <Wipe at={0.2} dur={0.5}><Html s={`<g filter="url(#rough)"><path d="${jar}" fill="#fff" fill-opacity=".25" stroke="${INK}" stroke-width="4"/></g>`} /></Wipe>
          <Wipe at={0.3} dur={0.4}><Html s={`<g filter="url(#rough)"><rect x="190" y="215" width="160" height="40" rx="10" fill="#d8d2cc" stroke="${INK}" stroke-width="4"/></g>`} /></Wipe>
        </g>
        {cube > 0 && cube < 1 && <g transform={`translate(${270} ${60 + 330 * cube * cube}) rotate(${cube * 200})`}><rect x="-26" y="-26" width="52" height="52" rx="8" fill="#fbf4e4" stroke={INK} strokeWidth="4" /></g>}
        <Stream d="M440 140 Q380 240 300 330" w={16} color="#fff" head={eo(prog(t, 0.6, 0.85))} tail={eo(prog(t, 0.85, 1.05))} op={0.95} />
        <Fall n={16} a={1.0} b={1.3} x0={240} x1={310} y0={150} y1={330} r={3} color="#1c1518" seed={5} fall={0.3} ellipse />
        <Pop at={2.4} cx={90} cy={420} dur={0.3}><Html s={`<g ${A.ln('stroke-width="3"')}><path d="M60 360 q-26 40 0 80 M30 340 q-44 60 0 120"/></g>`} /></Pop>
        <Pop at={2.4} cx={480} cy={420} dur={0.3}><Html s={`<g ${A.ln('stroke-width="3"')}><path d="M480 360 q26 40 0 80 M510 340 q44 60 0 120"/></g>`} /></Pop>
      </Cam>
    </Scene>
  );
};

// 5 — microwave warms the bowl, steam, ding, stir
export const S5: React.FC<P> = ({ d }) => {
  const t = useT();
  const glow = t > 0.7 && t < 2.3 ? 0.5 + 0.5 * Math.sin(t * 8) : 0;
  const bowlX = 215 - (1 - eo(prog(t, 0.45, 0.9))) * 160;
  const stir = t > 2.4 ? t * 12 : 0;
  return (
    <Scene d={d}><BG />
      <Cam d={d} z0={1.0} z1={1.07} cx={270} cy={420}>
        <Html s={A.table(760)} />
        <Wipe at={0.1} dur={0.5}>
          <Html s={`<g filter="url(#rough)"><rect x="50" y="260" width="440" height="330" rx="26" fill="#e8e2da" stroke="${INK}" stroke-width="4"/><rect x="80" y="290" width="270" height="270" rx="16" fill="#fff6d6" stroke="${INK}" stroke-width="4"/><rect x="372" y="290" width="92" height="270" rx="12" fill="#cfc6bb" stroke="${INK}" stroke-width="3"/><circle cx="418" cy="350" r="26" fill="#fff" stroke="${INK}" stroke-width="3"/><rect x="388" y="420" width="62" height="34" rx="6" fill="#2b2326"/></g>`} />
        </Wipe>
        <rect x="80" y="290" width="270" height="270" rx="16" fill="#ffd36b" opacity={glow * 0.35} />
        <Html s={`<g filter="url(#rough)" transform="translate(${bowlX - 215} 0)"><path d="M120 470 h190 q-6 60 -50 70 h-90 q-44 -10 -50 -70Z" fill="#fff" stroke="${INK}" stroke-width="4"/><ellipse cx="215" cy="470" rx="95" ry="16" fill="#fdf1d8" stroke="${INK}" stroke-width="3"/></g>`} />
        {t > 2.4 && <g transform={`translate(${215 + Math.cos(stir) * 26} ${470 + Math.sin(stir) * 5})`}><Html s={`<g filter="url(#rough)"><path d="M0 0 L40 -90" ${A.ln('stroke-width="8"')}/><ellipse cx="0" cy="2" rx="9" ry="13" fill="#d8d2cc" stroke="${INK}" stroke-width="3"/></g>`} /></g>}
        <Steam x={170} y={455} from={0.9} to={2.9} />
        <Clock x={130} y={150} hand={prog(t, 0.7, 2.3) * 250} at={0.7} />
        {t > 2.3 && t < 2.6 && <Html s={A.sparkle(418, 354, 1.2)} />}
        <Pop at={2.3} cx={418} cy={470} dur={0.3}><circle cx="418" cy="500" r="12" fill="#6e9a6a" stroke={INK} strokeWidth="3" /></Pop>
      </Cam>
    </Scene>
  );
};

// 6 — pour into the cup
export const S6: React.FC<P> = ({ d }) => {
  const t = useT();
  const tilt = 35 * eio(prog(t, 0.4, 0.9)) * (1 - eio(prog(t, 1.85, 2.15)));
  const slideIn = (1 - eo(prog(t, 0.15, 0.55))) * 140;
  const lvl = 0.15 + 0.42 * eo(prog(t, 0.55, 1.8));
  const rip = prog(t, 1.8, 2.2);
  return (
    <Scene d={d}><BG />
      <Cam d={d} z0={1.0} z1={1.07} cx={270} cy={520}>
        <Html s={A.table(720)} /><Html s={A.shadow(270, 725, 160)} />
        <Wipe at={0.1} dur={0.4}><Html s={A.glass(125, 420, 1, lvl)} /></Wipe>
        <g transform={`translate(${353 + slideIn} 206) rotate(${-tilt} 80 140)`} opacity={clamp(prog(t, 0.1, 0.3) * 3)}>
          <Html s={`<g filter="url(#rough)"><path d="M0 40 H170 L150 240 Q148 262 130 262 H40 Q22 262 20 240Z" fill="#fff" fill-opacity=".85" stroke="${INK}" stroke-width="4"/><path d="M0 40 q-16 -4 -24 12" ${A.ln()}/><path d="M165 70 q34 -4 34 36 q0 30 -26 34" ${A.ln()}/><rect x="2" y="130" width="166" height="110" fill="#8d8186" fill-opacity=".55" transform="translate(0 ${-0})" clip-path="none"/></g>`} />
        </g>
        <Stream d="M306 318 Q298 380 272 438" w={14} color="#8d8186" head={eo(prog(t, 0.6, 0.8))} tail={eo(prog(t, 1.75, 2.0))} />
        {t > 0.6 && t < 2.2 && <ellipse cx="272" cy={420 + 278 * (1 - lvl)} rx={30 + Math.sin(t * 14) * 8} ry="5" fill="none" stroke="#c7bfc4" strokeWidth="4" />}
        {rip > 0 && [0, 1].map((i) => <ellipse key={i} cx="265" cy={420 + 278 * (1 - lvl) + 2} rx={20 + rip * 60 - i * 20} ry={4 + rip * 5} fill="none" stroke="#c7bfc4" strokeWidth="4" opacity={1 - rip} />)}
      </Cam>
    </Scene>
  );
};

// 7 — fridge: door opens, cups slide in, door closes, day to night
export const S7: React.FC<P> = ({ d }) => {
  const t = useT();
  const open = eio(prog(t, 0.4, 0.9)) * (1 - eio(prog(t, 1.7, 2.2)));
  const freeX = 110 + (500 - 110) * open, fTop = 120 + 30 * open, fBot = 760 - 20 * open;
  const slide = (a: number) => (1 - eo(prog(t, a, a + 0.4))) * 180;
  const spin = prog(t, 1.95, 2.9);
  return (
    <Scene d={d}>
      <rect width="540" height="960" fill="#eef5fb" /><ellipse cx="470" cy="860" rx="230" ry="190" fill="#e0ebf4" filter="url(#wash)" />
      <Cam d={d} z0={1.0} z1={1.06} cx={290} cy={440}>
        <Wipe at={0.1} dur={0.5}>
          <Html s={`<g filter="url(#rough)"><rect x="110" y="120" width="320" height="640" rx="24" fill="#f6f9fc" stroke="${INK}" stroke-width="4"/><rect x="130" y="145" width="280" height="590" rx="14" fill="#dbeaf5" stroke="${INK}" stroke-width="3"/><path d="M130 330 H410 M130 520 H410" ${A.ln('stroke-width="5"')}/></g>`} />
        </Wipe>
        <g clipPath="url(#fin)"><clipPath id="fin"><rect x="132" y="147" width="276" height="586" /></clipPath>
          <g style={{ translate: `${slide(0.9)}px 0px` }} opacity={prog(t, 0.9, 1.0)}><Html s={A.glass(190, 380, 0.46, 0.92)} /></g>
          <g style={{ translate: `${slide(1.2)}px 0px` }} opacity={prog(t, 1.2, 1.3)}><Html s={A.glass(270, 570, 0.46, 0.92)} /></g>
          <Html s={`<g filter="url(#rough)"><rect x="170" y="228" width="60" height="100" rx="8" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="350" cy="260" r="26" fill="#f4d35e" stroke="${INK}" stroke-width="3"/></g>`} />
        </g>
        <path d={`M430 120 L${freeX} ${fTop} L${freeX} ${fBot} L430 760Z`} fill="#e6eef5" stroke={INK} strokeWidth="4" strokeLinejoin="round" opacity={prog(t, 0.2, 0.4)} filter="url(#rough)" />
        {open < 0.05 && t > 0.3 && <rect x="115" y="400" width="12" height="100" rx="6" fill="#b9c7d3" />}
        {[[90, 200], [60, 450], [450, 70], [470, 560]].map(([x, y], i) => <g key={i} opacity={t > 1.0 && t < 2.3 ? 0.5 + 0.5 * Math.sin(t * 10 + i * 2) : 0}><Html s={A.snow(x, y, 1)} /></g>)}
        {spin > 0 && (
          <g opacity={clamp(spin * 6) * (1 - prog(t, 2.8, 3.0))}>
            <circle cx="270" cy="430" r="150" fill="#eef5fb" opacity=".92" />
            <g transform={`translate(270 430) scale(2.6)`}><Html s={A.clockFace(spin * 720)} /></g>
            <g opacity={prog(t, 2.5, 2.8)}><path d="M390 300 a34 34 0 1 0 28 -40 a26 26 0 0 1 -28 40Z" fill="#f6d97a" stroke={INK} strokeWidth="3.5" /></g>
          </g>
        )}
      </Cam>
    </Scene>
  );
};

// 8 — banana slices dropped on the pudding one by one
export const S8: React.FC<P> = ({ d }) => {
  const t = useT();
  const slices = [0.6, 0.9, 1.2, 1.5, 1.8].map((a) => prog(t, a, a + 0.35));
  return (
    <Scene d={d}><BG />
      <Cam d={d} z0={1.0} z1={1.08} cx={270} cy={450}>
        <Html s={A.table(668)} /><Html s={A.shadow(270, 672, 170)} />
        <Pop at={0.1} cx={270} cy={530} dur={0.4}><PuddingCup x={130} y={390} fill={0.92} slices={slices} /></Pop>
      </Cam>
    </Scene>
  );
};

// 9 — honey from the dipper, then sesame
export const S9: React.FC<P> = ({ d }) => {
  const t = useT();
  const dip = eo(prog(t, 0.3, 0.75));
  const top = 340 + 278 * 0.08;
  const honey = prog(t, 0.9, 1.8);
  return (
    <Scene d={d}><BG />
      <Cam d={d} z0={1.0} z1={1.07} cx={270} cy={420}>
        <Html s={A.table(632)} /><Html s={A.shadow(270, 636, 170)} />
        <PuddingCup x={130} y={340} fill={0.92} slices={[1, 1, 1, 1]} honey={honey} />
        <g style={{ translate: `0px ${-(1 - dip) * 200}px` }} opacity={clamp(dip * 3)}>
          <Html s={`<g filter="url(#rough)" transform="translate(250 90) rotate(-12)"><path d="M0 0 v70" ${A.ln('stroke-width="9"')}/><circle cx="0" cy="92" r="26" fill="#e8a838" stroke="${INK}" stroke-width="4"/><path d="M-20 80 h40 M-22 96 h44 M-18 110 h36" ${A.ln('stroke-width="3"')}/></g>`} />
        </g>
        <Stream d={`M262 ${190} Q270 280 270 ${top + 4}`} w={16} color="#e39a2d" head={eo(prog(t, 0.55, 1.0))} tail={eo(prog(t, 1.2, 1.7))} />
        <Fall n={22} a={1.7} b={2.3} x0={175} x1={380} y0={200} y1={top + 2} r={3} color="#2a2025" stay seed={11} fall={0.35} ellipse />
      </Cam>
    </Scene>
  );
};

// 10 — final hero: plate, spoon, sparkle
export const S10: React.FC<P> = ({ d }) => {
  const t = useT();
  const sp = eo(prog(t, 0.8, 1.2));
  return (
    <Scene d={d} fadeOut={0.6}><BG />
      <Cam d={d} z0={1.12} z1={1.0} cx={270} cy={420}>
        <Html s={A.table(640)} /><Html s={A.shadow(270, 690, 210)} />
        <Pop at={0.1} cx={270} cy={648} dur={0.4}><Html s={`<g filter="url(#rough)"><ellipse cx="270" cy="648" rx="210" ry="34" fill="#fff" stroke="${INK}" stroke-width="4"/><ellipse cx="270" cy="642" rx="150" ry="20" fill="#f3ece2"/></g>`} /></Pop>
        <Pop at={0.2} cx={270} cy={480} dur={0.5}><PuddingCup x={130} y={360} fill={0.92} slices={[1, 1, 1, 1]} honey={1} sesame={1} /></Pop>
        <g style={{ translate: `${(1 - sp) * 200}px ${-(1 - sp) * 40}px` }} opacity={clamp(sp * 3)}>
          <Html s={`<g filter="url(#rough)" transform="translate(420 610) rotate(-64)"><path d="M0 0 v120" ${A.ln('stroke-width="9"')}/><ellipse cx="0" cy="-8" rx="20" ry="28" fill="#d8d2cc" stroke="${INK}" stroke-width="4"/></g>`} />
        </g>
        {[[70, 250, 1.4, 1.5], [450, 210, 1.0, 1.7], [60, 330, 0.8, 1.9], [480, 320, 1.2, 2.1]].map(([x, y, s, a], i) => (
          <Pop key={i} at={a as number} cx={x as number} cy={y as number} dur={0.4}><g opacity={0.6 + 0.4 * Math.sin(t * 6 + i)}><Html s={A.sparkle(x as number, y as number, s as number)} /></g></Pop>
        ))}
      </Cam>
    </Scene>
  );
};
