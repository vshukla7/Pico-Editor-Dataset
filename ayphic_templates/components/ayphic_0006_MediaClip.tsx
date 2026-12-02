import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Video } from "@remotion/media";
import { z } from "zod";

export const schema = z.object({
  src: z.string().describe("Image or video URL"),
  mediaType: z.enum(["image", "video"]).default("image"),
  grayscale: z.boolean().default(false).describe("Apply editorial B&W filter"),
  scaleFrom: z.number().default(1.0).describe("Starting Ken Burns scale"),
  scaleTo: z.number().default(1.08).describe("Ending Ken Burns scale"),
  brightness: z.number().default(0.92).describe("Brightness multiplier"),
  vignette: z.boolean().default(true),
  textMode: z.enum(["none", "hero", "subtitle", "mixed"]).default("none"),
  eyebrow: z.string().default(""),
  heroText: z.string().default(""),
  heroVariant: z.enum(["sans", "boldSans", "serif", "serifItalic"]).default("boldSans"),
  subtitleText: z.string().default(""),
  verticalPos: z.enum(["center", "lower", "upper"]).default("center"),
  heroSize: z.number().default(112),
});

export default function MediaClip({
  src,
  mediaType = "image",
  grayscale = false,
  scaleFrom = 1.0,
  scaleTo = 1.08,
  brightness = 0.92,
  vignette = true,
  textMode = "none",
  eyebrow = "",
  heroText = "",
  heroVariant = "boldSans",
  subtitleText = "",
  verticalPos = "center",
  heroSize = 112,
}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scale = interpolate(frame, [0, 90], [scaleFrom, scaleTo], {
    extrapolateRight: "clamp",
  });

  const filterStr = `${grayscale ? "grayscale(100%) contrast(1.12)" : ""} brightness(${brightness})`.trim();

  const pop = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 180, mass: 0.7 },
  });

  const fade = interpolate(frame, [0, 8], [0, 1], {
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
    <AbsoluteFill style={{ backgroundColor: "#000000", overflow: "hidden" }}>
      <div
        style={{
          width: "100%",
          height: "100%",
          transform: `scale(${scale})`,
          filter: filterStr,
        }}
      >
        {mediaType === "video" ? (
          <Video
            src={src}
            volume={0}
            objectFit="cover"
            style={{ width: "100%", height: "100%" }}
          />
        ) : (
          <Img
            src={src}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        )}
      </div>

      {vignette && (
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(circle at 50% 50%, transparent 45%, rgba(0,0,0,0.5) 100%)",
            pointerEvents: "none",
          }}
        />
      )}

      {textMode !== "none" && (
        <AbsoluteFill
          style={{
            justifyContent,
            alignItems: "center",
            padding: "0 70px",
            pointerEvents: "none",
            ...paddingStyle,
          }}
        >
          {(textMode === "hero" || textMode === "mixed") && (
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
                    color: "#FFFFFF",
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
                    color: "#FFFFFF",
                    textShadow: "0 4px 24px rgba(0,0,0,0.55)",
                  }}
                >
                  {heroText}
                </div>
              ) : null}
            </div>
          )}

          {textMode === "subtitle" && subtitleText ? (
            <div
              style={{
                fontFamily: "'Inter', 'Helvetica Neue', Arial, sans-serif",
                fontWeight: 500,
                fontSize: 40,
                lineHeight: 1.32,
                color: "#FFFFFF",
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
      )}
    </AbsoluteFill>
  );
}
