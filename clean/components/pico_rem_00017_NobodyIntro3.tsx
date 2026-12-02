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
const MONO = '"JetBrains Mono","SF Mono",Menlo,Consolas,monospace';
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const ease = Easing.bezier(0.22, 1, 0.36, 1);

const K = (f, pts) =>
  interpolate(f, pts.map((p) => p[0]), pts.map((p) => p[1]), { ...clamp, easing: ease });

const rectAt = (f, pts) => {
  const fr = pts.map((p) => p[0]);
  return [1, 2, 3, 4].map((i) =>
    interpolate(f, fr, pts.map((p) => p[i]), { ...clamp, easing: ease })
  );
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

/* typed text with blurry ghost frames while it is being typed */
const Typed = ({ text, f, pts, style, tailColor }) => {
  const frames = pts.map((p) => p[0]);
  const count = interpolate(f, frames, pts.map((p) => p[1]), clamp);
  const n = Math.floor(count);
  const frac = count - n;
  const typing = count > 0 && count < text.length;
  const shown = text.slice(0, n);
  const next = n < text.length ? text[n] : "";
  const body = tailColor ? shown.slice(0, Math.max(0, shown.length - 2)) : shown;
  const tail = tailColor ? shown.slice(Math.max(0, shown.length - 2)) : "";
  return (
    <div style={{ position: "relative", whiteSpace: "pre", ...style }}>
      <span>{body}</span>
      <span style={{ color: tailColor }}>{tail}</span>
      <span style={{ opacity: frac, filter: `blur(${(1 - frac) * 5}px)`, color: tailColor }}>{next}</span>
      {typing ? (
        <>
          <div style={{ position: "absolute", left: 0, top: -5, opacity: 0.2, filter: "blur(2.5px)" }}>{shown}</div>
          <div style={{ position: "absolute", left: 0, top: 5, opacity: 0.16, filter: "blur(2.5px)" }}>{shown}</div>
        </>
      ) : null}
    </div>
  );
};

/* ---------- PlatiRoll mark (original drawing) ---------- */

const Icon = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ display: "block" }}>
    <defs>
      <linearGradient id="prIcon" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#B3142F" />
        <stop offset="1" stopColor="#2A0510" />
      </linearGradient>
      <linearGradient id="prGold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#F9DE9C" />
        <stop offset="1" stopColor="#C9893E" />
      </linearGradient>
    </defs>
    <rect width="100" height="100" rx="24" fill="url(#prIcon)" />
    <path d="M30 22 H56 A20 20 0 0 1 56 62 H45 V80 H30 Z" fill="url(#prGold)" />
    <circle cx="57" cy="41" r="9.5" fill="#3A0614" />
    <circle cx="57" cy="41" r="4" fill="url(#prGold)" />
    <path d="M36 34H43M36 41H43M36 48H43" stroke="#3A0614" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

/* ---------- scene artwork (all original) ---------- */

const GrassStrokes = () => {
  const out = [];
  for (let i = 0; i < 140; i++) {
    const x = (i * 83) % 1142;
    const y = 410 + ((i * 47) % 230);
    const l = 6 + ((i * 13) % 14);
    out.push(
      <line key={i} x1={x} y1={y} x2={x + ((i % 3) - 1) * 3} y2={y - l} stroke={i % 2 ? "#2E7D1E" : "#7CCB4A"} strokeWidth="2" opacity="0.5" />
    );
  }
  return <g>{out}</g>;
};

const RetroArt = () => (
  <svg width="1142" height="646" viewBox="0 0 1142 646" style={{ position: "absolute", inset: 0 }}>
    <defs>
      <linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#030b08" />
        <stop offset="0.07" stopColor="#0b2a22" />
        <stop offset="0.14" stopColor="#1458c8" />
        <stop offset="0.45" stopColor="#2d86ee" />
        <stop offset="0.63" stopColor="#8fcaff" />
      </linearGradient>
      <linearGradient id="grassG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#6CC43A" />
        <stop offset="1" stopColor="#2A7A1C" />
      </linearGradient>
      <filter id="cloudBlur"><feGaussianBlur stdDeviation="3" /></filter>
    </defs>
    <rect width="1142" height="646" fill="url(#skyG)" />
    <path d="M0 96 Q571 40 1142 96" stroke="rgba(120,255,210,0.55)" strokeWidth="6" fill="none" filter="url(#cloudBlur)" />
    <rect y="395" width="1142" height="251" fill="url(#grassG)" />
    <GrassStrokes />
    {[[170, 210, 1], [905, 255, 0.9], [350, 305, 0.5]].map(([cx, cy, s], i) => (
      <g key={i} transform={`translate(${cx} ${cy}) scale(${s})`} filter="url(#cloudBlur)" fill="#fff">
        <ellipse cx="0" cy="12" rx="60" ry="18" />
        <circle cx="-20" cy="-2" r="22" />
        <circle cx="12" cy="-10" r="28" />
        <circle cx="40" cy="2" r="18" />
      </g>
    ))}
    <ellipse cx="575" cy="575" rx="200" ry="16" fill="rgba(0,0,0,0.35)" />
    <rect x="410" y="395" width="14" height="150" fill="#A4562A" />
    <rect x="726" y="395" width="14" height="150" fill="#A4562A" />
    <polygon points="440,368 710,368 748,388 398,388" fill="#C97236" />
    <rect x="398" y="388" width="350" height="16" fill="#B3622C" />
    <rect x="538" y="344" width="74" height="24" fill="#CFC3A8" />
    <rect x="502" y="258" width="146" height="94" rx="9" fill="#DCD1B8" />
    <rect x="518" y="272" width="114" height="64" rx="5" fill="#0E2A20" />
    <rect x="524" y="278" width="40" height="8" fill="rgba(120,255,190,0.18)" />
  </svg>
);

