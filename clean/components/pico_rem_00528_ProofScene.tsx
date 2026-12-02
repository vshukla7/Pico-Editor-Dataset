import React from "react";
import { useCurrentFrame, Easing } from "remotion";
import { seg, pop, FONT, DEEP, full, center } from "./src/components/reelShared.jsx";

const CW = 453, CH = 807;

const Cap = ({ f, text }) => {
  const words = text.split(" ");
  const g = f % 72;
  return (
    <div style={{ position: "absolute", left: 24, right: 24, bottom: 90, display: "flex", justifyContent: "center", gap: 14, flexWrap: "wrap", fontFamily: FONT, fontWeight: 900, fontSize: 46, textShadow: "0 4px 14px rgba(0,0,0,0.65)" }}>
      {words.map((w, k) => {
        const p = seg(g, k * 6, k * 6 + 5);
        return <span key={k} style={{ opacity: p, transform: `scale(${0.8 + 0.2 * p})`, color: k === words.length - 1 ? "#FFD23F" : "#fff" }}>{w}</span>;
      })}
    </div>
  );
};

const Medal = ({ f }) => {
  const one = seg(f, 144, 148, 4, 1);
  const o = seg(f, 144, 146);
  const m = pop(f, 150);
  const fs = seg(f, 148, 154, 300, 190);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: CW, height: CH }}>
      <div style={{ position: "absolute", left: 0, top: 150, width: CW, height: 500, display: "flex", justifyContent: "center", alignItems: "center", transform: `scale(${m})` }}>
        <svg width="360" height="460" viewBox="0 0 360 460">
          <path d="M110,0 L180,200 L130,230 L60,60Z" fill="#C0392B" />
          <path d="M250,0 L180,200 L230,230 L300,60Z" fill="#8E1B1B" />
          <circle cx="180" cy="290" r="140" fill="#F5B800" stroke="#FFD23F" strokeWidth="14" />
          <circle cx="180" cy="290" r="108" fill="none" stroke="#FFE27A" strokeWidth="6" />
        </svg>
      </div>
      <div style={{ position: "absolute", left: 0, top: 160, width: CW, height: 500, display: "flex", justifyContent: "center", alignItems: "center", paddingTop: 140, fontFamily: FONT, fontWeight: 900, fontSize: fs, color: "#FFD23F", opacity: o, transform: `scale(${one})`, textShadow: "0 10px 30px rgba(0,0,0,0.4)" }}>1</div>
    </div>
  );
};

export default function ProofScene() {
  const f = useCurrentFrame();
  const bgO = seg(f, 0, 10, 0, 1);
  
  return (
    <div style={{ ...full, background: "#12131C", opacity: bgO, overflow: "hidden", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center" }}>
      {/* Showcase Card */}
      <div style={{ width: CW, height: CH, background: "#1F202E", borderRadius: 40, position: "relative", overflow: "hidden", boxShadow: "0 30px 80px rgba(0,0,0,0.5)" }}>
        <div style={{ ...full, background: "linear-gradient(180deg, rgba(0,0,0,0) 50%, rgba(0,0,0,0.85) 100%)", zIndex: 1 }} />
        
        {/* Dynamic Showcase Content */}
        <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center" }}>
          <svg width="180" height="180" viewBox="0 0 24 24" fill="none" stroke="#E8101E" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.25 }}>
            <polygon points="23 7 16 12 23 17 23 7" />
            <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
          </svg>
        </div>

        <Medal f={f} />
        <Cap f={f} text="High Quality Video Production" />
      </div>

      {/* Title Header */}
      <div style={{ ...center, top: 180, height: 100, fontFamily: FONT, fontWeight: 900, fontSize: 64, color: "#FFF", letterSpacing: 2 }}>
        PORTFOLIO SHOWCASE
      </div>
    </div>
  );
}
