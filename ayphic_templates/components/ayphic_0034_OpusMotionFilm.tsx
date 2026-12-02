import React from "react";
import { useCurrentFrame } from "remotion";

const W = 1920, H = 1080, CX = 960, CY = 540, FPS = 60;
const ORANGE = "#FF5A1F", CREAM = "#F4EFE6", INK = "#0E0E0E", TRACK_OFF = "#D8D0C0";
const FONT = "Arial, 'Liberation Sans', Helvetica, sans-serif";
const R_DOT = 36, R_BIG = 1250;

/* ---------- math helpers ---------- */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const eoc = (x) => 1 - Math.pow(1 - clamp(x), 3);
const eoq = (x) => 1 - Math.pow(1 - clamp(x), 4);
const eic = (x) => Math.pow(clamp(x), 3);
const eio = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const eob = (x) => { x = clamp(x); const c1 = 1.1, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const hx = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a, b, t) => { const A = hx(a), B = hx(b); return `rgb(${Math.round(lerp(A[0], B[0], t))},${Math.round(lerp(A[1], B[1], t))},${Math.round(lerp(A[2], B[2], t))})`; };

// closed-form damped spring step response (0 -> 1)
const spring = (t, z = 0.6, w = 16) => {
  if (t <= 0) return 0;
  const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t));
};

/* ---------- type metrics (Arial Bold advance widths / 1000) ---------- */
const AW = { R: 722, e: 556, d: 611, u: 611, c: 556, " ": 278, M: 833, o: 611, t: 333, "ı": 278, i: 278, n: 611, s: 556, g: 611, r: 389, ".": 278, "5": 556, "0": 556, "3": 556, O: 778, p: 611, S: 667, P: 667, I: 278, N: 722, G: 778, E: 667, A: 722, K: 722, T: 611, Y: 667, D: 722, U: 722, k: 556, y: 556, a: 556, m: 889, f: 333, "+": 584, "2": 556, "%": 889 };
const adv = (ch) => (AW[ch] !== undefined ? AW[ch] : 600);
const widthOf = (str, size) => ([...str].reduce((a, c) => a + adv(c), 0) * size) / 1000;
const layout = (str, x0, size) => { let cum = 0; return [...str].map((ch) => { const w = (adv(ch) * size) / 1000; const o = { ch, cx: x0 + cum + w / 2, w }; cum += w; return o; }); };

/* ---------- layout constants ---------- */
const S0 = 130, X0 = 624, BY0 = 560;
const S1 = 300, BY1 = 650;
const TRACK_X = 364, TY = 513, TW = 200, TH = 96;
const K_OFF = { x: TRACK_X + 48, y: TY }, K_ON = { x: TRACK_X + TW - 48, y: TY };
const reduce0 = layout("Reduce ", X0, S0);
const motion0 = layout("Motıon", X0 + widthOf("Reduce ", S0), S0);
const X1 = (W - widthOf("Motıon", S1)) / 2;
const motion1 = layout("Motıon", X1, S1);
const I_HERO = { x: motion1[3].cx, y: BY1 - 0.687 * S1 };
const C0 = { x: 1240, y: 800 };
const CT = { x: K_OFF.x + 12, y: K_OFF.y + 14 };
const C = { x: CX, y: CY };

/* ---------- spring graph (dot + curve share the same function) ---------- */
const GX0 = 360, GY0 = 800, GX1 = 1300, GYT = 380, TAU_END = 2.4;
const G0 = { x: GX0, y: GY0 }, E = { x: GX1, y: GYT };
const gsRaw = (tau) => spring(tau, 0.43, 3.48); // first peak at tau = 1.0 (+22%)
const gs = (tau) => { const s = gsRaw(tau); return s + (1 - s) * smooth((tau - 1.9) / 0.5); };
const gpt = (tau) => ({ x: GX0 + ((GX1 - GX0) * tau) / TAU_END, y: GY0 - (GY0 - GYT) * gs(tau) });
const tauRet = (t) => (t < 13.65 ? 0 : t < 13.85 ? TAU_END * eoc((t - 13.65) / 0.2) : t < 14.2 ? TAU_END * (1 - eio((t - 13.85) / 0.35)) : 0);

