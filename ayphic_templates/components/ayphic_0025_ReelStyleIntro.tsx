import React from 'react';
import { z } from 'zod';
import { useCurrentFrame, useVideoConfig, spring, interpolate } from 'remotion';
import { Video } from '@remotion/media';

export const schema = z.object({
  videoSrc: z.string().describe('Source video (plays under the edit)').default('https://api.ayphic.pro/uploads/6b02811250a652eff934d687/videos/1796053680965-iur9faks.mp4'),
  hookLead: z.string().describe('Hook line (light)').default('Watch This'),
  hookBold: z.string().describe('Hook keyword (bold red)').default('Before'),
  hookBoldFontSize: z.number().min(30).max(200).step(1).describe('Hook Bold Font Size').default(120),
  hookBold2: z.string().describe('Hook keyword 2 (soft red)').default('You Scroll'),
  greeting: z.string().describe('Lower third greeting').default('Hello,'),
  nameLead: z.string().describe('Lower third "I am" word').default("I'm"),
  name: z.string().describe('Name').default('Creator'),
  role: z.string().describe('Role line, split with |').default('VIDEO EDITOR | MOTION DESIGNER'),
  pillText: z.string().describe('Glass pill text').default('Creative collabs welcome'),
  label1a: z.string().describe('Label 1 light word').default('Quick'),
  label1b: z.string().describe('Label 1 bold word').default('Tip'),
  label2a: z.string().describe('Label 2 light word').default('Motion'),
  label2b: z.string().describe('Label 2 bold word').default('Graphics'),
  badgeBig: z.string().describe('Badge big text').default('#1'),
  badgeSmall: z.string().describe('Badge small text').default('MUST WATCH'),
  broll1: z.string().describe('B-roll card 1 words (slam)').default('THE BIG IDEA'),
  broll2: z.string().describe('B-roll card 2 (medal) caption').default('TOP PICK'),
  broll3: z.string().describe('B-roll card 3 text').default("Here's the simple way to do it"),
  broll4: z.string().describe('B-roll card 4 glow caption').default('WATCH TILL THE END'),
  red: z.string().describe('Hero red').default('#A83631'),
  deepRed: z.string().describe('Deep red text').default('#850002'),
  hot: z.string().describe('Hot pink-red').default('#F6555B'),
  blush: z.string().describe('Blush white').default('#FAF0F0'),
});

const clamp = (v) => Math.max(0, Math.min(1, v));
const prog = (f, a, b) => clamp((f - a) / (b - a));
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const easeOutExpo = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
const easeIn = (t) => t * t * t;
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const FONT = '"Poppins","Inter","Helvetica Neue",Arial,sans-serif';

const Star = ({ x, y, rot, color }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} style={{ filter: 'drop-shadow(0 6px 8px rgba(120,0,10,0.35))' }}>
    <path d="M0,-38 Q7,-7 38,0 Q7,7 0,38 Q-7,7 -38,0 Q-7,-7 0,-38Z" fill={color} />
  </g>
);

const Ring = ({ cx, cy, r, ang, f, color }) => {
  const a = ((ang + f * 0.45) * Math.PI) / 180;
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#E9E9EC" strokeWidth="7" style={{ filter: 'drop-shadow(0 4px 6px rgba(90,0,10,0.25))' }} />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#FFFFFF" strokeWidth="2" opacity="0.8" />
      <Star x={cx + r * Math.cos(a)} y={cy + r * Math.sin(a)} rot={f * 0.9} color={color} />
    </g>
  );
};

const panelBase = {
  width: 394,
  height: 700,
  borderRadius: 38,
  overflow: 'hidden',
  position: 'absolute',
  top: 0,
  boxShadow: '0 30px 60px rgba(0,0,0,0.35)',
  border: '2px solid rgba(255,255,255,0.18)',
  fontFamily: FONT,
};

