import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
export const ayphic = {
  schemaVersion: 1,
  width: 1920,
  height: 1080,
  fps: 60,
  durationInFrames: 900,
  backgroundColor: "#F4F4F2",
  tracks: [{
    id: "T1",
    name: "Ink Type Architecture"
  }, {
    id: "A1",
    name: "Track 2"
  }]
};

// concept: ink becomes type becomes architecture. 120 BPM, 30 beats, loops.
// concept: ink becomes type becomes architecture. 120 BPM, 30 beats, loops.
// concept: ink becomes type becomes architecture. 120 BPM, 30 beats, loops.
// concept: ink becomes type becomes architecture. 120 BPM, 30 beats, loops.
const BEAT = 30;
const PAPER = [244, 244, 242];
const INK = [14, 14, 16];
const ORANGE = [255, 74, 28];
const BLUE = [39, 64, 255];
const WHITE = [255, 255, 255];
const GRAYUI = [214, 216, 222];
const FONT = "Inter, 'Helvetica Neue', Arial, sans-serif";
const ADV = {
  " ": 0.184,
  "0": 0.682,
  "1": 0.413,
  "2": 0.63,
  "3": 0.638,
  "4": 0.69,
  "5": 0.618,
  "6": 0.646,
  "7": 0.579,
  "8": 0.642,
  "9": 0.646,
  A: 0.764,
  B: 0.65,
  C: 0.73,
  E: 0.632,
  H: 0.727,
  I: 0.281,
  K: 0.729,
  M: 0.925,
  N: 0.738,
  O: 0.746,
  P: 0.648,
  R: 0.666,
  S: 0.685,
  T: 0.656,
  U: 0.705,
  Y: 0.73,
  "\u00b7": 0.266
};
const adv = (ch, size) => (ADV[ch] || 0.7) * size;
const css = c => "rgb(" + Math.round(c[0]) + "," + Math.round(c[1]) + "," + Math.round(c[2]) + ")";
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = k => {
  const q = clamp(k, 0, 1);
  return q * q * (3 - 2 * q);
};
const seg = (x, a, d) => clamp((x - a) / d, 0, 1);
const sm = (x, a, d) => ease(seg(x, a, d));
const spring = (b, w, z) => {
  if (b <= 0) return 0;
  const t = b * 0.5;
  const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + z * w / wd * Math.sin(wd * t));
};
const sp = (x, a, w, z) => spring(x - a, w === undefined ? 14 : w, z === undefined ? 0.8 : z);
const mix = (c1, c2, k) => {
  const q = clamp(k, 0, 1);
  return [lerp(c1[0], c2[0], q), lerp(c1[1], c2[1], q), lerp(c1[2], c2[2], q)];
};
const pstr = pts => pts.map(p => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ");
function Camera({
  z,
  fx,
  fy,
  children
}) {
  return <g transform={"translate(960 540) scale(" + z + ") translate(" + -fx + " " + -fy + ")"}>{children}</g>;
}
function Txt({
  ch,
  size,
  x,
  base,
  col,
  clip
}) {
  return <text x={x} y={base} fontFamily={FONT} fontWeight={900} fontSize={size} fill={css(col)} clipPath={clip ? "url(#" + clip + ")" : undefined}>{ch}</text>;
}
function ClipBand({
  id,
  y0,
  y1
}) {
  return <clipPath id={id}>
      <rect x={-6000} y={y0} width={14000} height={y1 - y0} />
    </clipPath>;
}
function RR({
  cx,
  cy,
  w,
  h,
  r,
  col
}) {
  if (w <= 0.5 || h <= 0.5) return null;
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  return <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={rr} ry={rr} fill={css(col)} />;
}
function Ci({
  cx,
  cy,
  r,
  col
}) {
  if (r <= 0.2) return null;
  return <circle cx={cx} cy={cy} r={r} fill={css(col)} />;
}
function Cursor({
  x,
  y,
  press,
  z
}) {
  const s = 2.4 * (1 - 0.16 * press) * z;
  const base = [[3, 2], [3, 26], [9, 20.5], [13.2, 30], [17, 28.4], [12.9, 19], [21, 18.5]];
  const pts = base.map(p => [x + (p[0] - 3) * s, y + (p[1] - 2) * s]);
  return <polygon points={pstr(pts)} fill={css(INK)} stroke="#ffffff" strokeWidth={2.2 * s / 2.4} strokeLinejoin="round" />;
}

// ---------- polar shape morphing ----------
// ---------- polar shape morphing ----------
// ---------- polar shape morphing ----------
// ---------- polar shape morphing ----------
const NP = 96;
function radOf(kind, th, S) {
  if (kind === "circle") return S;
  if (kind === "square") return S * 0.8 / Math.max(Math.abs(Math.cos(th)), Math.abs(Math.sin(th)));
  if (kind === "triangle") {
    const d = ((th + Math.PI / 2) % (2 * Math.PI / 3) + 2 * Math.PI / 3) % (2 * Math.PI / 3) - Math.PI / 3;
    return S * 0.5 / Math.cos(d);
  }
  if (kind === "hex") {
    const d = (th % (Math.PI / 3) + Math.PI / 3) % (Math.PI / 3) - Math.PI / 6;
    return S * 0.87 / Math.cos(d);
  }
  return S;
}
function shapePts(cx, cy, S, spec, rot) {
  const pts = [];
  const r0 = rot * Math.PI / 180;
  for (let k = 0; k < NP; k++) {
    const th = 2 * Math.PI * k / NP;
    let r = 0;
    for (let j = 0; j < spec.length; j++) r += radOf(spec[j][0], th, S) * spec[j][1];
    pts.push([cx + r * Math.cos(th + r0), cy + r * Math.sin(th + r0)]);
  }
  return pts;
}

// ---------- tiny 3D ----------
// ---------- tiny 3D ----------
// ---------- tiny 3D ----------
// ---------- tiny 3D ----------
const LIGHT = {
  top: 1.0,
  px: 0.72,
  nx: 0.88,
  pz: 0.8,
  nz: 0.62
};
function shade(c, l) {
  const lum = 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
  if (lum < 70) return [c[0] + (255 - c[0]) * (1 - l) * 0.28, c[1] + (255 - c[1]) * (1 - l) * 0.28, c[2] + (255 - c[2]) * (1 - l) * 0.28];
  return [c[0] * l, c[1] * l, c[2] * l];
}
function cubesSvg(cubes, phiD, psiD, D, target) {
  const fl = 1400;
  const phi = phiD * Math.PI / 180;
  const psi = psiD * Math.PI / 180;
  const cphi = Math.cos(phi),
    sphi = Math.sin(phi),
    cps = Math.cos(psi),
    sps = Math.sin(psi);
  const cam = [D * cphi * sps, D * sphi, D * cphi * cps];
  const proj = (x, y, z) => {
    const qx = x - target[0],
      qy = y - target[1],
      qz = z - target[2];
    const x1 = qx * cps - qz * sps;
    const z1 = qx * sps + qz * cps;
    return [x1, qy * cphi - z1 * sphi, D - (qy * sphi + z1 * cphi)];
  };
  const order = cubes.map(c => ({
    dep: proj(c[0], c[3] / 2, c[1])[2],
    c: c
  }));
  order.sort((p, q) => q.dep - p.dep);
  const out = [];
  let key = 0;
  order.forEach(o => {
    const x = o.c[0],
      z = o.c[1],
      a = o.c[2],
      h = o.c[3],
      col = o.c[4];
    const faces = [["top", [0, 1, 0], [[-a, h, -a], [a, h, -a], [a, h, a], [-a, h, a]], [0, h, 0]], ["px", [1, 0, 0], [[a, 0, -a], [a, 0, a], [a, h, a], [a, h, -a]], [a, h / 2, 0]], ["nx", [-1, 0, 0], [[-a, 0, a], [-a, 0, -a], [-a, h, -a], [-a, h, a]], [-a, h / 2, 0]], ["pz", [0, 0, 1], [[-a, 0, a], [a, 0, a], [a, h, a], [-a, h, a]], [0, h / 2, a]], ["nz", [0, 0, -1], [[a, 0, -a], [-a, 0, -a], [-a, h, -a], [a, h, -a]], [0, h / 2, -a]]];
    faces.forEach(f => {
      const n = f[1],
        c = f[3];
      const vx = cam[0] + target[0] - (x + c[0]);
      const vy = cam[1] + target[1] - c[1];
      const vz = cam[2] + target[2] - (z + c[2]);
      if (vx * n[0] + vy * n[1] + vz * n[2] <= 0) return;
      if (f[0] !== "top" && h < 1) return;
      const pts = [];
      for (let i = 0; i < 4; i++) {
        const v = f[2][i];
        const p = proj(x + v[0], v[1], z + v[2]);
        if (p[2] < 80) return;
        pts.push([960 + fl * p[0] / p[2], 540 - fl * p[1] / p[2]]);
      }
      out.push(<polygon key={"c" + key++} points={pstr(pts)} fill={css(shade(col, LIGHT[f[0]]))} stroke={css(shade(col, LIGHT[f[0]]))} strokeWidth={0.6} strokeLinejoin="round" />);
    });
  });
  return out;
}

// ======================= SCENES =======================
// ======================= SCENES =======================
// ======================= SCENES =======================
// ======================= SCENES =======================
function S1(b) {
  let z = 1 + 0.04 * clamp(b / 3.0, 0, 1);
  let fy = 540;
  if (b >= 3.05) {
    const k = sm(b, 3.05, 0.9);
    z = Math.exp(lerp(Math.log(1.04), Math.log(8.5), k));
    fy = lerp(540, 520, k);
  }
  const el = [];
  if (b < 0.25) el.push(<Ci key="d" cx={960} cy={540} r={26} col={INK} />);else if (b < 1.25) el.push(<Ci key="c" cx={960} cy={540} r={lerp(26, 300, sp(b, 0.25, 13, 0.78))} col={INK} />);else if (b < 2.25) {
    const s2 = sp(b, 1.25, 12, 0.82);
    const w = lerp(600, 1500, s2);
    const h = lerp(600, 150, s2);
    el.push(<RR key="p" cx={960} cy={540} w={w} h={h} r={Math.min(w, h) / 2} col={INK} />);
  } else {
    const hT = [220, 380, 560, 300, 440];
    for (let i = 0; i < 5; i++) {
      const s3 = sp(b, 2.25 + i * 0.08, 13, 0.8);
      const h = lerp(150, hT[i], s3);
      const bot = lerp(615, 800, s3);
      el.push(<RR key={"k" + i} cx={960 + (i - 2) * 300} cy={bot - h / 2} w={lerp(300, 250, s3)} h={h} r={lerp(75, 24, s3)} col={INK} />);
    }
  }
  return {
    bg: PAPER,
    node: <Camera z={z} fx={960} fy={fy}>{el}</Camera>
  };
}
function S2(b) {
  const t = b - 4;
  const z = 1 + 0.05 * (t / 4);
  const words = [["INK", WHITE, 0.0, 0.78], ["BECOMES", WHITE, 1.0, 1.78], ["TYPE", ORANGE, 2.0, 99]];
  const el = [<defs key="df"><ClipBand id="band" y0={200} y1={880} /></defs>];
  let eCx = null;
  words.forEach((w, wi) => {
    const s = w[0];
    const sum100 = s.split("").reduce((a, c) => a + adv(c, 100), 0);
    const size = Math.min(660, 1560 * 100 / sum100);
    const ad = s.split("").map(c => adv(c, size));
    const track = s === "TYPE" ? 70 * sp(t, 3.0, 12, 0.85) : 0;
    const total = ad.reduce((a, c) => a + c, 0) + track * (s.length - 1);
    const cap = 0.727 * size;
    const base = 540 + cap / 2;
    let x = 960 - total / 2;
    for (let j = 0; j < s.length; j++) {
      let pin = seg(t, w[2] + j * 0.06, 0.5);
      pin = 1 - Math.pow(1 - pin, 3);
      let pout = w[3] < 90 ? seg(t, w[3] + j * 0.04, 0.3) : 0;
      pout = pout * pout;
      if (pin > 0 && pout < 1) {
        const dy = (1 - pin) * size * 1.05 - pout * size * 1.05;
        if (s === "TYPE" && j === 3) {
          const k = 1 + 3.5 * sp(t, 3.3, 11, 0.85);
          const sz = size * k;
          eCx = x + ad[j] / 2;
          el.push(<Txt key={"e" + wi + j} ch={s[j]} size={sz} x={eCx - ad[j] * k / 2} base={540 + 0.727 * sz / 2} col={w[1]} />);
        } else {
          el.push(<Txt key={"w" + wi + j} ch={s[j]} size={size} x={x} base={base + dy} col={w[1]} clip="band" />);
        }
      }
      x += ad[j] + track;
    }
  });
  const wipe = [];
  if (t >= 3.4) {
    const cx = eCx !== null ? (eCx - 960) * z + 960 : 960;
    wipe.push(<circle key="w" cx={cx} cy={540} r={lerp(0, 2000, sm(t, 3.4, 0.6))} fill={css(ORANGE)} />);
  }
  return {
    bg: INK,
    node: <g><Camera z={z} fx={960} fy={540}>{el}</Camera>{wipe}</g>
  };
}
function S3(b) {
  const t = b - 8;
  const z = 1 + 0.05 * (t / 4);
  const el = [];
  const shift = 300 * sp(t, 1.0) + 120 * sp(t, 2.0) - 246 * sp(t, 3.3);
  const rot = 180 * sp(t, 2.4, 11, 0.85) + 90 * sp(t, 3.0, 11, 0.85);
  const S_ = 250 - 156 * sp(t, 3.0);
  const off = 174 * sp(t, 3.3);
  if (t < 1.0) {
    const S0 = 250 * sp(t, 0.0, 13, 0.78);
    const m1 = sp(t, 0.5);
    el.push(<polygon key="a" points={pstr(shapePts(960, 540, S0, [["circle", 1 - m1], ["square", m1]], 0))} fill={css(WHITE)} />);
  } else {
    const m2 = sp(t, 1.2);
    const m3 = sp(t, 3.0);
    const colL = mix(WHITE, INK, m2);
    const sq = (1 - m2) * (1 - m3) + m3;
    const specL = [["square", sq], ["triangle", m2 * (1 - m3)]];
    const specR = [["square", sq], ["hex", m2 * (1 - m3)]];
    for (let r = 0; r < 3; r++) {
      const yy = 540 + (r - 1) * off;
      el.push(<polygon key={"l" + r} points={pstr(shapePts(960 - shift, yy, S_, specL, rot))} fill={css(colL)} />);
      el.push(<polygon key={"r" + r} points={pstr(shapePts(960 + shift, yy, S_, specR, rot))} fill={css(WHITE)} />);
    }
    if (t >= 2.0) {
      const g = sp(t, 2.0, 13, 0.78);
      const Sm = 250 * g - 156 * sp(t, 3.0) * g;
      for (let r = 0; r < 3; r++) {
        const yy = 540 + (r - 1) * off;
        el.push(<polygon key={"m" + r} points={pstr(shapePts(960, yy, Sm, [["circle", 1 - m3], ["square", m3]], rot))} fill={css(BLUE)} />);
      }
    }
  }
  return {
    bg: ORANGE,
    node: <Camera z={z} fx={960} fy={540}>{el}</Camera>
  };
}
const COLS3 = [INK, BLUE, WHITE];
const P1 = [[80, 220, 120], [300, 140, 260], [180, 340, 100]];
const P2 = [[240, 100, 320], [120, 380, 200], [300, 160, 140]];
const P3 = [[120, 200, 280], [160, 360, 240], [100, 300, 420]];
function S4(b) {
  const t = b - 12;
  const zoom = 1.05 + 0.07 * (t / 4);
  const D = 1400 / zoom;
  const phi = 90 - 50 * sp(t, 0.3, 10, 0.9) - 28 * sp(t, 3.0, 10, 0.9);
  const psi = -35 * sp(t, 0.3, 10, 0.9) + 35 * sp(t, 3.0, 10, 0.9);
  const tgy = 120 * sp(t, 0.3, 10, 0.9);
  const cubes = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const d = (c + r) * 0.06;
      let h = 60 * sp(t, d, 13, 0.8);
      h += (P1[r][c] - 60) * sp(t, 1.0 + d, 13, 0.8);
      h += (P2[r][c] - P1[r][c]) * sp(t, 2.0 + d, 13, 0.8);
      h += (P3[r][c] - P2[r][c]) * sp(t, 3.0 + d, 13, 0.8);
      cubes.push([(c - 1) * 174, (r - 1) * 174, 75, Math.max(0, h), COLS3[c]]);
    }
  }
  const el = cubesSvg(cubes, phi, psi, D, [0, tgy, 0]);
  if (t >= 3.4) el.push(<circle key="w" cx={960} cy={540} r={lerp(0, 2000, sm(t, 3.4, 0.6))} fill={css(INK)} />);
  return {
    bg: ORANGE,
    node: <g>{el}</g>
  };
}
const BARS = [120, 200, 280, 160, 360, 240, 100, 300, 420];
function S5(b) {
  const t = b - 16;
  const cx0 = 310,
    cy0 = 200;
  const k = sm(t, 3.3, 0.7);
  const z = 1 + 0.05 * (t / 4) + 0.5 * k;
  const fx = lerp(960, 1474, k);
  const fy = lerp(540, 420, k);
  const g = sp(t, 0.05, 12, 0.82);
  const el = [];
  const yb = cy0 + 300;
  const size = 260;
  const cap = 0.727 * size;
  const lh = cap * 1.5;
  el.push(<defs key="df"><ClipBand id="dig" y0={yb - cap - 12} y1={yb + 12} /><ClipBand id="lab" y0={yb + 28} y1={yb + 120} /></defs>);
  el.push(<RR key="card" cx={960} cy={560} w={lerp(120, 1300, g)} h={lerp(120, 720, g)} r={44} col={WHITE} />);
  const val = 0.3 + 0.5 * sm(t, 3.0, 0.7);
  if (t > 0.4) {
    const Td = [1, 2, 0];
    for (let i = 0; i < 3; i++) {
      let p = seg(t, 0.7 + i * 0.12, 1.3);
      p = 1 - Math.pow(1 - p, 3);
      const u = p * (10 + Td[i]);
      for (let kk = Math.floor(u) - 1; kk < Math.floor(u) + 3; kk++) {
        const d = (kk % 10 + 10) % 10;
        el.push(<Txt key={"dg" + i + "_" + kk} ch={String(d)} size={size} x={cx0 + 80 + i * 160} base={yb + (kk - u) * lh} col={INK} clip="dig" />);
      }
    }
    const pb = sm(t, 0.9, 0.5);
    el.push(<Txt key="bpm" ch="BPM" size={54} x={cx0 + 84} base={yb + 105 + (1 - pb) * 70} col={INK} clip="lab" />);
    const ys = [0, 30, 10, 60, 40, 95, 70, 130, 110, 170];
    const pts = ys.map((v, i) => [cx0 + 84 + i * (396 / 9), cy0 + 640 - v]);
    const prog = sm(t, 1.4, 1.6) * 9;
    const run = [];
    for (let i = 0; i < 10; i++) {
      if (i <= prog) run.push(pts[i]);else {
        if (i > 0 && prog > i - 1) {
          const f = prog - (i - 1);
          run.push([lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]);
        }
        break;
      }
    }
    if (run.length >= 2) {
      el.push(<polyline key="ln" points={pstr(run)} fill="none" stroke={css(ORANGE)} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />);
      el.push(<Ci key="tip" cx={run[run.length - 1][0]} cy={run[run.length - 1][1]} r={14} col={ORANGE} />);
    }
    const tg = sp(t, 2.1, 16, 0.85);
    const tcx = cx0 + 1150,
      tcy = cy0 + 95;
    el.push(<RR key="tt" cx={tcx} cy={tcy} w={170} h={88} r={44} col={mix(GRAYUI, ORANGE, tg)} />);
    el.push(<Ci key="tk" cx={lerp(tcx - 41, tcx + 41, tg)} cy={tcy} r={34} col={WHITE} />);
    for (let i = 0; i < 9; i++) {
      const gi = sp(t, 0.8 + i * 0.12, 13, 0.8);
      const h = BARS[i] * 0.85 * (0.55 + 0.9 * val) * gi;
      el.push(<RR key={"br" + i} cx={cx0 + 580 + i * 70 + 24} cy={800 - h / 2} w={48} h={h} r={10} col={i === 8 ? BLUE : INK} />);
    }
    const sx0 = cx0 + 580,
      sx1 = cx0 + 1188;
    const kx = sx0 + (sx1 - sx0) * val;
    el.push(<RR key="st" cx={(sx0 + sx1) / 2} cy={cy0 + 660} w={sx1 - sx0} h={14} r={7} col={GRAYUI} />);
    el.push(<RR key="sf" cx={(sx0 + kx) / 2} cy={cy0 + 660} w={Math.max(1, kx - sx0)} h={14} r={7} col={INK} />);
    el.push(<Ci key="k1" cx={kx} cy={cy0 + 660} r={26} col={INK} />);
    el.push(<Ci key="k2" cx={kx} cy={cy0 + 660} r={10} col={WHITE} />);
  }
  const over = [];
  if (t >= 0.9) {
    const tall = 800 - BARS[8] * 0.85 * (0.55 + 0.9 * 0.8);
    const keys = [[0.9, 1750, 980], [2.1, 1460, 300], [2.95, 1072, 860], [3.0, 1072, 860], [3.7, 1376, 860], [3.9, 1474, tall + 20]];
    let x = keys[0][1],
      y = keys[0][2];
    for (let i = 0; i < keys.length - 1; i++) {
      if (t >= keys[i][0]) {
        const f = ease((t - keys[i][0]) / Math.max(1e-6, keys[i + 1][0] - keys[i][0]));
        if (t <= keys[i + 1][0]) {
          x = lerp(keys[i][1], keys[i + 1][1], f);
          y = lerp(keys[i][2], keys[i + 1][2], f);
        } else {
          x = keys[i + 1][1];
          y = keys[i + 1][2];
        }
      }
    }
    let press = sm(t, 2.05, 0.08) * (1 - sm(t, 2.18, 0.15));
    press = Math.max(press, sm(t, 3.0, 0.08) * (1 - sm(t, 3.72, 0.08)));
    over.push(<Cursor key="cur" x={(x - fx) * z + 960} y={(y - fy) * z + 540} press={press} z={z} />);
  }
  if (t >= 3.4) over.push(<circle key="w" cx={(1474 - fx) * z + 960} cy={(430 - fy) * z + 540} r={lerp(0, 2600, sm(t, 3.4, 0.6))} fill={css(BLUE)} />);
  return {
    bg: INK,
    node: <g><Camera z={z} fx={fx} fy={fy}>{el}</Camera>{over}</g>
  };
}
const BM = {
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"]
};
const LET_COL0 = [0, 6, 12, 18];
const WORD = "TYPE";
const PITCH = 68;
const CELLS = [];
for (let li = 0; li < 4; li++) {
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 5; c++) {
      if (BM[WORD[li]][r][c] === "1") CELLS.push([li, LET_COL0[li] + c, r, c]);
    }
  }
}
const frac = v => v - Math.floor(v);
const rnd = (i, s) => frac(Math.sin(i * 12.9898 + s * 78.233) * 43758.5453);
const H1 = CELLS.map((c, i) => 80 + 200 * rnd(i, 1));
const H2 = CELLS.map((c, i) => 60 + 300 * rnd(i, 2));
const H3 = CELLS.map((c, i) => 100 + 360 * rnd(i, 3));
const ONSET = {};
CELLS.forEach(c => {
  ONSET[c[1] + "_" + c[2]] = true;
});
function S6(b) {
  const t = b - 20;
  const z = 1 + 0.05 * (t / 4);
  const ox = 960 - 23 * PITCH / 2 + PITCH / 2;
  const oy = 540 - 7 * PITCH / 2 + PITCH / 2;
  const el = [];
  for (let gc = 0; gc < 23; gc++) {
    for (let r = 0; r < 7; r++) {
      if (ONSET[gc + "_" + r]) continue;
      el.push(<Ci key={"o" + gc + "_" + r} cx={ox + gc * PITCH} cy={oy + r * PITCH} r={5 * sp(t, gc * 0.012, 13, 0.85)} col={INK} />);
    }
  }
  CELLS.forEach((c, i) => {
    const li = c[0],
      gc = c[1],
      r = c[2],
      cc = c[3];
    const T0 = li * 1.0;
    const d = Math.hypot(cc - 2, r - 3) * 0.07;
    const half = 26 * sp(t, T0 + d, 13, 0.72);
    if (half <= 0.2) return;
    el.push(<rect key={"p" + i} x={ox + gc * PITCH - half} y={oy + r * PITCH - half} width={2 * half} height={2 * half} fill={css(mix(ORANGE, WHITE, sm(t, T0 + 0.5, 0.6)))} />);
  });
  return {
    bg: BLUE,
    node: <Camera z={z} fx={960} fy={540}>{el}</Camera>
  };
}
function S7(b) {
  const t = b - 24;
  let D = 1400 / (1.05 + 0.03 * t);
  D = D - 650 * sm(t, 2.0, 0.8) + 650 * sm(t, 3.0, 0.8);
  const phi = 90 - 50 * sp(t, 0.1, 9, 0.9) - 18 * sp(t, 1.0, 9, 0.9) - 10 * sp(t, 2.0, 9, 0.9) + 38 * sp(t, 3.0, 9, 0.9);
  const psi = -30 * sp(t, 0.1, 9, 0.9) + 55 * sp(t, 1.0, 9, 0.9) - 25 * sp(t, 3.0, 9, 0.9);
  const tgx = lerp(-260, 260, sm(t, 1.0, 2.0)) - 260 * sm(t, 3.0, 0.9);
  const tgy = 110 * sp(t, 0.1, 9, 0.9) - 60 * sp(t, 3.0, 9, 0.9);
  const cubes = CELLS.map((c, i) => {
    const d = c[1] * 0.025;
    let h = H1[i] * sp(t, d, 13, 0.8);
    h += (H2[i] - H1[i]) * sp(t, 1.0 + d, 13, 0.8);
    h += (H3[i] - H2[i]) * sp(t, 2.0 + d, 13, 0.8);
    h += (30 - H3[i]) * sp(t, 3.0 + d, 13, 0.8);
    return [(c[1] - 11) * PITCH, (c[2] - 3) * PITCH, 26, Math.max(0, h), H3[i] > 400 ? ORANGE : WHITE];
  });
  const el = cubesSvg(cubes, phi, psi, D, [tgx, tgy, 0]);
  if (t >= 3.6) el.push(<circle key="w" cx={960} cy={540} r={lerp(0, 2100, sm(t, 3.6, 0.6))} fill={css(PAPER)} />);
  return {
    bg: BLUE,
    node: <g>{el}</g>
  };
}
const TITLE = "INK \u00b7 TYPE \u00b7 ARCHITECTURE";
function S8(b) {
  const t = b - 28;
  const size = 112;
  const ad = TITLE.split("").map(c => adv(c, size));
  const total = ad.reduce((a, c) => a + c, 0);
  const cap = 0.727 * size;
  const base = 540 + cap / 2;
  let x = 960 - total / 2;
  const el = [<defs key="df"><ClipBand id="tt" y0={420} y1={660} /></defs>];
  for (let j = 0; j < TITLE.length; j++) {
    const ch = TITLE[j];
    const cxj = x + ad[j] / 2;
    let pin = seg(t, 0.15 + j * 0.016, 0.45);
    pin = 1 - Math.pow(1 - pin, 3);
    const pc = sm(t, 1.2 + j * 0.01, 0.6);
    const sz = size * (1 - pc);
    if (pin > 0 && sz > 3 && ch !== " ") {
      const cxn = lerp(cxj, 960, pc);
      const adn = ad[j] * (1 - pc);
      el.push(<Txt key={"t" + j} ch={ch} size={sz} x={cxn - adn / 2} base={base + (1 - pin) * size} col={INK} clip="tt" />);
    }
    x += ad[j];
  }
  el.push(<Ci key="dot" cx={960} cy={540} r={lerp(0, 26, sm(t, 1.25, 0.6))} col={INK} />);
  return {
    bg: PAPER,
    node: <g>{el}</g>
  };
}
function Scene() {
  const f = useCurrentFrame();
  const b = clamp(f / BEAT, 0, 29.999);
  let r;
  if (b < 4) r = S1(b);else if (b < 8) r = S2(b);else if (b < 12) r = S3(b);else if (b < 16) r = S4(b);else if (b < 20) r = S5(b);else if (b < 24) r = S6(b);else if (b < 28.25) r = S7(b);else r = S8(b);
  return <AbsoluteFill style={{
    background: css(r.bg),
    overflow: "hidden"
  }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{
      position: "absolute",
      left: 0,
      top: 0
    }}>{r.node}</svg>
    </AbsoluteFill>;
}
export default function AyphicProject() {
  return <AbsoluteFill style={{
    background: css(PAPER)
  }}>
      <Sequence from={0} durationInFrames={900}>
        <div data-ayphic-id="el_loop" data-ayphic-track="T1" data-ayphic-type="motion" data-ayphic-name="Ink becomes type becomes architecture (15s loop)" style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1920,
        height: 1080,
        zIndex: 0
      }}>
          <Scene />
        </div>
      </Sequence>
    <Sequence from={0} durationInFrames={900} name="a1b9262e-fa68-49c8-9ac5-238f6831761b.wav"><div data-ayphic-id="el_919dd0ec" data-ayphic-type="audio" data-ayphic-track="A1" data-ayphic-name="a1b9262e-fa68-49c8-9ac5-238f6831761b.wav" style={{
        position: "absolute",
        left: 200,
        top: 200,
        width: 300,
        height: 300,
        display: "none",
        zIndex: 1000
      }}><Audio src="/uploads/6a6b14bdb1fc271bc9c8d0e7/audios/1794468233924-hnlpx9qm.wav" trimBefore={0} trimAfter={900} /></div></Sequence></AbsoluteFill>;
}