/* ---------- end card ---------- */
const PA = { x: 300, y: 387 }, PB = { x: 300, y: 715 };
const LINES = [
  { str: "Opus 5.5", size: 230, by: 470, t0: 11.5 },
  { str: "Motion designer.", size: 96, by: 610, t0: 12.0 },
  { str: "0 keyframes", size: 96, by: 750, t0: 12.5 },
].map((l) => ({ ...l, L: layout(l.str, 380, l.size) }));

/* ---------- orbit ring ---------- */
const RING = "SPRINGS  EASING  KINETIC TYPE  3D  SOUND  ";
const RING_UNITS = [...RING].reduce((a, c) => a + adv(c), 0);
const R0 = 400;
const F0 = (2 * Math.PI * R0 * 1000) / RING_UNITS;
const RING_L = (() => { let cum = 0; return [...RING].map((ch) => { const a = ((cum + adv(ch) / 2) * F0) / 1000 / R0; cum += adv(ch); return { ch, a }; }); })();

/* ---------- halftone grid ---------- */
const G = 64, FULL = G * 0.78;
const GRID = [];
for (let b = -9; b <= 9; b++) for (let a = -16; a <= 16; a++) GRID.push({ x: CX + a * G, y: CY + b * G, d: Math.hypot(a * G, b * G) });
const baseR = (d) => G * 0.3 * Math.pow(1 - clamp(d / 1200), 1.2);

function fieldR(d, t) {
  let rc = 0, rb = 0, re = 0;
  if (t >= 9.75 && t < 10.5) {
    const rho = t < 10.0 ? 400 * eoc((t - 9.75) / 0.25) : 400 + 1100 * eic((t - 10.0) / 0.6);
    rc = baseR(d) * clamp((rho - d) / 200);
  } else if (t >= 10.5 && t < 11.2) {
    const rho = 1450 * eio((t - 10.5) / 0.7);
    rc = lerp(baseR(d), FULL, clamp((rho - d) / 160));
  } else if (t >= 11.2 && t < 11.55) {
    rc = FULL;
    const rho = 1450 * eio((t - 11.2) / 0.35);
    rb = FULL * clamp((rho - d) / 160);
  } else if (t >= 11.55 && t < 13.25) {
    re = G * 0.17 * smooth((d - 760) / 390) * eoc((t - 11.5) / 0.4) * (1 - eoc((t - 13.0) / 0.25));
  } else if (t >= 13.25 && t < 13.65) {
    const rho = 1450 * eio((t - 13.25) / 0.4);
    rc = FULL * clamp((rho - d) / 160);
  }
  return [rc, rb, re];
}

