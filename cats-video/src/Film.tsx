import React from "react";
import {AbsoluteFill, Sequence, staticFile} from "remotion";
import {Audio} from "@remotion/media";
import * as A from "./scenes/s1to4";
import * as B from "./scenes/s5to10";

const scenes: [React.FC, number][] = [
  [A.S1, 120], [A.S2, 120], [A.S3, 120], [A.S4, 150],
  [B.S5, 180], [B.S6, 150], [B.S7, 120], [B.S8, 150], [B.S9, 150], [B.S10, 90],
];
export const Film: React.FC = () => {
  let from = 0;
  return (
    <AbsoluteFill style={{background: "#000"}}>
      <Audio src={staticFile("cats-audio.wav")} />
      {scenes.map(([S, d], i) => {
        const el = (<Sequence key={i} from={from} durationInFrames={d}><S /></Sequence>);
        from += d;
        return el;
      })}
    </AbsoluteFill>
  );
};
