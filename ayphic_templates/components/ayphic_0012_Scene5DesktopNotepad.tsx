import React from 'react';
import { z } from 'zod';
import { AbsoluteFill, Img, useCurrentFrame, interpolate, spring, useVideoConfig, Easing } from 'remotion';

export const schema = z.object({
  tabTitle: z.string().describe('Notepad Tab Filename').default('Subz Motion.txt'),
  initialText: z.string().describe('Initial Text').default("I'M ALONE"),
  finalText: z.string().describe('Final Text').default("I'M NOT ALONE"),
  wallpaperUrl: z
    .string()
    .describe('Desktop Wallpaper URL')
    .default('https://images.pexels.com/photos/19879628/pexels-photo-19879628.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'),
  worldMapUrl: z
    .string()
    .describe('Background Map Window URL')
    .default('https://images.pexels.com/photos/41949/earth-earth-at-night-night-lights-41949.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'),
  alanAvatarUrl: z
    .string()
    .describe('Discord Alan Avatar URL')
    .default('https://images.pexels.com/photos/4396605/pexels-photo-4396605.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'),
  subzAvatarUrl: z
    .string()
    .describe('Discord Subz Avatar URL')
    .default('https://images.pexels.com/photos/28181734/pexels-photo-28181734.jpeg?auto=compress&cs=tinysrgb&w=1080&h=1080&fit=crop'),
  noorieAvatarUrl: z
    .string()
    .describe('Discord Noorie Avatar URL')
    .default('https://images.pexels.com/photos/3054535/pexels-photo-3054535.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'),
  speed: z.number().min(0.5).max(2).step(0.1).describe('Animation Speed').default(1.0),
});

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const easeOutExpo = Easing.bezier(0.16, 1, 0.3, 1);
const easeInOutCubic = Easing.bezier(0.65, 0, 0.35, 1);

const seg = (f, a, b, from = 0, to = 1, easing = easeOutExpo) =>
  interpolate(f, [a, b], [from, to], { ...clamp, easing });

const FONT = "'Segoe UI', 'Inter', 'Roboto', Arial, sans-serif";
const MONO = "'Cascadia Mono', 'Consolas', 'Segoe UI', monospace";

