import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { z } from "zod";

export const schema = z.object({
  scene: z.number().default(1),
  total: z.number().default(180),
});

const INK = "#1f1a16";
const PAPER = "#f6ecd5";
const RED = "#a82424";
const C = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };

const r = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const bez = (a, b, c, d, t) => {
  const u = 1 - t;
  return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
};
const circ = (cx, cy, rad) =>
  `M${cx - rad} ${cy} A${rad} ${rad} 0 1 1 ${cx + rad} ${cy} A${rad} ${rad} 0 1 1 ${cx - rad} ${cy} Z`;

/* hand-drawn stroke that "draws itself" */
function D({ d, s = 0, dur = 40, w = 3, c = INK, fill = "none", fo = 1, tf }) {
  const f = useCurrentFrame();
  const off = interpolate(f, [s, s + dur], [1, 0], C);
  const fa = fill === "none" ? 0 : interpolate(f, [s + dur * 0.6, s + dur + 12], [0, fo], C);
  return (
    <g transform={tf}>
      {fill !== "none" && <path d={d} fill={fill} opacity={fa} />}
      <path
        d={d}
        pathLength="1"
        strokeDasharray="1 1"
        strokeDashoffset={off}
        stroke={c}
        strokeWidth={w}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={f < s ? 0 : 1}
      />
    </g>
  );
}

function Star({ x, y, s = 1, phase = 0, f, at = 0 }) {
  const tw = 0.6 + 0.4 * Math.sin(f / 8 + phase);
  const a = interpolate(f, [at, at + 12], [0, 1], C);
  return (
    <path
      d="M0 -14 L3.5 -3.5 L14 0 L3.5 3.5 L0 14 L-3.5 3.5 L-14 0 L-3.5 -3.5 Z"
      fill={INK}
      opacity={a * tw}
      transform={`translate(${x} ${y}) scale(${s * tw})`}
    />
  );
}

/* 1 — ख़्वाबगाहों से रवानगी / बादलों पे दीवानगी : clouds, moon, stars */
function Cloud({ x, y, s = 1, start, f, drift = 30 }) {
  const dx = Math.sin((f + start * 4) / 60) * drift;
  const d = "M20 90 C-20 90 -20 40 25 40 C25 0 85 -10 105 25 C125 0 185 10 180 50 C215 50 220 90 180 90 Z";
  return (
    <g transform={`translate(${x + dx} ${y}) scale(${s})`}>
      <D d={d} s={start} dur={45} w={3.2} fill={PAPER} fo={0.95} />
    </g>
  );
}
function SceneClouds({ f }) {
  return (
    <g>
      <D d="M500 60 A70 70 0 1 0 560 190 A56 56 0 1 1 500 60 Z" s={0} dur={50} w={3.5} fill="#e9d9ae" fo={0.9} />
      <Cloud x={40} y={130} s={1.5} start={10} f={f} />
      <Cloud x={330} y={250} s={1.1} start={30} f={f} drift={40} />
      <Cloud x={90} y={370} s={1.3} start={50} f={f} drift={25} />
      <Star x={420} y={210} f={f} at={20} phase={0} />
      <Star x={600} y={300} s={0.8} f={f} at={40} phase={2} />
      <Star x={250} y={90} s={0.9} f={f} at={30} phase={4} />
      <Star x={560} y={450} s={0.7} f={f} at={60} phase={1} />
      <Star x={30} y={40} s={0.7} f={f} at={50} phase={3} />
    </g>
  );
}

