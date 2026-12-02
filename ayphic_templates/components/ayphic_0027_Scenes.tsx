import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate, Easing, Img, AbsoluteFill } from "remotion";

/* ───────── Palette (sampled from reference) ───────── */
const INK = "#141414";
const ORANGE = "#E8501C";
const AMBER = "#F2A33A";
const PAPER = "#F6F4F7";
const BURNT = "#D45A1E";
const RUST = "#B8603A";
const PEACH = "#F0DDD0";
const BEIGE = "#E8DCCB";
const FONT = "'Inter','Helvetica Neue',Helvetica,Arial,sans-serif";

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const rnd = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const sp = (frame, fps, delay = 0, cfg = {}) =>
  Math.max(
    0,
    spring({
      frame: frame - delay,
      fps,
      config: { damping: 13, stiffness: 150, mass: 0.8, ...cfg },
    })
  );

/* ───────── Stock imagery (Pexels) ───────── */
const px = (id) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1280&h=900&fit=crop`;
const IMG = {
  giraffe: px(15231481),
  dancer: px(37054077),
  ram: px(37054079),
  couple: px(6268618),
  bull: px(7233322),
  tribe: px(17680685),
  fire: px(14085346),
  green: px(20272114),
  raven: px(35450667),
  flashA: px(13735336),
};

/* ───────── Background: warm paper + dot grid ───────── */
export const PaperBackground = () => (
  <AbsoluteFill
    style={{
      background: PAPER,
      backgroundImage:
        "radial-gradient(circle, rgba(20,20,30,0.075) 1px, transparent 1.5px)",
      backgroundSize: "7px 7px",
    }}
  />
);

/* ───────── Scene 1: kinetic type + glyph scatter (0 – 2.2s) ───────── */
const WORDS = [
  { t: "long", f: 7 },
  { t: "before", f: 14 },
  { t: "we", f: 21 },
  { t: "had", f: 28 },
  { t: "language", f: 36, color: ORANGE },
];
const GLYPHS = ["/", "\\", "<", ">", "//", "*", "/", "\\", "<", ">"];

export const TypeScene = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const FS = 68;
  const CW = 0.535 * FS;
  const GAP = 0.3 * FS;
  const widths = WORDS.map((w) => w.t.length * CW);

  const prog = WORDS.map((w, i) => {
    const enter = sp(f, fps, w.f, { damping: 14, stiffness: 175 });
    const exitStart = 50 + (WORDS.length - 1 - i) * 2;
    const exit = interpolate(f, [exitStart, exitStart + 7], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return enter * exit;
  });

  const vis = prog.reduce((a, p, i) => a + p * (widths[i] + GAP), 0);
  const W = Math.max(0, vis - GAP);
  const left0 = 960 - W / 2;
  let acc = 0;
  const xs = WORDS.map((_, i) => {
    const x = left0 + acc;
    acc += prog[i] * (widths[i] + GAP);
    return x;
  });

  const bracketIn = sp(f, fps, 0, { damping: 12, stiffness: 160 });
  const bracketOut = interpolate(f, [52, 60], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const bracketOpacity = clamp01(bracketIn * 1.5) * bracketOut;
  const spread = 70 + (1 - bracketIn) * 70;
  const slash = f < 9;
  const lTint = f >= 20 && f <= 34 ? ORANGE : INK;
  const bracketStyle = {
    position: "absolute",
    top: 541,
    transform: "translateY(-52%)",
    fontFamily: FONT,
    fontSize: 44,
    fontWeight: 400,
    opacity: bracketOpacity,
  };

  const glyphs = Array.from({ length: 40 }, (_, i) => {
    let gx = 230 + rnd(i * 3) * 1460;
    let gy = 170 + rnd(i * 3 + 1) * 710;
    if (Math.abs(gy - 541) < 70 && gx > 360 && gx < 1560) gy += gy > 541 ? 120 : -120;
    const delay = 3 + rnd(i * 3 + 2) * 26;
    const r = rnd(i + 50);
    const color = r < 0.6 ? INK : r < 0.82 ? ORANGE : AMBER;
    const ch = GLYPHS[Math.floor(rnd(i + 90) * GLYPHS.length)];
    const size = 26 + rnd(i + 130) * 20;
    const p = sp(f, fps, delay, { damping: 10, stiffness: 120, mass: 0.7 });
    const outStart = 46 + rnd(i + 11) * 10;
    const out = interpolate(f, [outStart, outStart + 8], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const k = 0.5 + 0.5 * p;
    const x = 960 + (gx - 960) * k;
    const y = 541 + (gy - 541) * k + Math.sin((f + i * 7) / 14) * 4;
    return (
      <div
        key={i}
        style={{
          position: "absolute",
          left: x,
          top: y,
          fontFamily: FONT,
          fontSize: size,
          fontWeight: 500,
          color,
          opacity: clamp01(p * 2) * out,
          transform: `translate(-50%,-50%) rotate(${(1 - p) * (rnd(i + 7) - 0.5) * 160}deg) scale(${0.3 + 0.7 * p})`,
        }}
      >
        {ch}
      </div>
    );
  });

  const ghost = interpolate(f, [56, 62, 70, 78], [0, 0.4, 0.4, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      {glyphs}
      <div style={{ ...bracketStyle, left: 960 - W / 2 - spread, color: lTint }}>
        {slash ? "/" : "<"}
      </div>
      <div style={{ ...bracketStyle, left: 960 + W / 2 + spread - 20, color: INK }}>
        {slash ? "/" : ">"}
      </div>
      {WORDS.map((w, i) => (
        <div
          key={w.t}
          style={{
            position: "absolute",
            left: xs[i],
            top: 541,
            transform: `translateY(calc(-50% + ${(1 - Math.min(1, prog[i])) * 26}px))`,
            fontFamily: FONT,
            fontSize: FS,
            fontWeight: 500,
            letterSpacing: "-0.025em",
            whiteSpace: "nowrap",
            color: w.color || INK,
            opacity: clamp01(prog[i] * 1.6),
            filter: `blur(${(1 - clamp01(prog[i])) * 6}px)`,
          }}
        >
          {w.t}
        </div>
      ))}
      <div style={{ position: "absolute", left: 930, top: 541, fontFamily: FONT, fontSize: 30, color: INK, opacity: ghost }}>
        / /
      </div>
    </AbsoluteFill>
  );
};

/* ───────── Scene 2: flashing image tile (2.5s – 3.7s) ───────── */
const Person = () => (
  <svg viewBox="0 0 40 60" width="46%" height="46%">
    <circle cx="20" cy="9" r="6" fill={INK} />
    <path d="M10 22 Q20 17 30 22 L33 40 L27 41 L26 58 L21 58 L20 44 L19 58 L14 58 L13 41 L7 40 Z" fill={INK} />
  </svg>
);

export const FlashTile = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const grow = interpolate(f, [0, 36], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateRight: "clamp" });
  const size = 140 + 95 * grow;
  const pop = sp(f, fps, 0, { damping: 11, stiffness: 210, mass: 0.7 });
  const slot = Math.min(4, Math.floor(f / 7.5));
  const local = f - slot * 7.5;
  const kick = 0.93 + 0.07 * sp(local, fps, 0, { damping: 12, stiffness: 260, mass: 0.6 });
  const fadeOut = interpolate(f, [34, 37], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const imgs = [null, IMG.giraffe, IMG.ram, IMG.bull, IMG.couple];
  const fills = ["#FFFFFF", "#8E2F1E", "#CDB690", "#2A1612", "#E69A4A"];
  const off = size / 2 + 14;
  const dots = [
    [-off, -off, AMBER],
    [off, -off, ORANGE],
    [-off, off, ORANGE],
    [off, off, AMBER],
  ];
  return (
    <AbsoluteFill style={{ opacity: fadeOut }}>
      <div
        style={{
          position: "absolute",
          left: 960,
          top: 541,
          width: size,
          height: size,
          background: fills[slot],
          transform: `translate(-50%,-50%) scale(${pop * kick})`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          boxShadow: "0 10px 30px rgba(60,30,10,0.12)",
        }}
      >
        {slot === 0 ? <Person /> : <Img src={imgs[slot]} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
      </div>
      {dots.map(([dx, dy, c], i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 960 + dx * pop,
            top: 541 + dy * pop,
            width: 8,
            height: 8,
            borderRadius: 4,
            background: c,
            transform: "translate(-50%,-50%)",
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

/* ───────── Scene 3: collage burst (3.7s – 5s) ───────── */
const Splat = ({ children, w, h }) => (
  <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ overflow: "visible" }}>
    <defs>
      <filter id="rough">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="3" />
      </filter>
    </defs>
    <g filter="url(#rough)" fill={INK} stroke={INK}>
      {children}
    </g>
  </svg>
);

const Bird = () => (
  <Splat w={150} h={120}>
    <path d="M75 35 Q82 60 75 100 Q68 60 75 35Z" />
    <path d="M70 50 Q30 20 6 40 Q36 38 66 62Z M80 50 Q120 20 144 40 Q114 38 84 62Z" />
    <path d="M66 62 Q40 70 24 100 Q50 80 70 74Z M84 62 Q110 70 126 100 Q100 80 80 74Z" />
    <circle cx="75" cy="32" r="9" />
    <path d="M70 100 L60 118 M80 100 L90 118" strokeWidth="5" fill="none" />
  </Splat>
);

const Moose = () => (
  <Splat w={130} h={155}>
    <path d="M30 70 Q65 50 100 70 L104 100 L96 100 L92 130 L84 130 L82 104 L52 104 L46 150 L38 150 L40 104 L30 100Z" />
    <path d="M30 70 Q10 58 8 80 Q14 96 34 90Z" />
    <path d="M18 62 L2 38 M18 62 L10 22 M18 56 L30 16 M12 44 L26 36 M12 32 L6 14" strokeWidth="5" fill="none" strokeLinecap="round" />
    <path d="M42 64 L36 48 M50 62 L52 44" strokeWidth="5" fill="none" />
  </Splat>
);

const Bullseye = () => (
  <svg width="128" height="142" viewBox="0 0 128 142">
    <rect width="128" height="142" fill="#0F0C0B" />
    <circle cx="64" cy="40" r="30" fill="none" stroke={BURNT} strokeWidth="9" />
    <circle cx="64" cy="40" r="14" fill="none" stroke={BURNT} strokeWidth="8" />
    <circle cx="64" cy="40" r="4" fill={BURNT} />
    {[14, 36, 58, 80, 102].map((x, i) => (
      <rect key={x} x={x} y="84" width="12" height="46" rx="6" fill={i === 2 ? BURNT : "#F4EFE8"} />
    ))}
  </svg>
);

const Asterisk = () => (
  <svg width="202" height="202" viewBox="0 0 202 202">
    <rect width="202" height="202" fill={BURNT} />
    {Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2 + 0.1;
      const L = 34 + rnd(i + 3) * 36;
      return (
        <line
          key={i}
          x1={101 - Math.cos(a) * 6}
          y1={101 - Math.sin(a) * 6}
          x2={101 + Math.cos(a) * L + 0}
          y2={101 + Math.sin(a) * L}
          stroke={INK}
          strokeWidth="5"
          strokeLinecap="round"
        />
      );
    })}
  </svg>
);

const Elephant = () => (
  <svg width="155" height="168" viewBox="0 0 155 168">
    <rect width="155" height="168" fill="#E7D4A8" />
    <g fill="#B5361E">
      <path d="M30 72 Q40 36 84 38 Q122 40 126 80 L122 118 L108 118 L104 92 L74 92 L70 122 L56 122 L54 92 L44 96 Q34 112 38 134 L26 134 Q18 100 30 72Z" />
      <circle cx="26" cy="22" r="10" fill="none" stroke="#B5361E" strokeWidth="5" />
      <path d="M118 14 L134 40 M128 14 L140 36" stroke="#B5361E" strokeWidth="4" fill="none" />
      <path d="M40 150 l6 -26 l6 26z M96 150 l6 -26 l6 26z" />
    </g>
  </svg>
);

const Ring = () => (
  <svg width="84" height="70" viewBox="0 0 84 70">
    <ellipse cx="42" cy="38" rx="38" ry="30" fill="none" stroke={ORANGE} strokeWidth="2.5" opacity="0.8" />
  </svg>
);

/* tile: x,y,w,h in the reference's 1276×718 space */
const photo = (src, bg) => (
  <Img src={src} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
);

const TILES = [
  { x: 611, y: 0, w: 0, h: 0, z: 0 }, // spacer (keeps indices stable)
  { x: 746, y: 12, w: 350, h: 198, z: 1, bg: BEIGE, op: 0.9, r: 0.6 },
  { x: 228, y: 326, w: 284, h: 250, z: 1, bg: PEACH, op: 0.85, r: 0 },
  { x: 606, y: 550, w: 196, h: 114, z: 1, bg: BEIGE, op: 0.9, r: 0 },
  { x: 30, y: 55, w: 165, h: 172, z: 2, r: -1.5, img: IMG.giraffe, bg: "#8E2F1E" },
  { x: 200, y: 32, w: 215, h: 230, z: 3, r: 1, img: IMG.dancer, bg: "#7A2A1A" },
  { x: 731, y: 2, w: 134, h: 140, z: 3, r: 0, img: IMG.ram, bg: "#CBB890" },
  { x: 1075, y: 70, w: 128, h: 142, z: 3, r: 2, node: <Bullseye /> },
  { x: 537, y: 243, w: 202, h: 202, z: 6, r: 0, node: <Asterisk /> },
  { x: 630, y: 320, w: 222, h: 215, z: 4, r: 0, img: IMG.couple, bg: "#D98A45" },
  { x: 876, y: 256, w: 248, h: 258, z: 5, r: 1, img: IMG.bull, bg: "#2B1A12" },
  { x: 111, y: 302, w: 155, h: 168, z: 3, r: 0, node: <Elephant /> },
  { x: 328, y: 556, w: 278, h: 126, z: 3, r: 0.5, img: IMG.tribe, bg: "#B8532E" },
  { x: 802, y: 490, w: 232, h: 192, z: 6, r: -0.5, img: IMG.fire, bg: "#B0301A" },
  { x: 1138, y: 487, w: 140, h: 175, z: 3, r: -4, img: IMG.green, bg: "#2E4A3A" },
  { x: 1207, y: 200, w: 70, h: 190, z: 3, r: 3, img: IMG.raven, bg: "#3A241A" },
  { x: 485, y: -2, w: 150, h: 120, z: 3, r: 0, node: <Bird /> },
  { x: 0, y: 520, w: 130, h: 155, z: 3, r: 0, node: <Moose /> },
  { x: 252, y: 653, w: 84, h: 70, z: 3, r: 0, node: <Ring /> },
  { x: 676, y: 688, w: 150, h: 60, z: 3, r: 0, img: IMG.tribe, bg: "#0F0C0B" },
];

const CAPTIONS = [
  { t: "FIG. 01 — OCHRE", x: 307, y: 288, c: true },
  { t: "c. 40,000 BCE", x: 968, y: 191, c: false },
  { t: "CHARCOAL ON STONE", x: 122, y: 487, c: false },
  { t: "FIG. 07", x: 890, y: 695, c: true },
];

export const CollageScene = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const S = 1920 / 1276;
  const drift = interpolate(f, [0, 38], [1, 1.014], { extrapolateRight: "clamp" });

  const count = Math.round(
    40000 * Easing.out(Easing.cubic)(clamp01((f - 3) / 36))
  );
  const counter = count.toLocaleString("en-US").padStart(6, "0");

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 1276,
          height: 718,
          transformOrigin: "50% 50%",
          transform: `scale(${S * drift})`,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 940,
            top: 205,
            zIndex: 1,
            fontFamily: FONT,
            fontSize: 138,
            fontWeight: 500,
            letterSpacing: "-0.03em",
            color: RUST,
            whiteSpace: "nowrap",
            opacity: clamp01((f - 2) / 5) * (1 - clamp01((f - 50) / 6)),
          }}
        >
          {counter}
        </div>

        {TILES.map((t, i) => {
          if (!t.w) return null;
          const cx = t.x + t.w / 2;
          const cy = t.y + t.h / 2;
          const dist = Math.hypot(cx - 638, cy - 359);
          const delay = (dist / 700) * 6 + rnd(i) * 1.5;
          const p = sp(f, fps, delay, { damping: 11, stiffness: 115, mass: 0.9 });
          const spin = (rnd(i + 20) - 0.5) * 50;
          // exit: tiles shrink toward the centre and vanish (asterisk tile lingers, then shrinks to a glyph)
          const exitAt = i === 8 ? 52 : 40 + rnd(i + 40) * 10;
          const ex = clamp01((f - exitAt) / 9);
          const exE = Easing.in(Easing.cubic)(ex);
          const exShrink = i === 8 ? 1 - 0.9 * exE : 1 - 0.55 * exE;
          const exFade = i === 8 ? 1 : 1 - exE;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: t.x,
                top: t.y,
                width: t.w,
                height: t.h,
                zIndex: t.z,
                opacity: clamp01(p * 3) * (t.op || 1) * exFade,
                background: t.bg || "transparent",
                overflow: t.node ? "visible" : "hidden",
                transform: `translate(${(638 - cx) * (1 - p)}px, ${(359 - cy) * (1 - p)}px) scale(${(0.15 + 0.85 * p) * exShrink}) rotate(${(t.r || 0) * p + spin * (1 - p)}deg)`,
                boxShadow: t.img ? "0 6px 18px rgba(60,30,10,0.10)" : "none",
              }}
            >
              {t.img ? photo(t.img) : t.node || null}
            </div>
          );
        })}

        {CAPTIONS.map((c, i) => {
          const o = clamp01((f - 12 - i * 2) / 6);
          return (
            <div
              key={c.t}
              style={{
                position: "absolute",
                left: c.x,
                top: c.y,
                zIndex: 8,
                transform: c.c ? "translateX(-50%)" : "none",
                fontFamily: FONT,
                fontSize: 13,
                fontWeight: 500,
                letterSpacing: "0.07em",
                textTransform: c.t.startsWith("c.") ? "none" : "uppercase",
                color: "#5A5552",
                whiteSpace: "nowrap",
                opacity: o * (1 - clamp01((f - 38) / 8)),
              }}
            >
              {c.t}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
