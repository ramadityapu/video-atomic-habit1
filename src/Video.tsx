import React, {useMemo} from "react";
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {Captions} from "./Captions";
import {Scene3D} from "./Scene3D";
import {FPS, HEIGHT, Shot, WIDTH, Word, planShots, stageAt} from "./shots";

export type Props = {words: Word[]; duration: number};

const BGS = ["#ffd6e0", "#cdeac0", "#bde0fe", "#ffe5b4", "#e0c3fc", "#b8f2e6"];

const ShotView: React.FC<{shot: Shot; idx: number; words: Word[]}> = ({shot, idx, words}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const local = frame / FPS;
  const t = shot.start + local;
  const pop = interpolate(frame, [0, 8], [1.06, 1], {extrapolateRight: "clamp"});
  return (
    <AbsoluteFill style={{transform: `scale(${pop})`}}>
      <ThreeCanvas width={width} height={height} camera={{fov: 42, position: [0, 0, 8], near: 0.1, far: 100}}>
        <Scene3D kind={shot.kind} t={local} stage={stageAt(words, t)} idx={idx} bg={BGS[idx % BGS.length]} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

export const Short: React.FC<Props> = ({words, duration}) => {
  const shots = useMemo(() => planShots(words, duration), [words, duration]);
  const total = Math.ceil(duration * FPS);
  return (
    <AbsoluteFill style={{backgroundColor: "#000"}}>
      <Audio src={staticFile("voice.mp3")} />
      {shots.map((s, i) => {
        const from = Math.round(s.start * FPS);
        const to = i === shots.length - 1 ? total : Math.round(shots[i + 1].start * FPS);
        return (
          <Sequence key={i} from={from} durationInFrames={Math.max(1, to - from)}>
            <ShotView shot={s} idx={i} words={words} />
          </Sequence>
        );
      })}
      <Captions words={words} />
    </AbsoluteFill>
  );
};

export {WIDTH, HEIGHT};
