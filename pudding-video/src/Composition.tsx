import { Series } from "remotion";
import { FPS } from "./theme";
import { Hook } from "./scenes/Hook";
import { Stats } from "./scenes/Stats";
import { Ingredients } from "./scenes/Ingredients";
import { Step } from "./scenes/Step";
import { Serve } from "./scenes/Serve";
import { Tips } from "./scenes/Tips";
import { Outro } from "./scenes/Outro";

const s = (sec: number) => Math.round(sec * FPS);

export const PuddingVideo: React.FC = () => (
  <Series>
    <Series.Sequence name="Hook" durationInFrames={s(4.5)}><Hook /></Series.Sequence>
    <Series.Sequence name="Stats" durationInFrames={s(3.5)}><Stats /></Series.Sequence>
    <Series.Sequence name="Ingredients" durationInFrames={s(8)}><Ingredients /></Series.Sequence>
    {[0, 1, 2, 3, 4].map((i) => (
      <Series.Sequence key={i} name={`Step ${i + 1}`} durationInFrames={s(4)}><Step index={i} /></Series.Sequence>
    ))}
    <Series.Sequence name="Serve" durationInFrames={s(4.5)}><Serve /></Series.Sequence>
    <Series.Sequence name="Tips" durationInFrames={s(4.5)}><Tips /></Series.Sequence>
    <Series.Sequence name="Outro" durationInFrames={s(3)}><Outro /></Series.Sequence>
  </Series>
);

// 4.5+3.5+8+20+4.5+4.5+3 = 48 s
export const TOTAL_FRAMES = s(48);
