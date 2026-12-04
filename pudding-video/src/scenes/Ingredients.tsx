import { AbsoluteFill } from "remotion";
import { C } from "../theme";
import { INGREDIENTS } from "../data";
import { Bg, Reveal } from "../ui";

export const Ingredients: React.FC = () => (
  <Bg>
    <AbsoluteFill style={{ padding: "170px 80px 0" }}>
      <Reveal>
        <div style={{ fontSize: 96, fontWeight: 800 }}>วัตถุดิบ</div>
        <div style={{ fontSize: 44, color: C.mute, marginTop: 6 }}>1 ถ้วย</div>
      </Reveal>
      <div style={{ marginTop: 40, display: "flex", flexDirection: "column", gap: 20 }}>
        {INGREDIENTS.map((it, i) => (
          <Reveal key={it.name} delay={14 + i * 12}>
            <div style={{ background: "#fff", borderRadius: 32, padding: "26px 40px", display: "flex", alignItems: "center", justifyContent: "space-between", boxShadow: "0 8px 24px rgba(80,40,20,0.10)" }}>
              <div>
                <div style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.3 }}>{it.name}</div>
                <div style={{ fontSize: 36, color: C.mute }}>{it.note}</div>
              </div>
              <div style={{ fontSize: 64, fontWeight: 800, color: C.rose, whiteSpace: "nowrap", marginLeft: 24 }}>{it.qty}</div>
            </div>
          </Reveal>
        ))}
      </div>
    </AbsoluteFill>
  </Bg>
);
