import React from "react";
import { AbsoluteFill } from "remotion";
import { z } from "zod";

export const schema = z.object({
  base: z.string().default("#e6d6b6"),
  edge: z.string().default("#c9b189"),
});

const noise =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.35  0 0 0 0 0.27  0 0 0 0 0.15  0 0 0 0.55 0'/></filter><rect width='400' height='400' filter='url(%23n)'/></svg>\")";

export default function PaperBackground({ base = "#e6d6b6", edge = "#c9b189" }) {
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at 45% 45%, #f0e3c8 0%, ${base} 55%, ${edge} 100%)`,
      }}
    >
      {/* faint ruled-paper vertical lines */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg, rgba(120,95,60,0.07) 0px, rgba(120,95,60,0.07) 2px, transparent 2px, transparent 118px)",
        }}
      />
      {/* paper grain */}
      <AbsoluteFill style={{ backgroundImage: noise, opacity: 0.45, mixBlendMode: "multiply" }} />
      {/* vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 55%, rgba(70,45,20,0.28) 100%)",
        }}
      />
    </AbsoluteFill>
  );
}