const LaptopArt = () => (
  <svg width="1142" height="646" viewBox="0 0 1142 646" style={{ position: "absolute", inset: 0 }}>
    <defs>
      <linearGradient id="winG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#EAD7B4" />
        <stop offset="0.6" stopColor="#A9B8CB" />
        <stop offset="1" stopColor="#7C8CA3" />
      </linearGradient>
      <linearGradient id="deskG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3B2A22" />
        <stop offset="1" stopColor="#1B130F" />
      </linearGradient>
      <filter id="bl6"><feGaussianBlur stdDeviation="7" /></filter>
    </defs>
    <rect width="1142" height="646" fill="url(#winG)" />
    <g filter="url(#bl6)" fill="rgba(70,86,112,0.55)">
      {[[60, 250, 80], [160, 190, 70], [250, 280, 90], [360, 210, 60], [800, 240, 80], [900, 170, 90], [1010, 260, 70]].map(([x, y, w], i) => (
        <rect key={i} x={x} y={y} width={w} height={500 - y} />
      ))}
    </g>
    <rect x="0" y="0" width="46" height="646" fill="rgba(40,34,30,0.55)" />
    <rect x="1096" y="0" width="46" height="646" fill="rgba(40,34,30,0.55)" />
    <rect y="482" width="1142" height="164" fill="url(#deskG)" />
    {/* laptop */}
    <rect x="300" y="150" width="540" height="340" rx="16" fill="#1B1B20" />
    <rect x="318" y="166" width="504" height="306" rx="6" fill="#161020" />
    <rect x="318" y="166" width="62" height="306" fill="#2A1B60" />
    <rect x="392" y="182" width="190" height="10" rx="4" fill="rgba(255,255,255,0.25)" />
    {[0, 1, 2].map((i) => (
      <rect key={i} x="392" y={206 + i * 26} width={300 - i * 40} height="8" rx="4" fill="rgba(255,255,255,0.14)" />
    ))}
    <g stroke="#FF4F8B" strokeWidth="2" opacity="0.85" fill="none">
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <path key={"h" + i} d={`M${420 + i * 4} ${300 + i * 20} Q570 ${280 + i * 22} ${730 - i * 4} ${300 + i * 20}`} />
      ))}
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <path key={"v" + i} d={`M${430 + i * 36} 296 Q${440 + i * 36} 380 ${450 + i * 32} 456`} />
      ))}
    </g>
    <path d="M262 490 H878 L906 516 H234 Z" fill="#2C2C32" />
    <rect x="234" y="516" width="672" height="8" rx="3" fill="#202024" />
    {/* mug */}
    <rect x="1000" y="428" width="86" height="96" rx="12" fill="#F4F1EA" />
    <path d="M1086 450 q34 6 0 44" stroke="#F4F1EA" strokeWidth="12" fill="none" />
  </svg>
);

