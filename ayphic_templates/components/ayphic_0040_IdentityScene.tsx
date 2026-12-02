import React from "react";
import { useCurrentFrame, interpolateColors, Easing } from "remotion";
import { seg, pop, expo, FONT, RED, full, center, Glass, Word } from "./src/components/reelShared.jsx";

function Blush() {
  const f = useCurrentFrame();
  const blob = (l, t, s, c, ph) => (
    <div style={{ position: "absolute", left: l + Math.sin((f + ph) / 40) * 20, top: t + Math.cos((f + ph) / 46) * 20, width: s, height: s, borderRadius: "50%", background: c, filter: "blur(50px)" }} />
  );
  return (
    <div style={{ ...full, background: "#FAF0F0", overflow: "hidden" }}>
      {blob(-200, 100, 760, "#F3DEDF", 0)}
      {blob(560, 700, 640, "#F7E6E6", 30)}
      {blob(-120, 1300, 700, "#F3DEDF", 60)}
      {blob(520, 1500, 620, "#F9EEEE", 90)}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: 0.55 }}>
        <defs>
          <pattern id="xgrid" width="120" height="120" patternUnits="userSpaceOnUse">
            <path d="M54 54l12 12M66 54l-12 12" stroke="#E5C4C6" strokeWidth="3" strokeLinecap="round" />
          </pattern>
        </defs>
        <rect width="1080" height="1920" fill="url(#xgrid)" />
      </svg>
    </div>
  );
}

export default function IdentityScene() {
  const f = useCurrentFrame();
  const zin = seg(f, 88, 113, 1, 1.15, expo);
  const zout = seg(f, 174, 192, 1.15, 1, expo);
  const z = f < 150 ? zin : zout;
  const R = seg(f, 1, 9, 0, 1800, expo);
  const disc = seg(f, 0, 6, 0.05, 1, expo);
  const helloCol = interpolateColors(f, [10, 20], ["#9a9a9a", "#0A0A0A"]);

  return (
    <div style={{ ...full, overflow: "hidden" }}>
      <Blush />
      <div style={{ ...full, background: `radial-gradient(circle at 540px 780px, rgba(255,255,255,0) ${R}px, #FFFFFF ${R + 2}px)` }} />
      <div style={{ ...full, transformOrigin: "50% 35%", transform: `scale(${z})` }}>
        {/* Profile Disc */}
        <div style={{ position: "absolute", left: 340, top: 400, width: 400, height: 400, borderRadius: "50%", overflow: "hidden", transform: `scale(${disc})`, background: "linear-gradient(135deg,#A83631 0%,#793634 100%)", display: "flex", justifyContent: "center", alignItems: "center", boxShadow: "0 20px 50px rgba(0,0,0,0.15)" }}>
          {/* Creative Avatar Graphic */}
          <svg width="240" height="240" viewBox="0 0 24 24" fill="none" stroke="#FFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </svg>
        </div>

        {/* Text Content */}
        <div style={{ ...center, top: 900, height: 100, fontFamily: FONT, fontWeight: 800, fontSize: 72, color: helloCol, gap: 16 }}>
          <Word f={f} s={10}>Hello,</Word>
          <Word f={f} s={18}>I'm</Word>
          <Word f={f} s={24} style={{ color: RED }}>Sanju</Word>
        </div>

        {/* Subtitle Badge */}
        <div style={{ ...center, top: 1040, height: 80 }}>
          <Glass style={{ padding: "12px 36px", borderRadius: 40, fontFamily: FONT, fontWeight: 600, fontSize: 36, color: "#4A4A4A" }}>
            Professional Video Editor
          </Glass>
        </div>
      </div>
    </div>
  );
}
