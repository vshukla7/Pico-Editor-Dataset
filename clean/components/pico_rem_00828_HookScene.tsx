import React from "react";
import { useCurrentFrame, Easing } from "remotion";
import { seg, FONT, DEEP, full, center, starPos, RINGS, PinkBg, RingStars, Glass, Word } from "./src/components/reelShared.jsx";

export default function HookScene() {
  const f = useCurrentFrame();
  const sq = seg(f, 3, 11, 0.4, 1, Easing.out(Easing.back(1.8)));
  const rot = seg(f, 3, 11, -25, 0, Easing.out(Easing.back(1.4)));
  const sqO = seg(f, 3, 6);
  const draw = seg(f, 13, 17);
  const retract = seg(f, 19, 25, 0, 1, Easing.inOut(Easing.cubic));
  const off = 1 - draw - retract * 0.88;
  const [bx, by] = starPos(RINGS[1], f);
  const R = seg(f, 31, 37, 0, 2500, Easing.in(Easing.cubic));
  return (
    <div style={{ ...full, overflow: "hidden" }}>
      <PinkBg />
      <RingStars />
      <div style={{ ...full, display: "flex", justifyContent: "center", alignItems: "center" }}>
        <Glass style={{ width: 756, height: 708, borderRadius: 150, opacity: sqO, transform: `scale(${sq}) rotate(${rot}deg)` }} />
      </div>
      <div style={{ ...center, top: 800, height: 120, fontFamily: FONT, fontWeight: 300, fontSize: 66, color: "#fff", gap: 22 }}>
        <Word f={f} s={3}>Looking</Word>
        <Word f={f} s={9}>For</Word>
      </div>
      <div style={{ ...center, top: 925, height: 150, fontFamily: FONT, fontSize: 108, gap: 26, alignItems: "flex-start" }}>
        <span style={{ position: "relative", display: "inline-block", opacity: seg(f, 13, 16), transform: `scale(${seg(f, 13, 18, 0.7, 1, Easing.out(Easing.back(2)))})`, fontWeight: 800, color: DEEP }}>
          Video
          <svg viewBox="0 0 100 18" preserveAspectRatio="none" style={{ position: "absolute", left: 0, bottom: -4, width: "100%", height: 26, overflow: "visible" }}>
            <path d="M2,10 C20,2 50,16 98,6" pathLength={1} fill="none" stroke={DEEP} strokeWidth={12} strokeLinecap="round" vectorEffect="non-scaling-stroke" strokeDasharray={1} strokeDashoffset={off} />
          </svg>
        </span>
        <Word f={f} s={19} style={{ fontWeight: 700, color: "#E0626A" }}>Editor</Word>
      </div>
      <div style={{ position: "absolute", left: bx - R, top: by - R, width: R * 2, height: R * 2, borderRadius: "50%", background: "#fff" }} />
    </div>
  );
}
