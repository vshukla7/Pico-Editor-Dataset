import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate, Easing, AbsoluteFill, Video } from "remotion";

const INK = "#1A1A1C";
const ORANGE = "#E8501C";
const RUSTRED = "#C4573A";
const AMBER = "#E0A030";
const MONO = "'IBM Plex Mono','SFMono-Regular','Courier New',monospace";
const FONT = "'Inter','Helvetica Neue',Helvetica,Arial,sans-serif";

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const rnd = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const sp = (frame, fps, delay = 0, cfg = {}) =>
  Math.max(0, spring({ frame: frame - delay, fps, config: { damping: 14, stiffness: 140, mass: 0.8, ...cfg } }));

/* Stock video sources (Pexels) */
export const VID3 = {
  crowd: "https://videos.pexels.com/video-files/855564/855564-hd_1280_720_24fps.mp4",
  city: "https://videos.pexels.com/video-files/14549980/14549980-hd_1280_720_24fps.mp4",
  la: "https://videos.pexels.com/video-files/8782953/8782953-hd_1920_1080_30fps.mp4",
  plains: "https://videos.pexels.com/video-files/12301437/12301437-hd_1920_1080_24fps.mp4",
  venice: "https://videos.pexels.com/video-files/8783321/8783321-hd_1920_1080_30fps.mp4",
  pyramid: "https://videos.pexels.com/video-files/16915514/16915514-hd_1280_720_30fps.mp4",
  temple: "https://videos.pexels.com/video-files/3985452/3985452-hd_1280_720_30fps.mp4",
};

