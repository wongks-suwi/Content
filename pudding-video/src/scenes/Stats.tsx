import { AbsoluteFill } from "remotion";
import { C } from "../theme";
import { STATS } from "../data";
import { Bg, Reveal } from "../ui";

export const Stats: React.FC = () => (
  <Bg>
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 48, padding: "0 80px" }}>
      <Reveal>
        <div style={{ fontSize: 56, fontWeight: 600, color: C.mute }}>ต่อ 1 ถ้วย (~150 g)</div>
      </Reveal>
      {STATS.map((s, i) => (
        <Reveal key={s.unit} delay={10 + i * 12} style={{ width: "100%" }}>
          <div style={{ background: "#fff", borderRadius: 48, padding: "44px 60px", boxShadow: "0 12px 40px rgba(80,40,20,0.12)", display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
            <div style={{ fontSize: 128, fontWeight: 800, color: C.rose }}>{s.value}</div>
            <div style={{ fontSize: 54, fontWeight: 600 }}>{s.unit}</div>
          </div>
        </Reveal>
      ))}
    </AbsoluteFill>
  </Bg>
);