export default function Scene5DesktopNotepad(props) {
  const {
    tabTitle,
    initialText,
    finalText,
    wallpaperUrl,
    worldMapUrl,
    alanAvatarUrl,
    subzAvatarUrl,
    noorieAvatarUrl,
    speed,
  } = { ...schema.parse({}), ...props };

  const rawFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = rawFrame * speed;

  // ── Notepad Window Entrance & Camera Drift ──
  const noteSpring = spring({ frame: Math.max(0, f - 4), fps, config: { damping: 16, stiffness: 120 } });
  const zoomOut = seg(f, 54, 150, 0, 1, easeInOutCubic);
  const fadeToBlack = seg(f, 118, 162, 0, 1, Easing.inOut(Easing.quad));

  // Camera glides smoothly from Notepad focus back to full Windows 11 desktop
  const camScale = 1.24 - seg(f, 0, 20, 0, 0.08, easeOutExpo) - zoomOut * 0.16;
  const camTx = (1 - zoomOut) * -60;
  const camTy = (1 - zoomOut) * -20;

  // Text editing sequence:
  // 0..14: "I'M ALONE"
  // 14..28: backspace back to "I'M "
  // 28..58: type "I'M NOT ALONE"
  let displayText = initialText;
  let showCaret = true;
  if (f >= 14 && f < 28) {
    const keep = Math.max(4, Math.round(interpolate(f, [14, 28], [initialText.length, 4], clamp)));
    displayText = initialText.slice(0, keep);
  } else if (f >= 28) {
    const chars = Math.round(interpolate(f, [28, 56], [4, finalText.length], clamp));
    displayText = finalText.slice(0, chars);
    showCaret = f < 72 ? Math.floor(f / 6) % 2 === 0 : false;
  } else {
    showCaret = Math.floor(f / 6) % 2 === 0;
  }

  const charCount = displayText.length;
  const colNum = charCount + 1;

  return (
    <AbsoluteFill style={{ backgroundColor: '#05070d', overflow: 'hidden', fontFamily: FONT }}>
      {/* Camera Container */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translate(${camTx}px, ${camTy}px) scale(${camScale})`,
          transformOrigin: '55% 52%',
        }}
      >
        {/* Windows 11 Desktop Wallpaper */}
        <Img
          src={wallpaperUrl}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            filter: 'brightness(0.92)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(circle at 50% 35%, transparent 35%, rgba(4,6,14,0.6) 100%)',
          }}
        />

        {/* Desktop Icons Column (bottom-left) */}
        <div
          style={{
            position: 'absolute',
            left: 190,
            bottom: 96,
            display: 'flex',
            gap: 32,
          }}
        >
          {[
            { label: 'VLC media\nplayer', color: '#ff7a00', glyph: '▲' },
            { label: 'Recycle Bin', color: '#94a3b8', glyph: '🗑' },
            { label: 'Google\nChrome', color: '#4285f4', glyph: '◎' },
            { label: 'Visual Studio\nCode', color: '#007acc', glyph: '⟨⟩' },
          ].map((ic) => (
            <div key={ic.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, width: 72 }}>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 10,
                  backgroundColor: ic.color,
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                  fontSize: 20,
                  boxShadow: '0 8px 20px rgba(0,0,0,0.45)',
                }}
              >
                {ic.glyph}
              </div>
              <span
                style={{
                  fontSize: 12,
                  color: '#f8fafc',
                  textAlign: 'center',
                  whiteSpace: 'pre-line',
                  textShadow: '0 2px 6px rgba(0,0,0,0.9)',
                  lineHeight: 1.2,
                }}
              >
                {ic.label}
              </span>
            </div>
          ))}
        </div>

        {/* Background Window 1: Google Maps World Map (left side) */}
        <div
          style={{
            position: 'absolute',
            left: -80,
            top: 235,
            width: 720,
            height: 495,
            borderRadius: 14,
            backgroundColor: '#050811',
            border: '1px solid rgba(255,255,255,0.14)',
            boxShadow: '0 24px 64px rgba(0,0,0,0.75)',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            transform: `translateX(${(1 - noteSpring) * 80}px)`,
          }}
        >
          <div
            style={{
              height: 36,
              backgroundColor: '#1f2023',
              padding: '0 14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: 12,
              color: '#9aa0a6',
            }}
          >
            <span>google.com/maps</span>
            <span>×</span>
          </div>
          <div style={{ position: 'relative', flex: 1 }}>
            <Img src={worldMapUrl} style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.85 }} />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'rgba(186,230,253,0.75)',
                fontWeight: 800,
                fontSize: 32,
                letterSpacing: 7,
                transform: 'rotate(-6deg)',
                textShadow: '0 2px 14px rgba(0,0,0,0.8)',
              }}
            >
              <span>ANYWHERE</span>
              <span>WHENEVER</span>
            </div>
          </div>
        </div>

        {/* Background Window 2: Discord #fireside-chat (upper center-right) */}
        <div
          style={{
            position: 'absolute',
            left: 590,
            top: 105,
            width: 780,
            height: 460,
            borderRadius: 14,
            backgroundColor: '#1a1a1e',
            border: '1px solid rgba(255,255,255,0.14)',
            boxShadow: '0 26px 70px rgba(0,0,0,0.75)',
            overflow: 'hidden',
            padding: 18,
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#dbdee1', fontSize: 13 }}>
            <span>🔊 fireside-chat</span>
            <span style={{ color: '#949ba4' }}>—  ▢  ×</span>
          </div>
          <div style={{ fontSize: 18, fontWeight: 700, color: '#fff' }}>I know I'm not alone</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
            {[
              { name: 'Alan', bg: '#dbe4ff', img: alanAvatarUrl },
              { name: 'Subz', bg: '#6b7cff', img: subzAvatarUrl },
              { name: 'Noorie', bg: '#f07195', img: noorieAvatarUrl },
            ].map((c) => (
              <div
                key={c.name}
                style={{
                  height: 118,
                  borderRadius: 14,
                  backgroundColor: c.bg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <div style={{ width: 54, height: 54, borderRadius: '50%', overflow: 'hidden', border: '2px solid rgba(255,255,255,0.4)' }}>
                  <Img src={c.img} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Foreground Focal Window: Windows 11 Dark Notepad */}
        <div
          style={{
            position: 'absolute',
            left: 540,
            top: 300,
            width: 960,
            height: 580,
            borderRadius: 12,
            backgroundColor: '#272727',
            border: '1px solid rgba(255,255,255,0.14)',
            boxShadow: '0 36px 100px rgba(0,0,0,0.88)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            transform: `translateY(${(1 - noteSpring) * 44}px) scale(${0.92 + noteSpring * 0.08})`,
            opacity: noteSpring,
          }}
        >
          {/* Notepad Tab Strip */}
          <div
            style={{
              height: 44,
              backgroundColor: '#1c1c1c',
              padding: '8px 14px 0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div
                style={{
                  height: 36,
                  padding: '0 16px',
                  borderRadius: '8px 8px 0 0',
                  backgroundColor: '#2c2c2c',
                  color: '#f3f4f6',
                  fontSize: 13.5,
                  fontWeight: 500,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 28,
                }}
              >
                <span>{tabTitle}</span>
                <span style={{ color: '#9ca3af', fontSize: 15 }}>×</span>
              </div>
              <span style={{ color: '#9ca3af', fontSize: 18, paddingLeft: 6 }}>+</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 22, color: '#cbd5e1', fontSize: 14, paddingBottom: 6 }}>
              <span>─</span>
              <span>▢</span>
              <span>×</span>
            </div>
          </div>

          {/* Notepad Menu & Formatting Toolbar */}
          <div
            style={{
              height: 46,
              backgroundColor: '#2c2c2c',
              borderBottom: '1px solid rgba(255,255,255,0.07)',
              padding: '0 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              color: '#e5e7eb',
              fontSize: 14,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
              <span>File</span>
              <span>Edit</span>
              <span>View</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 20, color: '#cbd5e1', fontSize: 14 }}>
              <span>H1 ▾</span>
              <span>≡</span>
              <span style={{ fontWeight: 700 }}>B</span>
              <span style={{ fontStyle: 'italic' }}>I</span>
              <span>🔗</span>
              <span>⊞</span>
            </div>
            <span style={{ color: '#9ca3af', fontSize: 16 }}>⚙</span>
          </div>

          {/* Notepad Dark Text Editor Canvas */}
          <div
            style={{
              flex: 1,
              backgroundColor: '#272727',
              padding: '54px 44px',
              display: 'flex',
              alignItems: 'flex-start',
            }}
          >
            <div
              style={{
                fontFamily: MONO,
                fontSize: 74,
                fontWeight: 400,
                letterSpacing: 1.5,
                color: '#f9fafb',
                lineHeight: 1.15,
              }}
            >
              {displayText}
              {showCaret && (
                <span
                  style={{
                    display: 'inline-block',
                    width: 3.5,
                    height: 70,
                    backgroundColor: '#f9fafb',
                    marginLeft: 4,
                    verticalAlign: 'middle',
                  }}
                />
              )}
            </div>
          </div>

          {/* Notepad Bottom Status Bar */}
          <div
            style={{
              height: 34,
              backgroundColor: '#202020',
              borderTop: '1px solid rgba(255,255,255,0.06)',
              padding: '0 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: 12.5,
              color: '#9ca3af',
            }}
          >
            <div style={{ display: 'flex', gap: 24 }}>
              <span>Ln 1, Col {colNum}</span>
              <span>{charCount} characters</span>
            </div>
            <div style={{ display: 'flex', gap: 28 }}>
              <span>Plain text</span>
              <span>100%</span>
              <span>Windows (CRLF)</span>
            </div>
          </div>
        </div>

        {/* Windows 11 Taskbar */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: 54,
            backgroundColor: 'rgba(18, 22, 32, 0.9)',
            borderTop: '1px solid rgba(255,255,255,0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 14,
            padding: '0 24px',
          }}
        >
          <div style={{ width: 28, height: 28, borderRadius: 6, background: 'linear-gradient(135deg,#38bdf8,#2563eb)' }} />
          <div
            style={{
              width: 240,
              height: 34,
              borderRadius: 999,
              backgroundColor: 'rgba(255,255,255,0.09)',
              border: '1px solid rgba(255,255,255,0.14)',
              display: 'flex',
              alignItems: 'center',
              padding: '0 14px',
              fontSize: 13,
              color: '#cbd5e1',
              gap: 8,
            }}
          >
            <span>🔍</span>
            <span>Search</span>
          </div>
          {['📁', '🌐', '📝', 'Ae'].map((t, i) => (
            <div
              key={i}
              style={{
                width: 34,
                height: 34,
                borderRadius: 8,
                backgroundColor: t === 'Ae' ? '#00005b' : t === '📝' ? '#334155' : 'rgba(255,255,255,0.08)',
                color: t === 'Ae' ? '#9999ff' : '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 14,
                fontWeight: 800,
              }}
            >
              {t}
            </div>
          ))}
        </div>
      </div>

      {/* Smooth Cinematic Fade to Black */}
      {fadeToBlack > 0.001 && (
        <AbsoluteFill style={{ backgroundColor: '#000000', opacity: fadeToBlack }} />
      )}
    </AbsoluteFill>
  );
}