/* ───────── generic plate with push + optional day→night grade ───────── */
export const GradeClip = ({
  src,
  dur = 30,
  from = 1.0,
  to = 1.1,
  origin = "50% 50%",
  filter = "none",
  startFrom = 0,
  nightFade = false,
}) => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, dur], [from, to], { extrapolateRight: "clamp" });
  const night = nightFade ? clamp01(f / dur) : 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#0b0d12" }}>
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
          filter: `${filter} brightness(${1 - night * 0.25})`,
        }}
      />
      {nightFade ? (
        <AbsoluteFill
          style={{
            background: "linear-gradient(180deg, rgba(8,28,70,0.9) 0%, rgba(20,60,95,0.7) 100%)",
            mixBlendMode: "multiply",
            opacity: night * 0.55,
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

/* ───────── temple plate + LED dot grid + small caption ───────── */
export const TempleScene = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const push = interpolate(f, [0, 22], [1.0, 1.07], { extrapolateRight: "clamp" });
  const words = "Every civilisation since has been the same instinct,".split(" ");
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#120d0a" }}>
      <Video
        src={VID3.temple}
        muted
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${push})`,
          filter: "contrast(1.08) saturate(1.05) sepia(0.15)",
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.5) 1px, transparent 1.6px)",
          backgroundSize: "7px 7px",
          mixBlendMode: "overlay",
          opacity: 0.5,
        }}
      />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.15), rgba(0,0,0,0.35))" }} />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 541,
          width: 1920,
          transform: "translateY(-50%)",
          display: "flex",
          justifyContent: "center",
          gap: 11,
          fontFamily: FONT,
          fontSize: 34,
          fontWeight: 400,
          color: "#FFFFFF",
          textShadow: "0 2px 10px rgba(0,0,0,0.6)",
        }}
      >
        {words.map((w, i) => {
          const p = sp(f, fps, 2 + i * 1.2, { damping: 16, stiffness: 190 });
          return (
            <span
              key={i}
              style={{
                opacity: clamp01(p * 1.6),
                transform: `translateY(${(1 - Math.min(1, p)) * 14}px)`,
                filter: `blur(${(1 - clamp01(p)) * 4}px)`,
                display: "inline-block",
              }}
            >
              {w}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ───────── PLATE II — blueprint sheet with ASCII → solid axe ───────── */
const inAxe = (x, y) => {
  // axe silhouette in the 1276×718 space; head on top, long handle, flared butt
  const head = y >= 104 && y <= 172 && Math.abs(x - 638) <= 94 && !(Math.abs(x - 638) < 14 && y < 128);
  const handle = y > 160 && y <= 598 && Math.abs(x - 636 - Math.sin(y / 90) * 4) <= 15 + Math.max(0, (y - 540) / 4);
  return head || handle;
};

const ASCII = "@%*+=-:.";
const AsciiAxe = ({ f }) => {
  const nodes = [];
  const CW = 9;
  const CH = 12;
  for (let y = 100; y < 606; y += CH) {
    for (let x = 540; x < 740; x += CW) {
      if (!inAxe(x, y)) continue;
      const k = Math.floor(y / CH) * 100 + Math.floor(x / CW);
      const reveal = (y - 100) / 506;
      const appear = clamp01((f - 1 - reveal * 7) / 2.5);
      if (appear <= 0) continue;
      const shade = Math.floor(rnd(k) * 5);
      const ch = ASCII[shade + (rnd(k + 9) > 0.7 ? 1 : 0)] || ".";
      nodes.push(
        <text
          key={k}
          x={x}
          y={y}
          fontFamily={MONO}
          fontSize={11}
          fontWeight={700}
          fill={rnd(k + 3) > 0.82 ? "#D9908A" : "#2A2A2C"}
          opacity={appear * (0.55 + rnd(k + 5) * 0.45)}
        >
          {ch}
        </text>
      );
    }
  }
  return <g>{nodes}</g>;
};

const SolidAxe = ({ rot }) => (
  <g transform={`rotate(${rot} 638 360)`}>
    <defs>
      <linearGradient id="wood" x1="0" x2="1">
        <stop offset="0" stopColor="#6E4528" />
        <stop offset="0.45" stopColor="#B07B50" />
        <stop offset="1" stopColor="#6A4326" />
      </linearGradient>
      <linearGradient id="steel" x1="0" x2="1" y1="0" y2="1">
        <stop offset="0" stopColor="#4A4A50" />
        <stop offset="0.6" stopColor="#1E1E22" />
        <stop offset="1" stopColor="#8A3A28" />
      </linearGradient>
    </defs>
    <path d="M621 160 L655 160 Q652 380 656 560 Q660 596 636 598 Q614 596 618 560 Q622 380 621 160Z" fill="url(#wood)" />
    <path d="M552 108 L720 108 Q736 112 738 132 L734 168 L652 170 L624 170 L544 168 Q538 138 552 108Z" fill="url(#steel)" />
    <path d="M552 108 L720 108" stroke="#C9593A" strokeWidth="3" strokeLinecap="round" />
    <path d="M630 164 Q636 200 632 240" stroke="#4A2D18" strokeWidth="2" fill="none" opacity="0.5" />
  </g>
);

const LIST = ["HAMMER", "AXE", "KNIFE", "DAGGER", "SHEARS", "POINT", "STUDY", "DISC", "WHEEL", "GEAR", "MOVEMENT", "MALLET & IRON"];

export const PlateII = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const S = 1920 / 1276;
  const at = (d) => clamp01(sp(f, fps, d, { damping: 18, stiffness: 160 }));
  const asciiOut = 1 - clamp01((f - 11) / 6);
  const solidIn = clamp01((f - 10) / 6);
  const rot = (1 - sp(f, fps, 10, { damping: 9, stiffness: 120 })) * -5;
  const txt = { fontFamily: MONO, fontSize: 10.5, letterSpacing: "0.02em" };
  const tickX = [28, 156, 288, 428, 574, 722, 868, 1010, 1138, 1256];
  return (
    <AbsoluteFill
      style={{
        background: "#F3F1F2",
        backgroundImage: "radial-gradient(circle, rgba(20,20,30,0.08) 1px, transparent 1.5px)",
        backgroundSize: "7px 7px",
      }}
    >
      <div style={{ position: "absolute", left: 0, top: 0, width: 1276, height: 718, transformOrigin: "0 0", transform: `scale(${S})` }}>
        <svg width="1276" height="718" viewBox="0 0 1276 718" style={{ position: "absolute", left: 0, top: 0 }}>
          {/* curved sheet border + grid */}
          <g opacity={at(0)} stroke="#D5D1D1" fill="none" strokeWidth="1">
            <path d="M22 26 Q638 6 1254 26 Q1266 360 1254 692 Q638 712 22 692 Q10 360 22 26Z" />
            <path d="M80 40 Q82 360 80 680" />
            <path d="M490 20 Q492 360 490 700" />
            <path d="M638 14 L638 704" stroke="#C9C4C4" />
            <path d="M930 22 Q932 360 930 696" />
            <path d="M14 359 L1262 359" stroke="#C9C4C4" />
            <path d="M16 140 Q638 128 1260 140" />
            <path d="M16 520 Q638 530 1260 520" />
          </g>

          {/* amber corner squares */}
          {[[360, 87], [915, 87], [360, 630], [915, 630]].map(([x, y], i) => (
            <rect key={i} x={x - 4.5} y={y - 4.5} width="9" height="9" fill={AMBER} opacity={at(1 + i)} />
          ))}

          {/* ASCII → solid axe */}
          <g opacity={asciiOut}>
            <AsciiAxe f={f} />
          </g>
          <g opacity={solidIn}>
            <SolidAxe rot={rot} />
          </g>

          {/* bracket + dimension line */}
          <g stroke={RUSTRED} strokeWidth="1.3" fill="none" opacity={at(5)}>
            <path d="M542 118 V104 H558" />
            <path d="M734 104 H718 M734 104 V118" />
            <path d="M542 596 V612 H558" />
            <path d="M734 612 H718 M734 612 V598" />
            <path d="M860 115 V602" strokeDasharray="0" />
            <path d="M852 115 H868 M852 602 H868" />
            <path d="M740 115 H860" strokeDasharray="3 3" opacity="0.6" />
            <path d="M740 602 H860" strokeDasharray="3 3" opacity="0.6" />
          </g>
          <text x="542" y="98" {...txt} fill={RUSTRED} opacity={at(6)}>TRK 02 · AXE</text>
          <text x="697" y="626" {...txt} fill={RUSTRED} opacity={at(6)}>959,539</text>
          <text x="870" y="362" {...txt} fontSize="11" fill="#9B9696" opacity={at(7)}>h = 660</text>
          <text x="870" y="376" {...txt} fontSize="10" fill="#B0ABAB" opacity={at(7)}>axis 0°</text>

          {/* ruler */}
          <g opacity={at(4)} stroke="#CFCACA" strokeWidth="1">
            {Array.from({ length: 63 }, (_, i) => (
              <path key={i} d={`M${24 + i * 19.8} 680 v${i % 5 === 0 ? 8 : 4}`} />
            ))}
          </g>
          {tickX.map((x, i) => (
            <text key={x} x={x} y="700" {...txt} fontSize="9" fill="#A9A4A4" opacity={at(4)}>
              {i * 200}
            </text>
          ))}
        </svg>

        {/* header + footer */}
        <div style={{ ...txt, position: "absolute", left: 26, top: 8, fontSize: 11, fontWeight: 700, fontStyle: "italic", color: INK, opacity: at(1) }}>
          PLATE II · ON THE PERSISTENCE OF FORM
        </div>
        <div style={{ ...txt, position: "absolute", right: 26, top: 12, fontSize: 11, fontWeight: 700, fontStyle: "italic", color: INK, opacity: at(2) }}>
          FIG. 02 / 12
        </div>
        <div style={{ ...txt, position: "absolute", right: 26, bottom: 18, fontSize: 11, fontWeight: 700, fontStyle: "italic", color: INK, opacity: at(3) }}>
          FIG. 02 — AXE
        </div>
        <div style={{ ...txt, position: "absolute", left: 28, bottom: 6, color: "#9B9696", opacity: at(8), fontSize: 11 }}>
          Silhouette held constant across all twelve figures, only the material changes.
        </div>

        {/* left notes */}
        <div style={{ ...txt, position: "absolute", left: 30, top: 214, color: "#9B9696", opacity: at(6), lineHeight: "17px" }}>
          <div>§ 2.1</div>
          <div style={{ marginTop: 14 }}>one instinct,</div>
          <div>many tools.</div>
          <div style={{ marginTop: 14 }}>scale &nbsp;1 : 1</div>
          <div>units &nbsp;px</div>
          <div>grid &nbsp;&nbsp;40</div>
        </div>

        {/* right index list */}
        <div style={{ ...txt, position: "absolute", left: 1122, top: 188, lineHeight: "19.7px" }}>
          {LIST.map((name, i) => {
            const active = i === 1;
            return (
              <div key={name} style={{ color: active ? INK : "#C6C1C1", opacity: at(3 + i * 0.5), position: "relative", fontWeight: active ? 600 : 400 }}>
                {active ? (
                  <span style={{ position: "absolute", left: -12, top: 6, width: 6, height: 6, background: AMBER }} />
                ) : null}
                {String(i + 1).padStart(2, "0")}&nbsp;&nbsp;{name}
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
