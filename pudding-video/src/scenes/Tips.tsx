import { AbsoluteFill } from "remotion";
import { C } from "../theme";
import { TIPS } from "../data";
import { Bg, Reveal } from "../ui";

export const Tips: React.FC = () => (
  <Bg>
    <AbsoluteFill style={{ padding: "230px 80px 0" }}>
      <Reveal>
        <div style={{ fontSize: 104, fontWeight: 800 }}>ทริกเล็กๆ</div>
      </Reveal>
      <div style={{ marginTop: 70, display: "flex", flexDirection: "column", gap: 44 }}>
        {TIPS.map((t, i) => (
          <Reveal key={t.head} delay={14 + i * 22}>
            <div style={{ background: "#fff", borderRadius: 44, padding: "50px 56px", boxShadow: "0 12px 40px rgba(80,40,20,0.12)", borderLeft: `18px solid ${C.honey}` }}>
              <div style={{ fontSize: 66, fontWeight: 800, color: C.rose }}>{t.head}</div>
              <div style={{ fontSize: 52, lineHeight: 1.55, marginTop: 14 }}>{t.body}</div>
            </div>
          </Reveal>
        ))}
      </div>
    </AbsoluteFill>
  </Bg>
);
