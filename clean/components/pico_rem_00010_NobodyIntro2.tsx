import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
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

const Pen = ({ size = 34 }) => (
  <svg width={size} height={size} viewBox="0 0 34 34" style={{ display: "block", overflow: "visible" }}>
    <path d="M3 3 L19 11 L28 24 L22 30 L10 22 Z" fill="#111" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
    <circle cx="9" cy="9" r="2.5" fill="#fff" />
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

/* typed text with blurry "ghost" frames while it is being typed */
const Typed = ({ text, f, pts, style }) => {
  const frames = pts.map((p) => p[0]);
  const count = interpolate(f, frames, pts.map((p) => p[1]), clamp);
  const n = Math.floor(count);
  const frac = count - n;
  const typing = count > 0 && count < text.length;
  const shown = text.slice(0, n);
  const next = n < text.length ? text[n] : "";
  return (
    <div style={{ position: "relative", whiteSpace: "pre", ...style }}>
      <span>{shown}</span>
      <span style={{ opacity: frac, filter: `blur(${(1 - frac) * 5}px)` }}>{next}</span>
      {typing ? (
        <>
          <div style={{ position: "absolute", left: 0, top: -6, opacity: 0.22, filter: "blur(2.5px)" }}>{shown}</div>
          <div style={{ position: "absolute", left: 0, top: 6, opacity: 0.18, filter: "blur(2.5px)" }}>{shown}</div>
        </>
      ) : null}
    </div>
  );
};

/* ---------- original clip-art style pieces ---------- */

const Starburst = () => {
  const pts = [];
  const N = 16;
  for (let i = 0; i < N * 2; i++) {
    const r = i % 2 === 0 ? 104 : 80;
    const a = (i / (N * 2)) * Math.PI * 2;
    pts.push(`${110 + Math.cos(a) * r},${110 + Math.sin(a) * r}`);
  }
  return (
    <svg width="220" height="220" viewBox="0 0 220 220" style={{ overflow: "visible" }}>
      <polygon points={pts.join(" ")} fill="#FFE600" stroke="#E1262B" strokeWidth="9" strokeLinejoin="round" />
      <text
        x="110"
        y="124"
        textAnchor="middle"
        fontFamily={FONT}
        fontWeight="900"
        fontSize="52"
        fill="#E1262B"
        stroke="#fff"
        strokeWidth="1.5"
        transform="rotate(-8 110 110)"
      >
        NEW!
      </text>
    </svg>
  );
};

const Rocket = ({ lines = 1 }) => (
  <svg width="190" height="260" viewBox="0 0 190 260" style={{ overflow: "visible" }}>
    {/* speed lines */}
    <g opacity={lines} stroke="#8A8F98" strokeWidth="4" strokeLinecap="round">
      <path d="M20 96H-24" />
      <path d="M26 120H-34" />
      <path d="M22 144H-18" />
    </g>
    {/* flame */}
    <path d="M78 196 Q95 262 112 196 Q95 214 78 196Z" fill="#FFB020" stroke="#F26A1B" strokeWidth="4" strokeLinejoin="round" />
    {/* fins */}
    <path d="M62 150 L34 196 L68 188Z" fill="#E1262B" stroke="#2A2F3A" strokeWidth="4" strokeLinejoin="round" />
    <path d="M128 150 L156 196 L122 188Z" fill="#E1262B" stroke="#2A2F3A" strokeWidth="4" strokeLinejoin="round" />
    {/* body */}
    <path d="M95 6 C140 46 142 120 128 192 L62 192 C48 120 50 46 95 6Z" fill="#F4F6FA" stroke="#2A2F3A" strokeWidth="5" strokeLinejoin="round" />
    {/* nose */}
    <path d="M95 6 C115 24 126 48 130 70 L60 70 C64 48 75 24 95 6Z" fill="#E1262B" stroke="#2A2F3A" strokeWidth="5" strokeLinejoin="round" />
    {/* window */}
    <circle cx="95" cy="108" r="21" fill="#fff" stroke="#2A2F3A" strokeWidth="5" />
    <circle cx="95" cy="108" r="13" fill="#3FA4F2" />
    <path d="M62 170H128" stroke="#C9CFD9" strokeWidth="4" />
  </svg>
);

const WordArtWord = ({ children, grad, f, start, rise }) => {
  const { fps } = useVideoConfig();
  const p = spring({ frame: f - start, fps, config: { damping: 12, stiffness: 190, mass: 0.6 } });
  const base = {
    fontFamily: FONT,
    fontWeight: 800,
    fontSize: 82,
    letterSpacing: -1,
    lineHeight: 1,
    whiteSpace: "pre",
  };
  return (
    <span
      style={{
        position: "relative",
        display: "inline-block",
        opacity: Math.min(1, p * 2.2),
        transform: `translateY(${rise + (1 - p) * 24}px) scale(${0.65 + 0.35 * p})`,
        transformOrigin: "left bottom",
        marginRight: 22,
      }}
    >
      <span
        style={{
          ...base,
          position: "absolute",
          left: 4,
          top: 6,
          color: "#1B1B3A",
          WebkitTextStroke: "11px #1B1B3A",
        }}
      >
        {children}
      </span>
      <span
        style={{
          ...base,
          position: "relative",
          background: grad,
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
          WebkitTextStroke: "2px #1B1B3A",
        }}
      >
        {children}
      </span>
    </span>
  );
};

/* ---------- SCENE C : card -> slide ---------- */

export const SceneC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardOp = interpolate(f, [0, 3], [0, 1], clamp);
  const m = interpolate(f, [2, 14], [0, 1], { ...clamp, easing: ease });
  const w = interpolate(m, [0, 1], [568, 1432]);
  const h = interpolate(m, [0, 1], [664, 757]);
  const cx = interpolate(m, [0, 1], [958, 966]);
  const cy = interpolate(m, [0, 1], [524, 531]);
  const rad = interpolate(m, [0, 1], [38, 6]);
  const edgeBlur = interpolate(f, [2, 7, 14], [0, 5, 0], clamp);
  const exitBlur = interpolate(f, [84, 96], [0, 9], clamp);
  const exitOp = interpolate(f, [84, 98], [1, 0.6], clamp);

  const hp = interpolate(f, [18, 27], [0, 1], { ...clamp, easing: ease });

  // rocket
  const rp = interpolate(f, [46, 58], [0, 1], { ...clamp, easing: ease });
  const rocketAt = (pp) => ({
    x: 1121 + (1 - pp) * -520,
    y: 430 + (1 - pp) * 330,
    r: (1 - pp) * -32,
  });
  const lineOp = interpolate(f, [56, 62], [0, 1], clamp);

  // NEW!
  const bp = spring({ frame: f - 38, fps, config: { damping: 9, stiffness: 180, mass: 0.6 } });

  const corners = [
    { name: "Maya", color: "#8B5CF6", kf: [[0, 1218, 232], [14, 1695, 166]] },
    { name: "Lori", color: "#27C98B", kf: [[0, 691, 240], [14, 256, 166]] },
    { name: "Amy", color: "#F5A524", kf: [[0, 1337, 720], [14, 1695, 923]] },
    { name: "Noah", color: "#25B7E6", kf: [[0, 836, 899], [14, 256, 923]] },
  ];
  const [bx, by] = track(f, [
    [0, 1044, 700],
    [14, 1727, 612],
    [60, 1752, 626],
    [100, 1752, 626],
  ]);

  const bullets = [
    { t: "Next-gen synergy", pts: [[40, 0], [48, 16]] },
    { t: "Cloud-powered solutions", pts: [[47, 0], [58, 23]] },
    { t: "Seamless innovation", pts: [[57, 0], [67, 19]] },
  ];

  const L = 250;
  const T = 153;

  return (
    <AbsoluteFill
      style={{
        overflow: "hidden",
        background: "radial-gradient(ellipse at 42% 46%, #BC001D 0%, #94001A 55%, #6B000F 100%)",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 22,
          top: 24,
          fontFamily: FONT,
          fontSize: 14,
          color: "rgba(255,255,255,0.45)",
        }}
      >
        Launch video — 1920×1080
      </div>

      {/* slide / card */}
      <div
        style={{
          position: "absolute",
          left: cx - w / 2,
          top: cy - h / 2,
          width: w,
          height: h,
          borderRadius: rad,
          background: "#FBFAF6",
          opacity: cardOp * exitOp,
          filter: `blur(${edgeBlur + exitBlur}px)`,
          boxShadow: "0 30px 80px rgba(50,0,8,0.45)",
          overflow: "hidden",
        }}
      >
        {/* header */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 1432,
            height: 74,
            transform: `translateY(${(1 - hp) * -74}px)`,
            opacity: hp,
          }}
        >
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#3F68B8,#2A4C95)" }} />
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 4, background: "#F2A33A" }} />
          <div
            style={{
              position: "absolute",
              left: 118,
              top: 0,
              height: 70,
              display: "flex",
              alignItems: "center",
              fontFamily: FONT,
              fontWeight: 600,
              fontSize: 26,
              color: "#fff",
            }}
          >
            Q4 Kickoff Meeting
          </div>
        </div>

        {/* footer */}
        <div style={{ opacity: hp }}>
          <div style={{ position: "absolute", left: 0, bottom: 0, width: 1432, height: 8, background: "#2A4C95" }} />
          <div style={{ position: "absolute", left: 56, bottom: 22, fontFamily: FONT, fontSize: 16, color: "#80838A" }}>
            Company Confidential
          </div>
          <div style={{ position: "absolute", right: 70, bottom: 22, fontFamily: FONT, fontSize: 16, color: "#80838A" }}>
            1 / 47
          </div>
        </div>

        {/* title */}
        <div
          style={{
            position: "absolute",
            left: 82,
            top: 96,
            transform: "rotate(-2.5deg)",
            transformOrigin: "left bottom",
            whiteSpace: "nowrap",
          }}
        >
          <WordArtWord f={f} start={31} rise={12} grad="linear-gradient(90deg,#E5262B,#F58220)">Introducing</WordArtWord>
          <WordArtWord f={f} start={34} rise={2} grad="linear-gradient(90deg,#F5D90A,#2BB24C)">Our</WordArtWord>
          <WordArtWord f={f} start={37} rise={-10} grad="linear-gradient(90deg,#2BB24C,#2E6BD6,#7A3FCF)">Software!</WordArtWord>
        </div>

        {/* NEW! */}
        <div
          style={{
            position: "absolute",
            left: 1256 - 110,
            top: 192 - 110,
            transform: `scale(${bp}) rotate(${(1 - bp) * 30}deg)`,
          }}
        >
          <Starburst />
        </div>

        {/* bullets */}
        {bullets.map((b, i) => (
          <div key={b.t} style={{ position: "absolute", left: 122, top: 276 + i * 95, display: "flex", alignItems: "center" }}>
            <div
              style={{
                width: 14,
                height: 14,
                borderRadius: "50%",
                background: "#F2A33A",
                marginRight: 24,
                opacity: interpolate(f, [b.pts[0][0], b.pts[0][0] + 3], [0, 1], clamp),
              }}
            />
            <Typed
              text={b.t}
              f={f}
              pts={b.pts}
              style={{ fontFamily: FONT, fontWeight: 500, fontSize: 46, color: "#27324A", lineHeight: "46px" }}
            />
          </div>
        ))}

        {/* rocket with motion ghosts */}
        {rp > 0 ? (
          <>
            {rp < 1
              ? [0.22, 0.14, 0.07].map((d, i) => {
                  const g = rocketAt(Math.max(0, rp - d * 1.6));
                  return (
                    <div
                      key={i}
                      style={{
                        position: "absolute",
                        left: g.x - 95,
                        top: g.y - 130,
                        opacity: 0.18 - i * 0.04,
                        transform: `rotate(${g.r}deg)`,
                        filter: "blur(3px)",
                      }}
                    >
                      <Rocket lines={0} />
                    </div>
                  );
                })
              : null}
            {(() => {
              const g = rocketAt(rp);
              return (
                <div
                  style={{
                    position: "absolute",
                    left: g.x - 95,
                    top: g.y - 130,
                    transform: `rotate(${g.r}deg) scale(0.9)`,
                    opacity: Math.min(1, rp * 3),
                  }}
                >
                  <Rocket lines={lineOp} />
                </div>
              );
            })()}
          </>
        ) : null}
      </div>

      {/* slide corner handles */}
      {[[L, T], [L + 1432, T], [L, T + 757], [L + 1432, T + 757]].map(([hx, hy], i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: hx - 5,
            top: hy - 5,
            width: 10,
            height: 10,
            background: "#E0334C",
            opacity: interpolate(f, [12, 16], [0, 1], clamp) * exitOp,
          }}
        />
      ))}

      {/* collaborator cursors with trails */}
      {corners.map((c) => {
        const [px, py] = track(f, c.kf);
        const idle = f > 16 ? Math.sin((f + c.kf[1][1]) / 7) * 3 : 0;
        return (
          <React.Fragment key={c.name}>
            {[6, 4, 2].map((d, i) => {
              const [gx, gy] = track(f - d, c.kf);
              return <Cursor key={d} x={gx} y={gy} color={c.color} opacity={0.1 + i * 0.1} />;
            })}
            <Cursor x={px + idle} y={py + idle} color={c.color} name={c.name} opacity={exitOp} />
          </React.Fragment>
        );
      })}
      <Cursor x={bx} y={by} color="#111" opacity={exitOp} />
    </AbsoluteFill>
  );
};

