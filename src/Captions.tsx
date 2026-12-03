import React, {useMemo} from "react";
import {interpolate, useCurrentFrame, useVideoConfig} from "remotion";
import {loadFont} from "@remotion/google-fonts/Poppins";
import {MAX_CAPTION_WORDS, Word} from "./shots";

const {fontFamily} = loadFont("normal", {weights: ["800"], subsets: ["latin"]});

type Chunk = {words: Word[]; start: number; end: number};

const clean = (s: string) => s.replace(/['"“”‘’]/g, "").replace(/[,.:;]+$/g, "");

function makeChunks(words: Word[]): Chunk[] {
  const chunks: Chunk[] = [];
  let cur: Word[] = [];
  const flush = () => {
    if (cur.length) chunks.push({words: cur, start: cur[0].start, end: cur[cur.length - 1].end});
    cur = [];
  };
  words.forEach((w, i) => {
    cur.push(w);
    const next = words[i + 1];
    const endsPhrase = /[,.?!:;]['"’”]*$/.test(w.text);
    const gap = next ? next.start - w.end > 0.5 : true;
    if (cur.length >= MAX_CAPTION_WORDS || endsPhrase || gap) flush();
  });
  flush();
  // keep each chunk on screen until the next begins (if the gap is short)
  chunks.forEach((c, i) => {
    const next = chunks[i + 1];
    c.end = next && next.start - c.end < 0.4 ? next.start : c.end + 0.15;
  });
  return chunks;
}

export const Captions: React.FC<{words: Word[]}> = ({words}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const chunks = useMemo(() => makeChunks(words), [words]);
  const c = chunks.find((x) => t >= x.start && t < x.end);
  if (!c) return null;

  const text = c.words.map((w) => clean(w.text)).join(" ");
  const fontSize = Math.min(120, 940 / (text.length * 0.66));
  const pop = interpolate((t - c.start) * fps, [0, 4], [0.85, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 430, // stays above the Shorts UI (buttons + title area)
        display: "flex",
        justifyContent: "center",
        transform: `scale(${pop})`,
      }}
    >
      <div
        style={{
          fontFamily,
          fontWeight: 800,
          fontSize,
          textTransform: "uppercase",
          whiteSpace: "nowrap",
          letterSpacing: 1,
          WebkitTextStroke: `${Math.round(fontSize * 0.14)}px #120a1a`,
          paintOrder: "stroke fill",
          textShadow: "0 8px 0 rgba(18,10,26,0.35)",
        }}
      >
        {c.words.map((w, i) => (
          <span key={i} style={{color: t >= w.start ? "#ffe14d" : "#ffffff", marginRight: i < c.words.length - 1 ? "0.28em" : 0}}>
            {clean(w.text)}
          </span>
        ))}
      </div>
    </div>
  );
};