const ChatUI = () => {
  const msgs = [
    { n: "Priya Nair", t: "10:47 AM", c: "#C94F7C", l: "Same here. Night all." },
    { n: "Sara Ortiz", t: "11:02 AM", c: "#D9A441", l: "Is anybody there?!!" },
    { n: "Bug Bot", t: "11:04 AM", c: "#4FB287", l: "Fixes: PR #249 is ready for review, miss pressing." },
  ];
  return (
    <div style={{ position: "absolute", inset: 0, background: "#14121B", fontFamily: FONT, color: "#E6E3F0" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 44, background: "#241752" }}>
        <div style={{ position: "absolute", left: 340, right: 340, top: 10, height: 24, borderRadius: 8, background: "rgba(255,255,255,0.14)" }} />
      </div>
      <div style={{ position: "absolute", left: 0, top: 44, bottom: 0, width: 64, background: "#1E1346" }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} style={{ margin: "18px auto 0", width: 30, height: 30, borderRadius: 8, background: i === 0 ? "#6C4BE0" : "rgba(255,255,255,0.18)" }} />
        ))}
      </div>
      <div style={{ position: "absolute", left: 64, top: 44, bottom: 0, width: 250, background: "#2A1B60", padding: "18px 20px", fontSize: 15, lineHeight: "30px" }}>
        {["Threads", "Huddles", "Drafts & sent", "Directories"].map((x) => (
          <div key={x} style={{ opacity: 0.85 }}>{x}</div>
        ))}
        <div style={{ marginTop: 14, opacity: 0.6, fontSize: 13 }}>Channels</div>
        {["announcements", "engineering", "general", "payments-oncall"].map((x, i) => (
          <div key={x} style={{ opacity: i === 3 ? 1 : 0.8, background: i === 3 ? "rgba(255,255,255,0.16)" : "none", borderRadius: 6, padding: "0 8px", marginLeft: -8 }}># {x}</div>
        ))}
        <div style={{ marginTop: 14, opacity: 0.6, fontSize: 13 }}>Direct messages</div>
        {["Priya Nair", "Sara Ortiz", "Bug Bot"].map((x) => (
          <div key={x} style={{ opacity: 0.8 }}>{x}</div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 314, right: 0, top: 44, bottom: 0, padding: "24px 36px" }}>
        <div style={{ fontWeight: 800, fontSize: 24 }}># payments-oncall</div>
        <div style={{ marginTop: 6, fontSize: 14, opacity: 0.6 }}>Messages &nbsp;&nbsp; Files &nbsp;&nbsp; Pins</div>
        <div style={{ marginTop: 26 }}>
          {msgs.map((m, i) => (
            <React.Fragment key={m.n}>
              <div style={{ display: "flex", gap: 14, marginBottom: 22 }}>
                <div style={{ width: 38, height: 38, borderRadius: 8, background: m.c, flex: "none" }} />
                <div>
                  <div style={{ fontSize: 15 }}>
                    <b>{m.n}</b> <span style={{ opacity: 0.5, fontSize: 12 }}>{m.t}</span>
                  </div>
                  <div style={{ fontSize: 15, opacity: 0.9, marginTop: 3 }}>{m.l}</div>
                </div>
              </div>
              {i === 0 ? (
                <div style={{ marginLeft: 52, marginBottom: 22, borderLeft: "4px solid #3FBF8A", paddingLeft: 14 }}>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>Fix double charge at checkout <span style={{ opacity: 0.5 }}>#249</span></div>
                  <div style={{ fontSize: 12, opacity: 0.55, marginTop: 4 }}>acme/payments-api · bug-bot · +23 −6</div>
                  <div style={{ display: "flex", gap: 10, marginTop: 10, fontSize: 12 }}>
                    <span style={{ border: "1px solid rgba(255,255,255,0.3)", borderRadius: 6, padding: "3px 10px" }}>Review PR</span>
                    <span style={{ border: "1px solid rgba(255,255,255,0.3)", borderRadius: 6, padding: "3px 10px" }}>Open diff</span>
                  </div>
                </div>
              ) : null}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};

const TILE_BG = [
  ["#E8472B", "#FFB84A"], ["#1B1B3A", "#4B2E83"], ["#E22B2B", "#fff"], ["#F5B3E0", "#B58CF0"], ["#B9A3FF", "#F7B4E8"], ["#E98A2E", "#7A3A12"],
  ["#10122A", "#2B5FB0"], ["#E64B6A", "#F9D5DC"], ["#FFD23F", "#2B66D8"], ["#2A0F4F", "#8A3CF0"], ["#FF6A00", "#1B1B1B"], ["#F29A4A", "#5A2A1A"],
  ["#143B66", "#0A1A33"], ["#4FD1C5", "#1B3B48"], ["#D9D4C8", "#8C8578"], ["#FFF1B8", "#E9684B"], ["#F6B8D0", "#6A7BE0"], ["#D9261C", "#1A0A0A"],
];

const Tile = ({ i }) => {
  const [a, b] = TILE_BG[i % TILE_BG.length];
  const kind = i % 6;
  return (
    <svg width="128" height="140" viewBox="0 0 128 140" style={{ display: "block", borderRadius: 8 }}>
      <defs>
        <linearGradient id={`tg${i}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
      </defs>
      <rect width="128" height="140" fill={`url(#tg${i})`} />
      {kind === 0 ? <circle cx="64" cy="70" r="34" fill="rgba(255,255,255,0.85)" /> : null}
      {kind === 1 ? <polygon points="64,24 78,56 112,60 86,82 94,116 64,98 34,116 42,82 16,60 50,56" fill="rgba(255,255,255,0.8)" /> : null}
      {kind === 2 ? (
        <text x="64" y="92" textAnchor="middle" fontFamily={FONT} fontWeight="900" fontSize="74" fill="rgba(255,255,255,0.9)">
          {"ABC"[i % 3]}
        </text>
      ) : null}
      {kind === 3 ? <path d="M16 110 L64 24 L112 110Z" fill="rgba(0,0,0,0.35)" /> : null}
      {kind === 4 ? (
        <>
          <rect x="16" y="36" width="96" height="14" rx="7" fill="rgba(255,255,255,0.8)" />
          <rect x="16" y="62" width="70" height="14" rx="7" fill="rgba(255,255,255,0.6)" />
          <rect x="16" y="88" width="84" height="14" rx="7" fill="rgba(255,255,255,0.45)" />
        </>
      ) : null}
      {kind === 5 ? <path d="M64 120 C10 80 30 20 64 50 C98 20 118 80 64 120Z" fill="rgba(0,0,0,0.38)" /> : null}
    </svg>
  );
};

const MoodArt = ({ sf }) => {
  const tabs = ["Inspiration", "Motion", "Type", "Colour"];
  return (
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg,#150C38 0%,#241263 55%,#6B35E8 100%)", fontFamily: FONT }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 30, textAlign: "center", color: "#fff", fontWeight: 700, fontSize: 40 }}>
        All your inspiration in <span style={{ color: "#FFD84A", textDecoration: "underline", textUnderlineOffset: 6 }}>one place</span>
      </div>
      <div style={{ position: "absolute", left: 79, top: 119, width: 1010, height: 514, borderRadius: 10, background: "#0C0C10", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 18, top: 14, color: "#fff", fontWeight: 800, fontSize: 18 }}>▪ oddboard</div>
        <div style={{ position: "absolute", left: 160, top: 12, display: "flex", gap: 8 }}>
          {tabs.map((t, i) => (
            <div key={t} style={{ fontSize: 12, color: i === 0 ? "#000" : "#bbb", background: i === 0 ? "#fff" : "rgba(255,255,255,0.1)", borderRadius: 12, padding: "3px 12px" }}>{t}</div>
          ))}
        </div>
        <div style={{ position: "absolute", right: 18, top: 12, fontSize: 12, color: "#ddd", background: "rgba(255,255,255,0.12)", borderRadius: 8, padding: "3px 10px" }}>+ New board</div>
        <div style={{ position: "absolute", left: 18, top: 60, fontSize: 13, lineHeight: "30px", color: "rgba(255,255,255,0.65)" }}>
          {["All saves", "Faves", "Projects", "Clips", "Pages", "Links"].map((x) => <div key={x}>{x}</div>)}
        </div>
      </div>
      {Array.from({ length: 18 }).map((_, i) => {
        const col = i % 6;
        const row = Math.floor(i / 6);
        const p = interpolate(sf, [i * 1.1, i * 1.1 + 14], [0, 1], { ...clamp, easing: ease });
        const ox = Math.sin(i * 12.9) * 220;
        const oy = Math.cos(i * 7.3) * 160;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 229 + col * 140,
              top: 175 + row * 150,
              transform: `translate(${(1 - p) * ox}px,${(1 - p) * oy}px) rotate(${(1 - p) * (i % 2 ? 14 : -14)}deg) scale(${0.6 + 0.4 * p})`,
              opacity: Math.min(1, p * 2),
              filter: `blur(${(1 - p) * 6}px)`,
              boxShadow: "0 8px 20px rgba(0,0,0,0.35)",
              borderRadius: 8,
            }}
          >
            <Tile i={i} />
          </div>
        );
      })}
    </div>
  );
};

const Scan = () => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.22) 0 2px, rgba(0,0,0,0) 2px 5px)",
      pointerEvents: "none",
    }}
  />
);

