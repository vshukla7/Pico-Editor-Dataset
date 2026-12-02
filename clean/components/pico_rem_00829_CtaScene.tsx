import React from "react";
import { useCurrentFrame } from "remotion";
import { seg, pop, expo, lin, FONT, DEEP, full, center, PinkBg, RingStars, Glass, Word } from "./src/components/reelShared.jsx";

export default function CtaScene() {
  const f = useCurrentFrame();
  const b = seg(f, 0, 5, 26, 0);
  const o = seg(f, 0, 5, 1, 0, lin);
  const cur = pop(f, 17);
  const dm = seg(f, 37, 44, 0, 1, expo);
  const nw = seg(f, 43, 50);
  return (
    <div style={{ ...full, overflow: "hidden", filter: `blur(${b}px)` }}>
      <PinkBg />
      <RingStars offset={510} />
      <div style={{ ...center, top: 600, height: 80, fontFamily: FONT, fontWeight: 400, fontSize: 56, color: "#fff", gap: 16 }}>
        <Word f={f} s={5}>Level</Word>
        <Word f={f} s={13}>Up</Word>
        <Word f={f} s={19}>Your</Word>
        <Word f={f} s={31}>Content</Word>
      </div>
      <div style={{ ...center, top: 720, height: 150 }}>
        <Glass style={{ position: "relative", width: 560, height: 150, borderRadius: 75, display: "flex", alignItems: "center", justifyContent: "center", gap: 24, fontFamily: FONT, fontWeight: 900, fontSize: 78, paddingLeft: 60, overflow: "hidden" }}>
          <svg width="56" height="56" viewBox="0 0 24 24" style={{ position: "absolute", left: 44, top: 47, transform: `scale(${cur})` }}>
            <path d="M5 3l14 8-6 1.5L10 19z" fill="#E8101E" stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" />
          </svg>
          <span style={{ color: DEEP, opacity: dm, transform: `translateY(${(1 - dm) * 70}px)` }}>DM</span>
          <span style={{ color: "#F0505A", opacity: nw, textShadow: "0 0 28px rgba(255,80,90,0.9)" }}>NOW</span>
        </Glass>
      </div>
      <div style={{ ...full, background: "#E8D5D5", opacity: o }} />
    </div>
  );
}