/* ---------- the orange dot: one entity across every scene ---------- */
function dotState(t) {
  const o = { x: K_OFF.x, y: K_OFF.y, sx: 1, sy: 1, rot: 0, r: R_DOT };
  if (t < 1.5) { // toggle knob
    const k = spring(t - 1.0, 0.6, 20);
    o.x = lerp(K_OFF.x, K_ON.x, k);
    const pr = t < 1.0 ? 0.12 * smooth((t - 0.92) / 0.08) : 0.12 * (1 - smooth((t - 1.0) / 0.12));
    o.sx = o.sy = 1 - pr;
    return o;
  }
  if (t < 3.0) { // flight to the "i", settle, anticipate the jump
    const q = (t - 1.5) / 1.0;
    if (q < 1) { const u = eoc(q); o.x = lerp(K_ON.x, I_HERO.x, u); o.y = lerp(K_ON.y, I_HERO.y, u) - 150 * Math.sin(Math.PI * q); }
    else { o.x = I_HERO.x; o.y = I_HERO.y; }
    if (t >= 2.5 && t < 2.85) { const tt = t - 2.5; const d = 0.14 * Math.exp(-11 * tt) * Math.sin(36 * tt); o.sx = 1 + d; o.sy = 1 - d; }
    if (t >= 2.85) { const a = smooth((t - 2.85) / 0.15); o.sx = 1 + 0.18 * a; o.sy = 1 - 0.22 * a; }
    return o;
  }
  if (t < 3.5) { // jump onto the graph origin
    const q = (t - 3.0) / 0.5;
    o.x = lerp(I_HERO.x, G0.x, q); o.y = lerp(I_HERO.y, G0.y, q) - 300 * Math.sin(Math.PI * q);
    const s = smooth((t - 3.0) / 0.08), l = smooth((q - 0.9) / 0.1);
    o.sx = lerp(lerp(1.18, 0.92, s), 1.2, l); o.sy = lerp(lerp(0.78, 1.12, s), 0.8, l);
    return o;
  }
  if (t < 6.0) { // rides the spring curve
    const p = gpt(clamp(t - 3.5, 0, TAU_END)); o.x = p.x; o.y = p.y;
    const d = 0.2 * Math.exp(-12 * (t - 3.5)) * Math.cos(30 * (t - 3.5)); o.sx = 1 + d; o.sy = 1 - d;
    return o;
  }
  if (t < 6.3) { // shoots across the frame
    const tau = (t - 6.0) / 0.3, u = eoq(tau);
    o.x = lerp(E.x, C.x, u); o.y = lerp(E.y, C.y, u);
    const st = 1 + 1.4 * Math.pow(1 - tau, 2) * smooth(tau / 0.12);
    o.rot = (Math.atan2(C.y - E.y, C.x - E.x) * 180) / Math.PI; o.sx = st; o.sy = 1 / Math.pow(st, 0.6);
    return o;
  }
  o.x = C.x; o.y = C.y;
  if (t < 8.0) { o.r = t < 6.8 ? lerp(R_DOT, R_BIG, eio((t - 6.3) / 0.45)) : R_BIG; return o; }
  if (t < 11.45) { o.r = t < 8.6 ? R_DOT + (R_BIG - R_DOT) * (1 - spring(t - 8.0, 0.85, 16)) : R_DOT; return o; }
  if (t < 12.5) { const sp = spring(t - 11.45, 0.7, 16); o.x = lerp(C.x, PA.x, sp); o.y = lerp(C.y, PA.y, sp); return o; }
  if (t < 13.0) { const sp = spring(t - 12.5, 0.7, 16); o.x = lerp(PA.x, PB.x, sp); o.y = lerp(PA.y, PB.y, sp); return o; }
  if (t < 13.3) { const u = eoc((t - 13.0) / 0.3); o.x = lerp(PB.x, C.x, u); o.y = lerp(PB.y, C.y, u); return o; }
  if (t < 13.65) return o;
  if (t < 13.85) { // back across the halftone to the end of the curve
    const tau = (t - 13.65) / 0.2, u = eoq(tau);
    o.x = lerp(C.x, E.x, u); o.y = lerp(C.y, E.y, u);
    const st = 1 + 1.2 * Math.pow(1 - tau, 2) * smooth(tau / 0.12);
    o.rot = (Math.atan2(E.y - C.y, E.x - C.x) * 180) / Math.PI; o.sx = st; o.sy = 1 / Math.pow(st, 0.6);
    return o;
  }
  if (t < 14.2) { const p = gpt(tauRet(t)); o.x = p.x; o.y = p.y; return o; } // back down the same spring curve
  if (t < 14.45) { // hop to the "i"
    const q = (t - 14.2) / 0.25, f = Math.sin(Math.PI * q);
    o.x = lerp(G0.x, I_HERO.x, q); o.y = lerp(G0.y, I_HERO.y, q) - 260 * f; o.sx = 1 - 0.08 * f; o.sy = 1 + 0.1 * f;
    return o;
  }
  if (t < 14.95) { // home to the toggle
    const q = eio((t - 14.45) / 0.5), f = Math.sin(Math.PI * q);
    o.x = lerp(I_HERO.x, K_OFF.x, q); o.y = lerp(I_HERO.y, K_OFF.y, q) - 140 * f; o.sx = 1 - 0.06 * f; o.sy = 1 + 0.08 * f;
    return o;
  }
  o.x = K_OFF.x; o.y = K_OFF.y;
  return o;
}