const CodeArt = ({ sf }) => {
  const rows = [
    ["5", "+", "if (order.chargeId) return order.chargeId;"],
    ["6", "+", "const charge = await payments.create({"],
    ["7", "+", "  amount: order.total,"],
    ["8", "+", "  customer: order.customerId,"],
    ["9", "+", "  idempotencyKey: `order-${order.id}`,"],
    ["10", " ", "});"],
    ["11", "+", "await db.orders.markPaid(order.id, charge.id);"],
  ];
  const press = interpolate(sf, [34, 38, 42], [1, 0.94, 1], clamp);
  const cur = interpolate(sf, [10, 32], [0, 1], { ...clamp, easing: ease });
  return (
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#0B1346,#0A0F33)", fontFamily: FONT }}>
      <div style={{ position: "absolute", left: 200, top: 82, fontSize: 12, color: "rgba(255,255,255,0.4)" }}>PRs › acme/payments-api › #249</div>
      <div style={{ position: "absolute", left: 200, top: 113, width: 760, height: 430, background: "#0B0D14", borderRadius: 8, boxShadow: "0 30px 60px rgba(0,0,0,0.5)", overflow: "hidden" }}>
        <div style={{ padding: "18px 24px 0", color: "#fff", fontWeight: 700, fontSize: 22 }}>
          <span style={{ color: "#3FD48B" }}>◆ </span>Fix double charge at checkout <span style={{ opacity: 0.45, fontWeight: 500 }}>#249</span>
        </div>
        <div style={{ padding: "4px 24px", fontSize: 13, color: "rgba(255,255,255,0.5)" }}>acme/payments-api · bug-bot · main · +23 −6</div>
        <div style={{ padding: "2px 24px 10px", fontSize: 13, color: "#3FD48B" }}>✓ 3 checks passed</div>
        <div style={{ position: "absolute", right: 24, top: 52, fontSize: 10, color: "#3FD48B", border: "1px solid #3FD48B", borderRadius: 4, padding: "2px 8px" }}>READY FOR REVIEW</div>
        <div style={{ fontFamily: MONO, fontSize: 15, lineHeight: "30px" }}>
          {rows.map((r, i) => (
            <div key={i} style={{ display: "flex", padding: "0 24px", background: i === 4 ? "rgba(168,85,247,0.28)" : "rgba(63,212,139,0.07)", color: "#CFE9DD" }}>
              <span style={{ width: 34, opacity: 0.4 }}>{r[0]}</span>
              <span style={{ width: 22, color: "#3FD48B" }}>{r[1]}</span>
              <span style={{ whiteSpace: "pre" }}>{r[2]}</span>
              {i === 4 ? <span style={{ marginLeft: "auto", fontSize: 10, background: "#C9A6FF", color: "#2A1050", borderRadius: 3, padding: "0 8px", alignSelf: "center" }}>NEEDS YOU</span> : null}
            </div>
          ))}
        </div>
        <div style={{ position: "absolute", left: 24, bottom: 18, fontSize: 12, color: "rgba(255,255,255,0.5)" }}>✦ VERFLUX REVIEW &nbsp; MERGE RISK <span style={{ color: "#3FD48B" }}>LOW</span></div>
        <div style={{ position: "absolute", right: 24, bottom: 12, display: "flex", gap: 14, fontSize: 13, alignItems: "center" }}>
          <span style={{ color: "#ddd" }}>Ask why</span>
          <span style={{ color: "#ddd" }}>Send back</span>
          <span style={{ background: "#59E0A5", color: "#04251A", fontWeight: 700, borderRadius: 4, padding: "5px 18px", transform: `scale(${press})` }}>Merge</span>
        </div>
      </div>
      <div style={{ position: "absolute", left: 640 + (1 - cur) * 140, top: 470 + (1 - cur) * 60, opacity: cur }}>
        <Arrow color="#111" />
      </div>
      <Scan />
    </div>
  );
};

const PIX = {
  base: [
    "....a.....",
    "....y.....",
    "..yyyyyy..",
    ".yyyyyyyy.",
    ".yddddddy.",
    ".ydwddwdy.",
    ".yddddddy.",
    ".yyyyyyyy.",
    "..yyyyyy..",
    "..y....y..",
  ],
  horns: [
    "..a....a..",
    "..yy..yy..",
    "..yyyyyy..",
    ".yyyyyyyy.",
    ".yddddddy.",
    ".ydwddwdy.",
    ".yddddddy.",
    ".yyyyyyyy.",
    "..yyyyyy..",
    "..y....y..",
  ],
  nubs: [
    ".a..a..a..",
    ".y..y..y..",
    "..yyyyyy..",
    ".yyyyyyyy.",
    ".yddddddy.",
    ".ydwddwdy.",
    ".yddddddy.",
    ".yyyyyyyy.",
    "..yyyyyy..",
    "..y....y..",
  ],
};

