import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate, Easing, AbsoluteFill, Video } from "remotion";

const INK = "#141414";
const ORANGE = "#E8501C";
const AMBER = "#F2A33A";
const CREAM = "#F3E9DE";
const FONT = "'Inter','Helvetica Neue',Helvetica,Arial,sans-serif";

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const rnd = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const sp = (frame, fps, delay = 0, cfg = {}) =>
  Math.max(
    0,
    spring({ frame: frame - delay, fps, config: { damping: 12, stiffness: 150, mass: 0.8, ...cfg } })
  );

/* Stock video sources (Pexels) */
export const VID = {
  fire: "https://videos.pexels.com/video-files/6900893/6900893-hd_1280_720_30fps.mp4",
  petra: "https://videos.pexels.com/video-files/5362455/5362455-hd_1280_720_25fps.mp4",
  palm: "https://videos.pexels.com/video-files/5744351/5744351-hd_1366_656_28fps.mp4",
  relief: "https://videos.pexels.com/video-files/20143616/20143616-hd_1920_1080_24fps.mp4",
  smoke: "https://videos.pexels.com/video-files/6535157/6535157-hd_1920_1080_25fps.mp4",
  watch: "https://videos.pexels.com/video-files/4952881/4952881-hd_1920_1080_30fps.mp4",
};

/* ───────── Asterisk mark ───────── */
export const Asterisk = ({ size = 40, color = INK, rays = 8, stroke = 2.4 }) => (
  <svg width={size} height={size} viewBox="-20 -20 40 40">
    {Array.from({ length: rays }, (_, i) => {
      const a = (i / rays) * Math.PI * 2;
      return (
        <line
          key={i}
          x1={Math.cos(a) * 3}
          y1={Math.sin(a) * 3}
          x2={Math.cos(a) * 17}
          y2={Math.sin(a) * 17}
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
        />
      );
    })}
  </svg>
);

/* ───────── 5.4s – 6.1s: tiny asterisk with corner dots on paper ───────── */
export const AsteriskGlyph = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = sp(f, fps, 0, { damping: 8, stiffness: 170, mass: 0.7 });
  const out = interpolate(f, [17, 22], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const off = 38 * p;
  const dots = [
    [-off, -off, AMBER],
    [off, -off, ORANGE],
    [-off, off, ORANGE],
    [off, off, AMBER],
  ];
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <div
        style={{
          position: "absolute",
          left: 960,
          top: 541,
          transform: `translate(-50%,-50%) scale(${p}) rotate(${f * 4}deg)`,
        }}
      >
        <Asterisk size={46} />
      </div>
      {dots.map(([dx, dy, c], i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 960 + dx,
            top: 541 + dy,
            width: 7,
            height: 7,
            borderRadius: 4,
            background: c,
            transform: "translate(-50%,-50%)",
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

/* ───────── 5.9s – 6.4s: pixelated fire burst ───────── */
export const PixelBurst = () => {
  const f = useCurrentFrame();
  const CELL = 18;
  const grow = interpolate(f, [0, 12], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateRight: "clamp",
  });
  const R = 600 * grow;
  const fade = interpolate(f, [10, 17], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cells = [];
  for (let gy = -17; gy <= 17; gy++) {
    for (let gx = -36; gx <= 36; gx++) {
      const x = gx * CELL;
      const y = gy * CELL;
      const d = Math.hypot(x / 1.75, y) / (R + 1);
      const edge = d + (rnd(gx * 57 + gy * 131 + 3) - 0.5) * 0.6;
      if (edge > 1) continue;
      const color = edge < 0.22 ? "#FFF3D6" : edge < 0.48 ? "#F8B53C" : edge < 0.76 ? ORANGE : "#6B2410";
      cells.push(
        <div
          key={`${gx}_${gy}`}
          style={{
            position: "absolute",
            left: 960 + x - CELL / 2,
            top: 541 + y - CELL / 2,
            width: CELL - 2,
            height: CELL - 2,
            background: color,
          }}
        />
      );
    }
  }
  return <AbsoluteFill style={{ opacity: fade }}>{cells}</AbsoluteFill>;
};

/* ───────── 6.2s – 7.5s: bonfire plate ───────── */
export const FireVideo = () => {
  const f = useCurrentFrame();
  const fadeIn = interpolate(f, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const push = interpolate(f, [0, 40], [1.04, 1.0], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "#0B0705", opacity: fadeIn, overflow: "hidden" }}>
      <Video
        src={VID.fire}
        muted
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${push})`,
          filter: "contrast(1.12) saturate(1.1) brightness(0.92)",
        }}
      />
      {/* LED dot-grid that lights up in the highlights */}
      <AbsoluteFill
        style={{
          backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.55) 1.1px, transparent 1.7px)",
          backgroundSize: "7px 7px",
          mixBlendMode: "overlay",
          opacity: 0.55,
        }}
      />
      <AbsoluteFill
        style={{
          background: "radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.55) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

/* ───────── "✳ We had fire ▪" typed text ───────── */
export const FireText = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const full = "We had fire";
  const n = Math.max(0, Math.min(full.length, Math.floor((f - 3) / 3.2) + 1));
  const shown = full.slice(0, n);
  const p = sp(f, fps, 1, { damping: 10, stiffness: 180 });
  const cursor = sp(f, fps, 2, { damping: 11, stiffness: 200 });
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 459,
          width: 1920,
          transform: "translateY(-50%)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 22,
        }}
      >
        <div style={{ transform: `scale(${p}) rotate(${(1 - p) * -90}deg)`, opacity: clamp01(p * 2) }}>
          <Asterisk size={58} color={CREAM} stroke={2.2} />
        </div>
        <div
          style={{
            fontFamily: FONT,
            fontSize: 76,
            fontWeight: 500,
            letterSpacing: "-0.025em",
            color: CREAM,
            whiteSpace: "pre",
            minHeight: 90,
            lineHeight: "90px",
          }}
        >
          {shown}
        </div>
        <div
          style={{
            width: 18,
            height: 18,
            background: ORANGE,
            marginTop: 20,
            transform: `scale(${cursor})`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

/* ───────── montage plates (hard cuts + slow push) ───────── */
export const Clip = ({ src, dur = 30, from = 1.0, to = 1.12, origin = "50% 50%", filter = "none", startFrom = 0 }) => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, dur], [from, to], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#111" }}>
      <Video
        src={src}
        muted
        startFrom={startFrom}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${s})`,
          transformOrigin: origin,
          filter,
        }}
      />
    </AbsoluteFill>
  );
};