/* ---------- black rounded-square / pill (same shape, different states) ---------- */
function blackShape(t, rOrange) {
  if (t < 6.85 || t >= 8.6) return null;
  const a = spring(t - 6.85, 0.65, 18);
  const s2 = spring(t - 7.5, 0.6, 14);
  let w = lerp(480, 1240, s2) * a, h = lerp(480, 240, s2) * a;
  let rr = lerp(480 * a / 2, 96, smooth((t - 6.85) / 0.25));
  rr = lerp(rr, 120, s2);
  const rot = 180 * spring(t - 7.0, 0.6, 14) + 180 * s2;
  const k = clamp((rOrange - R_DOT) / (R_BIG - R_DOT));
  w *= k; h *= k; rr = Math.min(rr * k, Math.min(w, h) / 2);
  if (w < 1 || h < 1) return null;
  return <rect key="blk" x={-w / 2} y={-h / 2} width={w} height={h} rx={rr} fill={INK} transform={`translate(${CX} ${CY}) rotate(${rot})`} />;
}

/* ---------- glyph helpers ---------- */
const glyph = (key, ch, cx, by, size, rot, op, fill, extra) => (
  <g key={key} transform={`translate(${cx} ${by - 0.36 * size}) rotate(${rot})`} opacity={op}>
    <text x={0} y={0.36 * size} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={size} fill={fill}>{ch}</text>
    {extra}
  </g>
);

function openingTime(t) {
  if (t < 3.7) return t;
  if (t >= 14.2 && t < 14.45) return 2.5;
  if (t >= 14.45 && t < 14.95) return 2.5 - 1.5 * eio((t - 14.45) / 0.5);
  if (t >= 14.95) return 1.0;
  return null;
}

function openingText(t, tm) {
  const els = [];
  for (let i = 0; i < 6; i++) {
    const L = reduce0[i];
    const e = eio((tm - (1.0 + 0.04 * i)) / 0.55);
    if (e >= 1) continue;
    els.push(glyph("r" + i, L.ch, L.cx - (60 + 34 * i) * e, BY0 + (120 + 22 * i) * e, S0 * (1 - 0.85 * e), -(26 + 9 * i) * e * (i % 2 ? 1 : -1), 1 - clamp(e * 1.15), INK));
  }
  for (let i = 0; i < 6; i++) {
    const a = motion0[i], b = motion1[i];
    const p = spring(tm - (1.2 + 0.05 * i), 0.62, 13), pc = clamp(p);
    let cx = lerp(a.cx, b.cx, p), by = lerp(BY0, BY1, p), size = lerp(S0, S1, p);
    let rot = Math.sin(Math.PI * pc) * (i % 2 ? 14 : -14), op = 1;
    const q = clamp((tm - (3.0 + 0.035 * i)) / 0.5);
    if (q > 0) { by += 900 * eic(q); rot += (i % 2 ? 1 : -1) * 55 * q; op = 1 - clamp(q * 1.4); }
    if (t >= 14.2 && t < 14.45) size *= eob((t - 14.2 - 0.02 * i) / 0.22);
    if (size < 0.5) continue;
    const extra = i === 3 ? <circle cx={0} cy={-0.3 * size} r={0.085 * size * (1 - smooth((tm - 2.05) / 0.4))} fill={INK} /> : null;
    els.push(glyph("m" + i, a.ch, cx, by, size, rot, op, INK, extra));
  }
  return els;
}