const Pixel = ({ grid, c, accent, size = 11 }) => (
  <svg width={size * 10} height={size * 10} viewBox="0 0 10 10" style={{ display: "block", shapeRendering: "crispEdges" }}>
    {grid.map((row, y) =>
      row.split("").map((ch, x) => {
        if (ch === ".") return null;
        const fill = ch === "y" ? c : ch === "a" ? accent : ch === "d" ? "#14122A" : "#FFFFFF";
        return <rect key={x + "-" + y} x={x} y={y} width="1.02" height="1.02" fill={fill} />;
      })
    )}
  </svg>
);

const MascotArt = ({ sf }) => {
  const chars = [
    { n: "Lilly", r: "On-call Assistant", b: "CATCHES ALERTS", c: "#F4C542", a: "#FF8A2B", g: PIX.base, x: 327 },
    { n: "Scout", r: "Bug Bot", b: "FIXES BUGS", c: "#EF4E6A", a: "#FFD0D8", g: PIX.horns, x: 538 },
    { n: "Cosmo", r: "Cloud Cost Assistant", b: "SPOTS COST SPIKES", c: "#9C6BE8", a: "#E6D4FF", g: PIX.nubs, x: 752 },
  ];
  return (
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#0B1346,#0A0F33)", fontFamily: FONT }}>
      {chars.map((m, i) => {
        const p = interpolate(sf, [i * 4, i * 4 + 10], [0, 1], { ...clamp, easing: ease });
        const bob = Math.sin((sf + i * 6) / 5) * 4;
        return (
          <div
            key={m.n}
            style={{
              position: "absolute",
              left: m.x - 110,
              top: 190,
              width: 220,
              textAlign: "center",
              color: "#fff",
              opacity: p,
              transform: `translateY(${(1 - p) * 30}px)`,
            }}
          >
            <div style={{ display: "flex", justifyContent: "center", transform: `translateY(${bob}px)`, filter: `drop-shadow(0 0 14px ${m.c}88)` }}>
              <Pixel grid={m.g} c={m.c} accent={m.a} />
            </div>
            <div style={{ marginTop: 10, fontWeight: 700, fontSize: 20 }}>{m.n}</div>
            <div style={{ fontSize: 14, opacity: 0.75, marginTop: 3 }}>{m.r}</div>
            <div style={{ display: "inline-block", marginTop: 12, fontSize: 12, fontWeight: 700, letterSpacing: 1, color: "#8DF0B8", border: "1px solid rgba(141,240,184,0.5)", borderRadius: 3, padding: "3px 8px", background: "rgba(20,60,50,0.5)" }}>{m.b}</div>
          </div>
        );
      })}
      <Scan />
    </div>
  );
};

/* ---------- doc cards (authored at 680 x 375) ---------- */

const Chrome = ({ title, right }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 36, borderBottom: "1px solid rgba(0,0,0,0.06)" }}>
    {[0, 1, 2].map((i) => (
      <div key={i} style={{ position: "absolute", left: 16 + i * 14, top: 14, width: 8, height: 8, borderRadius: "50%", background: "rgba(0,0,0,0.14)" }} />
    ))}
    <div style={{ position: "absolute", left: 76, top: 10, fontFamily: FONT, fontSize: 12, color: "#7A7468" }}>{title}</div>
    <div style={{ position: "absolute", right: 16, top: 11, fontFamily: FONT, fontSize: 11, color: "#A39C8E" }}>{right}</div>
  </div>
);

const ScriptBody = ({ f }) => {
  const caret = Math.floor(f / 8) % 2 === 0 ? 1 : 0;
  const lines = [
    { t: "Nobody.", pts: [[226, 0], [234, 7]] },
    { t: "Yes, nobody will ever book a demo of your software", pts: [[238, 0], [268, 50]] },
    { t: "if your launch videos look like", pts: [[270, 0], [298, 31]] },
  ];
  return (
    <>
      <Chrome title="Script — PlatiRoll promo" right="Doc" />
      <div style={{ position: "absolute", left: 60, top: 62, fontFamily: FONT, fontSize: 11, letterSpacing: 1.5, color: "#D96A2B" }}>SCENE 1 · THE HOOK</div>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{ position: "absolute", left: 34, top: 94 + i * 34, fontFamily: FONT, fontSize: 12, color: "#B8B1A3" }}>{i + 1}</div>
      ))}
      {lines.map((l, i) => (
        <div key={i} style={{ position: "absolute", left: 62, top: 90 + i * 34 }}>
          <Typed text={l.t} f={f} pts={l.pts} style={{ fontFamily: FONT, fontSize: 17, color: "#2A2018" }} />
        </div>
      ))}
      <div style={{ position: "absolute", left: 62, top: 90 + 3 * 34, width: 2, height: 20, background: "#2A2018", opacity: caret }} />
    </>
  );
};

