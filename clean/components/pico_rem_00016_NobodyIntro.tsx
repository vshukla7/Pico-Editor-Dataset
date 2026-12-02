import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  interpolateColors,
  spring,
  Easing,
} from "remotion";

const FONT = '"Inter","SF Pro Display","Helvetica Neue",Arial,sans-serif';
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const ease = Easing.bezier(0.22, 1, 0.36, 1);

const track = (f, kfs) => {
  const fr = kfs.map((k) => k[0]);
  return [
    interpolate(f, fr, kfs.map((k) => k[1]), { ...clamp, easing: ease }),
    interpolate(f, fr, kfs.map((k) => k[2]), { ...clamp, easing: ease }),
  ];
};

/* ---------- shared bits ---------- */

const Arrow = ({ color = "#111", size = 34 }) => (
  <svg width={size} height={size} viewBox="0 0 24 34" style={{ display: "block", overflow: "visible" }}>
    <path
      d="M2 2 L2 27 L8.5 21 L13 31.5 L17.5 29.5 L13 19.5 L21.5 19.5 Z"
      fill={color}
      stroke="#fff"
      strokeWidth="2"
      strokeLinejoin="round"
    />
  </svg>
);

const Cursor = ({ x, y, color, name, opacity = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, opacity }}>
    <Arrow color={color} />
    {name ? (
      <div
        style={{
          position: "absolute",
          left: 20,
          top: 28,
          background: color,
          color: "#fff",
          fontFamily: FONT,
          fontWeight: 700,
          fontSize: 17,
          padding: "3px 10px",
          borderRadius: 8,
          whiteSpace: "nowrap",
        }}
      >
        {name}
      </div>
    ) : null}
  </div>
);

const Handle = ({ x, y, stroke = "#444" }) => (
  <div
    style={{
      position: "absolute",
      left: x - 8,
      top: y - 8,
      width: 16,
      height: 16,
      background: "#fff",
      border: `2px solid ${stroke}`,
      boxSizing: "border-box",
    }}
  />
);

const Avatar = ({ bg, skin, hair, size = 64 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" style={{ display: "block" }}>
    <circle cx="32" cy="32" r="32" fill={bg} />
    <path d="M12 64c2-14 10-21 20-21s18 7 20 21z" fill={skin} />
    <circle cx="32" cy="28" r="12" fill={skin} />
    <path d="M19 27a13 13 0 0 1 26 0c-5-7-21-7-26 0z" fill={hair} />
  </svg>
);

const AVATARS = [
  { bg: "#F4B183", skin: "#C98B5E", hair: "#2B1B12" },
  { bg: "#F2C94C", skin: "#8D5A3B", hair: "#111" },
  { bg: "#6FCF97", skin: "#F1C9A5", hair: "#7A4A21" },
  { bg: "#F2A7B8", skin: "#EBB894", hair: "#3A2A1E" },
  { bg: "#56CCF2", skin: "#D9A07A", hair: "#5B3A29" },
];

const Rulers = ({ light }) => (
  <>
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 0,
        height: 14,
        opacity: light ? 0.35 : 0.22,
        backgroundImage: `repeating-linear-gradient(90deg, ${light ? "#777" : "#fff"} 0 1px, transparent 1px 48px)`,
        backgroundSize: "100% 8px",
        backgroundRepeat: "no-repeat",
      }}
    />
    <div
      style={{
        position: "absolute",
        left: 22,
        top: 24,
        fontFamily: FONT,
        fontSize: 14,
        color: light ? "#8a8d94" : "rgba(255,255,255,0.45)",
      }}
    >
      Launch video — 1920×1080
    </div>
  </>
);

/* ---------- SCENE A : light, "Nobody" ---------- */

const Shape = ({ x, y, children, drift = 0, f }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y + Math.sin(f / 9 + drift) * 5,
      transform: "translate(-50%,-50%)",
    }}
  >
    {children}
  </div>
);

