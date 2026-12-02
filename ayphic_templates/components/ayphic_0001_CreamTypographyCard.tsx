import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";

export const schema = z.object({
  segments: z
    .array(
      z.object({
        text: z.string(),
        variant: z.enum(["sans", "serif", "serifItalic", "boldSans"]).default("sans"),
        delayFrames: z.number().default(0),
        fontSize: z.number().optional(),
        newLine: z.boolean().optional(),
      })
    )
    .describe("Text segments to reveal progressively"),
  bgColor: z.string().default("#ECE8DC").describe("Cream paper background color"),
  accentColor: z.string().default("#2B428C").describe("Active navy blue text color"),
  mutedColor: z.string().default("#C6C2B6").describe("Unrevealed muted text color"),
  baseFontSize: z.number().default(54).describe("Base font size in px"),
});

export default function CreamTypographyCard({
  segments = [],
  bgColor = "#ECE8DC",
  accentColor = "#2B428C",
  mutedColor = "#C6C2B6",
  baseFontSize = 54,
}) {
  const frame = useCurrentFrame();

  const getFontStyle = (variant, size) => {
    const fs = size || baseFontSize;
    switch (variant) {
      case "serif":
        return {
          fontFamily: "'Playfair Display', Georgia, 'Times New Roman', serif",
          fontWeight: 400,
          fontStyle: "normal",
          fontSize: fs,
        };
      case "serifItalic":
        return {
          fontFamily: "'Playfair Display', Georgia, 'Times New Roman', serif",
          fontWeight: 400,
          fontStyle: "italic",
          fontSize: fs * 1.15,
        };
      case "boldSans":
        return {
          fontFamily: "'Inter', 'Helvetica Neue', Arial, sans-serif",
          fontWeight: 700,
          fontStyle: "normal",
          fontSize: fs,
          letterSpacing: "-0.02em",
        };
      case "sans":
      default:
        return {
          fontFamily: "'Inter', 'Helvetica Neue', Arial, sans-serif",
          fontWeight: 500,
          fontStyle: "normal",
          fontSize: fs,
          letterSpacing: "-0.015em",
        };
    }
  };

  return (
    <AbsoluteFill
      style={{
        backgroundColor: bgColor,
        justifyContent: "center",
        alignItems: "center",
        padding: "0 90px",
      }}
    >
      {/* Subtle paper vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 50%, transparent 55%, rgba(0,0,0,0.06) 100%)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "baseline",
          textAlign: "center",
          lineHeight: 1.28,
          gap: "0 14px",
          maxWidth: 900,
        }}
      >
        {segments.map((seg, idx) => {
          const progress = interpolate(
            frame,
            [seg.delayFrames, seg.delayFrames + 6],
            [0, 1],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          );
          const color = progress > 0.5 ? accentColor : mutedColor;
          const opacity = interpolate(progress, [0, 1], [0.65, 1]);
          const translateY = interpolate(progress, [0, 1], [4, 0]);
          const fontStyle = getFontStyle(seg.variant, seg.fontSize);

          return (
            <React.Fragment key={idx}>
              {seg.newLine && <div style={{ flexBasis: "100%", height: 6 }} />}
              <span
                style={{
                  ...fontStyle,
                  color,
                  opacity,
                  transform: `translateY(${translateY}px)`,
                  display: "inline-block",
                }}
              >
                {seg.text}
              </span>
            </React.Fragment>
          );
        })}
      </div>
    </AbsoluteFill>
  );
}
