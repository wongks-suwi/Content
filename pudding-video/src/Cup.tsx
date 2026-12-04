import { Easing, interpolate, useCurrentFrame } from "remotion";
import { C } from "./theme";

// Stylised pudding cup. `at` = frame (inside the scene) where building starts.
export const Cup: React.FC<{ at?: number; size?: number }> = ({ at = 0, size = 560 }) => {
  const frame = useCurrentFrame() - at;
  const ease = Easing.bezier(0.16, 1, 0.3, 1);
  const rise = interpolate(frame, [0, 28], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
  const bananas = interpolate(frame, [26, 50], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
  const honey = interpolate(frame, [48, 92], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.45, 0, 0.55, 1) });
  const seeds = interpolate(frame, [86, 104], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const drips = [
    { x: 130, len: 46 }, { x: 188, len: 78 }, { x: 250, len: 38 }, { x: 306, len: 62 },
  ];
  const seedPts = [[120, 150], [170, 128], [215, 160], [262, 132], [300, 158], [150, 176], [240, 182], [200, 144]];
  return (
    <svg width={size} height={(size * 400) / 420} viewBox="0 0 420 400" style={{ overflow: "visible" }}>
      {/* soft shadow */}
      <ellipse cx="210" cy="372" rx="150" ry="14" fill="#000" opacity="0.10" />
      <defs>
        <clipPath id="glass">
          <path d="M70 90 H350 L322 350 Q320 366 304 366 H116 Q100 366 98 350 Z" />
        </clipPath>
        <linearGradient id="pud" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#3A3036" />
          <stop offset="0.5" stopColor="#52464C" />
          <stop offset="1" stopColor="#332A30" />
        </linearGradient>
      </defs>
      <g clipPath="url(#glass)">
        <rect x="60" y={366 - 276 * rise} width="300" height={276 * rise + 4} fill="url(#pud)" />
        <rect x="60" y={366 - 276 * rise} width="300" height="10" fill="#6A5B62" opacity="0.5" />
      </g>
      {/* bananas */}
      <g opacity={bananas} style={{ translate: `0px ${(1 - bananas) * -30}px` }}>
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <ellipse cx={120 + i * 56} cy={96 - (i % 2) * 8} rx="34" ry="13" fill="#F6E3A1" stroke="#E4C877" strokeWidth="4" />
            <ellipse cx={120 + i * 56} cy={96 - (i % 2) * 8} rx="12" ry="4" fill="#E9CF86" />
          </g>
        ))}
      </g>
      {/* honey */}
      <g opacity={Math.min(1, honey * 3)}>
        <path d="M82 104 Q210 80 338 104 L338 112 Q210 92 82 112 Z" fill={C.honey} transform={`translate(0 ${(1 - honey) * -10})`} />
        {drips.map((d, i) => (
          <g key={i}>
            <rect x={d.x} y="104" width="14" height={d.len * honey} rx="7" fill={C.honey} />
            <ellipse cx={d.x + 7} cy={104 + d.len * honey} rx="9" ry="10" fill={C.honeyLight} opacity={honey > 0.9 ? 1 : 0} />
          </g>
        ))}
      </g>
      {/* sesame */}
      <g opacity={seeds}>
        {seedPts.map(([x, y], i) => (
          <ellipse key={i} cx={x} cy={y - 40 + 0} rx="5" ry="3" fill="#1C1518" transform={`rotate(${i * 37} ${x} ${y - 40})`} />
        ))}
      </g>
      {/* glass outline + highlight */}
      <path d="M70 90 H350 L322 350 Q320 366 304 366 H116 Q100 366 98 350 Z" fill="none" stroke="#FFFFFF" strokeOpacity="0.75" strokeWidth="6" />
      <path d="M96 118 L112 330" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="7" strokeLinecap="round" />
    </svg>
  );
};
