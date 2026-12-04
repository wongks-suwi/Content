import { Composition } from "remotion";
import { PuddingVideo, TOTAL_FRAMES } from "./Composition";
import { FPS, H, W } from "./theme";

export const RemotionRoot: React.FC = () => (
  <Composition id="PuddingVideo" component={PuddingVideo} durationInFrames={TOTAL_FRAMES} fps={FPS} width={W} height={H} />
);
