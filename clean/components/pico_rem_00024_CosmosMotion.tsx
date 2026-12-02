import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";

export const schema = z.object({
  variant: z.enum(["starburst", "galaxy", "silhouettes", "outro"]).default("starburst"),
  caption: z.string().default(""),
});

export default function CosmosMotion({ variant = "starburst", caption = "" }) {
  const frame = useCurrentFrame();

  if (variant === "outro") {
    const fade = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: "clamp" });
    return (
      <AbsoluteFill
        style={{
          backgroundColor: "#ECE8DC",
          justifyContent: "center",
          alignItems: "center",
          opacity: fade,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
          <svg width="96" height="58" viewBox="0 0 96 58">
            <g fill="#2B428C">
              <rect x="10" y="14" width="18" height="34" rx="4" transform="rotate(-35 19 31)" />
              <rect x="34" y="10" width="18" height="38" rx="4" transform="rotate(-35 43 29)" />
              <rect x="58" y="14" width="18" height="34" rx="4" transform="rotate(-35 67 31)" />
            </g>
          </svg>
          <span
            style={{
              fontFamily: "'Inter', Arial, sans-serif",
              fontWeight: 700,
              fontSize: 28,
              color: "#2B428C",
              letterSpacing: "-0.02em",
            }}
          >
            bybeacons
          </span>
        </div>
      </AbsoluteFill>
    );
  }

  if (variant === "silhouettes") {
    const shift = interpolate(frame, [0, 35], [-30, 20]);
    return (
      <AbsoluteFill
        style={{
          backgroundColor: "#060608",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <div style={{ display: "flex", gap: 18, transform: `translateX(${shift}px)` }}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <svg key={i} width="84" height="220" viewBox="0 0 80 220" style={{ opacity: 0.78 - i * 0.05 }}>
              <circle cx="40" cy="28" r="18" fill="#E6E6E6" />
              <path
                d="M20 56 C14 56 12 72 14 120 L22 120 L24 205 L36 205 L40 135 L44 205 L56 205 L58 120 L66 120 C68 72 66 56 60 56 Z"
                fill="#E6E6E6"
              />
            </svg>
          ))}
        </div>
        {caption ? (
          <div
            style={{
              position: "absolute",
              fontFamily: "'Playfair Display', Georgia, serif",
              fontStyle: "italic",
              fontSize: 48,
              color: "#FFFFFF",
              textShadow: "0 2px 16px rgba(0,0,0,0.9)",
            }}
          >
            {caption}
          </div>
        ) : null}
      </AbsoluteFill>
    );
  }

  // Starburst or Galaxy
  const rotation = interpolate(frame, [0, 90], [0, variant === "galaxy" ? 28 : 8]);
  const scale = interpolate(frame, [0, 90], [0.95, 1.15]);
  const stars = Array.from({ length: 90 }, (_, i) => {
    const angle = i * 0.45 + (variant === "galaxy" ? i * 0.12 : 0);
    const radius = variant === "galaxy" ? i * 5.5 : ((i * 37) % 480);
    const x = 540 + Math.cos(angle) * radius;
    const y = 960 + Math.sin(angle) * radius * 1.15;
    const size = (i % 4) + 2;
    return { x, y, size, opacity: 0.35 + ((i * 17) % 65) / 100 };
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#050608",
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        style={{
          position: "absolute",
          transform: `scale(${scale}) rotate(${rotation}deg)`,
        }}
      >
        <defs>
          <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
            <stop offset="22%" stopColor="#D6E4FF" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#050608" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="540" cy="960" r={variant === "starburst" ? 360 : 260} fill="url(#coreGlow)" />
        {stars.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.size} fill="#FFFFFF" opacity={s.opacity} />
        ))}
      </svg>
      {caption ? (
        <div
          style={{
            position: "relative",
            fontFamily: "'Inter', Arial, sans-serif",
            fontWeight: 500,
            fontSize: 40,
            color: "#FFFFFF",
            textShadow: "0 2px 18px rgba(0,0,0,0.9)",
          }}
        >
          {caption}
        </div>
      ) : null}
    </AbsoluteFill>
  );
}