const AnimBody = ({ f }) => {
  const q = ((f * 0.03) % 1);
  const bez = Easing.bezier(0.65, 0, 0.35, 1)(q);
  const x = 392 + bez * 250;
  return (
    <>
      <Chrome title="Animation — Graph editor" right="Ease" />
      <div style={{ position: "absolute", left: 24, top: 56, width: 312, height: 246, background: "#EFE8D8", borderRadius: 6 }} />
      <svg style={{ position: "absolute", left: 24, top: 56, overflow: "visible" }} width="312" height="246">
        <path d="M14 226 C120 226 190 24 298 24" stroke="#C4122F" strokeWidth="4" fill="none" strokeLinecap="round" />
        <line x1="14" y1="226" x2="104" y2="226" stroke="#7A7468" strokeWidth="1.5" />
        <line x1="298" y1="24" x2="208" y2="24" stroke="#7A7468" strokeWidth="1.5" />
        <circle cx="104" cy="226" r="6" fill="#F8F4EA" stroke="#555" strokeWidth="1.5" />
        <circle cx="208" cy="24" r="6" fill="#F8F4EA" stroke="#555" strokeWidth="1.5" />
        <rect x="9" y="221" width="10" height="10" fill="#222" />
        <rect x="293" y="19" width="10" height="10" fill="#222" />
      </svg>
      <div style={{ position: "absolute", left: 24, top: 314, fontFamily: MONO, fontSize: 10, color: "#8A8374" }}>cubic-bezier(0.65, 0, 0.35, 1)</div>
      <div style={{ position: "absolute", left: 372, top: 62, fontFamily: FONT, fontSize: 10, letterSpacing: 1.5, color: "#A39C8E" }}>PREVIEW</div>
      <div style={{ position: "absolute", left: 392, top: 118, width: 250, height: 0, borderTop: "2px dotted #D6CDB8" }} />
      {[18, 12, 6].map((d, i) => (
        <div key={i} style={{ position: "absolute", left: x - d - 13, top: 105, width: 26, height: 26, borderRadius: "50%", background: "#C4122F", opacity: 0.12 + i * 0.1 }} />
      ))}
      <div style={{ position: "absolute", left: x - 13, top: 105, width: 26, height: 26, borderRadius: "50%", background: "#C4122F" }} />
      <div style={{ position: "absolute", left: 372, top: 262, fontFamily: FONT, fontSize: 10, letterSpacing: 1.5, color: "#A39C8E" }}>KEYFRAMES</div>
      {[392, 450, 508, 566].map((kx, i) => (
        <div key={i} style={{ position: "absolute", left: kx, top: 288, width: 11, height: 11, background: "#C4122F", transform: "rotate(45deg)" }} />
      ))}
      <div style={{ position: "absolute", left: 392 + bez * 200, top: 276, width: 2, height: 34, background: "#C4122F" }} />
    </>
  );
};

const VoiceBody = ({ f }) => {
  const head = interpolate(f, [262, 300], [0.58, 0.78], clamp);
  const bars = [];
  const N = 84;
  for (let i = 0; i < N; i++) {
    const h = 18 + 150 * Math.abs(Math.sin(i * 0.7) * Math.sin(i * 0.23 + 1)) + (i * 37 % 11);
    bars.push(
      <div
        key={i}
        style={{
          position: "absolute",
          left: 28 + i * 7.4,
          top: 200 - h / 2,
          width: 4,
          height: h,
          borderRadius: 2,
          background: i / N < head ? "#A8182E" : "#E2C48A",
        }}
      />
    );
  }
  return (
    <>
      <Chrome title="Voice — Rhythm" right="Take 4" />
      <div style={{ position: "absolute", left: 22, top: 50, fontFamily: FONT, fontSize: 11, color: "#C4122F", fontWeight: 700 }}>● REC &nbsp;<span style={{ color: "#8A8374", fontWeight: 500 }}>00:19.7</span></div>
      {bars}
      <div style={{ position: "absolute", left: 28 + head * N * 7.4, top: 100, width: 2, height: 200, background: "#C4122F" }} />
      {["0s", "4s", "8s", "12s", "16s", "20s"].map((t, i) => (
        <div key={t} style={{ position: "absolute", left: 28 + i * 118, top: 330, fontFamily: FONT, fontSize: 10, color: "#A39C8E" }}>{t}</div>
      ))}
    </>
  );
};

const TimelineBody = () => (
  <>
    <Chrome title="Timeline — Cut" right="30 fps" />
    {[0, 1, 2].map((r) => (
      <div key={r} style={{ position: "absolute", left: 24, top: 70 + r * 80, right: 24, height: 60, background: "#EFE8D8", borderRadius: 6 }}>
        {[0, 1, 2, 3].map((c) => (
          <div
            key={c}
            style={{
              position: "absolute",
              left: 12 + c * 150 + ((r * 40) % 60),
              top: 8,
              width: 120 + ((c * 17 + r * 11) % 30),
              height: 44,
              borderRadius: 5,
              background: ["#E2C48A", "#B9B2A3", "#D9A441"][(c + r) % 3],
            }}
          />
        ))}
      </div>
    ))}
  </>
);

const DocCard = ({ rect, children, label, op = 1, blur = 0 }) => {
  const [x, y, w, h] = rect;
  const s = w / 680;
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          width: 680,
          height: 375,
          transform: `scale(${s})`,
          transformOrigin: "top left",
          background: "#F8F4EA",
          borderRadius: 14,
          boxShadow: "0 18px 40px rgba(90,20,10,0.22), 0 0 0 1px rgba(0,0,0,0.05)",
          overflow: "hidden",
          opacity: op,
          filter: `blur(${blur}px)`,
        }}
      >
        {children}
      </div>
      <div
        style={{
          position: "absolute",
          left: x,
          top: y + h + 14,
          fontFamily: FONT,
          fontWeight: 700,
          fontSize: 30,
          color: "#3A1208",
          opacity: op,
          filter: `blur(${blur}px)`,
        }}
      >
        {label}
      </div>
    </>
  );
};

/* ---------- SCENE E : seconds 10-20 ---------- */

const SCENES = [
  { id: "retro", start: 40, label: "Oddboard — Opening" },
  { id: "chat", start: 72, label: "Verflux — Chat" },
  { id: "laptop", start: 96, label: "Verflux — Hero" },
  { id: "mood", start: 112, label: "Oddboard — Moodboard" },
  { id: "code", start: 155, label: "Verflux — Review" },
  { id: "mascots", start: 185, label: "Verflux — Agents" },
];

