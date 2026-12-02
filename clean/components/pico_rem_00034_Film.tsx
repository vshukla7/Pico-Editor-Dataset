import React from 'react';
import {AbsoluteFill, useCurrentFrame, Img, OffthreadVideo} from 'remotion';

// ---------- constants ----------
const W = 1440, B = 15, INK = '#0b0b0c', PAPER = '#f3efe6';
const IDS = [31537627, 6733231, 39449834, 1675183, 24838084, 16822776, 25039669, 35279782, 16448010, 20793106];
const P = IDS.map((i) => `https://images.pexels.com/photos/${i}/pexels-photo-${i}.jpeg?auto=compress&cs=tinysrgb&w=1440&h=1440&fit=crop`);
const WALL = 'https://videos.pexels.com/video-files/4884243/4884243-hd_1920_1080_30fps.mp4';
const FONT = "'Archivo','Helvetica Neue',Arial,sans-serif";
const UI = "'Geist','Inter',-apple-system,Arial,sans-serif";
const FONTCSS = "@import url('https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&family=Geist:wght@400;600;700&display=swap');";

// ---------- pure-function-of-time helpers ----------
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const sm = (t) => { t = cl(t); return t * t * (3 - 2 * t); };
// closed-form step response of a damped spring (t in beats)
const spr = (t, k = 12, z = 0.7) => {
  if (t <= 0) return 0;
  const wd = k * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * k * t) * (Math.cos(wd * t) + (z * k / wd) * Math.sin(wd * t));
};
// value with many targets = sum of one spring per change
const sv = (b, v0, steps, k, z) => {
  let v = v0, p = v0;
  for (const [a, t] of steps) { v += (t - p) * spr(b - a, k, z); p = t; }
  return v;
};
const pk = (b, keys) => {
  if (b <= keys[0][0]) return keys[0];
  for (let i = 1; i < keys.length; i++) {
    if (b < keys[i][0]) {
      const a = keys[i - 1], c = keys[i], e = sm((b - a[0]) / (c[0] - a[0]));
      return [b, mix(a[1], c[1], e), mix(a[2], c[2], e)];
    }
  }
  return keys[keys.length - 1];
};
const pressAt = (b, clicks) => Math.max(0, ...clicks.map((c) => 1 - cl(Math.abs(b - c) / 0.18)));
const holdAt = (b, a, c) => (b >= a && b <= c ? 1 : 0);

// ---------- liquid glass: three displacement maps for chromatic edges ----------
const mapSvg = "<svg xmlns='http://www.w3.org/2000/svg' width='256' height='256'><defs>" +
  "<linearGradient id='a' x1='0' x2='1' y1='0' y2='0'><stop offset='0' stop-color='rgb(255,0,0)'/><stop offset='.2' stop-color='rgb(128,0,0)'/><stop offset='.8' stop-color='rgb(128,0,0)'/><stop offset='1' stop-color='rgb(0,0,0)'/></linearGradient>" +
  "<linearGradient id='c' x1='0' x2='0' y1='0' y2='1'><stop offset='0' stop-color='rgb(0,255,0)'/><stop offset='.2' stop-color='rgb(0,128,0)'/><stop offset='.8' stop-color='rgb(0,128,0)'/><stop offset='1' stop-color='rgb(0,0,0)'/></linearGradient></defs>" +
  "<rect width='256' height='256' fill='rgb(0,0,128)'/>" +
  "<rect width='256' height='256' fill='url(#a)' style='mix-blend-mode:plus-lighter'/>" +
  "<rect width='256' height='256' fill='url(#c)' style='mix-blend-mode:plus-lighter'/></svg>";
const MAPURL = 'data:image/svg+xml;utf8,' + encodeURIComponent(mapSvg);

const Defs = () => (
  <svg width="0" height="0" style={{position: 'absolute'}}>
    <defs>
      <filter id="lens" x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
        <feImage href={MAPURL} preserveAspectRatio="none" result="m" />
        <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="R" />
        <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0" result="G" />
        <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0" result="Bc" />
        <feDisplacementMap in="R" in2="m" scale="70" xChannelSelector="R" yChannelSelector="G" result="r" />
        <feDisplacementMap in="G" in2="m" scale="56" xChannelSelector="R" yChannelSelector="G" result="g" />
        <feDisplacementMap in="Bc" in2="m" scale="42" xChannelSelector="R" yChannelSelector="G" result="bb" />
        <feBlend in="r" in2="g" mode="screen" result="rg" />
        <feBlend in="rg" in2="bb" mode="screen" />
      </filter>
      <filter id="goo" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur in="SourceGraphic" stdDeviation="12" result="bl" />
        <feColorMatrix in="bl" type="matrix" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 22 -9" result="gg" />
        <feComposite in="SourceGraphic" in2="gg" operator="atop" />
      </filter>
    </defs>
  </svg>
);

