import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate, Easing } from "remotion";

// ---------- design tokens (designed on a 1280x720 canvas) ----------
const FONT = "'Outfit','Sora','Inter','Helvetica Neue',Arial,sans-serif";
const UI = "'Inter','Helvetica Neue',Arial,sans-serif";
const GREEN = "#2f6252";
const SAGE = "#6f9486";
const DARK = "#252d36";
const BTN = "#4f7f6c";
const out = Easing.bezier(0.16, 1, 0.3, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const p = (f, a, b, e = out) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: e });
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------- shared pieces ----------
const Letters = ({ text, start = 0, stagger = 1.6, size = 72, color = "#111", weight = 400, wave = false, exit, style }) => {
  const f = useCurrentFrame();
  const ex = exit ? p(f, exit[0], exit[1], Easing.linear) : 0;
  return (
    <div style={{ fontFamily: FONT, fontSize: size, fontWeight: weight, color, whiteSpace: "pre", display: "flex", ...style }}>
      {text.split("").map((c, i) => {
        const t = p(f, start + i * stagger, start + i * stagger + 18);
        const w = wave ? Math.sin((f - i * 3) / 5) * 4 * (1 - t) : 0;
        return (
          <span key={i} style={{ display: "inline-block", opacity: t * (1 - ex), filter: `blur(${(1 - t) * 14 + ex * 14}px)`, transform: `translateY(${(1 - t) * 26 + w}px)` }}>{c}</span>
        );
      })}
    </div>
  );
};

const Orb = ({ size = 60, style, children }) => (
  <div style={{ width: size, height: size, borderRadius: "50%", position: "absolute", display: "flex", alignItems: "center", justifyContent: "center",
    background: "radial-gradient(circle at 35% 28%, #f2fbff 0%, #a9cbd6 38%, #4c8a8a 78%, #2d5f66 100%)",
    boxShadow: `0 ${size * 0.2}px ${size * 0.5}px rgba(47,98,82,0.35), inset 0 -${size * 0.12}px ${size * 0.2}px rgba(20,60,70,0.35)`, ...style }}>
    {children}
  </div>
);

const SearchIcon = ({ s = 20, c = "#6b7280" }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2.2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
);

const Blobs = ({ f, tint = "rgba(140,190,160,0.35)" }) => (
  <AbsoluteFill style={{ filter: "blur(60px)" }}>
    {[0, 1, 2].map((i) => (
      <div key={i} style={{ position: "absolute", left: 200 + i * 380 + Math.sin(f / 30 + i) * 40, bottom: -140, width: 420, height: 260, borderRadius: "50%", background: tint }} />
    ))}
  </AbsoluteFill>
);

const Cursor = ({ x, y, press = 0 }) => (
  <svg width="38" height="44" viewBox="0 0 24 28" style={{ position: "absolute", left: x, top: y, transform: `scale(${1 - press * 0.12})`, filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.3))" }}>
    <path d="M5 2v18l4.5-4 3 7 3-1.3-3-6.8H18z" fill="#fff" stroke="#222" strokeWidth="1.4" strokeLinejoin="round" />
  </svg>
);

// ---------- 1. "Too many" ----------
export const SceneTooMany = () => (
  <AbsoluteFill style={{ background: "#fff", alignItems: "center", justifyContent: "center" }}>
    <Letters text="Too many" size={78} weight={400} wave stagger={2} exit={[44, 60]} />
  </AbsoluteFill>
);