/* ---------- SCENE D : tan paper, "But you don't have to WORRY" ---------- */

export const SceneD = () => {
  const d = useCurrentFrame();
  const { fps } = useVideoConfig();

  // orange blob wipe from the previous scene
  const blobSize = interpolate(d, [0, 9], [300, 2900], { ...clamp, easing: Easing.in(Easing.quad) });
  const blobOp = interpolate(d, [0, 2], [0, 1], clamp);
  const bgOp = interpolate(d, [8, 12], [0, 1], clamp);

  const glowX = interpolate(d, [0, 60], [880, 740], clamp);

  const worryP = spring({ frame: d - 16, fps, config: { damping: 13, stiffness: 170, mass: 0.7 } });
  const strike = interpolate(d, [32, 44], [0, 1], { ...clamp, easing: ease });

  const [cx, cy] = track(d, [
    [0, 1024, 547],
    [17, 1024, 547],
    [26, 244, 780],
    [32, 343, 572],
    [44, 1577, 522],
    [52, 1592, 532],
    [60, 1650, 650],
  ]);
  const penOn = interpolate(d, [26, 30], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {/* orange blob that grows to fill the screen */}
      <div
        style={{
          position: "absolute",
          left: 966 - blobSize / 2,
          top: 531 - blobSize / 2,
          width: blobSize,
          height: blobSize,
          borderRadius: "50%",
          background: "#E5A059",
          opacity: blobOp,
          filter: "blur(5px)",
        }}
      />

      {/* tan paper */}
      <AbsoluteFill style={{ opacity: bgOp, background: "#E6B965" }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(circle at ${glowX}px 250px, rgba(222,86,70,0.85) 0%, rgba(222,92,74,0.35) 220px, rgba(222,92,74,0) 460px)`,
          }}
        />
        <svg style={{ position: "absolute", inset: 0, opacity: 0.1 }} width="1920" height="1080">
          <filter id="paperNoise">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" />
            <feColorMatrix values="0 0 0 0 0.3  0 0 0 0 0.2  0 0 0 0 0.1  0 0 0 0.9 0" />
          </filter>
          <rect width="1920" height="1080" filter="url(#paperNoise)" />
        </svg>
        <div
          style={{
            position: "absolute",
            left: 22,
            top: 24,
            fontFamily: FONT,
            fontSize: 14,
            color: "rgba(60,20,10,0.4)",
          }}
        >
          Launch video — 1920×1080
        </div>

        {/* small line */}
        <div style={{ position: "absolute", left: 390, top: 334 }}>
          <Typed
            text="But you don't have to"
            f={d}
            pts={[[0, 0], [7, 13], [15, 18.5], [17, 21]]}
            style={{ fontFamily: FONT, fontWeight: 500, fontSize: 44, lineHeight: "44px", color: "#2A0710" }}
          />
        </div>

        {/* WORRY */}
        <div
          style={{
            position: "absolute",
            left: 960,
            top: 557,
            transform: `translate(-50%,-50%) scale(${0.88 + 0.12 * worryP})`,
            opacity: Math.min(1, worryP * 2),
            filter: `blur(${(1 - Math.min(1, worryP)) * 12}px)`,
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 312,
            letterSpacing: -10,
            lineHeight: 1,
            color: "#31000A",
            whiteSpace: "nowrap",
          }}
        >
          WORRY
        </div>

        {/* hand-drawn red strike */}
        <svg style={{ position: "absolute", inset: 0 }} width="1920" height="1080">
          <path
            d="M343 574 Q 930 552 1577 522"
            fill="none"
            stroke="#D4111F"
            strokeWidth="14"
            strokeLinecap="round"
            pathLength="1"
            strokeDasharray="1"
            strokeDashoffset={1 - strike}
          />
        </svg>

        {/* about that anymore. */}
        <div style={{ position: "absolute", left: 1068, top: 700 }}>
          <Typed
            text="about that anymore."
            f={d}
            pts={[[36, 0], [50, 19]]}
            style={{ fontFamily: FONT, fontWeight: 500, fontSize: 44, lineHeight: "44px", color: "#2A0710" }}
          />
        </div>
      </AbsoluteFill>

      {/* cursor / pen */}
      <div style={{ position: "absolute", left: cx, top: cy, opacity: interpolate(d, [4, 8], [0, 1], clamp) }}>
        <div style={{ opacity: 1 - penOn }}>
          <Arrow color="#111" />
        </div>
        <div style={{ position: "absolute", left: 0, top: 0, opacity: penOn }}>
          <Pen />
        </div>
      </div>
    </AbsoluteFill>
  );
};