const Glass = ({x, y, w, h, r, bg, children}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: r}}>
    <div style={{position: 'absolute', inset: 0, borderRadius: r, overflow: 'hidden', filter: 'url(#lens)'}}>
      <div style={{position: 'absolute', left: -x, top: -y, width: W, height: W, filter: 'blur(1.5px) saturate(1.5) brightness(1.08)'}}>{bg}</div>
    </div>
    <div style={{position: 'absolute', inset: 0, borderRadius: r, background: 'linear-gradient(160deg,rgba(255,255,255,.34),rgba(255,255,255,.06) 45%,rgba(255,255,255,.18))', boxShadow: 'inset 0 0 0 1.5px rgba(255,255,255,.55), inset 0 6px 14px rgba(255,255,255,.45), inset 0 -8px 18px rgba(0,0,0,.12), 0 24px 60px rgba(0,0,0,.28)'}} />
    {children}
  </div>
);

// ---------- small parts ----------
const Photo = ({src, x = 0, y = 0, w = W, h = W, r = 0, style}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: r, overflow: 'hidden', ...style}}>
    <Img src={src} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
  </div>
);
const Cursor = ({x, y, press, s = 1}) => (
  <svg width="44" height="44" viewBox="0 0 24 24" style={{position: 'absolute', left: x, top: y, transform: `scale(${s * (1 - 0.18 * press)})`, transformOrigin: '0 0', filter: 'drop-shadow(0 3px 6px rgba(0,0,0,.35))', zIndex: 99}}>
    <path d="M3 2l15 9-6.5 1.5L8 19z" fill="#111" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
);
const Day = ({kt}) => (
  <div style={{position: 'absolute', inset: 0}}>
    <Photo src={P[0]} />
    <div style={{position: 'absolute', inset: 0, clipPath: `inset(0 ${(1 - kt) * 100}% 0 0)`}}>
      <Photo src={P[0]} style={{filter: 'sepia(.6) saturate(1.7) hue-rotate(-14deg) brightness(.96) contrast(1.05)'}} />
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,rgba(255,150,50,0),rgba(255,120,40,.32))'}} />
    </div>
  </div>
);
const Rise = ({b, t, h = 70, children, style}) => (
  <div style={{overflow: 'hidden', height: h, ...style}}>
    <div style={{transform: `translateY(${(1 - cl(spr(b - t, 12, 0.8), 0, 1.1)) * 110}%)`}}>{children}</div>
  </div>
);

