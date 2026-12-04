import { Series } from "remotion";
import timeline from "./timeline.json";
import { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10 } from "./scenes";

const SC = [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10];
const FPS = timeline.fps;
export const TOTAL_FRAMES = Math.round(timeline.total * FPS);

export const PuddingVideo: React.FC = () => (
  <Series>
    {timeline.scenes.map((s, i) => {
      const Sc = SC[i];
      return (<Series.Sequence key={s.id} name={s.id} durationInFrames={Math.round(s.dur * FPS)}><Sc d={s.dur} /></Series.Sequence>);
    })}
  </Series>
);
