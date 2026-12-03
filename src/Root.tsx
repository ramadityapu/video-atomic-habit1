import React from "react";
import {CalculateMetadataFunction, Composition, staticFile} from "remotion";
import {getAudioDurationInSeconds} from "@remotion/media-utils";
import {Props, Short} from "./Video";
import {FPS, HEIGHT, WIDTH, Word} from "./shots";

// Video length = voice-over length (frame-exact), shot cuts and captions come from words.json.
const calculateMetadata: CalculateMetadataFunction<Props> = async () => {
  const duration = await getAudioDurationInSeconds(staticFile("voice.mp3"));
  const res = await fetch(staticFile("words.json"));
  if (!res.ok) throw new Error("public/words.json not found, run `python scripts/align.py` first");
  const words = (await res.json()) as Word[];
  return {durationInFrames: Math.ceil(duration * FPS), props: {words, duration}};
};

export const Root: React.FC = () => (
  <Composition
    id="Short"
    component={Short}
    width={WIDTH}
    height={HEIGHT}
    fps={FPS}
    durationInFrames={FPS * 10}
    defaultProps={{words: [] as Word[], duration: 10}}
    calculateMetadata={calculateMetadata}
  />
);
