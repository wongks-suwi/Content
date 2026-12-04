import React from "react";
import {AbsoluteFill, Sequence, staticFile} from "remotion";
import {Audio} from "@remotion/media";
import {SCENES} from "./timeline";
import {Cool, End, Exercise, Meal, Mission, Title, Warm} from "./scenes";

const render = (id: string, d: number) => {
  if (id === "title") return <Title d={d} />;
  if (id === "warm") return <Warm d={d} />;
  if (id.startsWith("ex")) return <Exercise i={Number(id.slice(2)) - 1} d={d} />;
  if (id === "cool") return <Cool d={d} />;
  if (id.startsWith("m") && id !== "mission") return <Meal i={Number(id.slice(1)) - 1} d={d} />;
  if (id === "mission") return <Mission d={d} />;
  return <End d={d} />;
};

export const PlannerMC: React.FC<{audio?: boolean}> = ({audio = true}) => {
  let from = 0;
  return (
    <AbsoluteFill style={{background: "#000"}}>
      {audio && <Audio src={staticFile("planner-mc.wav")} />}
      {SCENES.map((s) => {
        const el = <Sequence key={s.id} from={from} durationInFrames={s.d}>{render(s.id, s.d)}</Sequence>;
        from += s.d;
        return el;
      })}
    </AbsoluteFill>
  );
};
