import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";

export const schema = z.object({
  mode: z.enum(["hero", "subtitle", "mixed"]).default("subtitle").describe("Typography layout mode"),
  eyebrow: z.string().default("").describe("Small text above or beside hero word"),
  heroText: z.string().default("").describe("Large focal word or phrase"),
  heroVariant: z.enum(["sans", "boldSans", "serif", "serifItalic"]).default("boldSans"),
  subtitleText: z.string().default("").describe("Clean subtitle line"),
  color: z.string().default("#FFFFFF").describe("Text color"),
  heroColor: z.string().default("#FFFFFF").describe("Hero word color"),
  verticalPos: z.enum(["center", "lower", "upper"]).default("center"),
  heroSize: z.number().default(112).describe("Hero font size in px"),
  delayFrames: z.number().default(0).describe("Delay before entrance"),
});

export default function KineticOverlayText({
  mode = "subtitle",
  eyebrow = "",
  heroText = "",
  heroVariant = "boldSans",
  subtitleText = "",
  color = "#FFFFFF",
  heroColor = "#FFFFFF",
  verticalPos = "center",
  heroSize = 112,
  delayFrames = 0,
}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = Math.max(0, frame - delayFrames);
  const pop = spring({
    frame: localFrame,
    fps,
    config: { damping: 16, stiffness: 180, mass: 0.7 },
  });

  const fade = interpolate(localFrame, [0, 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const getHeroFont = () => {
    switch (heroVariant) {
      case "serif":
        return {
          fontFamily: "'Playfair Display', Georgia, serif",
          fontWeight: 400,
          fontStyle: "normal",
        };
      case "serifItalic":
        return {
          fontFamily: "'Playfair Display', Georgia, serif",
          fontWeight: 500,
          fontStyle: "italic",
        };
      case "sans":
        return {
          fontFamily: "'Inter', 'Helvetica Neue', Arial, sans-serif",
          fontWeight: 500,
          letterSpacing: "-0.02em",
        };
      case "boldSans":
      default:
        return {
          fontFamily: "'Inter', 'Helvetica Neue', Arial, sans-serif",
          fontWeight: 800,
          letterSpacing: "-0.03em",
        };
    }
  };

  const justifyContent =
    verticalPos === "upper"
      ? "flex-start"
      : verticalPos === "lower"
      ? "flex-end"
      : "center";

  const paddingStyle =
    verticalPos === "upper"
      ? { paddingTop: 320 }
      : verticalPos === "lower"
      ? { paddingBottom: 380 }
      : {};

  return (
    <AbsoluteFill
      style={{
        justifyContent,
        alignItems: "center",
        padding: "0 70px",
        pointerEvents: "none",
        ...paddingStyle,
      }}
    >
      {(mode === "hero" || mode === "mixed") && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            opacity: fade,
            transform: `scale(${interpolate(pop, [0, 1], [0.92, 1])}) translateY(${interpolate(pop, [0, 1], [14, 0])}px)`,
          }}
        >
          {eyebrow ? (
            <div
              style={{
                fontFamily: "'Inter', 'Helvetica Neue', Arial, sans-serif",
                fontWeight: 600,
                fontSize: 38,
                color,
                letterSpacing: "-0.01em",
                marginBottom: 6,
                textShadow: "0 2px 14px rgba(0,0,0,0.65)",
              }}
            >
              {eyebrow}
            </div>
          ) : null}
          {heroText ? (
            <div
              style={{
                ...getHeroFont(),
                fontSize: heroSize,
                lineHeight: 1.02,
                color: heroColor,
                textShadow: "0 4px 24px rgba(0,0,0,0.55)",
              }}
            >
              {heroText}
            </div>
          ) : null}
        </div>
      )}

      {mode === "subtitle" && subtitleText ? (
        <div
          style={{
            fontFamily: "'Inter', 'Helvetica Neue', Arial, sans-serif",
            fontWeight: 500,
            fontSize: 40,
            lineHeight: 1.32,
            color,
            textAlign: "center",
            maxWidth: 820,
            opacity: fade,
            transform: `translateY(${interpolate(fade, [0, 1], [8, 0])}px)`,
            textShadow: "0 2px 16px rgba(0,0,0,0.8)",
          }}
        >
          {subtitleText}
        </div>
      ) : null}
    </AbsoluteFill>
  );
}