// ---------- wordmark with the squeeze ----------
const ADV = [0.74, 0.64, 0.7, 0.7, 0.34, 0.66], LET = 'Ayphic', S = 250;
const Wordmark = ({kx, dw = 40, dh = 40, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: W, height: W, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
    <div style={{display: 'flex', alignItems: 'baseline'}}>
      {LET.split('').map((c, i) => (
        <div key={i} style={{width: ADV[i] * S * kx, height: S, position: 'relative'}}>
          <div style={{position: 'absolute', left: 0, top: 0, transform: `scaleX(${kx})`, transformOrigin: '0 50%', fontFamily: FONT, fontWeight: 800, fontVariationSettings: "'wdth' 125", fontSize: S, lineHeight: `${S}px`, color: INK, whiteSpace: 'nowrap'}}>{c}</div>
        </div>
      ))}
      <div style={{width: dw, height: dh, borderRadius: Math.min(dw, dh) / 2, background: INK, marginLeft: 6 * kx, alignSelf: 'flex-end', marginBottom: (S - dh) / 2 * (1 - kx) + S * 0.12 * kx, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{children}</div>
    </div>
  </div>
);

// ---------- iris: 6 blades around a hexagonal aperture ----------
const Iris = ({r}) => {
  if (r > 1400) return null;
  const c = W / 2;
  const pts = [...Array(6)].map((_, i) => { const a = i * Math.PI / 3 + 0.3; return [c + r * Math.cos(a), c + r * Math.sin(a)]; });
  const hex = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('') + 'Z';
  const seams = pts.map((p, i) => {
    const q = pts[(i + 1) % 6], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1;
    return `M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${(p[0] - dx / l * 2200).toFixed(1)} ${(p[1] - dy / l * 2200).toFixed(1)}`;
  }).join('');
  return (
    <svg width={W} height={W} style={{position: 'absolute', inset: 0}}>
      <path d={`M-2000 -2000H4000V4000H-2000Z${hex}`} fillRule="evenodd" fill={INK} />
      <path d={seams} stroke="#303034" strokeWidth="3" />
    </svg>
  );
};

// ---------- bento / grid ----------
const GRID = [[522, 522], [522, 96], [96, 522], [948, 522], [522, 948], [96, 96], [948, 96], [96, 948], [948, 948]];
const BENTO = [[96, 96, 600, 600], [720, 96, 300, 288], [1044, 96, 300, 288], [720, 408, 624, 288], [96, 720, 288, 624], [408, 720, 288, 300], [408, 1044, 288, 300], [720, 720, 624, 300], [720, 1044, 624, 300]];
const tileRect = (i, b) => {
  const u2 = spr(b - 10.3, 9, 0.7);
  if (i === 0) {
    const size = sv(b, 1440, [[7.3, 396]], 10, 0.85), rad = sv(b, 720, [[6.6, 70]], 10, 0.9);
    const x = 720 - size / 2;
    return [mix(x, BENTO[0][0], u2), mix(x, BENTO[0][1], u2), mix(size, BENTO[0][2], u2), mix(size, BENTO[0][3], u2), rad];
  }
  const u1 = spr(b - (i <= 4 ? 8.3 : 8.9), 10, 0.75);
  const gx = mix(522, GRID[i][0], u1), gy = mix(522, GRID[i][1], u1);
  return [mix(gx, BENTO[i][0], u2), mix(gy, BENTO[i][1], u2), mix(396, BENTO[i][2], u2), mix(396, BENTO[i][3], u2), 60];
};

// ================= SCENE A: open -> iris -> bento -> zoom =================
const SceneA = (b) => {
  const s = sv(b, 1, [[2.2, 1.45], [5.1, 1], [11.75, 2.4]], 9, 0.92);
  const fx = sv(b, 720, [[11.75, 396]], 9, 0.92), fy = fx;
  const kx = cl(1 - sv(b, 0, [[0.3, 1]], 9, 0.97), 0, 1);
  const dw = sv(b, 40, [[2.0, 560]], 11, 0.78), dh = sv(b, 40, [[2.0, 150]], 11, 0.78);
  const ir = b < 4.55 ? 3000 : b < 5.4 ? mix(1000, 0, sm((b - 4.55) / 0.85)) : 1500 * spr(b - 5.45, 16, 0.8);
  const cs = pk(b, [[0, 1560, 1560], [2.5, 1560, 1560], [3.3, 1000, 860], [4.1, 730, 730], [5.5, 745, 745], [10.8, 745, 745], [11.7, 396, 396]]);
  const pr = pressAt(b, [4.4, 11.8]);
  return (
    <div style={{position: 'absolute', inset: 0, transformOrigin: '0 0', transform: `translate(${W / 2}px,${W / 2}px) scale(${s}) translate(${-fx}px,${-fy}px)`}}>
      {b < 5.45 && (
        <Wordmark kx={kx} dw={dw} dh={dh}>
          <div style={{fontFamily: UI, fontWeight: 600, fontSize: 54, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', height: 70}}>
            <div style={{transform: `translateY(${(1 - cl(spr(b - 3.0, 12, 0.8), 0, 1.15)) * 110}%)`, lineHeight: '70px'}}>Watch the film</div>
          </div>
        </Wordmark>
      )}
      {b >= 5.45 && [8, 7, 6, 5, 4, 3, 2, 1, 0].map((i) => {
        if (i > 0 && b < 8.2) return null;
        const [x, y, w, h, r] = tileRect(i, b);
        return <Photo key={i} src={P[i]} x={x} y={y} w={w} h={h} r={r} style={{boxShadow: i ? '0 10px 30px rgba(0,0,0,.18)' : 'none'}} />;
      })}
      <Iris r={ir} />
      <Cursor x={cs[1]} y={cs[2]} press={pr} s={1} />
    </div>
  );
};

// ================= SCENE GLASS: word -> droplet -> toolbar -> slider -> lens -> orb =================
const GX = 290, GY0 = 350;
const SceneGlass = (b) => {
  const kt = sm(cl((b - 20) / 2.2));
  const knobX = 300 + kt * 840;
  const bg = <Day kt={kt} />;
  const total = ADV.reduce((a, c) => a + c, 0) * GX, x0 = (W - total) / 2;
  let cum = 0;
  const letters = LET.split('').map((c, i) => {
    const lx = x0 + cum; cum += ADV[i] * GX;
    const ps = spr(b - 13.3 - 0.18 * i, 13, 0.6), g = spr(b - 16.2, 9, 0.9);
    if (g > 0.985 || ps <= 0) return null;
    return (
      <div key={i} style={{position: 'absolute', left: lx, top: GY0, fontFamily: FONT, fontWeight: 800, fontVariationSettings: "'wdth' 125", fontSize: GX, lineHeight: `${GX}px`, backgroundImage: `url(${P[0]})`, backgroundSize: `${W}px ${W}px`, backgroundPosition: `${-lx}px ${-GY0}px`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', WebkitTextStroke: '3px rgba(255,255,255,.75)', filter: 'brightness(1.4) saturate(1.4) drop-shadow(0 14px 24px rgba(0,0,0,.35))', transform: `translateX(${(720 - (lx + ADV[i] * GX / 2)) * g}px) scale(${ps * (1 - g)},${ps * (1 - 0.7 * g)})`, transformOrigin: '50% 60%'}}>{c}</div>
    );
  });
  // droplet -> toolbar
  const dd = 120 * spr(b - 16.3, 10, 0.7);
  const cy = sv(b, 520, [[16.5, 1190]], 8, 0.8);
  let tw = sv(b, 120, [[17.3, 760], [19.3, 1040]], 10, 0.75), th = sv(b, 120, [[17.3, 150]], 10, 0.75);
  const sh = spr(b - 22.3, 10, 0.9);
  const tcx = mix(720, 1140, sh);
  tw = mix(tw, 150, sh); th = mix(th, 150, sh);
  const showBar = b >= 16.3 && b < 22.95;
  const barY = cy - th / 2;
  // knob / lens / orb
  const dk = sv(b, 56, [[20.0, 150], [22.4, 340]], 8, 0.85);
  const ox = sv(b, knobX, [[22.4, 720]], 8, 0.85), oy = sv(b, 1190, [[22.4, 640]], 8, 0.85);
  const od = b >= 24.3 ? sv(b, 340, [[24.3, 2400]], 9, 0.95) : dk;
  const dp = b >= 23.1 ? Math.min(od, 340 * spr(b - 23.1, 10, 0.85) + (od - 340)) : 0;
  const cs = pk(b, [[13, 1700, 1700], [18.2, 1700, 1700], [19.0, 740, 1190], [19.6, 700, 1200], [20.0, 300, 1195], [22.2, 1140, 1195], [22.9, 1180, 1250], [24.5, 1180, 1250]]);
  const pr = pressAt(b, [19.3]) || holdAt(b, 20.0, 22.2);
  const iconX = [-300, -150, 0, 150, 300];
  return (
    <div style={{position: 'absolute', inset: 0}}>
      {bg}
      {letters}
      {b >= 16.3 && b < 17.5 && <div style={{position: 'absolute', left: 720 - dd / 2, top: cy - dd / 2, width: dd, height: dd, borderRadius: '50%', background: 'rgba(255,255,255,.35)', boxShadow: 'inset 0 0 0 2px rgba(255,255,255,.7)'}} />}
      {showBar && b >= 17.0 && (
        <Glass x={tcx - tw / 2} y={barY} w={tw} h={th} r={th / 2} bg={bg}>
          {iconX.map((dx, i) => {
            const sc = spr(b - 17.8 - 0.08 * i, 12, 0.6) * (1 - cl(spr(b - 19.5, 12, 0.9), 0, 1));
            return <div key={i} style={{position: 'absolute', left: tw / 2 + dx - 24, top: th / 2 - 24, width: 48, height: 48, borderRadius: i === 2 ? 24 : 14, background: 'rgba(255,255,255,.92)', transform: `scale(${Math.max(sc, 0)})`}} />;
          })}
          <div style={{position: 'absolute', left: 300 - (tcx - tw / 2), top: th / 2 - 4, width: 840 * Math.max(0, spr(b - 19.6, 10, 0.9)), height: 8, borderRadius: 4, background: 'rgba(255,255,255,.55)'}} />
        </Glass>
      )}
      {b >= 19.7 && b < 22.4 && (
        <Glass x={knobX - dk / 2} y={1190 - dk / 2} w={dk} h={dk} r={dk / 2} bg={bg} />
      )}
      {b >= 22.4 && (
        <div style={{position: 'absolute', left: ox - od / 2, top: oy - od / 2, width: od, height: od, borderRadius: '50%', overflow: 'hidden', background: 'rgba(255,255,255,.25)', boxShadow: 'inset 0 0 0 2px rgba(255,255,255,.7), 0 24px 60px rgba(0,0,0,.3)'}}>
          <div style={{position: 'absolute', left: (od - dp) / 2, top: (od - dp) / 2, width: dp, height: dp, borderRadius: '50%', overflow: 'hidden'}}>
            <Photo src={P[2]} x={-(W - dp) / 2} y={-(W - dp) / 2} />
          </div>
        </div>
      )}
      <Cursor x={cs[1]} y={cs[2]} press={pr} s={1} />
    </div>
  );
};

// ================= SCENE STAGE: lock -> phone -> island -> mac -> landing -> product -> order =================
const SC = 2.1;
const SceneStage = (b) => {
  const p = sv(b, 0, [[26.3, 1]], 8, 0.85);
  const cx = sv(b, 720, [[28.5, 400]], 8, 0.85);
  const sw = mix(1440, 520, p), sh = mix(1440, 1120, p), rr = mix(0, 84, p), bz = mix(0, 22, p);
  const sc = Math.max(sw, sh) / 1440;
  const cam = sv(b, 1, [[36.2, SC]], 9, 0.9);
  const fx = sv(b, 720, [[36.2, 1060]], 9, 0.9), fy = sv(b, 720, [[36.2, 640]], 9, 0.9);
  const lockBg = <Photo src={P[2]} />;
  // lock UI (inner 1440 space)
  const clockPop = spr(b - 25.1, 12, 0.7);
  const bw = sv(b, 360, [[25.9, 1100]], 9, 0.75), bh = sv(b, 16, [[25.9, 210]], 9, 0.75), by = sv(b, 1362, [[25.9, 1100]], 9, 0.75);
  const pu = spr(b - 26.2, 10, 0.8);
  // island + blob
  const isW = b < 28.0 ? sv(b, 0, [[26.9, 150]], 10, 0.7) : sv(b, 150, [[28.0, 420], [28.9, 150]], 9, 0.7);
  const isH = sv(b, 0, [[26.9, 44]], 10, 0.7);
  const e = sm((b - 28.9) / 1.3);
  const blobX = mix(cx, 1060, e), blobY = mix(205, 640, e) - 120 * Math.sin(Math.PI * e);
  const ru = spr(b - 30.3, 9, 0.8);
  const wl = mix(1030, 740, ru), wt = mix(610, 380, ru), ww = mix(60, 640, ru), wh = mix(60, 520, ru), wr = mix(30, 22, ru);
  const blindH = (1 - cl(spr(b - 31.4, 10, 0.9), 0, 1)) * wh;
  // cursor (world)
  const cs = pk(b, [[25, 1700, 1700], [32.4, 1700, 1700], [33.1, 400, 720], [33.7, 400, 720], [34.6, 930, 430], [35.7, 1060, 700], [36.4, 1060, 700], [37.6, 1250, 600], [38.5, 1200, 690], [39.2, 1200, 690], [39.9, 1200, 742], [41.6, 1280, 457], [42.2, 1280, 457], [42.9, 1130, 640], [47, 1700, 1700]]);
  const pr = pressAt(b, [39.2, 39.95, 42.05]) || holdAt(b, 33.1, 33.7) || holdAt(b, 33.7, 35.9);
  // wallpaper lift & drag thumb
  const lift = spr(b - 33.2, 10, 0.7);
  const thumbIn = b >= 33.7 && b < 36.0;
  const hero = spr(b - 35.95, 9, 0.8);
  const thx = b < 35.9 ? pk(b, [[33.7, 400, 720], [34.6, 930, 430], [35.7, 1060, 700], [35.9, 1060, 700]]) : [0, 1060, 720];
  const heroRect = [mix(thx[1] - 65, 770, hero), mix(thx[2] - 65, 580, hero), mix(130, 580, hero), mix(130, 280, hero)];
  const pageX = (1 - cl(spr(b - 35.0, 10, 0.85), 0, 1)) * 640;
  // product morph
  const pm = spr(b - 37.5, 9, 0.8);
  const prX = mix(770, 760, pm), prY = mix(580, 540, pm), prW = mix(580, 280, pm), prH = mix(280, 280, pm);
  const mo = sv(b, 0, [[37.9, 16]], 10, 0.8), mt = sv(b, 0, [[38.1, 26]], 10, 0.8);
  const paint = cl((b - 39.3) / 0.7);
  const chip = spr(b - 39.9, 10, 0.7);
  const sizeBump = 1 + 0.12 * chip;
  const swatch = (i) => spr(b - 38.4 - 0.08 * i, 12, 0.6);
  // order shape
  const osx = sv(b, 1280, [[42.2, 1060]], 9, 0.85), osy = sv(b, 457, [[42.2, 640]], 9, 0.85);
  const osw = sv(b, 130 * SC, [[42.2, 360], [44.2, 560], [45.4, 640], [46.5, 150], [47.0, 10900]], 9, 0.85);
  const osh = sv(b, 32 * SC, [[42.2, 110], [44.2, 150], [45.4, 260], [46.5, 150], [47.0, 10900]], 9, 0.85);
  const orad = b >= 45.3 && b < 46.4 ? 48 : 100000;
  const pct = Math.round(100 * cl((b - 44.2) / 1.0));
  const labels = [['Order print', -9, 43.0], ['Ordered ✓', 43.0, 44.2], [`Printing ${pct}%`, 44.2, 45.4], ['On its way', 45.4, 46.5], ['Delivered ✓', 46.5, 99]];
  const showOrder = b >= 41.9;
  const vt = cl((b - 45.5) / 0.9);
  const rx = (t) => (1 - t) * (1 - t) * 70 + 2 * (1 - t) * t * (osw / 2) + t * t * (osw - 70);
  const ry = (t) => (1 - t) * (1 - t) * 205 + 2 * (1 - t) * t * 110 + t * t * 190;

  return (
    <div style={{position: 'absolute', inset: 0, background: PAPER, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transformOrigin: '0 0', transform: `translate(${W / 2}px,${W / 2}px) scale(${cam}) translate(${-fx}px,${-fy}px)`}}>
        {/* phone */}
        <div style={{position: 'absolute', left: cx - sw / 2 - bz, top: 720 - sh / 2 - bz, width: sw + 2 * bz, height: sh + 2 * bz, borderRadius: rr + bz, background: INK, boxShadow: p > 0.1 ? '0 30px 80px rgba(0,0,0,.25)' : 'none'}}>
          <div style={{position: 'absolute', left: bz, top: bz, width: sw, height: sh, borderRadius: rr, overflow: 'hidden'}}>
            <div style={{position: 'absolute', left: (sw - W) / 2, top: (sh - W) / 2, width: W, height: W, transform: `scale(${sc})`, transformOrigin: '50% 50%'}}>
              {lockBg}
              <div style={{position: 'absolute', left: 0, top: 250, width: W, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontVariationSettings: "'wdth' 125", fontSize: 260, lineHeight: '260px', backgroundImage: `url(${P[2]})`, backgroundSize: `${W}px ${W}px`, backgroundPosition: '0px -250px', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', WebkitTextStroke: '3px rgba(255,255,255,.8)', filter: 'brightness(1.4) saturate(1.3) drop-shadow(0 14px 24px rgba(0,0,0,.35))', transform: `scale(${clockPop})`}}>9:41</div>
              <div style={{position: 'absolute', left: 0, top: 530, width: W}}>
                <Rise b={b} t={25.4} h={80} style={{textAlign: 'center'}}>
                  <div style={{fontFamily: UI, fontWeight: 600, fontSize: 56, color: 'rgba(255,255,255,.92)', lineHeight: '80px'}}>Tuesday, 10 November</div>
                </Rise>
              </div>
              <Glass x={(W - bw) / 2} y={by} w={bw} h={bh} r={bh / 2} bg={lockBg}>
                <div style={{position: 'absolute', inset: 0, display: bw > 800 ? 'flex' : 'none', alignItems: 'center', padding: '0 36px', gap: 28, transform: `scale(${pu})`}}>
                  <Photo src={P[5]} w={140} h={140} r={30} style={{position: 'relative', flex: '0 0 140px'}} />
                  <div style={{fontFamily: UI, color: '#fff', fontSize: 44, fontWeight: 600, flex: 1}}>Ayphic Mix<div style={{fontSize: 30, opacity: 0.8, fontWeight: 400}}>Golden hour</div></div>
                  <div style={{width: 72, height: 72, borderRadius: 36, background: '#fff'}} />
                  <div style={{width: 60, height: 60, borderRadius: 30, background: 'rgba(255,255,255,.7)'}} />
                </div>
              </Glass>
            </div>
            {b >= 33.2 && b < 33.8 && <div style={{position: 'absolute', inset: 0, boxShadow: `inset 0 0 0 ${6 * lift}px rgba(255,255,255,.8)`, borderRadius: rr}} />}
          </div>
        </div>
        {/* island + goo blob */}
        {b >= 26.9 && b < 30.5 && (
          <div style={{position: 'absolute', inset: 0, filter: 'url(#goo)'}}>
            <div style={{position: 'absolute', left: cx - isW / 2, top: 205 - isH / 2, width: isW, height: isH, borderRadius: isH / 2, background: INK}} />
            {b >= 28.7 && <div style={{position: 'absolute', left: blobX - 30, top: blobY - 30, width: 60, height: 60, borderRadius: 30, background: INK}} />}
          </div>
        )}
        {/* mac window */}
        {b >= 30.2 && (
          <div style={{position: 'absolute', left: wl, top: wt, width: ww, height: wh, borderRadius: wr, background: INK, overflow: 'hidden', boxShadow: ru > 0.5 ? '0 30px 80px rgba(0,0,0,.3)' : 'none'}}>
            <div style={{position: 'absolute', left: 0, top: 0, width: 640, height: 520, background: '#fbfaf7'}}>
              <div style={{position: 'absolute', left: 0, top: 0, width: 640, height: 52, background: '#ece8de'}}>
                {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 18 + i * 22, top: 19, width: 14, height: 14, borderRadius: 7, background: ['#ff5f57', '#febc2e', '#28c840'][i]}} />)}
                <div style={{position: 'absolute', left: 120, top: 10, width: 130, height: 32, borderRadius: 10, background: '#fbfaf7', fontFamily: UI, fontSize: 15, fontWeight: 600, lineHeight: '32px', textAlign: 'center'}}>Inspiration</div>
                <div style={{position: 'absolute', left: 262, top: 10, width: 130, height: 32, borderRadius: 10, background: b > 34.4 && b < 35.6 ? '#fff' : 'transparent', fontFamily: UI, fontSize: 15, fontWeight: 600, lineHeight: '32px', textAlign: 'center', boxShadow: b > 34.4 && b < 35.6 ? '0 0 0 2px #0b0b0c' : 'none'}}>Ayphic Prints</div>
              </div>
              {/* page 1 (inspiration) */}
              <div style={{position: 'absolute', left: 30, top: 80, display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14, width: 580}}>
                {[3, 4, 6, 7, 8, 9].map((i) => <div key={i} style={{height: 130, borderRadius: 14, background: `url(${P[i]}) center/cover`}} />)}
              </div>
              {/* page 2 (landing) pushes in */}
              <div style={{position: 'absolute', left: pageX, top: 52, width: 640, height: 468, background: '#fbfaf7', boxShadow: pageX > 1 ? '-20px 0 40px rgba(0,0,0,.1)' : 'none'}}>
                <div style={{position: 'absolute', left: 25, top: 12, fontFamily: FONT, fontWeight: 800, fontVariationSettings: "'wdth' 125", fontSize: 20}}>Ayphic.</div>
                {!showOrder && <div style={{position: 'absolute', left: 475, top: 8, width: 130, height: 32, borderRadius: 16, background: INK, color: '#fff', fontFamily: UI, fontSize: 14, fontWeight: 600, lineHeight: '32px', textAlign: 'center'}}>Order print</div>}
                <div style={{position: 'absolute', left: 30, top: 60, fontFamily: UI, fontWeight: 700, fontSize: 40, letterSpacing: -1, opacity: 1 - pm}}>Make it a wall.</div>
                <div style={{position: 'absolute', left: 1080 - 740, top: 120, width: 260, opacity: pm, fontFamily: UI}}>
                  <Rise b={b} t={38.3} h={44}><div style={{fontWeight: 700, fontSize: 30, lineHeight: '44px'}}>Ayphic Print</div></Rise>
                  <div style={{display: 'flex', gap: 12, marginTop: 18}}>
                    {['#0b0b0c', '#c9a46a', '#e8e4da', '#7a5c3b'].map((c, i) => <div key={i} style={{width: 32, height: 32, borderRadius: 16, background: c, boxShadow: '0 0 0 2px #fff, 0 0 0 3px #ccc', transform: `scale(${swatch(i)})`}} />)}
                  </div>
                  <div style={{display: 'flex', gap: 10, marginTop: 22}}>
                    {['8×10', '12×16', '18×24'].map((t, i) => <div key={i} style={{padding: '6px 12px', borderRadius: 14, fontSize: 14, fontWeight: 600, background: i === 1 && chip > 0.5 ? INK : '#fff', color: i === 1 && chip > 0.5 ? '#fff' : INK, boxShadow: '0 0 0 1.5px #ddd'}}>{t}</div>)}
                  </div>
                </div>
              </div>
              {/* hero / framed print (world coords relative to window origin 740,380) */}
              {b >= 33.7 && b >= 35.95 && (
                <div style={{position: 'absolute', left: prX - 740 - mo - mt, top: prY - 380 - mo - mt, width: prW * sizeBump + 2 * (mo + mt), height: prH * sizeBump + 2 * (mo + mt), borderRadius: 6, background: INK, boxShadow: '0 20px 40px rgba(0,0,0,.22)'}}>
                  <div style={{position: 'absolute', inset: 0, clipPath: `inset(0 ${(1 - paint) * 100}% 0 0)`, background: '#c9a46a', borderRadius: 6}} />
                  <div style={{position: 'absolute', left: mo, top: mo, right: mo, bottom: mo, background: '#fbfaf7'}}>
                    <Photo src={P[2]} x={mt} y={mt} w={prW * sizeBump} h={prH * sizeBump} />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
        {/* dragged thumbnail */}
        {thumbIn && b < 35.95 && <Photo src={P[2]} x={thx[1] - 65} y={thx[2] - 65} w={130} h={130} r={26} style={{boxShadow: '0 20px 40px rgba(0,0,0,.35)'}} />}
        {b >= 35.95 && b < 36.4 && <Photo src={P[2]} x={heroRect[0]} y={heroRect[1]} w={heroRect[2]} h={heroRect[3]} r={22 * (1 - hero)} />}
        {/* order shape: Ordered -> Printing -> On its way -> Delivered */}
        {showOrder && (
          <div style={{position: 'absolute', left: osx, top: osy, width: osw, height: osh, borderRadius: Math.min(osh / 2, orad), background: INK, overflow: 'hidden', transform: `translate(-50%,-50%) scale(${1 / SC})`, transformOrigin: '50% 50%', zIndex: 20}}>
            {labels.map(([t, a, c], i) => {
              const inn = 1 - cl(spr(b - a, 12, 0.8), 0, 1.1), out = b >= c ? -cl(spr(b - c, 12, 0.8), 0, 1.1) : 0;
              if (b < a - 0.01 && a > 0) return null;
              if (b > c + 1.2) return null;
              const ly = b >= 45.3 && b < 46.4 ? 58 : osh / 2;
              return (
                <div key={i} style={{position: 'absolute', left: 0, top: ly - 40, width: osw, height: 80, overflow: 'hidden'}}>
                  <div style={{transform: `translateY(${(inn + out) * 110}%)`, textAlign: 'center', fontFamily: UI, fontWeight: 600, fontSize: 56, color: '#fff', lineHeight: '80px', whiteSpace: 'nowrap'}}>{t}</div>
                </div>
              );
            })}
            {b >= 44.2 && b < 45.4 && (
              <div style={{position: 'absolute', left: 40, top: osh - 34, width: osw - 80, height: 10, borderRadius: 5, background: 'rgba(255,255,255,.25)'}}>
                <div style={{width: `${pct}%`, height: 10, borderRadius: 5, background: '#fff'}} />
              </div>
            )}
            {b >= 45.4 && b < 46.6 && (
              <svg width={osw} height={osh} style={{position: 'absolute', left: 0, top: 0}}>
                <path d={`M70 205Q${osw / 2} 110 ${osw - 70} 190`} stroke="rgba(255,255,255,.4)" strokeWidth="5" fill="none" strokeDasharray="12 10" />
                <g transform={`translate(${rx(vt) - 22},${ry(vt) - 30})`}>
                  <rect width="44" height="26" rx="6" fill="#fff" />
                  <circle cx="10" cy="28" r="6" fill="#fff" stroke={INK} strokeWidth="2" />
                  <circle cx="34" cy="28" r="6" fill="#fff" stroke={INK} strokeWidth="2" />
                </g>
              </svg>
            )}
          </div>
        )}
        <Cursor x={cs[1]} y={cs[2]} press={pr} s={1} />
      </div>
    </div>
  );
};

// ================= SCENE WALL: flood -> frame on wall -> iris -> wordmark return =================
const SceneWall = (b) => {
  // black shape: flood (already full) -> contracts into the framed print
  const k = 9, z = 0.98;
  const fw = sv(b, 5200, [[48.7, 520]], k, z), fh = sv(b, 5200, [[48.7, 660]], k, z), ins = sv(b, 2600, [[48.7, 30]], k, z);
  const frad = sv(b, 2600, [[48.7, 14]], k, z);
  const iw = Math.max(0, fw - 2 * ins), ih = Math.max(0, fh - 2 * ins);
  const mm = 46 * Math.min(1, iw / 460);
  const showFrame = b < 51.9;
  // iris closes over wall, opens onto print, closes again
  let ir = 3000;
  if (b >= 50.1 && b < 50.65) ir = mix(1000, 0, sm((b - 50.1) / 0.55));
  else if (b >= 50.65 && b < 51.3) ir = 1500 * spr(b - 50.7, 16, 0.8);
  else if (b >= 51.3 && b < 51.85) ir = mix(1400, 0, sm((b - 51.3) / 0.55));
  const closed = b >= 51.85;
  const onPrint = b >= 50.65 && b < 51.85;
  // contraction to pill -> dot -> letters
  const pw = sv(b, 5200, [[52.0, 560], [52.8, 40]], 9, 0.98), ph = sv(b, 5200, [[52.0, 150], [52.8, 40]], 9, 0.98);
  const kx = cl(spr(b - 53.0, 9, 0.7), 0, 1.04);
  const phase = b >= 52.9 ? 2 : 1;
  return (
    <div style={{position: 'absolute', inset: 0, background: PAPER, overflow: 'hidden'}}>
      {!closed && (
        <>
          <div style={{position: 'absolute', left: -560, top: 0, width: 2560, height: 1440, overflow: 'hidden'}}>
            <OffthreadVideo src={WALL} muted style={{width: 2560, height: 1440, objectFit: 'cover'}} />
          </div>
          {showFrame && (
            <div style={{position: 'absolute', left: 720 - fw / 2, top: 700 - fh / 2, width: fw, height: fh, borderRadius: frad, background: INK, boxShadow: '0 30px 60px rgba(0,0,0,.3)'}}>
              <div style={{position: 'absolute', left: ins, top: ins, width: iw, height: ih, background: '#fbfaf7'}}>
                <Photo src={P[2]} x={mm} y={mm} w={Math.max(0, iw - 2 * mm)} h={Math.max(0, ih - 2 * mm)} />
              </div>
            </div>
          )}
          {onPrint && <Photo src={P[2]} />}
          <Iris r={ir} />
        </>
      )}
      {closed && (
        <>
          {phase === 1 && <div style={{position: 'absolute', left: 720 - pw / 2, top: 720 - ph / 2, width: pw, height: ph, borderRadius: Math.min(pw, ph) / 2, background: INK}} />}
          {phase === 2 && <Wordmark kx={kx} dw={40} dh={40} />}
        </>
      )}
    </div>
  );
};

export default function Film() {
  const f = useCurrentFrame();
  const b = f / B;
  let body;
  if (b < 13) body = SceneA(b);
  else if (b < 25.0) body = SceneGlass(b);
  else if (b < 47.8) body = SceneStage(b);
  else body = SceneWall(b);
  return (
    <AbsoluteFill style={{background: PAPER, overflow: 'hidden'}}>
      <style>{FONTCSS}</style>
      <Defs />
      {body}
    </AbsoluteFill>
  );
}
