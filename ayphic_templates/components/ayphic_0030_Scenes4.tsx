import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate, Easing, AbsoluteFill } from "remotion";

const INK = "#1A1A1C";
const ORANGE = "#E8501C";
const RUSTRED = "#C4573A";
const AMBER = "#E0A030";
const PAPER = "#F3F1F2";
const MONO = "'IBM Plex Mono','SFMono-Regular','Courier New',monospace";
const FONT = "'Inter','Helvetica Neue',Helvetica,Arial,sans-serif";

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const sp = (frame, fps, delay = 0, cfg = {}) =>
  Math.max(0, spring({ frame: frame - delay, fps, config: { damping: 14, stiffness: 140, mass: 0.8, ...cfg } }));

const CX = 638;
const CY = 359;

/* ───────── figure art (1276×718 space) ───────── */
const Steel = () => (
  <linearGradient id="steelg" x1="0" x2="1">
    <stop offset="0" stopColor="#9A9DA3" />
    <stop offset="0.5" stopColor="#4A4C52" />
    <stop offset="1" stopColor="#7C7F86" />
  </linearGradient>
);

const Knife = () => (
  <g>
    <defs><Steel /></defs>
    <path d="M636 104 Q670 150 666 300 L666 340 L614 340 L614 250 Q614 160 636 104Z" fill="url(#steelg)" stroke={INK} strokeWidth="1.5" />
    <rect x="614" y="340" width="52" height="150" rx="10" fill="#5A3A22" stroke={INK} strokeWidth="1.5" />
    <circle cx="640" cy="372" r="3" fill="#D9C7A8" /><circle cx="640" cy="440" r="3" fill="#D9C7A8" />
  </g>
);
const Dagger = () => (
  <g>
    <defs><Steel /></defs>
    <path d="M638 104 L650 150 L648 420 L628 420 L626 150Z" fill="url(#steelg)" stroke={INK} strokeWidth="1.5" />
    <rect x="596" y="420" width="84" height="16" rx="6" fill="#3A3C40" stroke={INK} strokeWidth="1.5" />
    <rect x="631" y="436" width="14" height="64" fill="#5A3A22" stroke={INK} strokeWidth="1.2" />
    <circle cx="638" cy="512" r="12" fill="#3A3C40" stroke={INK} strokeWidth="1.5" />
  </g>
);
const Shears = () => (
  <g fill="none" stroke={INK} strokeWidth="2">
    <path d="M638 330 L580 120 L600 118 L650 320Z" fill="#8D9097" />
    <path d="M638 330 L696 120 L676 118 L626 320Z" fill="#6A6D73" />
    <path d="M638 330 L596 470" strokeWidth="9" /><path d="M638 330 L680 470" strokeWidth="9" />
    <circle cx="590" cy="505" r="38" strokeWidth="8" /><circle cx="686" cy="505" r="38" strokeWidth="8" />
    <circle cx="638" cy="330" r="7" fill={INK} />
  </g>
);
const Point = () => (
  <g>
    <path d="M638 108 Q706 196 694 304 Q686 362 652 384 L652 470 L624 470 L624 384 Q590 362 582 304 Q570 196 638 108Z" fill="#7A776F" stroke={INK} strokeWidth="2" />
    <path d="M638 140 L638 380 M638 200 Q606 260 612 330 M638 200 Q670 260 664 330" stroke="#4A4843" strokeWidth="1.2" fill="none" />
  </g>
);
const Study = () => (
  <g fill="none" stroke={INK}>
    <circle cx={CX} cy={CY} r="140" strokeWidth="1.4" />
    <path d="M638 226 L548 412 L728 412Z" strokeWidth="2.2" />
    <path d="M638 226 L638 412 M593 319 L683 319 M548 412 L728 226 M728 412 L548 226" strokeWidth="1" opacity="0.7" />
    {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${600 + i * 6} ${400 - i * 6} L${616 + i * 6} ${412}`} strokeWidth="0.8" />)}
    <path d="M500 280 Q470 330 510 380 Q540 340 520 300Z" strokeWidth="1.2" opacity="0.7" />
    <circle cx={CX} cy={CY} r="165" strokeWidth="0.8" strokeDasharray="4 4" opacity="0.5" />
  </g>
);
const spiral = () => {
  let d = "M638 359";
  for (let t = 0; t < 6 * Math.PI * 2; t += 0.3) {
    const r = 4 + t * 2.4;
    d += ` L${638 + Math.cos(t) * r} ${359 + Math.sin(t) * r}`;
  }
  return d;
};
const Disc = () => (
  <g>
    <defs>
      <radialGradient id="stoneg" cx="0.4" cy="0.35">
        <stop offset="0" stopColor="#8E9A8A" />
        <stop offset="1" stopColor="#4F5A4F" />
      </radialGradient>
    </defs>
    <circle cx={CX} cy={CY} r="140" fill="url(#stoneg)" stroke={INK} strokeWidth="2" />
    <circle cx={CX} cy={CY} r="122" fill="none" stroke="#2F382F" strokeWidth="1.5" />
    {Array.from({ length: 6 }, (_, i) => {
      const a = (i / 6) * Math.PI * 2;
      return <path key={i} d={`M${CX + Math.cos(a) * 40} ${CY + Math.sin(a) * 40} L${CX + Math.cos(a) * 140} ${CY + Math.sin(a) * 140}`} stroke="#2F382F" strokeWidth="2" />;
    })}
    <path d={spiral()} fill="none" stroke="#2F382F" strokeWidth="2" />
  </g>
);
const Wheel = () => (
  <g fill="none" stroke={INK}>
    <circle cx={CX} cy={CY} r="142" strokeWidth="7" />
    <circle cx={CX} cy={CY} r="124" strokeWidth="2" />
    {Array.from({ length: 16 }, (_, i) => {
      const a = (i / 16) * Math.PI * 2;
      return <path key={i} d={`M${CX + Math.cos(a) * 16} ${CY + Math.sin(a) * 16} L${CX + Math.cos(a) * 124} ${CY + Math.sin(a) * 124}`} strokeWidth="2.2" />;
    })}
    <circle cx={CX} cy={CY} r="16" strokeWidth="3" fill={PAPER} />
    <circle cx={CX} cy={CY} r="5" fill={INK} />
  </g>
);
const gearPath = () => {
  const N = 56;
  let d = "";
  for (let i = 0; i < N; i++) {
    const a0 = (i / N) * Math.PI * 2;
    const a1 = ((i + 0.5) / N) * Math.PI * 2;
    const R1 = 152, R0 = 136;
    const p = (a, r) => `${CX + Math.cos(a) * r} ${CY + Math.sin(a) * r}`;
    d += `${i === 0 ? "M" : "L"}${p(a0, R0)} L${p(a0 + 0.004, R1)} L${p(a1 - 0.004, R1)} L${p(a1, R0)} `;
  }
  return d + "Z";
};
const Gear = () => (
  <g>
    <defs>
      <radialGradient id="gearg" cx="0.4" cy="0.35">
        <stop offset="0" stopColor="#5A5148" />
        <stop offset="1" stopColor="#1E1A17" />
      </radialGradient>
    </defs>
    <path d={gearPath()} fill="url(#gearg)" stroke="#141210" strokeWidth="1" />
    {Array.from({ length: 6 }, (_, i) => (
      <ellipse key={i} cx={CX + Math.cos((i / 6) * Math.PI * 2) * 72} cy={CY + Math.sin((i / 6) * Math.PI * 2) * 72} rx="40" ry="17" fill={PAPER} transform={`rotate(${(i / 6) * 360 + 30} ${CX + Math.cos((i / 6) * Math.PI * 2) * 72} ${CY + Math.sin((i / 6) * Math.PI * 2) * 72})`} />
    ))}
    <circle cx={CX} cy={CY} r="20" fill={PAPER} />
  </g>
);
const Movement = () => (
  <g fill="none" stroke="#3A3836" strokeWidth="1">
    <circle cx={CX} cy={CY} r="152" strokeWidth="1.6" />
    <circle cx={CX} cy={CY} r="138" />
    {Array.from({ length: 60 }, (_, i) => {
      const a = (i / 60) * Math.PI * 2;
      return <path key={i} d={`M${CX + Math.cos(a) * 140} ${CY + Math.sin(a) * 140} L${CX + Math.cos(a) * 148} ${CY + Math.sin(a) * 148}`} strokeWidth="0.8" />;
    })}
    {[[-60, -30, 44], [30, 20, 34], [-20, 70, 28], [85, -50, 22], [-95, 40, 20], [10, -80, 18]].map(([x, y, r], i) => (
      <g key={i}>
        <circle cx={CX + x} cy={CY + y} r={r} stroke={i % 2 ? RUSTRED : "#3A3836"} />
        <circle cx={CX + x} cy={CY + y} r={r * 0.55} />
        <circle cx={CX + x} cy={CY + y} r={r * 0.15} fill="#3A3836" />
      </g>
    ))}
    <path d="M520 300 Q560 240 640 250 M700 430 Q760 400 770 340" stroke={RUSTRED} />
  </g>
);

const Hatch = ({ id }) => (
  <pattern id={id} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <path d="M0 0 L0 6" stroke={INK} strokeWidth="1.6" />
  </pattern>
);
const Hammer = ({ rot }) => (
  <g transform={`rotate(${rot} ${CX} ${CY})`}>
    <rect x={CX - 18} y={CY - 150} width="36" height="330" fill="url(#hatchm)" stroke={INK} strokeWidth="2.4" />
    <rect x={CX - 60} y={CY - 180} width="120" height="52" fill="url(#hatchm)" stroke={INK} strokeWidth="2.6" />
  </g>
);
const Mallet = () => (
  <g>
    <defs><Hatch id="hatchm" /></defs>
    <circle cx={CX} cy={CY} r="238" fill="none" stroke={INK} strokeWidth="1.8" opacity="0.9" transform="scale(0.62) translate(390 237)" />
    <Hammer rot={45} />
    <Hammer rot={-45} />
    <g stroke={INK} strokeWidth="1.2" fill="none" strokeDasharray="14 5 3 5">
      <path d="M638 140 L638 600" /><path d="M370 359 L910 359" /><path d="M470 190 L810 530" /><path d="M806 190 L470 530" />
    </g>
    <text x="800" y="150" fontFamily={FONT} fontStyle="italic" fontSize="17" fill={INK}>1/45 d</text>
    <text x="790" y="440" fontFamily={FONT} fontStyle="italic" fontSize="17" fill={INK} transform="rotate(62 790 440)">r = 2d</text>
    <text x="620" y="640" fontFamily={MONO} fontSize="10.5" fill="#8B8686">D = 600</text>
  </g>
);

const FIGS = [
  { n: 3, name: "KNIFE", s: 0, e: 8, Art: Knife, coord: "412,288" },
  { n: 4, name: "DAGGER", s: 8, e: 15, Art: Dagger, coord: "640,309" },
  { n: 5, name: "SHEARS", s: 15, e: 23, Art: Shears, coord: "598,512" },
  { n: 6, name: "POINT", s: 23, e: 30, Art: Point, coord: "701,377" },
  { n: 7, name: "STUDY", s: 30, e: 45, Art: Study, coord: "744,455" },
  { n: 8, name: "DISC", s: 45, e: 53, Art: Disc, coord: "812,364" },
  { n: 9, name: "WHEEL", s: 53, e: 60, Art: Wheel, coord: "930,221" },
  { n: 10, name: "GEAR", s: 60, e: 68, Art: Gear, coord: "505,640" },
  { n: 11, name: "MOVEMENT", s: 68, e: 75, Art: Movement, coord: "288,411" },
  { n: 12, name: "MALLET & IRON", s: 75, e: 90, Art: Mallet, coord: "988,529", up: true },
];
const LIST = ["HAMMER", "AXE", "KNIFE", "DAGGER", "SHEARS", "POINT", "STUDY", "DISC", "WHEEL", "GEAR", "MOVEMENT", "MALLET & IRON"];

const Hammers = ({ size = 44 }) => (
  <svg width={size} height={size} viewBox="-22 -22 44 44">
    <g stroke={INK} strokeWidth="3.4" strokeLinecap="round" fill={INK}>
      <g transform="rotate(45)"><path d="M0 -16 L0 18" /><rect x="-10" y="-18" width="20" height="8" rx="1.5" /></g>
      <g transform="rotate(-45)"><path d="M0 -16 L0 18" /><rect x="-10" y="-18" width="20" height="8" rx="1.5" /></g>
    </g>
  </svg>
);

/* ───────── Plate II continuation + closing line ───────── */
export const PlateTools = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const S = 1920 / 1276;
  const cur = FIGS.find((g) => f >= g.s && f < g.e) || (f < 0 ? FIGS[0] : null);
  const hold = FIGS[FIGS.length - 1];
  const fig = cur || (f >= 90 ? hold : FIGS[0]);
  const cf = clamp01((f - 90) / 8);
  const chrome = 1 - cf;
  const txt = { fontFamily: MONO, fontSize: 10.5, letterSpacing: "0.02em" };

  // figure draw
  const lf = f - fig.s;
  const dur = fig.e - fig.s;
  const dotted = interpolate(lf, [0, dur * 0.75], [1, 0.25], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const wipe = clamp01((lf - 1) / Math.max(4, dur * 0.55));
  const shrink = fig.n === 12 ? 1 - 0.88 * Easing.inOut(Easing.cubic)(clamp01((f - 88) / 9)) : 1;
  const figOut = fig.n === 12 ? 1 - clamp01((f - 97) / 3) : 1;
  const Art = fig.Art;

  // closing icon + typed line
  const full = "Wearing a different tool";
  const iconIn = sp(f, fps, 96, { damping: 9, stiffness: 190, mass: 0.7 });
  const typed = f < 105 ? "" : f < 109 ? "We" : full.slice(0, Math.min(full.length, 2 + (f - 108)));
  const showDot = f >= 105 && f < 142;
  const cornerOut = f >= 105 ? 0 : 1;
  const off = 36 * iconIn;

  return (
    <AbsoluteFill style={{ background: PAPER, backgroundImage: "radial-gradient(circle, rgba(20,20,30,0.08) 1px, transparent 1.5px)", backgroundSize: "7px 7px" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1276, height: 718, transformOrigin: "0 0", transform: `scale(${S})` }}>
        <svg width="1276" height="718" viewBox="0 0 1276 718" style={{ position: "absolute", left: 0, top: 0 }}>
          <defs>
            <pattern id="dotpat" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r="2.5" fill="white" /></pattern>
            <mask id="dotmask"><rect width="1276" height="718" fill="url(#dotpat)" /></mask>
            <mask id="wipemask">
              <rect x="0" y={fig.up ? 718 * (1 - wipe) : 0} width="1276" height={718 * wipe} fill="white" />
            </mask>
          </defs>
          <g stroke="#D5D1D1" fill="none" strokeWidth="1">
            <path d="M22 26 Q638 6 1254 26 Q1266 360 1254 692 Q638 712 22 692 Q10 360 22 26Z" />
            <path d="M80 40 Q82 360 80 680" /><path d="M490 20 Q492 360 490 700" />
            <path d="M638 14 L638 704" stroke="#C9C4C4" /><path d="M930 22 Q932 360 930 696" />
            <path d="M14 359 L1262 359" stroke="#C9C4C4" />
            <path d="M16 140 Q638 128 1260 140" /><path d="M16 520 Q638 530 1260 520" />
          </g>

          <g opacity={chrome}>
            {[[360, 87], [915, 87], [360, 630], [915, 630]].map(([x, y], i) => (
              <rect key={i} x={x - 4.5} y={y - 4.5} width="9" height="9" fill={AMBER} />
            ))}
            <g stroke={ORANGE} strokeWidth="1.3" fill="none" opacity="0.8">
              <path d="M326 60 V44 H342" /><path d="M952 44 H936 M952 44 V60" />
              <path d="M326 656 V672 H342" /><path d="M952 672 H936 M952 672 V656" />
            </g>
            <text x="326" y="38" {...txt} fill={RUSTRED}>TRK {String(fig.n).padStart(2, "0")} · {fig.name}</text>
            <text x="917" y="676" {...txt} fill={RUSTRED}>{fig.coord.replace(",", ",")}</text>
          </g>

          {f < 100 ? (
            <g opacity={figOut} transform={`translate(${CX} ${CY}) scale(${shrink}) translate(${-CX} ${-CY})`}>
              <g mask="url(#dotmask)" opacity={dotted}><Art /></g>
              <g mask="url(#wipemask)"><Art /></g>
            </g>
          ) : null}

          <g opacity={0.9} stroke="#CFCACA" strokeWidth="1">
            {Array.from({ length: 63 }, (_, i) => <path key={i} d={`M${24 + i * 19.8} 680 v${i % 5 === 0 ? 8 : 4}`} />)}
          </g>
        </svg>

        <div style={{ ...txt, position: "absolute", left: 26, top: 8, fontSize: 11, fontWeight: 700, fontStyle: "italic", color: INK }}>PLATE II · ON THE PERSISTENCE OF FORM</div>
        <div style={{ ...txt, position: "absolute", right: 26, top: 12, fontSize: 11, fontWeight: 700, fontStyle: "italic", color: INK }}>FIG. {String(fig.n).padStart(2, "0")} / 12</div>
        <div style={{ ...txt, position: "absolute", right: 26, bottom: 18, fontSize: 11, fontWeight: 700, fontStyle: "italic", color: INK, opacity: chrome }}>FIG. {String(fig.n).padStart(2, "0")} — {fig.name}</div>
        <div style={{ ...txt, position: "absolute", left: 28, bottom: 6, color: "#9B9696", fontSize: 11, opacity: chrome }}>Silhouette held constant across all twelve figures, only the material changes.</div>

        <div style={{ ...txt, position: "absolute", left: 30, top: 214, color: "#9B9696", lineHeight: "17px", opacity: chrome }}>
          <div>§ 2.1</div><div style={{ marginTop: 14 }}>one instinct,</div><div>many tools.</div>
          <div style={{ marginTop: 14 }}>scale &nbsp;1 : 1</div><div>units &nbsp;px</div><div>grid &nbsp;&nbsp;40</div>
        </div>
        <div style={{ ...txt, position: "absolute", left: 1122, top: 188, lineHeight: "19.7px", opacity: chrome }}>
          {LIST.map((name, i) => {
            const active = i === fig.n - 1;
            return (
              <div key={name} style={{ color: active ? INK : "#C6C1C1", position: "relative", fontWeight: active ? 600 : 400 }}>
                {active ? <span style={{ position: "absolute", left: -12, top: 6, width: 6, height: 6, background: AMBER }} /> : null}
                {String(i + 1).padStart(2, "0")}&nbsp;&nbsp;{name}
              </div>
            );
          })}
        </div>
      </div>

      {/* closing icon + typed line (1920 space) */}
      {f >= 96 ? (
        <>
          <div style={{ position: "absolute", left: 0, top: 541, width: 1920, transform: "translateY(-50%)", display: "flex", justifyContent: "center", alignItems: "center", gap: 14 }}>
            <div style={{ transform: `scale(${iconIn})` }}><Hammers size={46} /></div>
            <div style={{ fontFamily: FONT, fontSize: 54, fontWeight: 500, letterSpacing: "-0.025em", color: INK, whiteSpace: "pre", minHeight: 64, lineHeight: "64px" }}>{typed}</div>
            {showDot ? <div style={{ width: 9, height: 9, background: ORANGE, marginTop: 24 }} /> : null}
          </div>
          {cornerOut ? (
            [[-off, -off, AMBER], [off, -off, ORANGE], [-off, off, ORANGE], [off, off, AMBER]].map(([dx, dy, c], i) => (
              <div key={i} style={{ position: "absolute", left: 960 + dx, top: 541 + dy, width: 6, height: 6, borderRadius: 3, background: c, transform: "translate(-50%,-50%)", opacity: clamp01(iconIn) }} />
            ))
          ) : null}
        </>
      ) : null}
    </AbsoluteFill>
  );
};
