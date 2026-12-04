import { loadFont } from "@remotion/google-fonts/NotoSansThai";

export const { fontFamily } = loadFont("normal", {
  weights: ["400", "600", "800"],
  subsets: ["thai", "latin"],
});

export const C = {
  cream: "#FFF4EA",
  peach: "#FBDDCB",
  ink: "#2B2326",
  sesame: "#3A3036",
  honey: "#E39A2D",
  honeyLight: "#F6C463",
  rose: "#C2563B",
  mute: "#7A6A66",
  leaf: "#6E9A6A",
};

export const FPS = 30;
export const W = 1080;
export const H = 1920;
