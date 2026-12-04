import { Composition } from "remotion";
import { PuddingVideo, TOTAL_FRAMES } from "./Composition";

export const RemotionRoot: React.FC = () => (
  <Composition id="PuddingVideo" component={PuddingVideo} durationInFrames={TOTAL_FRAMES} fps={30} width={1080} height={1920} />
);