/* 2 — चिट्ठियाँ माहताब से : moon sending letters */
function SceneMoon({ f }) {
  const dots = [];
  for (let i = 0; i < 170; i++) {
    const th = r(i) * Math.PI * 2;
    const rad = 118 * Math.sqrt(r(i + 500));
    const x = 330 + rad * Math.cos(th);
    const y = 200 + rad * Math.sin(th);
    if (x - 330 + (y - 200) < 30) continue;
    const a = interpolate(f, [30 + i * 0.25, 40 + i * 0.25], [0, 0.75], C);
    dots.push(<circle key={i} cx={x} cy={y} r={1.7} fill={INK} opacity={a} />);
  }
  const letters = [0, 1, 2].map((i) => {
    const st = 50 + i * 32;
    const p = interpolate(f, [st, st + 90], [0, 1], C);
    const a = interpolate(f, [st, st + 10], [0, 1], C);
    const x = [190, 330, 470][i] + Math.sin(f / 15 + i) * 14;
    const y = 330 + p * [360, 300, 380][i];
    const rot = [-12, 6, 14][i] + Math.sin(f / 12 + i) * 5;
    return (
      <g key={i} opacity={a} transform={`translate(${x} ${y}) rotate(${rot})`}>
        <rect x={-50} y={-33} width={100} height={66} fill={PAPER} stroke={INK} strokeWidth={3} />
        <path d="M-50 -33 L0 5 L50 -33" fill="none" stroke={INK} strokeWidth={3} />
        <circle cx={0} cy={5} r={6} fill={RED} />
      </g>
    );
  });
  return (
    <g>
      <D d={circ(330, 200, 120)} s={0} dur={50} w={4} fill="#f1e4bd" fo={0.9} />
      <D d={circ(280, 160, 18)} s={25} dur={20} w={2.5} />
      <D d={circ(380, 130, 11)} s={30} dur={20} w={2.5} />
      <D d={circ(300, 250, 14)} s={35} dur={20} w={2.5} />
      {dots}
      <path
        d="M330 330 C290 430 390 500 330 600"
        fill="none"
        stroke={INK}
        strokeWidth={2.5}
        strokeDasharray="4 12"
        strokeLinecap="round"
        opacity={interpolate(f, [40, 60], [0, 0.7], C)}
      />
      {letters}
    </g>
  );
}

/* 3 — शबाब / बेनक़ाब : stippled eye, veil lifts */
function SceneEye({ f }) {
  const X = [50, 150, 510, 610];
  const Y = [330, 200, 200, 330];
  const lashes = [];
  for (let k = 0; k <= 12; k++) {
    const t = 0.08 + (0.84 * k) / 12;
    const x = bez(X[0], X[1], X[2], X[3], t);
    const y = bez(Y[0], Y[1], Y[2], Y[3], t);
    const dx = ((x - 330) / 280) * 16;
    const dy = -(18 + (1 - Math.abs(2 * t - 1)) * 16);
    lashes.push(<D key={k} d={`M${x} ${y} l${dx} ${dy}`} s={30 + k * 2} dur={12} w={3} />);
  }
  const dots = [];
  for (let i = 0; i < 230; i++) {
    const t = 0.05 + 0.9 * r(i);
    const x = bez(X[0], X[1], X[2], X[3], t) + (r(i + 700) - 0.5) * 20;
    const y = bez(Y[0], Y[1], Y[2], Y[3], t) - (6 + r(i + 300) * 78 * Math.sin(Math.PI * t));
    const a = interpolate(f, [30 + i * 0.2, 40 + i * 0.2], [0, 0.8], C);
    dots.push(<circle key={i} cx={x} cy={y} r={1.6} fill={INK} opacity={a} />);
  }
  const tx = interpolate(f, [70, 145], [0, 780], C);
  const ty = interpolate(f, [70, 145], [0, -110], C);
  const rot = interpolate(f, [70, 145], [0, -14], C);
  const va = interpolate(f, [0, 18], [0, 0.6], C);
  return (
    <g>
      <D d="M70 190 C200 90 460 90 600 190" s={0} dur={35} w={9} />
      <D d="M50 330 C150 200 510 200 610 330" s={5} dur={40} w={5} />
      <D d="M50 330 C170 440 490 440 610 330" s={15} dur={40} w={4} />
      <D d={circ(330, 318, 64)} s={30} dur={35} w={4} fill="#e3cf9f" fo={0.5} />
      <D d={circ(330, 318, 28)} s={50} dur={20} w={3} fill={INK} fo={1} />
      <circle cx={348} cy={300} r={10} fill={PAPER} opacity={interpolate(f, [65, 75], [0, 1], C)} />
      {lashes}
      {dots}
      <g transform={`translate(${tx} ${ty}) rotate(${rot} 300 300)`} opacity={va}>
        <path
          d="M-60 150 C100 120 300 190 480 140 C560 120 640 150 700 130 L700 460 C620 490 560 440 470 470 C340 505 220 440 100 480 C20 500 -30 470 -60 480 Z"
          fill={RED}
          stroke="#6e1616"
          strokeWidth={3}
        />
        <path d="M0 250 C150 280 300 230 560 270" fill="none" stroke="#6e1616" strokeWidth={2} opacity={0.6} />
        <path d="M0 360 C160 330 330 390 600 350" fill="none" stroke="#6e1616" strokeWidth={2} opacity={0.6} />
      </g>
    </g>
  );
}

