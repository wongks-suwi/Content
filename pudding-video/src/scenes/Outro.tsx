import { AbsoluteFill } from "remotion";
import { C } from "../theme";
import { DISCLAIMER, TITLE_LINES } from "../data";
import { Bg, Reveal } from "../ui";

export const Outro: React.FC = () => (
  <Bg>
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: "0 80px", gap: 36 }}>
      <Reveal>
        <div style={{ fontSize: 104, fontWeight: 800, textAlign: "center", lineHeight: 1.3 }}>{TITLE_LINES.map((l) => (<div key={l}>{l}</div>))}</div>
      </Reveal>
      <Reveal delay={8}>
        <div style={{ fontSize: 64, fontWeight: 600, color: C.rose }}>260 kcal · โปรตีน 10.5 g</div>
      </Reveal>
      <Reveal delay={16} style={{ marginTop: 40 }}>
        <div style={{ fontSize: 38, color: C.mute, textAlign: "center", lineHeight: 1.5 }}>{DISCLAIMER}</div>
      </Reveal>
    </AbsoluteFill>
  </Bg>
);
