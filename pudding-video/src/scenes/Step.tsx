import { AbsoluteFill } from "remotion";
import { C } from "../theme";
import { STEPS } from "../data";
import { Bg, Chip, Reveal } from "../ui";

export const Step: React.FC<{ index: number }> = ({ index }) => {
  const s = STEPS[index];
  return (
    <Bg>
      <AbsoluteFill style={{ padding: "200px 80px 0" }}>
        <div style={{ display: "flex", gap: 16 }}>
          {STEPS.map((_, i) => (
            <div key={i} style={{ flex: 1, height: 14, borderRadius: 7, background: i <= index ? C.rose : "rgba(43,35,38,0.15)" }} />
          ))}
        </div>
        <Reveal delay={4} style={{ marginTop: 200 }}>
          <div style={{ fontSize: 380, fontWeight: 800, lineHeight: 1, color: C.rose, opacity: 0.9 }}>{index + 1}</div>
        </Reveal>
        <Reveal delay={10} style={{ marginTop: 10 }}>
          <div style={{ fontSize: 120, fontWeight: 800, lineHeight: 1.25 }}>{s.head}</div>
        </Reveal>
        <Reveal delay={18} style={{ marginTop: 36 }}>
          <div style={{ fontSize: 58, lineHeight: 1.55, fontWeight: 400 }}>{s.body}</div>
        </Reveal>
        <Reveal delay={30} style={{ marginTop: 48 }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 20 }}>
            {s.chips.map((c) => (
              <Chip key={c}>{c}</Chip>
            ))}
          </div>
        </Reveal>
        {s.hint ? (
          <Reveal delay={40} style={{ marginTop: 44 }}>
            <div style={{ fontSize: 46, fontWeight: 600, color: C.rose, background: "#FDE9DF", padding: "20px 34px", borderRadius: 28 }}>{s.hint}</div>
          </Reveal>
        ) : null}
      </AbsoluteFill>
    </Bg>
  );
};