/* 4 — गुज़ारिशों पे ग़ौर कीजिए : a handwritten plea */
function wave(x, y, n) {
  let d = `M${x} ${y} q14 -16 28 0`;
  for (let i = 1; i < n; i++) d += " t28 0";
  return d;
}
function SceneLetter({ f }) {
  const lens = [16, 14, 16, 10, 12];
  const k = 1 + 0.06 * Math.sin(f / 6);
  return (
    <g>
      <D d="M60 120 H600 V700 H60 Z" s={0} dur={45} w={4} fill="#f4ead2" fo={1} />
      <D d="M40 108 Q60 90 80 108 H580 Q600 90 620 108 Q600 126 580 126 H80 Q60 126 40 108 Z" s={10} dur={30} w={3.5} fill="#e4d2a6" fo={1} />
      {lens.map((n, i) => (
        <D key={i} d={wave(90, 210 + i * 62, n)} s={30 + i * 22} dur={40} w={3} />
      ))}
      <D
        d="M330 560 C330 530 280 520 280 560 C280 600 330 620 330 650 C330 620 380 600 380 560 C380 520 330 530 330 560 Z"
        s={150}
        dur={30}
        w={3.5}
        c="#6e1616"
        fill={RED}
        fo={0.95}
        tf={`translate(330 590) scale(${f > 175 ? k : 1}) translate(-330 -590)`}
      />
    </g>
  );
}

/* 5 — बहारों की गुलाब से : rose with falling petals */
const PETAL = "M0 0 C-62 -36 -56 -118 0 -128 C56 -118 62 -36 0 0 Z";
function SceneRose({ f }) {
  const layers = [
    { sc: 1, rots: [0, 72, 144, 216, 288], fill: "#a82424", s: 40 },
    { sc: 0.72, rots: [36, 108, 180, 252, 324], fill: "#8f1c1c", s: 60 },
    { sc: 0.46, rots: [10, 82, 154, 226, 298], fill: "#7a1414", s: 80 },
  ];
  const falling = [0, 1, 2, 3, 4].map((i) => {
    const st = 110 + i * 16;
    const p = interpolate(f, [st, st + 80], [0, 1], C);
    const a = interpolate(f, [st, st + 8, st + 70, st + 80], [0, 1, 1, 0], C);
    const x = 330 + (i - 2) * 70 + Math.sin(f / 10 + i) * 20 + p * (i % 2 ? 60 : -60);
    const y = 480 + p * 250;
    return (
      <path
        key={i}
        d={PETAL}
        fill={RED}
        stroke={INK}
        strokeWidth={5}
        opacity={a}
        transform={`translate(${x} ${y}) rotate(${p * 220}) scale(0.2)`}
      />
    );
  });
  const petals = [];
  layers.forEach((L, li) => {
    L.rots.forEach((rt, i) => {
      petals.push(
        <D
          key={li + "-" + i}
          d={PETAL}
          s={L.s + i * 4}
          dur={26}
          w={3}
          fill={L.fill}
          fo={0.92}
          tf={`translate(330 340) rotate(${rt}) scale(${L.sc})`}
        />
      );
    });
  });
  return (
    <g>
      <D d="M330 400 C322 500 345 600 322 740" s={0} dur={50} w={6} c="#3b4a2c" />
      <D d="M326 610 C260 580 215 600 190 550 C260 540 310 560 326 610 Z" s={30} dur={30} w={3} c="#3b4a2c" fill="#7d9158" fo={0.85} />
      <D d="M336 520 C400 490 450 510 475 460 C405 455 355 475 336 520 Z" s={40} dur={30} w={3} c="#3b4a2c" fill="#7d9158" fo={0.85} />
      <D d="M325 560 l-14 -10 M335 650 l14 -10" s={50} dur={15} w={3} c="#3b4a2c" />
      {petals}
      <D d="M330 340 m-10 0 a10 10 0 1 1 10 10 a16 16 0 1 1 -16 -16" s={100} dur={20} w={2.5} c={PAPER} />
      {falling}
    </g>
  );
}

