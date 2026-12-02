import React from "react";
import { useCurrentFrame, interpolate, Easing, spring } from "remotion";

export const clampO = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
export const seg = (f, a, b, from = 0, to = 1, easing = Easing.out(Easing.cubic)) =>
  interpolate(f, [a, b], [from, to], { ...clampO, easing });
export const expo = Easing.bezier(0.16, 1, 0.3, 1);
export const lin = Easing.linear;
export const pop = (f, s) => spring({ frame: f - s, fps: 30, config: { damping: 12, stiffness: 150, mass: 0.8 } });
export const FONT = 'Inter, Poppins, "Helvetica Neue", Arial, sans-serif';
export const COND = 'Oswald, "Arial Narrow", "Helvetica Neue", Arial, sans-serif';
export const RED = "#C0392B";
export const DEEP = "#850002";
export const full = { position: "absolute", left: 0, top: 0, width: 1080, height: 1920 };
export const center = { position: "absolute", left: 0, width: 1080, display: "flex", justifyContent: "center", alignItems: "center" };

export const ROT = 360 / 618; // deg/frame, makes the ambient rotation loop perfectly over 618 frames
export const RINGS = [
  { cx: 850, cy: 430, r: 210, a0: -45 },
  { cx: 230, cy: 1490, r: 240, a0: 120 },
];
export const starPos = (ring, g) => {
  const a = ((ring.a0 + g * ROT) * Math.PI) / 180;
  return [ring.cx + ring.r * Math.cos(a), ring.cy + ring.r * Math.sin(a)];
};
export const STAR = "M0,-1 C0.12,-0.25 0.25,-0.12 1,0 C0.25,0.12 0.12,0.25 0,1 C-0.12,0.25 -0.25,0.12 -1,0 C-0.25,-0.12 -0.12,-0.25 0,-1Z";

export const PinkBg = () => (
  <div
    style={{
      ...full,
      background:
        "linear-gradient(180deg, rgba(246,85,91,0.95) 0%, rgba(246,85,91,0) 42%), radial-gradient(ellipse 75% 60% at 50% 50%, #E4D9DC 0%, #EA9C9F 55%, #EBADB0 100%)",
    }}
  />
);

export function RingStars({ offset = 0 }) {
  const f = useCurrentFrame();
  const g = f + offset;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      {RINGS.map((rg, i) => {
        const [sx, sy] = starPos(rg, g);
        return (
          <g key={i}>
            <circle cx={rg.cx} cy={rg.cy} r={rg.r} fill="none" stroke="#F4F4F6" strokeOpacity={0.85} strokeWidth={4} />
            <circle cx={rg.cx} cy={rg.cy} r={rg.r * 0.86} fill="none" stroke="#DADCE2" strokeOpacity={0.7} strokeWidth={2} />
            <g transform={`translate(${sx},${sy}) rotate(${g * ROT * 2}) scale(46)`}>
              <path d={STAR} fill="#E8101E" />
            </g>
          </g>
        );
      })}
    </svg>
  );
}

export const Glass = ({ style, children }) => (
  <div
    style={{
      background: "rgba(255,255,255,0.32)",
      border: "2px solid rgba(255,255,255,0.7)",
      backdropFilter: "blur(22px)",
      boxShadow: "0 28px 70px rgba(140,30,40,0.22), inset 0 0 0 2px rgba(255,255,255,0.25)",
      ...style
    }}
  >
    {children}
  </div>
);

export function Word({ f, s, style, children }) {
  const p = seg(f, s, s + 6);
  return (
    <span
      style={{
        opacity: p,
        transform: `scale(${0.8 + 0.2 * p}) translateY(${(1 - p) * 15}px)`,
        display: "inline-block",
        ...style
      }}
    >
      {children}
    </span>
  );
}