function Graph({ t }) {
  let ax, dt, tm, cs;
  if (t < 6.9) { ax = eoc((t - 3.0) / 0.5); dt = eoc((t - 3.6) / 0.4); tm = clamp(t - 3.5, 0, TAU_END); cs = eob((t - 5.2) / 0.35); }
  else if (t >= 13.65 && t < 14.45) {
    ax = t < 14.2 ? eoc((t - 13.65) / 0.25) : 1 - eic((t - 14.2) / 0.25); dt = ax; tm = tauRet(t);
    cs = t < 13.85 ? eob((t - 13.6) / 0.25) : 1 - eic((t - 13.85) / 0.2);
  } else return null;
  if (ax <= 0.001) return null;
  let d = "";
  if (tm > 0.02) { for (let tau = 0; tau < tm; tau += 0.04) { const p = gpt(tau); d += (d ? " L" : "M") + p.x.toFixed(1) + " " + p.y.toFixed(1); } const p = gpt(tm); d += " L" + p.x.toFixed(1) + " " + p.y.toFixed(1); }
  return (
    <g>
      <line x1={GX0} y1={GY0} x2={GX0 + (1440 - GX0) * ax} y2={GY0} stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <line x1={GX0} y1={GY0} x2={GX0} y2={GY0 - (GY0 - 190) * ax} stroke={INK} strokeWidth={6} strokeLinecap="round" />
      {dt > 0.001 && <line x1={GX0} y1={GYT} x2={GX0 + (1340 - GX0) * dt} y2={GYT} stroke={INK} strokeOpacity={0.4} strokeWidth={4} strokeDasharray="18 14" />}
      {d && <path d={d} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />}
      {cs > 0.01 && (
        <g transform={`translate(1390 380) scale(${cs}) translate(-1390 -380)`}>
          <text x={1390} y={437} fontFamily={FONT} fontWeight={700} fontSize={160} fill={INK}>+22%</text>
        </g>
      )}
    </g>
  );
}

function trail(t, t0, dur, A, B) {
  if (t < t0 || t > t0 + dur + 0.12) return null;
  const head = eoq((t - t0) / dur), tail = eoq((t - t0 - 0.07) / dur);
  if (head - tail < 0.002) return null;
  return <line key={"tr" + t0} x1={lerp(A.x, B.x, tail)} y1={lerp(A.y, B.y, tail)} x2={lerp(A.x, B.x, head)} y2={lerp(A.y, B.y, head)} stroke={INK} strokeWidth={12} strokeLinecap="round" />;
}

