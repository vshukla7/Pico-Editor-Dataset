import React from "react";
import { useCurrentFrame, Easing } from "remotion";
import { seg, DEEP, full } from "./src/components/reelShared.jsx";

export default function ResetScene() {
  const f = useCurrentFrame();
  const x = seg(f, 0, 11, 1080, 0, Easing.out(Easing.cubic));
  const p = seg(f, 3, 21, 0, 1, Easing.inOut(Easing.quad));
  const h = seg(f, 19, 25);
  return (
    <div style={{ ...full, overflow: "hidden" }}>
      <div style={{ ...full, background: "#fff", transform: `translateX(${x}px)`, boxShadow: "-30px 0 60px rgba(120,40,40,0.12)" }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <g transform="translate(340,780)" fill="none" stroke={DEEP} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round">
            <path d="M20,230 C110,60 260,380 400,150" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
            <path d="M400,150 L350,132 M400,150 L384,208" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - h} />
          </g>
        </svg>
      </div>
    </div>
  );
}
