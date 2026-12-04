import { AbsoluteFill } from "remotion";
import { Cup } from "../Cup";
import { C } from "../theme";
import { Bg, Reveal } from "../ui";

export const Serve: React.FC = () => (
  <Bg>
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 220 }}>
      <Reveal>
        <div style={{ fontSize: 104, fontWeight: 800, textAlign: "center", lineHeight: 1.3 }}>เสิร์ฟเย็นๆ</div>
      </Reveal>
      <Reveal delay={6} style={{ marginTop: 16 }}>
        <div style={{ fontSize: 50, color: C.mute, textAlign: "center" }}>กล้วย + น้ำผึ้ง + งาดำ</div>
      </Reveal>
      <div style={{ marginTop: 140 }}>
        <Cup at={4} size={760} />
      </div>
    </AbsoluteFill>
  </Bg>
);