/* 6 — शोख़ियाँ : playful butterflies */
function Butterfly({ x0, y0, s, color, phase, f, at }) {
  const x = x0 + Math.sin(f / 30 + phase) * 110;
  const y = y0 + Math.sin(f / 19 + phase * 2) * 60;
  const rot = Math.sin(f / 30 + phase) * 15;
  const sx = 0.35 + 0.65 * Math.abs(Math.cos(f * 0.35 + phase));
  const a = interpolate(f, [at, at + 14], [0, 1], C);
  const wing = (
    <g>
      <path d="M0 0 C40 -70 110 -70 90 -10 C80 20 30 30 0 0 Z" fill={color} fillOpacity={0.85} stroke={INK} strokeWidth={3} />
      <path d="M0 0 C30 20 70 40 50 80 C20 90 0 40 0 0 Z" fill={color} fillOpacity={0.7} stroke={INK} strokeWidth={3} />
      <circle cx={62} cy={-30} r={9} fill={PAPER} opacity={0.8} />
      <circle cx={34} cy={48} r={6} fill={PAPER} opacity={0.8} />
    </g>
  );
  return (
    <g opacity={a} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <g transform={`scale(${sx} 1)`}>{wing}</g>
      <g transform={`scale(${-sx} 1)`}>{wing}</g>
      <path d="M0 -24 C0 10 0 40 0 70" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d="M0 -24 q-12 -22 -26 -26 M0 -24 q12 -22 26 -26" stroke={INK} strokeWidth={2.5} fill="none" strokeLinecap="round" />
    </g>
  );
}
function SceneButterflies({ f }) {
  return (
    <g>
      <Butterfly x0={190} y0={220} s={1.0} color={RED} phase={0} f={f} at={5} />
      <Butterfly x0={430} y0={400} s={1.3} color="#c98a1c" phase={2} f={f} at={25} />
      <Butterfly x0={250} y0={580} s={0.8} color="#2d4a6b" phase={4} f={f} at={45} />
      <Star x={60} y={120} f={f} at={30} phase={1} />
      <Star x={600} y={140} s={0.9} f={f} at={40} phase={3} />
      <Star x={580} y={560} s={0.8} f={f} at={55} phase={5} />
      <Star x={90} y={470} s={0.7} f={f} at={65} phase={2} />
    </g>
  );
}

export default function Visuals({ scene = 1, total = 180 }) {
  const f = useCurrentFrame();
  const op = interpolate(f, [0, 10, total - 14, total], [0, 1, 1, 0], C);
  let body = null;
  if (scene === 1) body = <SceneClouds f={f} />;
  else if (scene === 2) body = <SceneMoon f={f} />;
  else if (scene === 3) body = <SceneEye f={f} />;
  else if (scene === 4) body = <SceneLetter f={f} />;
  else if (scene === 5) body = <SceneRose f={f} />;
  else body = <SceneButterflies f={f} />;
  return (
    <AbsoluteFill style={{ opacity: op }}>
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
      >
        <g transform="translate(1180 160)">{body}</g>
      </svg>
    </AbsoluteFill>
  );
}
