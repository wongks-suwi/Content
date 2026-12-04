import React from "react";
import {Composition} from "remotion";
import {Film} from "./Film";
import {PlannerMC} from "./planner/PlannerMC";
import {Line, LINE_TOTAL} from "./line/Line";
import {TOTAL as PT} from "./planner/timeline";

export const TOTAL = 1350;
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="CatsYouTube" component={Film} durationInFrames={TOTAL} fps={30} width={1920} height={1080} />
    <Composition id="CatsTikTok" component={Film} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="PlannerMC" component={PlannerMC} durationInFrames={PT} fps={30} width={1920} height={1080} />
    <Composition id="Line" component={Line} durationInFrames={LINE_TOTAL} fps={30} width={1920} height={1080} />
  </>
);
