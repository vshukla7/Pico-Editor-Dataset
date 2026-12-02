import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";

export const schema = z.object({
  title: z.string().default("OpenAI").describe("Brand title"),
  subtitle: z.string().default("is born.").describe("Subtitle next to brand"),
});

export default function OpenAICard({ title = "OpenAI", subtitle = "is born." }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoScale = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 160 },
  });
  const logoRotate = interpolate(frame, [0, 30], [-45, 0], {
    extrapolateRight: "clamp",
  });
  const textSlide = spring({
    frame: Math.max(0, frame - 14),
    fps,
    config: { damping: 16, stiffness: 150 },
  });
  const textOpacity = interpolate(frame, [14, 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#FFFFFF",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 26,
        }}
      >
        {/* Clean Geometric OpenAI Knot */}
        <svg
          width="116"
          height="116"
          viewBox="0 0 100 100"
          style={{
            transform: `scale(${logoScale}) rotate(${logoRotate}deg)`,
          }}
        >
          <g fill="none" stroke="#111111" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round">
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <path
                key={deg}
                d="M 50 14 L 74 28 L 74 54"
                transform={`rotate(${deg} 50 50)`}
              />
            ))}
          </g>
        </svg>

        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            gap: 14,
            opacity: textOpacity,
            transform: `translateX(${interpolate(textSlide, [0, 1], [24, 0])}px)`,
          }}
        >
          <span
            style={{
              fontFamily: "'Inter', 'Helvetica Neue', Arial, sans-serif",
              fontWeight: 700,
              fontSize: 82,
              color: "#111111",
              letterSpacing: "-0.03em",
            }}
          >
            {title}
          </span>
          <span
            style={{
              fontFamily: "'Inter', 'Helvetica Neue', Arial, sans-serif",
              fontWeight: 500,
              fontSize: 38,
              color: "#333333",
            }}
          >
            {subtitle}
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
}