export const SceneA = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  const s = interpolate(f, [8, 60], [0.88, 1], { ...clamp, easing: ease });
  const cx = 952;
  const cy = 548;

  const letter = (start) => {
    const p = interpolate(f, [start, start + 9], [0, 1], { ...clamp, easing: ease });
    return {
      opacity: p,
      filter: `blur(${(1 - p) * 26}px)`,
      transform: `translateY(${(1 - p) * 26}px)`,
      color: interpolateColors(p, [0, 1], ["#5B8CFF", "#0B0B10"]),
    };
  };

  const txt = {
    fontFamily: FONT,
    fontWeight: 900,
    fontSize: 224,
    letterSpacing: -9,
    lineHeight: 1,
    display: "block",
  };

  const pillW = interpolate(f, [15, 28], [112, 300], { ...clamp, easing: ease });
  const pillP = interpolate(f, [11, 20], [0, 1], clamp);

  // selection box
  const boxOp = interpolate(f, [22, 28], [0, 1], clamp);

  // cursor
  const [curX, curY] = track(f, [
    [0, 560, 420],
    [10, 593, 448],
    [26, 1416, 700],
    [60, 1503, 745],
  ]);

  // smart guides
  const guideOp = interpolate(f, [4, 9, 24, 32], [0, 1, 1, 0], clamp);

  // bubble
  const bp = spring({ frame: f - 36, fps, config: { damping: 11, stiffness: 170, mass: 0.6 } });

  const shapeOp = interpolate(f, [40, 58], [1, 0.55], clamp);

  return (
    <AbsoluteFill style={{ background: "#EDEEF1", overflow: "hidden" }}>
      {/* soft blue blobs */}
      <div
        style={{
          position: "absolute",
          left: 420 + Math.sin(f / 18) * 30,
          top: 640,
          width: 1100,
          height: 520,
          borderRadius: "50%",
          background: "radial-gradient(closest-side, rgba(112,150,255,0.5), rgba(112,150,255,0))",
          filter: "blur(30px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 1250,
          top: 700,
          width: 700,
          height: 380,
          borderRadius: "50%",
          background: "radial-gradient(closest-side, rgba(150,185,255,0.35), rgba(150,185,255,0))",
          filter: "blur(30px)",
        }}
      />
      <Rulers light />

      {/* floating shapes */}
      <div style={{ opacity: shapeOp }}>
        <Shape x={280} y={225} f={f} drift={0}>
          <div style={{ width: 150, height: 82, borderRadius: 24, border: "5px solid #E8B04A", boxSizing: "border-box" }} />
        </Shape>
        <Shape x={1208} y={103} f={f} drift={1}>
          <svg width="64" height="64" viewBox="0 0 64 64">
            <path d="M32 6V58M6 32H58" stroke="#C8102E" strokeWidth="5" strokeLinecap="round" />
          </svg>
        </Shape>
        <Shape x={1632} y={232} f={f} drift={2}>
          <div style={{ width: 112, height: 112, borderRadius: "50%", border: "4px solid #C8102E", boxSizing: "border-box" }} />
        </Shape>
        <Shape x={156} y={646} f={f} drift={3}>
          <div style={{ width: 72, height: 72, borderRadius: "50%", border: "8px solid #E8B04A", boxSizing: "border-box" }} />
        </Shape>
        <Shape x={533} y={870} f={f} drift={4}>
          <svg width="100" height="90" viewBox="0 0 100 90">
            <path d="M50 8L94 82H6Z" fill="none" stroke="#4A1A2E" strokeWidth="3.5" strokeLinejoin="round" />
          </svg>
        </Shape>
        <Shape x={1772} y={590} f={f} drift={5}>
          <div style={{ width: 92, height: 92, borderRadius: 8, border: "3.5px solid #2C2F36", boxSizing: "border-box" }} />
        </Shape>
      </div>

      {/* smart guides */}
      <div style={{ opacity: guideOp }}>
        <div style={{ position: "absolute", left: 962, top: 0, width: 2, height: 1080, background: "#E0334C" }} />
        <div style={{ position: "absolute", left: 0, top: 550, width: 1920, height: 2, background: "#E0334C" }} />
        {[300, 1590].map((x) => (
          <div
            key={x}
            style={{
              position: "absolute",
              left: x,
              top: 541,
              background: "#E0334C",
              color: "#fff",
              fontFamily: FONT,
              fontSize: 12,
              fontWeight: 700,
              padding: "2px 8px",
              borderRadius: 4,
            }}
          >
            603
          </div>
        ))}
      </div>
      <div
        style={{
          position: "absolute",
          left: 980 + f * 3,
          top: 855,
          width: 120,
          height: 30,
          borderRadius: "50%",
          background: "rgba(70,120,255,0.55)",
          filter: "blur(8px)",
          opacity: interpolate(f, [4, 10, 18, 24], [0, 1, 1, 0], clamp),
        }}
      />

      {/* headline */}
      <div style={{ position: "absolute", left: cx, top: cy, transform: `translate(-50%,-50%) scale(${s})` }}>
        <div
          style={{
            position: "relative",
            width: 1010,
            height: 250,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div style={{ display: "flex", alignItems: "baseline", marginTop: 8 }}>
            <span style={{ ...txt, ...letter(2) }}>N</span>
            <span style={{ ...txt, ...letter(6) }}>o</span>
            <span style={{ ...txt, ...letter(9) }}>b</span>
            {/* the "o" that becomes an avatar pill */}
            <div
              style={{
                width: pillW,
                height: 128,
                borderRadius: 64,
                boxSizing: "border-box",
                border: "30px solid #0B0B10",
                background: "#EDEEF1",
                margin: "0 6px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
                opacity: interpolate(f, [10, 14], [0, 1], clamp),
                filter: `blur(${(1 - pillP) * 14}px)`,
              }}
            >
              <div style={{ display: "flex", marginLeft: 0 }}>
                {AVATARS.map((a, i) => {
                  const ap = spring({ frame: f - (20 + i * 2), fps, config: { damping: 12, stiffness: 200, mass: 0.5 } });
                  return (
                    <div key={i} style={{ marginLeft: i ? -14 : 0, transform: `scale(${ap})`, borderRadius: "50%", boxShadow: "0 0 0 3px #EDEEF1" }}>
                      <Avatar {...a} size={60} />
                    </div>
                  );
                })}
              </div>
            </div>
            <span style={{ ...txt, ...letter(13) }}>d</span>
            <span style={{ ...txt, ...letter(16) }}>y</span>
          </div>

          {/* selection box */}
          <div style={{ position: "absolute", inset: 0, opacity: boxOp }}>
            <div style={{ position: "absolute", inset: 0, border: "2px solid #6B7280", boxSizing: "border-box" }} />
            <Handle x={0} y={0} />
            <Handle x={1010} y={0} />
            <Handle x={0} y={250} />
            <Handle x={1010} y={250} />
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: 262,
                transform: "translateX(-50%)",
                background: "#14141A",
                color: "#fff",
                fontFamily: FONT,
                fontWeight: 700,
                fontSize: 17,
                padding: "3px 12px",
                borderRadius: 6,
                whiteSpace: "nowrap",
              }}
            >
              W 933 × H 224
            </div>
          </div>
        </div>
      </div>

      {/* "Yes," bubble */}
      <div
        style={{
          position: "absolute",
          left: 1010,
          top: 262,
          width: 206,
          height: 118,
          borderRadius: 59,
          background: "#2D8CFF",
          color: "#fff",
          fontFamily: FONT,
          fontWeight: 700,
          fontSize: 54,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${bp})`,
          transformOrigin: "15% 100%",
          boxShadow: "0 14px 30px rgba(45,140,255,0.35)",
        }}
      >
        Yes,
        <div
          style={{
            position: "absolute",
            left: 26,
            bottom: -20,
            width: 38,
            height: 30,
            background: "#2D8CFF",
            clipPath: "polygon(0 0,100% 0,0 100%)",
          }}
        />
      </div>

      <Cursor x={curX} y={curY} color="#111" />
    </AbsoluteFill>
  );
};

/* ---------- SCENE B : red, gold text -> pricing card ---------- */

const GOLD = "linear-gradient(180deg,#F8DD9C 0%,#E2B168 55%,#C28A45 100%)";

const Reveal = ({ f, start, dur = 6, children, style }) => {
  const p = interpolate(f, [start, start + dur], [0, 1], { ...clamp, easing: ease });
  return (
    <div style={{ opacity: p, filter: `blur(${(1 - p) * 10}px)`, transform: `translateY(${(1 - p) * 10}px)`, ...style }}>
      {children}
    </div>
  );
};

const Wobble = ({ x, y, w, h, amp, f }) => {
  const pts = [];
  const N = 44;
  const per = 2 * (w + h);
  for (let i = 0; i <= N; i++) {
    const d = (i / N) * per;
    let px;
    let py;
    if (d < w) { px = d; py = 0; }
    else if (d < w + h) { px = w; py = d - w; }
    else if (d < 2 * w + h) { px = w - (d - w - h); py = h; }
    else { px = 0; py = h - (d - 2 * w - h); }
    const o = Math.sin(i * 0.9 + f * 0.7) * amp;
    pts.push(`${px + (py === 0 || py === h ? 0 : o)},${py + (px === 0 || px === w ? 0 : o)}`);
  }
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={w} height={h}>
      <polyline points={pts.join(" ")} fill="none" stroke="rgba(255,226,190,0.85)" strokeWidth="2.5" />
    </svg>
  );
};

export const SceneB = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  /* gold headline */
  const settle = interpolate(f, [0, 10], [1.04, 1], { ...clamp, easing: ease });
  const x0 = interpolate(f, [12, 20], [465, 384], { ...clamp, easing: ease });
  const wobbleAmp = interpolate(f, [0, 14], [7, 0], clamp);
  const headOp = interpolate(f, [18, 29], [1, 0], clamp);
  const headBlur = interpolate(f, [18, 29], [0, 28], clamp);
  const willP = interpolate(f, [14, 20], [0, 1], { ...clamp, easing: ease });
  const labelOp = interpolate(f, [14, 18], [0, 1], clamp);
  const guideOp = interpolate(f, [14, 18, 24, 30], [0, 0.4, 0.4, 0], clamp);
  const dotsOp = interpolate(f, [8, 10, 14, 16], [0, 1, 1, 0], clamp);

  const boxY = 448;
  const boxW = 826;
  const boxH = 224;

  const [bcx, bcy] = track(f, [
    [0, 1299, 686],
    [14, 1299, 686],
    [20, 1218, 686],
    [26, 1218, 690],
    [32, 1164, 984],
    [42, 1245, 908],
    [58, 1258, 896],
    [68, 1041, 690],
    [90, 1044, 700],
  ]);
  const cursorBlackOp = interpolate(f, [0, 2], [0, 1], clamp);

  /* card */
  const cp = interpolate(f, [29, 46], [0, 1], { ...clamp, easing: ease });
  const cardOp = interpolate(f, [29, 35], [0, 1], clamp);
  const cardBlur = interpolate(f, [29, 38], [14, 0], clamp);
  const cardX = interpolate(cp, [0, 1], [852, 958]);
  const cardY = interpolate(cp, [0, 1], [614, 524]);
  const cardScale = interpolate(cp, [0, 1], [1.06, 1]);
  const press = interpolate(f, [72, 75, 80], [1, 0.97, 1], clamp);

  const sel = (a, b) => interpolate(f, [a, a + 4, b, b + 6], [0, 1, 1, 0], clamp);

  const glossX = interpolate(f, [18, 55], [-600, 2200], clamp);

  const cursors = [
    { name: "Maya", color: "#8B5CF6", kf: [[32, 640, 150], [40, 676, 236], [56, 1180, 120], [66, 1353, 182], [90, 1218, 232]], from: 32 },
    { name: "Lori", color: "#27C98B", kf: [[34, 900, 330], [42, 879, 396], [60, 520, 300], [66, 440, 332], [90, 691, 240]], from: 34 },
    { name: "Amy", color: "#F5A524", kf: [[30, 980, 990], [44, 1500, 640], [66, 1455, 720], [90, 1337, 720]], from: 30 },
    { name: "Noah", color: "#25B7E6", kf: [[34, 640, 860], [50, 1100, 1000], [66, 1015, 965], [90, 836, 899]], from: 34 },
  ];

  const feat = ["Unlimited projects", "Advanced analytics", "Priority support"];

  return (
    <AbsoluteFill
      style={{
        overflow: "hidden",
        background: "radial-gradient(ellipse at 42% 46%, #BC001D 0%, #94001A 55%, #6B000F 100%)",
      }}
    >
      {/* gloss sweep */}
      <div
        style={{
          position: "absolute",
          left: glossX,
          top: -200,
          width: 380,
          height: 1500,
          background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.1), rgba(255,255,255,0))",
          transform: "rotate(18deg)",
        }}
      />
      <Rulers />

      {/* guides */}
      <div style={{ opacity: guideOp }}>
        <div style={{ position: "absolute", left: 0, top: 560, width: 1920, height: 2, background: "rgba(255,210,190,0.8)" }} />
        <div style={{ position: "absolute", left: 1467, top: 0, width: 2, height: 1080, background: "rgba(255,210,190,0.8)" }} />
      </div>

      {/* headline: "Nobody will" */}
      <div style={{ opacity: headOp, filter: `blur(${headBlur}px)`, position: "absolute", inset: 0 }}>
        <div
          style={{
            position: "absolute",
            left: x0,
            top: boxY,
            width: boxW,
            height: boxH,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${settle})`,
          }}
        >
          <span
            style={{
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 232,
              letterSpacing: -6,
              lineHeight: 1,
              background: GOLD,
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
              filter: "drop-shadow(0 8px 14px rgba(70,0,10,0.4))",
            }}
          >
            Nobody
          </span>
        </div>

        <div
          style={{
            position: "absolute",
            left: 1292,
            top: boxY,
            height: boxH,
            display: "flex",
            alignItems: "center",
            opacity: willP,
            filter: `blur(${(1 - willP) * 14}px)`,
          }}
        >
          <span
            style={{
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 232,
              letterSpacing: -6,
              lineHeight: 1,
              background: GOLD,
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
            }}
          >
            will
          </span>
        </div>

        {/* typing ghosts */}
        <div style={{ opacity: dotsOp }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                left: 1300 + i * 28 + (f - 8) * 6,
                top: 660,
                width: i > 2 ? 18 : 12,
                height: i > 2 ? 22 : 5,
                background: "#E8A04A",
                opacity: 0.4 + i * 0.12,
                filter: "blur(1.5px)",
              }}
            />
          ))}
        </div>

        {/* selection box */}
        {f < 30 ? (
          <>
            <Wobble x={x0} y={boxY} w={boxW} h={boxH} amp={wobbleAmp} f={f} />
            {[[0, 0], [boxW, 0], [0, boxH], [boxW, boxH]].map(([hx, hy], i) => (
              <Handle key={i} x={x0 + hx} y={boxY + hy} stroke="#E8B070" />
            ))}
            <div
              style={{
                position: "absolute",
                left: x0 + boxW / 2,
                top: boxY + boxH + 14,
                transform: "translateX(-50%)",
                opacity: labelOp,
                background: "#F2D4A0",
                color: "#3A1A10",
                fontFamily: FONT,
                fontWeight: 700,
                fontSize: 17,
                padding: "3px 12px",
                borderRadius: 6,
                whiteSpace: "nowrap",
              }}
            >
              W 747 × H 228
            </div>
          </>
        ) : null}
      </div>

      {/* pricing card */}
      <div
        style={{
          position: "absolute",
          left: cardX,
          top: cardY,
          width: 568,
          height: 664,
          marginLeft: -284,
          marginTop: -332,
          borderRadius: 38,
          background: "linear-gradient(180deg,#FFFFFF 0%,#FBF6EA 100%)",
          boxShadow: "0 40px 90px rgba(50,0,8,0.5), 0 0 0 2px rgba(255,255,255,0.35)",
          opacity: cardOp,
          filter: `blur(${cardBlur}px)`,
          transform: `scale(${cardScale})`,
          overflow: "hidden",
        }}
      >
        {/* header */}
        <Reveal f={f} start={46} style={{ position: "absolute", left: 45, top: 36 }}>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 34, color: "#17130E", display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ color: "#E2A24A", fontSize: 26 }}>✦</span>Pro
          </div>
        </Reveal>
        <Reveal f={f} start={56} style={{ position: "absolute", right: 45, top: 42 }}>
          <div style={{ background: "#1C1209", color: "#F6D79A", fontFamily: FONT, fontWeight: 700, fontSize: 15, padding: "6px 14px", borderRadius: 14 }}>
            Most popular
          </div>
        </Reveal>

        {/* price */}
        <Reveal f={f} start={56} style={{ position: "absolute", left: 45, top: 86, display: "flex", alignItems: "baseline", gap: 12 }}>
          <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 120, letterSpacing: -4, color: "#12100C", lineHeight: 1 }}>$49</span>
          <span style={{ fontFamily: FONT, fontSize: 22, color: "#9A9388" }}>/ month</span>
        </Reveal>

        <Reveal f={f} start={52} style={{ position: "absolute", left: 45, top: 212 }}>
          <div style={{ fontFamily: FONT, fontSize: 21, color: "#5F5A52" }}>Everything your team needs to launch.</div>
        </Reveal>

        {feat.map((t, i) => (
          <Reveal key={t} f={f} start={58 + i * 3} style={{ position: "absolute", left: 45, top: 280 + i * 42 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: FONT, fontSize: 22, color: "#2A2620" }}>
              <span
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: "50%",
                  background: "#E2A24A",
                  color: "#fff",
                  fontSize: 13,
                  fontWeight: 800,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                ✓
              </span>
              {t}
            </div>
          </Reveal>
        ))}

        <Reveal f={f} start={62} style={{ position: "absolute", left: 45, top: 435 }}>
          <div
            style={{
              width: 478,
              height: 66,
              borderRadius: 8,
              background: "linear-gradient(180deg,#CC1530,#A90F27)",
              color: "#fff",
              fontFamily: FONT,
              fontWeight: 700,
              fontSize: 24,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `scale(${press})`,
              boxShadow: "0 8px 18px rgba(170,15,39,0.35)",
            }}
          >
            Book a demo
          </div>
        </Reveal>
        <Reveal f={f} start={65} style={{ position: "absolute", left: 45, top: 525 }}>
          <div
            style={{
              width: 478,
              height: 58,
              borderRadius: 8,
              background: "#fff",
              border: "1px solid #E8E2D6",
              color: "#2A2620",
              fontFamily: FONT,
              fontWeight: 600,
              fontSize: 22,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxSizing: "border-box",
            }}
          >
            Start free trial
          </div>
        </Reveal>

        {/* collaborator selection boxes */}
        {[
          { c: "#8B5CF6", t: 84, h: 110, a: 40, b: 52 },
          { c: "#27C98B", t: 204, h: 44, a: 44, b: 56 },
          { c: "#F5A524", t: 270, h: 140, a: 46, b: 60 },
          { c: "#25B7E6", t: 430, h: 160, a: 48, b: 64 },
        ].map((r) => (
          <div
            key={r.c}
            style={{
              position: "absolute",
              left: 36,
              top: r.t,
              width: 496,
              height: r.h,
              border: `3px solid ${r.c}`,
              borderRadius: 8,
              boxSizing: "border-box",
              background: `${r.c}14`,
              opacity: sel(r.a, r.b),
            }}
          />
        ))}
      </div>

      {/* collaborator cursors with motion trails */}
      {cursors.map((c) => {
        const appear = interpolate(f, [c.from, c.from + 3], [0, 1], clamp);
        const [px, py] = track(f, c.kf);
        const idle = f > 66 ? Math.sin((f + c.kf[0][1]) / 6) * 3 : 0;
        return (
          <React.Fragment key={c.name}>
            {[6, 4, 2].map((d, i) => {
              const [gx, gy] = track(f - d, c.kf);
              return <Cursor key={d} x={gx} y={gy} color={c.color} opacity={appear * (0.1 + i * 0.1)} />;
            })}
            <Cursor x={px + idle} y={py + idle} color={c.color} name={c.name} opacity={appear} />
          </React.Fragment>
        );
      })}

      <Cursor x={bcx} y={bcy} color="#111" opacity={cursorBlackOp} />
    </AbsoluteFill>
  );
};