export const SceneE = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  /* ----- background glow drift ----- */
  const ax = K(f, [[0, 740], [24, 960], [48, 475], [78, 150], [150, 330], [230, 700], [300, 1380]]);
  const ay = K(f, [[0, 250], [24, 450], [48, 635], [78, 560], [150, 700], [230, 420], [300, 500]]);
  const bx = K(f, [[0, 1500], [24, 1300], [48, 1080], [150, 1500], [300, 900]]);
  const by = K(f, [[0, 800], [24, 700], [48, 500], [150, 300], [300, 800]]);

  /* ----- carried-over "WORRY" text fading out ----- */
  const oldOp = K(f, [[0, 1], [10, 0]]);
  const oldBlur = K(f, [[0, 0], [10, 18]]);

  /* ----- logo ----- */
  const iconIn = K(f, [[0, 0], [14, 1]]);
  const iconY = K(f, [[0, 698], [14, 545]]);
  const iconS = K(f, [[0, 175], [14, 215]]);
  const wordIn = K(f, [[8, 0], [20, 1]]);
  const morph = K(f, [[38, 0], [54, 1]]);
  const gx = 961 + (1768 - 961) * morph;
  const gy = 543 + (1010 - 543) * morph;
  const gs = 1 + (0.25 - 1) * morph;
  const logoBlur = Math.sin(morph * Math.PI) * 6;
  // the icon starts low on its own, then the whole group morphs
  const iconTop = iconY - 543;
  const iconSize = iconS;

  /* ----- carried-over cursors ----- */
  const penOp = K(f, [[0, 1], [6, 0]]);
  const curOp = interpolate(f, [10, 14, 38, 46], [0, 1, 1, 0], clamp);

  /* ----- media card stack ----- */
  const activeIdx = SCENES.reduce((acc, s, i) => (f >= s.start + 6 ? i : acc), -1);
  const exitP = K(f, [[212, 0], [226, 1]]);
  const capKick = activeIdx;

  /* ----- captions ----- */
  const capFirst = f < 118 ? "" : f < 160 ? "easy" : f < 178 ? "" : "exciting";
  const showMoodCap = f >= 116 && f < 160;
  const showExcCap = f >= 176 && f < 226;

  /* ----- doc cards ----- */
  const sRect = rectAt(f, [[222, 300, 150, 860, 480], [228, 250, 127, 926, 514], [246, 369, 229, 868, 477], [262, 198, 243, 733, 406], [284, 243, 108, 680, 375]]);
  const aRect = rectAt(f, [[238, 1960, 229, 868, 477], [246, 1337, 229, 868, 477], [262, 994, 243, 733, 406], [284, 978, 108, 680, 375]]);
  const vRect = rectAt(f, [[262, 243, 1160, 680, 375], [284, 243, 570, 680, 375]]);
  const tRect = [978, 570, 680, 375];
  const sOp = K(f, [[222, 0], [229, 1]]);
  const aOp = K(f, [[240, 0], [248, 1]]);
  const vOp = K(f, [[262, 0], [270, 1]]);
  const tOp = K(f, [[288, 0], [300, 0.55]]);
  const sBlur = K(f, [[222, 12], [236, 0]]);
  const aBlur = K(f, [[240, 12], [254, 0]]);
  const vBlur = K(f, [[262, 12], [278, 0]]);

  const sceneCard = (s, i) => {
    const next = SCENES[i + 1];
    const ent = interpolate(f, [s.start, s.start + 12], [0, 1], { ...clamp, easing: ease });
    const np = next ? interpolate(f, [next.start, next.start + 12], [0, 1], { ...clamp, easing: ease }) : exitP;
    if (ent <= 0 || (np >= 1 && !next)) return null;
    const sf = Math.max(0, f - s.start - 6);
    const ty = (1 - ent) * 720 - np * 34;
    const sc = 1 - np * 0.04;
    const op = 1 - np * 0.95;
    const bl = (1 - ent) * 14 + np * 6;
    let body = null;
    if (s.id === "retro") {
      const typedLen = interpolate(f, [58, 84], [0, 14], clamp);
      body = (
        <>
          <RetroArt />
          <div style={{ position: "absolute", left: 295, top: 150 }}>
            <Typed
              text="Inspiration is"
              f={f}
              pts={[[58, 0], [84, 14]]}
              tailColor="#FFE066"
              style={{ fontFamily: FONT, fontWeight: 600, fontSize: 50, color: "#fff", lineHeight: "56px", textShadow: "0 2px 12px rgba(0,30,90,0.4)" }}
            />
          </div>
          <div
            style={{
              position: "absolute",
              left: 295 + 24 * (typedLen) * 1.55 + 4,
              top: 156,
              width: 12,
              height: 12,
              borderRadius: "50%",
              background: "#FFE066",
              boxShadow: "0 0 18px 8px rgba(255,224,102,0.7)",
              opacity: typedLen > 0.5 ? 1 : 0,
            }}
          />
        </>
      );
    } else if (s.id === "chat") body = <ChatUI />;
    else if (s.id === "laptop") body = <LaptopArt />;
    else if (s.id === "mood") body = <MoodArt sf={sf} />;
    else if (s.id === "code") body = <CodeArt sf={sf} />;
    else body = <MascotArt sf={sf} />;
    return (
      <div
        key={s.id}
        style={{
          position: "absolute",
          left: 959 - 571,
          top: 542 - 323,
          width: 1142,
          height: 646,
          borderRadius: 4,
          overflow: "hidden",
          transform: `translateY(${ty}px) scale(${sc})`,
          opacity: op,
          filter: `blur(${bl}px)`,
          boxShadow: "0 30px 70px rgba(80,20,10,0.35)",
          zIndex: i + 1,
        }}
      >
        {body}
      </div>
    );
  };

  const labelText = activeIdx >= 0 && exitP < 0.5 ? SCENES[activeIdx].label : "";

  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#E6B965" }}>
      {/* drifting red glows */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(circle at ${ax}px ${ay}px, rgba(222,86,70,0.8) 0%, rgba(222,92,74,0.3) 240px, rgba(222,92,74,0) 520px), radial-gradient(circle at ${bx}px ${by}px, rgba(232,120,80,0.45) 0%, rgba(232,120,80,0) 420px)`,
        }}
      />
      <svg style={{ position: "absolute", inset: 0, opacity: 0.1 }} width="1920" height="1080">
        <filter id="paperNoise3">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" />
          <feColorMatrix values="0 0 0 0 0.3  0 0 0 0 0.2  0 0 0 0 0.1  0 0 0 0.9 0" />
        </filter>
        <rect width="1920" height="1080" filter="url(#paperNoise3)" />
      </svg>
      <div style={{ position: "absolute", left: 22, top: 24, fontFamily: FONT, fontSize: 14, color: "rgba(60,20,10,0.4)" }}>
        Launch video — 1920×1080
      </div>

      {/* carried-over headline (identical to the last frame of the previous scene) */}
      <div style={{ position: "absolute", inset: 0, opacity: oldOp, filter: `blur(${oldBlur}px)` }}>
        <div style={{ position: "absolute", left: 390, top: 334, fontFamily: FONT, fontWeight: 500, fontSize: 44, lineHeight: "44px", color: "#2A0710", whiteSpace: "pre" }}>
          But you don't have to
        </div>
        <div
          style={{
            position: "absolute",
            left: 960,
            top: 557,
            transform: "translate(-50%,-50%)",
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
        <svg style={{ position: "absolute", inset: 0 }} width="1920" height="1080">
          <path d="M343 574 Q 930 552 1577 522" fill="none" stroke="#D4111F" strokeWidth="14" strokeLinecap="round" />
        </svg>
        <div style={{ position: "absolute", left: 1068, top: 700, fontFamily: FONT, fontWeight: 500, fontSize: 44, lineHeight: "44px", color: "#2A0710", whiteSpace: "pre" }}>
          about that anymore.
        </div>
      </div>
      <div style={{ position: "absolute", left: 1650, top: 650, opacity: penOp }}>
        <svg width="34" height="34" viewBox="0 0 34 34" style={{ overflow: "visible" }}>
          <path d="M3 3 L19 11 L28 24 L22 30 L10 22 Z" fill="#111" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      </div>
      <div style={{ position: "absolute", left: 1801, top: 931, opacity: curOp }}>
        <Arrow color="#111" />
      </div>

      {/* media cards */}
      {SCENES.map(sceneCard)}
      <div
        style={{
          position: "absolute",
          left: 390,
          top: 192,
          fontFamily: FONT,
          fontSize: 14,
          color: "rgba(80,40,10,0.55)",
          opacity: activeIdx >= 0 ? 1 : 0,
        }}
      >
        {labelText}
      </div>

      {/* captions */}
      {showMoodCap ? (
        <div style={{ position: "absolute", left: 190, top: 1020, fontFamily: FONT, fontSize: 30, color: "#3B1A10", display: "flex", gap: 10 }}>
          <Typed text="easy" f={f} pts={[[116, 0], [122, 4]]} style={{ fontWeight: 700 }} />
          <Typed text="to understand" f={f} pts={[[126, 0], [135, 13]]} style={{ fontWeight: 400, color: "#6A4630" }} />
        </div>
      ) : null}
      {showExcCap ? (
        <div style={{ position: "absolute", left: 190, top: 1020, fontFamily: FONT, fontSize: 30, color: "#3B1A10", display: "flex", gap: 10, opacity: exitP < 0.5 ? 1 : 0 }}>
          <Typed text="exciting" f={f} pts={[[176, 0], [184, 8]]} style={{ fontWeight: 700 }} />
          <Typed text="to try." f={f} pts={[[188, 0], [196, 7]]} style={{ fontWeight: 400, color: "#6A4630" }} />
        </div>
      ) : null}

      {/* doc cards */}
      {f >= 222 ? (
        <>
          <DocCard rect={sRect} label="Scripting" op={sOp} blur={sBlur}><ScriptBody f={f} /></DocCard>
          {f >= 238 ? <DocCard rect={aRect} label="Animating" op={aOp} blur={aBlur}><AnimBody f={f} /></DocCard> : null}
          {f >= 262 ? <DocCard rect={vRect} label="Voiceover" op={vOp} blur={vBlur}><VoiceBody f={f} /></DocCard> : null}
          {f >= 286 ? <DocCard rect={tRect} label="Timeline" op={tOp}><TimelineBody /></DocCard> : null}
        </>
      ) : null}

      {/* PlatiRoll logo: big reveal, then shrinks to the bottom-right corner */}
      <div
        style={{
          position: "absolute",
          left: gx,
          top: gy,
          width: 815,
          height: 215,
          marginLeft: -407,
          marginTop: -107,
          transform: `scale(${gs})`,
          filter: `blur(${logoBlur}px)`,
          opacity: iconIn,
        }}
      >
        <div style={{ position: "absolute", left: 0, top: 107 + iconTop - iconSize / 2 + (iconSize - 215) * 0, width: iconSize, height: iconSize, marginLeft: (215 - iconSize) / 2 }}>
          <Icon size={iconSize} />
        </div>
        <div
          style={{
            position: "absolute",
            left: 250 + (1 - wordIn) * -40,
            top: 0,
            height: 215,
            display: "flex",
            alignItems: "center",
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 152,
            letterSpacing: -5,
            color: "#3A0A14",
            opacity: wordIn,
            filter: `blur(${(1 - wordIn) * 12}px)`,
            whiteSpace: "nowrap",
          }}
        >
          PlatiRoll
        </div>
      </div>
    </AbsoluteFill>
  );
};