export default function ReelStyleIntro(props) {
  const p = { ...schema.parse({}), ...props };
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = (start, cfg) => spring({ frame: f - start, fps, config: cfg || { damping: 12, stiffness: 150, mass: 0.8 } });

  // ---------- CAMERA (fake punch-in / punch-out around the face) ----------
  const cam =
    1 + 0.14 * easeOutExpo(prog(f, 120, 142)) - 0.14 * easeOut(prog(f, 212, 232)) +
    (f >= 262 ? 0.06 * (1 - easeOut(prog(f, 262, 284))) : 0);
  const vidBlur = f >= 262 && f < 284 ? 22 * (1 - easeOut(prog(f, 262, 284))) : 0;

  // ---------- HOOK (0-40) ----------
  const hookVisible = f < 41;
  const cardIn = sp(3, { damping: 11, stiffness: 140, mass: 0.8 });
  const cardScale = interpolate(cardIn, [0, 1], [0.4, 1]);
  const cardRot = interpolate(cardIn, [0, 1], [-25, 0]);
  const wLead = easeOut(prog(f, 4, 11));
  const wBold = easeOut(prog(f, 10, 17));
  const wBold2 = easeOut(prog(f, 16, 23));
  const ulDraw = prog(f, 12, 21);
  const ulRetract = prog(f, 24, 32);
  const ulOffset = f < 24 ? 560 * (1 - ulDraw) : -560 * ulRetract * 0.93;
  const blobR = f >= 28 && f < 40 ? 2300 * easeIn(prog(f, 28, 40)) : 0;

  // ---------- IRIS reveal (39-58) ----------
  const irisOn = f >= 39 && f < 58;
  const R = 1250 * easeOut(prog(f, 40, 58));
  const ringOpacity = irisOn ? 1 - prog(f, 48, 58) : 0;

  // ---------- label typing ----------
  const full1 = `${p.label1a} ${p.label1b}`;
  const full2 = `${p.label2a} ${p.label2b}`;
  let labelStr = '';
  let lightLen = p.label1a.length;
  if (f < 144) {
    labelStr = full1.slice(0, Math.max(0, Math.floor((f - 58) / 2.5)));
  } else {
    const del = Math.floor((f - 144) / 1.2);
    const n1 = Math.max(0, full1.length - del);
    if (n1 > 0) {
      labelStr = full1.slice(0, n1);
    } else {
      lightLen = p.label2a.length;
      const n2 = Math.floor((f - 144 - Math.ceil(full1.length * 1.2)) / 2.2);
      labelStr = full2.slice(0, Math.max(0, n2));
    }
  }
  const lightPart = labelStr.slice(0, lightLen);
  const boldPart = labelStr.slice(lightLen);
  const labelVis = easeOut(prog(f, 56, 64)) * (1 - easeOut(prog(f, 230, 238)));
  const underP = f < 144 ? prog(f, 84, 96) : prog(f, 172, 184);
  const underFade = f >= 144 && f < 170 ? 0 : 1;

  // ---------- glass pill ----------
  const pillS = sp(50, { damping: 12, stiffness: 120, mass: 0.9 });
  const pillX = interpolate(pillS, [0, 1], [160, 0]);
  const pillY = interpolate(pillS, [0, 1], [-70, 0]);
  const pillRot = interpolate(pillS, [0, 1], [-12, 0]);
  const pillOut = 1 - easeOut(prog(f, 230, 238));

  // ---------- lower third ----------
  const ltIn = easeOut(prog(f, 58, 72));
  const ltOut = easeOut(prog(f, 142, 152));
  const word = (start) => ({
    opacity: easeOut(prog(f, start, start + 8)),
    transform: `translateY(${(1 - easeOut(prog(f, start, start + 8))) * 14}px)`,
    filter: `blur(${(1 - easeOut(prog(f, start, start + 8))) * 8}px)`,
    display: 'inline-block',
  });
  const roleParts = p.role.split('|').map((s) => s.trim());

  // ---------- badge ----------
  const badgeS = sp(124, { damping: 9, stiffness: 170, mass: 0.7 });
  const badgeOut = 1 - easeOut(prog(f, 146, 154));

  // ---------- B-roll ----------
  const dimOp = 0.55 * (easeOut(prog(f, 148, 160)) - easeOut(prog(f, 214, 226)));
  const rise = (1 - easeOut(prog(f, 150, 168))) * 420;
  const rowScale = interpolate(easeOut(prog(f, 150, 168)), [0, 1], [0.6, 1]);
  const panP = prog(f, 188, 204);
  const pan = 434 * easeOut(panP);
  const panBlur = 4 * Math.sin(Math.PI * panP);
  const rowOut = 1 - easeOut(prog(f, 214, 228));
  const slam = (start, i) => {
    const t = easeOut(prog(f, start + i * 8, start + i * 8 + 6));
    return { opacity: t, transform: `scale(${1.5 - 0.5 * t})`, display: 'block' };
  };
  const w1 = p.broll1.split(' ');
  const w3 = p.broll3.split(' ');
  const w4 = p.broll4.split(' ');

  // ---------- white wipe + arrow ----------
  const wipeOn = f >= 230 && f < 280;
  const wipeX = 1920 * (1 - easeInOut(prog(f, 230, 242)));
  const wipeOp = f < 262 ? 1 : 1 - easeOut(prog(f, 262, 278));
  const arrowOffset = 1000 * (1 - easeOut(prog(f, 242, 258)));

  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, overflow: 'hidden', fontFamily: FONT, background: '#000' }}>
      {/* VIDEO with camera */}
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${cam})`, transformOrigin: '50% 35%', filter: vidBlur ? `blur(${vidBlur}px)` : 'none' }}>
        <Video src={p.videoSrc} trimBefore={0} objectFit="cover" style={{ width: '100%', height: '100%' }} />
      </div>

      {/* GRADE: rose tint + red vignette */}
      <div style={{ position: 'absolute', inset: 0, background: `rgba(246,85,91,0.10)`, mixBlendMode: 'soft-light', opacity: easeOut(prog(f, 44, 60)) }} />
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 45%, rgba(255,255,255,0) 55%, rgba(133,0,2,0.28) 100%)', opacity: easeOut(prog(f, 44, 60)) }} />

      {/* B-roll dim */}
      <div style={{ position: 'absolute', inset: 0, background: '#0a0505', opacity: dimOp }} />

      {/* LABEL chip (top-left) */}
      <div style={{ position: 'absolute', left: 90, top: 70, opacity: labelVis, transform: `translateY(${(1 - labelVis) * -20}px)` }}>
        <div style={{ position: 'relative', padding: '14px 36px 22px', borderRadius: 30, background: 'rgba(255,255,255,0.8)', backdropFilter: 'blur(14px)', border: '2px solid rgba(255,255,255,0.9)', boxShadow: '0 10px 30px rgba(120,0,10,0.18)', minWidth: 200, minHeight: 66 }}>
          <span style={{ fontSize: 52, fontWeight: 300, color: p.deepRed, whiteSpace: 'pre' }}>{lightPart}</span>
          <span style={{ fontSize: 52, fontWeight: 700, color: p.deepRed, whiteSpace: 'pre' }}>{boldPart}</span>
          <svg viewBox="0 0 300 14" preserveAspectRatio="none" style={{ position: 'absolute', left: 30, right: 30, bottom: 6, width: 'calc(100% - 60px)', height: 14, opacity: underFade }}>
            <path d="M2 9 Q 80 2 160 8 T 298 6" fill="none" stroke="#C0392B" strokeWidth="4" strokeLinecap="round" strokeDasharray="320" strokeDashoffset={320 * (1 - underP)} />
          </svg>
        </div>
      </div>

      {/* PILL (top-right) */}
      <div style={{ position: 'absolute', right: 90, top: 76, opacity: clamp(pillS) * pillOut, transform: `translate(${pillX}px, ${pillY}px) rotate(${pillRot}deg)` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px 34px', borderRadius: 999, background: 'rgba(255,255,255,0.62)', backdropFilter: 'blur(16px)', border: '2px solid rgba(255,255,255,0.85)', boxShadow: '0 10px 28px rgba(120,0,10,0.2)' }}>
          <div style={{ width: 20, height: 20, borderRadius: 20, background: p.red }} />
          <span style={{ fontSize: 30, fontWeight: 500, color: '#3a1a1a' }}>{p.pillText}</span>
        </div>
      </div>

      {/* BADGE */}
      <div style={{ position: 'absolute', right: 130, top: 200, opacity: clamp(badgeS) * badgeOut, transform: `scale(${interpolate(badgeS, [0, 1], [0.3, 1])}) rotate(${interpolate(badgeS, [0, 1], [-8, 0])}deg)` }}>
        <div style={{ padding: '14px 30px', borderRadius: 22, background: 'linear-gradient(135deg,#C0392B,#8E1B1B)', color: '#fff', boxShadow: '0 14px 30px rgba(120,0,10,0.4)', textAlign: 'center' }}>
          <div style={{ fontSize: 68, fontWeight: 900, lineHeight: 1 }}>{p.badgeBig}</div>
          <div style={{ fontSize: 16, fontWeight: 700, letterSpacing: '0.18em', marginTop: 4 }}>{p.badgeSmall}</div>
        </div>
      </div>

      {/* LOWER THIRD */}
      <div style={{ position: 'absolute', left: 90, bottom: 100, opacity: ltIn * (1 - ltOut), transform: `translateX(${(1 - ltIn) * -90 - ltOut * 120}px)` }}>
        <div style={{ padding: '26px 48px 30px', borderRadius: 38, background: 'rgba(255,255,255,0.74)', backdropFilter: 'blur(18px)', border: '2px solid rgba(255,255,255,0.9)', boxShadow: '0 16px 40px rgba(120,0,10,0.22)' }}>
          <div style={{ fontSize: 92, fontWeight: 900, letterSpacing: '-0.03em', lineHeight: 1.05, whiteSpace: 'nowrap' }}>
            <span style={{ ...word(62), color: '#0A0A0A' }}>{p.greeting}&nbsp;</span>
            <span style={{ ...word(70), background: 'linear-gradient(90deg,#F4A0A0,#E0615F)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{p.nameLead}&nbsp;</span>
            <span style={{ ...word(78), background: 'linear-gradient(90deg,#E0615F,#B02A24)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{p.name}</span>
          </div>
          <div style={{ marginTop: 10, fontSize: 26, fontWeight: 600, letterSpacing: '0.18em', color: '#1a1a1a', opacity: easeOut(prog(f, 88, 98)), display: 'flex', alignItems: 'center', gap: 18 }}>
            {roleParts.map((r, i) => (
              <React.Fragment key={i}>
                {i > 0 && <span style={{ width: 4, height: 28, background: p.red, display: 'inline-block' }} />}
                <span>{r}</span>
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* B-ROLL PANEL ROW */}
      {f >= 150 && f < 230 && (
        <div style={{ position: 'absolute', inset: 0, opacity: rowOut, transform: `translateY(${rise}px) scale(${rowScale})`, transformOrigin: '50% 55%', filter: panBlur > 0.1 ? `blur(${panBlur}px)` : 'none' }}>
          <div style={{ position: 'absolute', left: 546 - pan, top: 190, width: 2000, height: 700 }}>
            {/* A: black keyword slam */}
            <div style={{ ...panelBase, left: 0, background: 'linear-gradient(135deg,#161616,#000)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
              {w1.map((w, i) => (
                <span key={i} style={{ ...slam(156, i), fontSize: 92, fontWeight: 900, color: '#fff', lineHeight: 1.05, textAlign: 'center', letterSpacing: '-0.02em' }}>{w}</span>
              ))}
            </div>
            {/* B: gold medal */}
            <div style={{ ...panelBase, left: 434, background: 'linear-gradient(160deg,#FFD23F,#F5B800)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
              {(() => {
                const m = sp(162, { damping: 9, stiffness: 150, mass: 0.8 });
                return (
                  <div style={{ transform: `scale(${interpolate(m, [0, 1], [0.2, 1])})`, opacity: clamp(m), position: 'relative', width: 280, height: 420 }}>
                    <div style={{ position: 'absolute', left: 52, top: 190, width: 70, height: 200, background: '#D62828', transform: 'rotate(14deg)', borderRadius: 6 }} />
                    <div style={{ position: 'absolute', left: 158, top: 190, width: 70, height: 200, background: '#B81E1E', transform: 'rotate(-14deg)', borderRadius: 6 }} />
                    <div style={{ position: 'absolute', left: 10, top: 10, width: 260, height: 260, borderRadius: 260, background: 'radial-gradient(circle at 35% 30%,#FFF1A8,#F2B705 60%,#C98A00)', border: '14px solid #E3A400', boxShadow: '0 16px 30px rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 170, fontWeight: 900, color: '#9A6A00' }}>1</div>
                  </div>
                );
              })()}
              <div style={{ marginTop: 8, fontSize: 40, fontWeight: 900, letterSpacing: '0.08em', color: '#fff', textShadow: '0 4px 10px rgba(0,0,0,0.3)', opacity: easeOut(prog(f, 170, 178)) }}>{p.broll2}</div>
            </div>
            {/* C: teal card */}
            <div style={{ ...panelBase, left: 868, background: 'linear-gradient(180deg,#0B5A7A,#0E9B5A)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40, boxSizing: 'border-box' }}>
              <div style={{ textAlign: 'center', fontSize: 48, fontWeight: 600, color: '#fff', lineHeight: 1.25 }}>
                {w3.map((w, i) => (
                  <span key={i} style={{ opacity: easeOut(prog(f, 170 + i * 5, 176 + i * 5)), display: 'inline-block', marginRight: 12 }}>{w}</span>
                ))}
              </div>
            </div>
            {/* D: dark glow caption */}
            <div style={{ ...panelBase, left: 1302, background: '#050505', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
              {w4.map((w, i) => (
                <span key={i} style={{ ...slam(198, i), fontSize: 78, fontWeight: 900, color: '#FFD23F', textShadow: '0 0 24px rgba(255,190,0,0.75)', lineHeight: 1.1, textAlign: 'center' }}>{w}</span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* HOOK */}
      {hookVisible && (
        <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 58%, #E4DADA 0%, #E7BBBE 30%, #EE999C 55%, ${p.hot} 100%)` }}>
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(246,85,91,0.45), rgba(246,85,91,0) 45%)' }} />
          <svg width="1920" height="1080" style={{ position: 'absolute', inset: 0 }}>
            <Ring cx={1750} cy={40} r={430} ang={150} f={f} color="#E64B57" />
            <Ring cx={170} cy={1040} r={430} ang={-30} f={f} color="#E64B57" />
          </svg>
          <div style={{ position: 'absolute', left: 560, top: 280, width: 800, height: 520, borderRadius: 130, transform: `scale(${cardScale}) rotate(${cardRot}deg)`, opacity: clamp(cardIn * 2), background: 'linear-gradient(145deg, rgba(255,255,255,0.7), rgba(255,255,255,0.25))', backdropFilter: 'blur(20px)', border: '3px solid rgba(255,255,255,0.9)', boxShadow: '0 30px 60px rgba(150,0,20,0.25), inset 0 0 40px rgba(255,255,255,0.5)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ fontSize: 78, fontWeight: 300, color: '#fff', textShadow: '0 4px 12px rgba(150,0,20,0.25)', opacity: wLead, transform: `translateY(${(1 - wLead) * 10}px)` }}>{p.hookLead}</div>
            <div style={{ position: 'relative', marginTop: 6, display: 'flex', alignItems: 'baseline', gap: 22 }}>
              <span style={{ fontSize: p.hookBoldFontSize, fontWeight: 800, color: p.deepRed, opacity: wBold, transform: `translateY(${(1 - wBold) * 12}px)`, filter: `blur(${(1 - wBold) * 8}px)` }}>{p.hookBold}</span>
              <span style={{ fontSize: 70, fontWeight: 700, color: '#C85A5E', opacity: wBold2, transform: `translateY(${(1 - wBold2) * 12}px)`, filter: `blur(${(1 - wBold2) * 8}px)` }}>{p.hookBold2}</span>
              <svg viewBox="0 0 560 40" style={{ position: 'absolute', left: 0, bottom: -26, width: 560, height: 40, overflow: 'visible' }}>
                <path d="M5 30 Q 130 6 260 24 T 555 18" fill="none" stroke="#C0392B" strokeWidth="7" strokeLinecap="round" strokeDasharray="560 1200" strokeDashoffset={ulOffset} />
              </svg>
            </div>
          </div>
        </div>
      )}

      {/* WHITE BLOB (bottom-left) */}
      {blobR > 0 && <div style={{ position: 'absolute', left: 260 - blobR, top: 900 - blobR, width: blobR * 2, height: blobR * 2, borderRadius: '50%', background: '#fff' }} />}

      {/* IRIS reveal */}
      {irisOn && (
        <>
          <div style={{ position: 'absolute', inset: 0, background: '#fff', WebkitMaskImage: `radial-gradient(circle at 50% 50%, transparent ${R}px, #000 ${R + 1}px)`, maskImage: `radial-gradient(circle at 50% 50%, transparent ${R}px, #000 ${R + 1}px)` }} />
          <div style={{ position: 'absolute', left: 960 - R, top: 540 - R, width: R * 2, height: R * 2, borderRadius: '50%', border: `18px solid ${p.red}`, boxSizing: 'border-box', opacity: ringOpacity }} />
        </>
      )}

      {/* WHITE WIPE + ARROW */}
      {wipeOn && (
        <div style={{ position: 'absolute', inset: 0, background: '#fff', opacity: wipeOp, transform: `translateX(${wipeX}px)` }}>
          <svg width="1920" height="1080" style={{ position: 'absolute', inset: 0 }}>
            <path d="M 700 580 C 840 460, 1060 450, 1200 540" fill="none" stroke={p.deepRed} strokeWidth="12" strokeLinecap="round" strokeDasharray="1000" strokeDashoffset={arrowOffset} />
            <path d="M 1140 500 L 1210 545 L 1130 575" fill="none" stroke={p.deepRed} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="300" strokeDashoffset={300 * (1 - easeOut(prog(f, 254, 262)))} />
          </svg>
        </div>
      )}
    </div>
  );
}
