import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { z } from "zod";

export const schema = z.object({
  stepEvery: z.number().default(36),
  visibleSteps: z.number().default(9),
  color: z.string().default("#1a1613"),
  centerX: z.number().default(1580),
});

function Foot({ left, color }) {
  return (
    <svg
      width="48"
      height="104"
      viewBox="0 0 40 90"
      style={{ transform: left ? "scaleX(-1)" : "none", overflow: "visible" }}
    >
      <g fill={color} filter="url(#inkRough)">
        <ellipse cx="20" cy="70" rx="10.5" ry="15" />
        <ellipse cx="19" cy="46" rx="8" ry="13" />
        <ellipse cx="20" cy="28" rx="14" ry="14" />
        <circle cx="7" cy="11" r="4.6" />
        <circle cx="15" cy="6.5" r="4.1" />
        <circle cx="23" cy="5.5" r="3.8" />
        <circle cx="30" cy="8.5" r="3.5" />
        <circle cx="35" cy="15" r="3" />
      </g>
    </svg>
  );
}

export default function Footprints({
  stepEvery = 36,
  visibleSteps = 9,
  color = "#1a1613",
  centerX = 1580,
}) {
  const frame = useCurrentFrame();
  const current = Math.floor(frame / stepEvery);
  const prints = [];

  for (let i = Math.max(0, current - visibleSteps); i <= current; i++) {
    const t = frame - i * stepEvery;
    const age = t / stepEvery;
    const row = i % 13;
    const left = i % 2 === 0;
    const x = centerX + Math.sin(i * 0.55) * 70 + (left ? -40 : 40);
    const y = 960 - row * 68;
    const rot = (left ? -8 : 8) + Math.sin(i * 0.9) * 10;
    const appear = interpolate(t, [0, 7], [0, 1], { extrapolateRight: "clamp" });
    const fade = interpolate(age, [1, visibleSteps], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const scale = interpolate(t, [0, 7], [0.75, 1], { extrapolateRight: "clamp" });
    prints.push(
      <div
        key={i}
        style={{
          position: "absolute",
          left: x - 24,
          top: y - 52,
          opacity: appear * fade * 0.95,
          transform: `rotate(${rot}deg) scale(${scale})`,
        }}
      >
        <Foot left={left} color={color} />
      </div>
    );
  }

  return (
    <AbsoluteFill>
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <defs>
          <filter id="inkRough" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="2" seed="4" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="5" />
          </filter>
        </defs>
      </svg>
      {prints}
    </AbsoluteFill>
  );
}
