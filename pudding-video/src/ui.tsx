import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { C, fontFamily } from "./theme";

export const Bg: React.FC<{ tint?: string; children?: React.ReactNode }> = ({ tint = C.cream, children }) => (
  <AbsoluteFill style={{ background: tint, fontFamily, color: C.ink }}>
    <div style={{ position: "absolute", width: 900, height: 900, borderRadius: 450, background: C.peach, opacity: 0.55, left: -300, top: -260 }} />
    <div style={{ position: "absolute", width: 760, height: 760, borderRadius: 380, background: "#F3E3C9", opacity: 0.8, right: -300, bottom: -200 }} />
    {children}
  </AbsoluteFill>
);

// Fades and rises into place; `delay` in frames
export const Reveal: React.FC<{ delay?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ delay = 0, children, style }) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        ...style,
        opacity: interpolate(frame, [delay, delay + 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) }),
        translate: interpolate(frame, [delay, delay + 18], ["0px 40px", "0px 0px"], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) }),
      }}
    >
      {children}
    </div>
  );
};

export const Chip: React.FC<{ children: React.ReactNode; dark?: boolean }> = ({ children, dark }) => (
  <div
    style={{
      fontSize: 46,
      fontWeight: 600,
      padding: "14px 36px",
      borderRadius: 60,
      background: dark ? C.ink : "#FFFFFF",
      color: dark ? C.cream : C.ink,
      boxShadow: "0 6px 20px rgba(80,40,20,0.12)",
      whiteSpace: "nowrap",
    }}
  >
    {children}
  </div>
);