// ---------- 2. stacked search cards ----------
const Q = ["Provide a geographic breakdown of LPs", "Summarize the capital commitments by fund", "Provide a high-level overview of Fund II", "How does the investor base compare YoY?"];
export const SceneCards = () => {
  const f = useCurrentFrame();
  const drift = p(f, 20, 60, Easing.inOut(Easing.quad));
  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      {Q.map((q, i) => {
        const t = p(f, i * 7, i * 7 + 22);
        const y = 300 + i * 78 - drift * 150 * (1 - i * 0.12);
        const sc = 1 - i * 0.07 - drift * 0.04;
        const fade = 1 - p(f, 48, 60, Easing.linear);
        return (
          <div key={i} style={{ position: "absolute", left: 300 + i * 12, top: y, width: 760, height: 62, borderRadius: 20, background: "#fff", display: "flex", alignItems: "center", gap: 16, padding: "0 24px",
            boxShadow: "0 18px 34px rgba(0,0,0,0.13), 0 2px 6px rgba(0,0,0,0.06)", transform: `translateX(${(1 - t) * 900}px) scale(${sc}) rotateX(${-6 + i}deg)`, opacity: t * fade, filter: `blur(${i * 0.6 + (1 - t) * 8}px)` }}>
            <SearchIcon /><span style={{ fontFamily: UI, fontWeight: 600, fontSize: 21, color: "#8aa397" }}>{q}</span>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- 3. "questions" ----------
export const SceneQuestions = () => (
  <AbsoluteFill style={{ background: "#fff", alignItems: "center", justifyContent: "center" }}>
    <Letters text="questions" size={92} weight={500} color={SAGE} stagger={2.2} exit={[48, 60]} />
  </AbsoluteFill>
);

// ---------- 4. "Too little time" + ripples ----------
export const SceneLittleTime = () => {
  const f = useCurrentFrame();
  const r = p(f, 20, 60);
  return (
    <AbsoluteFill style={{ background: "#f4f4f5", alignItems: "center", justifyContent: "center" }}>
      {[0, 1, 2, 3].map((i) => {
        const s = (180 + i * 150) * (0.4 + r * 0.8);
        return <div key={i} style={{ position: "absolute", left: 900 - s / 2, top: 360 - s / 2, width: s, height: s, borderRadius: "50%", opacity: r,
          background: "radial-gradient(circle, #f9f9f9 55%, #e4e4e6 100%)", boxShadow: "inset 0 8px 24px rgba(255,255,255,0.9), 0 10px 40px rgba(0,0,0,0.08)" }} />;
      })}
      <div style={{ display: "flex", gap: 22, alignItems: "baseline" }}>
        <Letters text="Too little" size={84} color={p(f, 25, 55) > 0 ? "#9aa0a6" : "#222"} stagger={1.5} />
        <Letters text="time" size={84} weight={500} color="#1f4a43" start={26} stagger={3} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- 5. dark: task cards then search bar ----------
export const SceneDarkTasks = () => {
  const f = useCurrentFrame();
  const glow = <div style={{ position: "absolute", left: 100, top: -120, width: 520, height: 520, borderRadius: "50%", background: "rgba(70,130,110,0.5)", filter: "blur(90px)" }} />;
  const cardT = p(f, 0, 25);
  const away = p(f, 62, 90, Easing.in(Easing.cubic));
  const bar = p(f, 85, 105);
  const txt = "Summarize the investor type breakdown of Fund I";
  const n = Math.floor(interpolate(f, [92, 118], [0, txt.length], clamp));
  return (
    <AbsoluteFill style={{ background: DARK }}>
      {glow}
      {[0, 1].map((i) => (
        <div key={i} style={{ position: "absolute", left: 140 + i * 90, top: 230 + i * 120, width: 460, height: 120, borderRadius: 18, background: "#fff", padding: 22, boxSizing: "border-box",
          transform: `perspective(900px) rotateY(${-18 + away * -50}deg) rotateZ(${-4}deg) translateX(${(1 - cardT) * -700 + away * 1100}px)`, filter: `blur(${(1 - cardT) * 10 + away * 12}px)`, boxShadow: "0 30px 60px rgba(0,0,0,0.45)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 24, height: 24, borderRadius: "50%", background: "#e5383b", color: "#fff", fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center" }}>✓</div>
            <span style={{ fontFamily: UI, fontWeight: 700, fontSize: 20, color: "#222" }}>{i ? "Investor Update Q3" : "Marketing Presentation"}</span>
          </div>
          <div style={{ marginTop: 18, height: 8, borderRadius: 4, background: "#e5e7eb" }}>
            <div style={{ width: `${p(f, 8, 55, Easing.linear) * (i ? 50 : 80)}%`, height: 8, borderRadius: 4, background: "#7aa392" }} />
          </div>
        </div>
      ))}
      <div style={{ position: "absolute", left: 220, top: 300, width: 900, height: 80, borderRadius: 40, background: "#fff", border: "8px solid rgba(255,255,255,0.35)", boxSizing: "border-box", display: "flex", alignItems: "center", gap: 18, padding: "0 28px",
        transform: `scale(${0.8 + bar * 0.2})`, opacity: bar, boxShadow: "0 0 90px rgba(255,255,255,0.25)" }}>
        <SearchIcon s={26} />
        <span style={{ fontFamily: UI, fontSize: 24, fontWeight: 500, color: "#777" }}>{txt.slice(0, n)}</span>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 6. app UI + orb leaves the query box ----------
export const SceneAppOrb = () => {
  const f = useCurrentFrame();
  const t = p(f, 0, 25);
  const orb = p(f, 35, 80, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill style={{ background: "linear-gradient(90deg,#252d36 55%,#3a424b)" }}>
      <div style={{ position: "absolute", left: -60 - (1 - t) * 300, top: 120, width: 900, height: 700, background: "#f6f6f8", borderRadius: "0 40px 0 0", transform: "perspective(1200px) rotateY(-10deg)", boxShadow: "0 30px 80px rgba(0,0,0,0.5)" }}>
        <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 14, padding: 24, fontFamily: UI, fontSize: 12, color: "#888" }}>
          <SearchIcon s={14} /> Search companies, loans, etc.
          <div style={{ width: 18, height: 18, borderRadius: 9, background: "#e5383b" }} />
          <div style={{ width: 26, height: 26, borderRadius: 13, background: "#d1d5db" }} />
        </div>
        <div style={{ margin: "90px 60px 0", height: 54, background: "#fff", borderRadius: 10, border: "1px solid #dde", fontFamily: UI, fontStyle: "italic", fontSize: 14, display: "flex", alignItems: "center", paddingLeft: 20, color: "#222", boxShadow: "0 0 0 14px rgba(180,190,230,0.15)" }}>
          Summarize the investor type breakdown of Fund I
        </div>
      </div>
      <svg width="1280" height="720" style={{ position: "absolute", inset: 0 }}>
        {[0, 1, 2].map((i) => <line key={i} x1={400} y1={320} x2={lerp(400, 1000 + i * 90, orb)} y2={lerp(320, 160 + i * 190, orb)} stroke="rgba(255,255,255,0.7)" strokeWidth="1.5" />)}
        {[0, 1, 2].map((i) => <circle key={i} cx={lerp(400, 1000 + i * 90, orb)} cy={lerp(320, 160 + i * 190, orb)} r={5} fill={i === 1 ? "#e8d44d" : "#fff"} />)}
      </svg>
      <Orb size={50} style={{ left: 380 + orb * 400, top: 300 - orb * 120, opacity: p(f, 25, 40) }} />
    </AbsoluteFill>
  );
};

// ---------- 7. "From weeks to seconds" ----------
const bez = (t, a, b, c, d) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };
export const SceneWeeksSeconds = () => {
  const f = useCurrentFrame();
  const tr = p(f, 0, 55, Easing.inOut(Easing.cubic));
  const ox = bez(tr, -80, 380, 820, 1020), oy = bez(tr, 250, 330, 310, 150);
  const center = p(f, 62, 90);
  const sec = p(f, 100, 125);
  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      <Blobs f={f} />
      {f < 66 && (
        <>
          <svg width="1280" height="720" style={{ position: "absolute", inset: 0, opacity: 1 - p(f, 55, 66, Easing.linear) }}>
            <path d="M -80 250 C 380 330 820 310 1020 150" stroke="#cfe0ff" strokeWidth="46" strokeLinecap="round" fill="none" strokeDasharray="1700" strokeDashoffset={1700 * (1 - tr)} />
          </svg>
          <Orb size={44} style={{ left: ox - 22, top: oy - 22 }} />
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", marginTop: 90 }}>
            <Letters text="From weeks" size={64} weight={500} color="#111" start={6} stagger={1.5} exit={[48, 62]} />
          </div>
        </>
      )}
      {f >= 56 && (
        <Orb size={lerp(44, 78, center) * (1 - sec * 0.0)} style={{ left: lerp(ox, 640 - (sec ? 190 : 0) * sec, center) - 39 * (center), top: lerp(oy, 360, center) - 39 * center, transform: `scale(${1 - sec * 0.05})`, opacity: 1 - p(f, 108, 125, Easing.linear) * 0 }}>
          <span style={{ fontFamily: FONT, fontSize: 40, color: "#fff", fontWeight: 500, opacity: p(f, 88, 100) }}>S</span>
        </Orb>
      )}
      {f >= 98 && (
        <div style={{ position: "absolute", left: 600, top: 320, opacity: sec, transform: `translateX(${(1 - sec) * -30}px)`, filter: `blur(${(1 - sec) * 10}px)` }}>
          <div style={{ fontFamily: FONT, fontSize: 64, color: GREEN, fontWeight: 400, marginLeft: -4 }}>econds</div>
        </div>
      )}
      <div style={{ position: "absolute", left: 340, top: 400, width: 600, height: 340, borderRadius: 14, background: "#fff", boxShadow: "0 20px 60px rgba(0,0,0,0.14)", filter: "blur(5px)", opacity: p(f, 118, 140), transform: `translateY(${(1 - p(f, 118, 150)) * 120}px) perspective(800px) rotateX(18deg)` }} />
    </AbsoluteFill>
  );
};

// ---------- 8. Collaborate / Tag ----------
const Person = ({ n, r, e }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", fontFamily: UI }}>
    <div style={{ width: 26, height: 26, borderRadius: 13, background: "#e5e7eb", fontSize: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>{n[0]}</div>
    <div style={{ flex: 1 }}><div style={{ fontWeight: 700, fontSize: 14 }}>{n}</div><div style={{ fontSize: 12, color: "#555" }}>{r}</div><div style={{ fontSize: 11, color: "#888" }}>{e}</div></div>
    <span style={{ fontSize: 16 }}>×</span>
  </div>
);
export const SceneCollaborate = () => {
  const f = useCurrentFrame();
  const panel = p(f, 8, 40);
  const tagIn = p(f, 62, 85);
  const title1 = 1 - p(f, 54, 66, Easing.linear);
  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      <Blobs f={f} tint="rgba(150,200,170,0.3)" />
      <div style={{ position: "absolute", top: 36, width: "100%", display: "flex", justifyContent: "center", opacity: title1 }}>
        <Letters text="Collaborate" size={70} color={GREEN} stagger={1.8} />
      </div>
      <div style={{ position: "absolute", left: 320, top: 250 + (1 - panel) * 300 - tagIn * 150, width: 520, padding: 24, borderRadius: 14, background: "#fff", boxShadow: "0 24px 60px rgba(0,0,0,0.15)", opacity: panel, transform: `perspective(1000px) rotateX(${12 - panel * 8}deg)` }}>
        <div style={{ fontFamily: UI, fontWeight: 700, fontSize: 15 }}>Collaborators (2)</div>
        <div style={{ fontFamily: UI, fontSize: 12, color: "#444", margin: "8px 0 10px" }}>Collaborators will be notified that this response was submitted for approval.</div>
        <Person n="Marge Margarine" r="Associate, IR" e="marge@gallatincapital.com" />
        <Person n="Doug Douglass" r="Managing Director, IR" e="doug@gallatincapital.com" />
        <div style={{ marginTop: 10, padding: 10, borderRadius: 8, border: "1px solid #dde", fontFamily: UI, fontSize: 13 }}>Jane@gallatincapital.com</div>
      </div>
      <div style={{ position: "absolute", left: 140, top: 460, opacity: tagIn, transform: `translateY(${(1 - tagIn) * 40}px)` }}>
        <Letters text="Tag" size={64} color={GREEN} start={62} stagger={3} />
      </div>
      <div style={{ position: "absolute", left: 470, top: 440 + (1 - tagIn) * 80, width: 520, padding: "16px 20px", borderRadius: 12, background: "#fff", border: "2px solid #c9d6ff", boxShadow: "0 20px 50px rgba(60,80,160,0.18)", opacity: tagIn, fontFamily: UI, fontSize: 16, color: "#222" }}>
        <span style={{ color: "#3a5bd9" }}>@Jane</span> - please confirm the exact dates and return numbers, thanks!
      </div>
      <Cursor x={940} y={500} />
    </AbsoluteFill>
  );
};

// ---------- 9. Invite ----------
export const SceneInvite = () => {
  const f = useCurrentFrame();
  const press = p(f, 14, 20, Easing.linear) - p(f, 20, 26, Easing.linear);
  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      <Blobs f={f} />
      <div style={{ position: "absolute", left: 120, top: 220, width: 800, padding: "30px 34px", borderRadius: 18, background: "#fff", border: "2px solid #c9d6ff", boxShadow: "0 24px 60px rgba(60,80,160,0.15)", fontFamily: UI, fontSize: 30, color: "#222" }}>
        please confirm the exact dates and return numbers, thanks!
      </div>
      <div style={{ position: "absolute", left: 880, top: 400, padding: "18px 48px", borderRadius: 10, background: BTN, color: "#fff", fontFamily: UI, fontWeight: 600, fontSize: 30, transform: `scale(${1 - press * 0.08})` }}>Invite</div>
    </AbsoluteFill>
  );
};

// ---------- 10. User invited + confetti ----------
export const SceneInvited = () => {
  const f = useCurrentFrame();
  const t = p(f, 0, 18);
  const cols = ["#cfe0ff", "#4a7f6c", "#1f4a43", "#b6d8c5", "#d9e6ff"];
  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      <Blobs f={f} />
      {Array.from({ length: 34 }).map((_, i) => {
        const a = rnd(i) * Math.PI * 2, v = 200 + rnd(i + 50) * 520, tt = f / 30;
        const x = 640 + Math.cos(a) * v * Math.min(tt * 1.6, 1.4);
        const y = 330 + Math.sin(a) * v * 0.7 * Math.min(tt * 1.6, 1.4) + tt * tt * 160;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 14 + rnd(i + 9) * 40, height: 12 + rnd(i + 3) * 44, background: cols[i % 5], transform: `rotate(${f * (4 + rnd(i) * 8)}deg)`, filter: i % 4 === 0 ? "blur(6px)" : "none", opacity: 1 - p(f, 40, 60, Easing.linear) * 0.4 }} />;
      })}
      <div style={{ position: "absolute", left: 640 - 55, top: 230, transform: `scale(${t})` }}>
        <Orb size={110} style={{ background: "radial-gradient(circle at 35% 28%, #b9e3cc, #4a8f72 60%, #2d6b57)" }}>
          <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7" /></svg>
        </Orb>
      </div>
      <div style={{ position: "absolute", top: 380, width: "100%", textAlign: "center", fontFamily: FONT, fontSize: 38, color: GREEN, opacity: p(f, 6, 24), filter: `blur(${(1 - p(f, 6, 24)) * 8 + p(f, 44, 60, Easing.linear) * 8}px)` }}>User invited</div>
    </AbsoluteFill>
  );
};

// ---------- 11. Data Room + "Trusted sources" ----------
const rows = [["Investor Reports", "Google Drive", "11 MB"], ["Investor Relations", "SharePoint", "2.4 MB"], ["Quarterly Capital", "Email", "1.1 MB"], ["Capital Calls 2023", "SharePoint", "4.2 MB"], ["LP Fund Overview", "Google Drive", "808 KB"]];
export const SceneDataRoom = () => {
  const f = useCurrentFrame();
  const t = p(f, 0, 25);
  const pan = p(f, 35, 65, Easing.inOut(Easing.cubic));
  const trusted = p(f, 45, 65), sources = p(f, 68, 86);
  const click = p(f, 70, 74, Easing.linear) - p(f, 74, 80, Easing.linear);
  return (
    <AbsoluteFill style={{ background: DARK }}>
      <div style={{ position: "absolute", left: lerp(140, -330, pan), top: lerp(80, 150, pan), width: 1000, height: 560, background: "#fff", borderRadius: 24, opacity: t, boxShadow: "0 30px 80px rgba(0,0,0,0.5)", transform: `perspective(1400px) rotateY(${lerp(-4, -14, pan)}deg) scale(${lerp(0.85, 1.25, pan)})`, fontFamily: UI, overflow: "hidden" }}>
        <div style={{ padding: "18px 28px", fontWeight: 800, color: GREEN, fontSize: 18 }}>◥ VIRGIL</div>
        <div style={{ display: "flex" }}>
          <div style={{ width: 150, padding: "10px 20px", fontSize: 11, color: "#555", lineHeight: "26px" }}>Data Manager<br />Investor Relations<br />RFP Manager<br /><b style={{ background: "#e9efe9" }}>Data Room</b><br />Response Library<br />Workflows</div>
          <div style={{ flex: 1, padding: "0 24px" }}>
            <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 14 }}>Data Room</div>
            <div style={{ fontSize: 12, color: "#555", marginBottom: 10 }}>All · Approved · Sharepoint · Google Drive · Emails</div>
            {rows.map((r, i) => (
              <div key={i} style={{ display: "flex", gap: 40, padding: "11px 0", borderTop: "1px solid #eee", fontSize: 12 }}>
                <span style={{ width: 160 }}>{r[0]}</span><span style={{ width: 100 }}>{r[1]}</span><span style={{ flex: 1 }}>{r[2]}</span>
                <span style={{ background: i === 3 ? "#2e9e4f" : "#e5e7eb", color: i === 3 ? "#fff" : "#444", padding: "3px 10px", borderRadius: 4, fontSize: 11 }}>{i === 3 ? "Approved ⌄" : "Needs approval"}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <Cursor x={lerp(620, 700, pan)} y={lerp(460, 400, pan)} press={click} />
      <div style={{ position: "absolute", left: 820, top: 300, opacity: trusted, transform: `translateX(${(1 - trusted) * 60}px)`, fontFamily: FONT, fontSize: 52, background: "linear-gradient(90deg,#f0a07c,#e46f93)", WebkitBackgroundClip: "text", color: "transparent", filter: `blur(${(1 - trusted) * 8}px)` }}>
        {sources < 0.5 ? "Trusted" : "sources"}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 12. AI-Powered Investor Relations ----------
const Star = ({ size, style }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ position: "absolute", ...style }}>
    <defs><linearGradient id="sg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#d34fb0" /><stop offset="1" stopColor="#8a4fd0" /></linearGradient></defs>
    <path d="M50 0 C53 32 68 47 100 50 C68 53 53 68 50 100 C47 68 32 53 0 50 C32 47 47 32 50 0Z" fill="url(#sg)" />
  </svg>
);
export const SceneAIPowered = () => {
  const f = useCurrentFrame();
  const g = { background: "linear-gradient(90deg,#c0479f,#9a6be0)", WebkitBackgroundClip: "text", color: "transparent" };
  const w1 = p(f, 0, 20), w2 = p(f, 22, 50), w3 = p(f, 62, 92);
  const big = p(f, 118, 140, Easing.in(Easing.cubic));
  return (
    <AbsoluteFill style={{ background: DARK, alignItems: "center", justifyContent: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: FONT, fontSize: 64, fontWeight: 300 }}>
        {f < 60 ? (
          <>
            <div style={{ position: "relative", width: 56, height: 56, opacity: w1, transform: `rotate(${w1 * 90}deg) scale(${w1})` }}><Star size={56} style={{ left: 0, top: 0 }} /></div>
            <span style={{ ...g, opacity: w1 }}>AI</span>
            <span style={{ ...g, opacity: w2, display: w2 > 0 ? "inline" : "none", filter: `blur(${(1 - w2) * 8}px)` }}>-Powered</span>
          </>
        ) : (
          <span style={{ ...g, opacity: w3, filter: `blur(${(1 - w3) * 10}px)`, transform: `translateY(${(1 - w3) * 20}px)`, color: "transparent", background: "linear-gradient(90deg,#ece6ff,#a77be8)", WebkitBackgroundClip: "text" }}>Investor Relations</span>
        )}
      </div>
      <Star size={lerp(60, 3200, big)} style={{ left: lerp(1130, 640 - 1600, big), top: lerp(600, 360 - 1600, big), opacity: p(f, 98, 112) }} />
      <AbsoluteFill style={{ background: "#fff", opacity: p(f, 136, 150, Easing.linear) }} />
    </AbsoluteFill>
  );
};

// ---------- 13. Logo ----------
export const SceneLogo = () => {
  const f = useCurrentFrame();
  const t = p(f, 4, 30);
  return (
    <AbsoluteFill style={{ background: "#fff", alignItems: "center", justifyContent: "center" }}>
      <div style={{ display: "flex", alignItems: "center", opacity: t, transform: `scale(${0.9 + t * 0.1})`, filter: `blur(${(1 - t) * 10}px)` }}>
        <svg width="70" height="58" viewBox="0 0 70 58"><path d="M0 0h20l15 36L50 0h20L45 58H25z" fill={GREEN} /><path d="M10 0l15 34-5 8z" fill="#1c4338" /></svg>
        <span style={{ fontFamily: FONT, fontSize: 56, fontWeight: 500, letterSpacing: 4, color: GREEN, marginLeft: 4, marginTop: 8 }}>IRGIL</span>
      </div>
    </AbsoluteFill>
  );
};
