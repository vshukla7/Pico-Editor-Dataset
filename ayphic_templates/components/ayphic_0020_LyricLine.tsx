import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { z } from "zod";

export const schema = z.object({
  a: z.string().default("गुज़ारिशों पे ग़ौर कीजिए"),
  b: z.string().default("गुज़ारिशों पे ग़ौर कीजिए"),
  total: z.number().default(180),
  color: z.string().default("#221c18"),
  fontSize: z.number().default(52),
  framesPerChar: z.number().default(2.6),
});

const FONT = "'Kalam','Noto Sans Devanagari','Mukta',sans-serif";

function WriteOn({ text, start, dur, color, fontSize, frame }) {
  const p = interpolate(frame, [start, start + dur], [-8, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const mask = `linear-gradient(to right, #000 ${p}%, transparent ${p + 8}%)`;
  return (
    <div style={{ display: "inline-block", whiteSpace: "nowrap" }}>
      <span
        style={{
          display: "inline-block",
          fontFamily: FONT,
          fontWeight: 700,
          fontSize,
          lineHeight: 1.45,
          color,
          textShadow: "0 0 1.5px rgba(20,12,8,0.55)",
          WebkitMaskImage: mask,
          maskImage: mask,
          filter: "url(#lyricInk)",
        }}
      >
        {text}
      </span>
    </div>
  );
}

export default function LyricLine({
  a = "",
  b = "",
  total = 180,
  color = "#221c18",
  fontSize = 52,
  framesPerChar = 2.6,
}) {
  const frame = useCurrentFrame();
  const aStart = 8;
  const aDur = Math.max(30, Math.round(a.length * framesPerChar));
  const bStart = aStart + aDur + 8;
  const bDur = Math.max(30, Math.round(b.length * framesPerChar));
  const opacity = interpolate(frame, [total - 14, total], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ opacity }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Kalam:wght@700&display=swap');`}</style>
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <defs>
          <filter id="lyricInk" x="-5%" y="-10%" width="110%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="7" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="2.2" />
          </filter>
        </defs>
      </svg>
      <div
        style={{
          position: "absolute",
          left: 130,
          top: "50%",
          transform: "translateY(-50%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
        }}
      >
        <WriteOn text={a} start={aStart} dur={aDur} color={color} fontSize={fontSize} frame={frame} />
        <div style={{ marginLeft: 120, marginTop: 14 }}>
          <WriteOn text={b} start={bStart} dur={bDur} color={color} fontSize={fontSize} frame={frame} />
        </div>
      </div>
    </AbsoluteFill>
  );
}