export default function OpusMotionFilm() {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const dot = dotState(t);
  const bg = t < 6.8 ? CREAM : t < 13.65 ? INK : CREAM;

  const tm = openingTime(t);
  const pOn = clamp((dot.x - K_OFF.x) / (K_ON.x - K_OFF.x));
  const ts = tm === null ? 0 : 1 - smooth((tm - 1.3) / 0.4);

  // cursor
  let cur = null;
  if (t < 1.6 || t >= 14.55) {
    let cx, cy, cs;
    if (t < 1.6) {
      const u = eoc(t / 0.95); cx = lerp(C0.x, CT.x, u); cy = lerp(C0.y, CT.y, u);
      cs = (1 - smooth((t - 1.15) / 0.4)) * (1 - 0.12 * (smooth((t - 0.94) / 0.06) - smooth((t - 1.0) / 0.1)));
    } else { cx = C0.x; cy = C0.y; cs = eob((t - 14.55) / 0.4); }
    if (cs > 0.01) cur = <polygon points="0,0 0,49 12.5,38.5 21.8,59.8 29.6,56.2 20.5,35.4 36.4,35.4" fill={INK} stroke={CREAM} strokeWidth={3} strokeLinejoin="round" transform={`translate(${cx} ${cy}) scale(${cs})`} />;
  }

  // halftone field
  const cr = [], bl = [], ed = [];
  if (t >= 9.75 && t < 13.65) {
    for (let i = 0; i < GRID.length; i++) {
      const g = GRID[i]; const f = fieldR(g.d, t);
      if (f[0] > 0.4) cr.push(<circle key={"c" + i} cx={g.x} cy={g.y} r={f[0]} fill={CREAM} />);
      if (f[1] > 0.4) bl.push(<circle key={"b" + i} cx={g.x} cy={g.y} r={f[1]} fill={INK} />);
      if (f[2] > 0.4) ed.push(<circle key={"e" + i} cx={g.x} cy={g.y} r={f[2]} fill={CREAM} fillOpacity={0.5} />);
    }
  }

  // orbit ring
  const ring = [];
  if (t >= 8.35 && t < 10.6) {
    const ph = -Math.PI / 2 - 0.2 + 1.25 * (t - 8.35);
    const shrink = 1 - smooth((t - 10.0) / 0.5);
    const Rr = t < 10.0 ? R0 : R0 + 1100 * eic((t - 10.0) / 0.6);
    for (let i = 0; i < RING_L.length; i++) {
      const L = RING_L[i]; if (L.ch === " ") continue;
      const sin = spring(t - 8.35 - 0.008 * i, 0.62, 14);
      const R = Rr * (t < 10.0 ? sin : 1), size = F0 * sin * shrink;
      if (size < 1) continue;
      const th = ph + L.a;
      ring.push(<text key={"o" + i} transform={`translate(${CX + R * Math.cos(th)} ${CY + R * Math.sin(th)}) rotate(${(th * 180) / Math.PI + 90})`} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={size} fill={CREAM}>{L.ch}</text>);
    }
  }

  // end card
  const card = [];
  if (t >= 11.5 && t < 13.5) {
    LINES.forEach((ln, li) => {
      ln.L.forEach((L, i) => {
        if (L.ch === " ") return;
        const p = spring(t - (ln.t0 + 0.03 * i), 0.62, 15);
        const q = clamp((t - 13.0 - 0.015 * i - 0.05 * li) / 0.3);
        const sc = 1 - eic(q);
        if (p <= 0.001 || sc <= 0.01) return;
        card.push(glyph("k" + li + "_" + i, L.ch, L.cx, ln.by + (1 - p) * 80, ln.size * sc, 0, clamp(p * 4), CREAM));
      });
    });
  }

  const blk = blackShape(t, dot.r);
  const showGraph = t < 6.9 || (t >= 13.65 && t < 14.45);

  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, background: bg, overflow: "hidden" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0 }}>
        {showGraph && <Graph t={t} />}
        {tm !== null && ts > 0.01 && (
          <g transform={`translate(${TRACK_X + TW / 2} ${TY}) scale(${ts}) translate(${-(TRACK_X + TW / 2)} ${-TY})`}>
            <rect x={TRACK_X} y={TY - TH / 2} width={TW} height={TH} rx={TH / 2} fill={mix(TRACK_OFF, INK, pOn)} />
          </g>
        )}
        {t >= 1.0 && t < 1.4 && <circle cx={K_OFF.x} cy={K_OFF.y} r={lerp(44, 120, eoc((t - 1.0) / 0.4))} fill="none" stroke={ORANGE} strokeWidth={6} strokeOpacity={1 - eoc((t - 1.0) / 0.4)} />}
        {tm !== null && openingText(t, tm)}
        {trail(t, 6.0, 0.3, E, C)}
        {trail(t, 13.65, 0.2, C, E)}
        {cr}{bl}{ed}
        {ring}
        {card}
        <ellipse cx={dot.x} cy={dot.y} rx={dot.r * dot.sx} ry={dot.r * dot.sy} fill={ORANGE} transform={`rotate(${dot.rot} ${dot.x} ${dot.y})`} />
        {blk}
        {cur}
      </svg>
    </div>
  );
}
