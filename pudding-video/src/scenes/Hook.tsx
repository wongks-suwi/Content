import { AbsoluteFill } from "remotion";
import { Cup } from "../Cup";
import { C } from "../theme";
import { SUB, TITLE_LINES } from "../data";
import { Bg, Reveal } from "../ui";

export const Hook: React.FC = () => (
  <Bg>
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
      <Reveal delay={4}>
        <div style={{ fontSize: 44, fontWeight: 600, letterSpacing: 6, color: C.rose, textAlign: "center" }}>ของหวานง่ายๆ ใน 10 นาที</div>
      </Reveal>
      <Reveal delay={10} style={{ marginTop: 28 }}>
        <div style={{ fontSize: 112, fontWeight: 800, lineHeight: 1.25, textAlign: "center", padding: "0 80px" }}>{TITLE_LINES.map((l) => (<div key={l}>{l}</div>))}</div>
      </Reveal>
      <Reveal delay={20} style={{ marginTop: 20 }}>
        <div style={{ fontSize: 48, color: C.mute, textAlign: "center", padding: "0 100px", lineHeight: 1.5 }}>{SUB}</div>
      </Reveal>
      <div style={{ marginTop: 130 }}>
        <Cup at={8} size={700} />
      </div>
    </AbsoluteFill>
  </Bg>
);
