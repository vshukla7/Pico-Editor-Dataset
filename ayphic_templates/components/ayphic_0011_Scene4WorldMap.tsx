import React from 'react';
import { z } from 'zod';
import { AbsoluteFill, Img, useCurrentFrame, interpolate, spring, useVideoConfig, Easing } from 'remotion';

export const schema = z.object({
  heroLine1: z.string().describe('Map Hero Title Line 1').default('ANYWHERE'),
  heroLine2: z.string().describe('Map Hero Title Line 2').default('WHENEVER'),
  arcColor: z.string().describe('Network Arc Glow Color').default('#38bdf8'),
  wallpaperUrl: z
    .string()
    .describe('Desktop Wallpaper URL')
    .default('https://images.pexels.com/photos/19879628/pexels-photo-19879628.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'),
  worldMapUrl: z
    .string()
    .describe('Night Earth Map URL')
    .default('https://images.pexels.com/photos/41949/earth-earth-at-night-night-lights-41949.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'),
  norwayPhotoUrl: z
    .string()
    .describe('Norway Concert Photo')
    .default('https://images.pexels.com/photos/2247677/pexels-photo-2247677.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'),
  indonesiaPhotoUrl: z
    .string()
    .describe('Indonesia Crowd Photo')
    .default('https://images.pexels.com/photos/426976/pexels-photo-426976.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'),
  brazilPhotoUrl: z
    .string()
    .describe('Brazil Festival Photo')
    .default('https://images.pexels.com/photos/29755921/pexels-photo-29755921.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'),
  indiaPhotoUrl: z
    .string()
    .describe('India Concert Photo')
    .default('https://images.pexels.com/photos/8170126/pexels-photo-8170126.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'),
  japanPhotoUrl: z
    .string()
    .describe('Japan Stage Photo')
    .default('https://images.pexels.com/photos/2240772/pexels-photo-2240772.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'),
  speed: z.number().min(0.5).max(2).step(0.1).describe('Animation Speed').default(1.0),
});

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const easeOutExpo = Easing.bezier(0.16, 1, 0.3, 1);
const easeInOutCubic = Easing.bezier(0.65, 0, 0.35, 1);

const seg = (f, a, b, from = 0, to = 1, easing = easeOutExpo) =>
  interpolate(f, [a, b], [from, to], { ...clamp, easing });

const FONT = "'Inter', 'Segoe UI', 'Roboto', Arial, sans-serif";

const MINI_AVATARS = [
  'https://images.pexels.com/photos/749091/pexels-photo-749091.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop',
  'https://images.pexels.com/photos/35725749/pexels-photo-35725749.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop',
  'https://images.pexels.com/photos/5514779/pexels-photo-5514779.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop',
  'https://images.pexels.com/photos/36271952/pexels-photo-36271952.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop',
];

// Smooth multi-keyframe camera path with exact easeInOutCubic segments
function sampleCamera(f) {
  const keys = [
    { t: 0, x: 960, y: 540, s: 1.0 },
    { t: 46, x: 960, y: 500, s: 1.05 },
    { t: 62, x: 1090, y: 185, s: 2.05 }, // Glide to Norway
    { t: 96, x: 1090, y: 185, s: 2.05 },
    { t: 112, x: 1500, y: 585, s: 2.0 }, // Glide to Indonesia
    { t: 138, x: 1500, y: 585, s: 2.0 },
    { t: 152, x: 675, y: 550, s: 1.95 }, // Glide to Brazil
    { t: 170, x: 675, y: 550, s: 1.95 },
    { t: 184, x: 960, y: 500, s: 1.08 }, // Pull back to World Overview
    { t: 196, x: 960, y: 500, s: 1.08 },
    { t: 210, x: 1315, y: 455, s: 2.05 }, // Glide to India
    { t: 228, x: 1315, y: 455, s: 2.05 },
    { t: 242, x: 1605, y: 315, s: 2.05 }, // Glide to Japan
    { t: 256, x: 1605, y: 315, s: 2.05 },
    { t: 264, x: 1360, y: 420, s: 1.35 },
  ];

  for (let i = 0; i < keys.length - 1; i++) {
    const k0 = keys[i];
    const k1 = keys[i + 1];
    if (f >= k0.t && f <= k1.t) {
      if (k0.t === k1.t) return k1;
      const u = seg(f, k0.t, k1.t, 0, 1, easeInOutCubic);
      return {
        x: k0.x + (k1.x - k0.x) * u,
        y: k0.y + (k1.y - k0.y) * u,
        s: k0.s + (k1.s - k0.s) * u,
      };
    }
  }
  const last = keys[keys.length - 1];
  return { x: last.x, y: last.y, s: last.s };
}

export default function Scene4WorldMap(props) {
  const {
    heroLine1,
    heroLine2,
    arcColor,
    wallpaperUrl,
    worldMapUrl,
    norwayPhotoUrl,
    indonesiaPhotoUrl,
    brazilPhotoUrl,
    indiaPhotoUrl,
    japanPhotoUrl,
    speed,
  } = { ...schema.parse({}), ...props };

  const rawFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = rawFrame * speed;

  // Browser window expansion from Desktop into full screen (0..22)
  const winOpen = seg(f, 0, 22, 0, 1, easeOutExpo);
  const winExit = seg(f, 254, 264, 0, 1, easeInOutCubic);
  const browserScale = (0.64 + winOpen * 0.36) * (1 - winExit * 0.32);
  const browserTx = (1 - winOpen) * -120 - winExit * 340;
  const browserTy = (1 - winOpen) * 40 + winExit * 30;
  const browserRadius = (1 - winOpen) * 18 + winExit * 18;
  const sceneOpacity = seg(f, 0, 8, 0, 1, Easing.linear) * (1 - seg(f, 258, 264, 0, 1, Easing.linear));

  const cam = sampleCamera(f);
  const floatX = Math.sin(f * 0.06) * 5;
  const floatY = Math.cos(f * 0.05) * 4;

  // Network arcs draw-in (16..56)
  const arcProgress = seg(f, 16, 56, 0, 1, easeInOutCubic);
  // Hero "ANYWHERE WHENEVER" reveal (22..52)
  const heroProgress = seg(f, 22, 50, 0, 1, easeOutExpo);

  const nodes = [
    {
      id: 'norway',
      country: 'Norway',
      flag: '🇳🇴',
      pinX: 1010,
      pinY: 175,
      cardX: 1055,
      cardY: 85,
      elbowX: 1030,
      elbowY: 175,
      walkersBase: 77,
      walkersEnd: 80,
      online: '1.2K Walkers Online',
      extraCount: '+997',
      quote: '"Apart, but still"',
      photo: norwayPhotoUrl,
      appearFrame: 48,
      typeStart: 62,
      typeEnd: 92,
    },
    {
      id: 'indonesia',
      country: 'Indonesia',
      flag: '🇮🇩',
      pinX: 1585,
      pinY: 580,
      cardX: 1300,
      cardY: 545,
      elbowX: 1510,
      elbowY: 580,
      walkersBase: 584,
      walkersEnd: 593,
      online: '8.4K Walkers Online',
      extraCount: '+999',
      quote: '"TOGETHER!"',
      photo: indonesiaPhotoUrl,
      appearFrame: 96,
      typeStart: 110,
      typeEnd: 134,
    },
    {
      id: 'brazil',
      country: 'Brazil',
      flag: '🇧🇷',
      pinX: 650,
      pinY: 600,
      cardX: 545,
      cardY: 425,
      elbowX: 650,
      elbowY: 500,
      walkersBase: 126,
      walkersEnd: 130,
      online: '1.2K Walkers Online',
      extraCount: '+999',
      quote: '"I know"',
      photo: brazilPhotoUrl,
      appearFrame: 138,
      typeStart: 150,
      typeEnd: 168,
    },
    {
      id: 'india',
      country: 'India',
      flag: '🇮🇳',
      pinX: 1380,
      pinY: 425,
      cardX: 1110,
      cardY: 420,
      elbowX: 1320,
      elbowY: 425,
      walkersBase: 448,
      walkersEnd: 463,
      online: '1.2K Walkers Online',
      extraCount: '+999',
      quote: '"I\'m not alone"',
      photo: indiaPhotoUrl,
      appearFrame: 194,
      typeStart: 206,
      typeEnd: 226,
    },
    {
      id: 'japan',
      country: 'Japan',
      flag: '🇯🇵',
      pinX: 1715,
      pinY: 315,
      cardX: 1410,
      cardY: 215,
      elbowX: 1650,
      elbowY: 315,
      walkersBase: 243,
      walkersEnd: 248,
      online: '1.2K Walkers Online',
      extraCount: '+999',
      quote: '"I know"',
      photo: japanPhotoUrl,
      appearFrame: 226,
      typeStart: 236,
      typeEnd: 254,
    },
  ];

  const arcs = [
    'M 380 295 Q 690 110 1010 175',
    'M 650 600 Q 830 355 1010 175',
    'M 650 600 Q 1005 475 1380 425',
    'M 1010 175 Q 1215 245 1380 425',
    'M 1010 175 Q 1370 120 1715 315',
    'M 1380 425 Q 1495 525 1585 580',
    'M 1380 425 Q 1555 340 1715 315',
    'M 1585 580 Q 1680 450 1715 315',
    'M 380 295 Q 990 590 1585 580',
    'M 650 600 Q 1190 735 1730 720',
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: '#070a12', overflow: 'hidden', fontFamily: FONT, opacity: sceneOpacity }}>
      {/* Windows 11 Desktop Wallpaper Backdrop (visible during intro window zoom & exit) */}
      <div style={{ position: 'absolute', inset: 0 }}>
        <Img src={wallpaperUrl} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.88)' }} />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(circle at 50% 35%, transparent 30%, rgba(4,6,14,0.65) 100%)',
          }}
        />
      </div>

      {/* Desktop Shortcut Icons (left & bottom-left) */}
      <div
        style={{
          position: 'absolute',
          left: 38,
          bottom: 92,
          display: 'flex',
          gap: 28,
          opacity: Math.max(1 - winOpen, winExit),
        }}
      >
        {[
          { label: 'VLC media\nplayer', color: '#ff7a00', glyph: '▲' },
          { label: 'Recycle Bin', color: '#94a3b8', glyph: '🗑' },
          { label: 'Google\nChrome', color: '#4285f4', glyph: '◎' },
          { label: 'Visual Studio\nCode', color: '#007acc', glyph: '⟨⟩' },
          { label: 'Adobe\nPhotoshop', color: '#001e36', glyph: 'Ps' },
          { label: 'After Effects', color: '#00005b', glyph: 'Ae' },
        ].map((ic) => (
          <div key={ic.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, width: 72 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 10,
                backgroundColor: ic.color,
                color: ic.glyph === 'Ps' ? '#31a8ff' : ic.glyph === 'Ae' ? '#9999ff' : '#fff',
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

      {/* Windows 11 Taskbar */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 54,
          backgroundColor: 'rgba(18, 22, 32, 0.88)',
          borderTop: '1px solid rgba(255,255,255,0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 14,
          opacity: Math.max(1 - winOpen, winExit),
          zIndex: 5,
        }}
      >
        <div style={{ width: 28, height: 28, borderRadius: 6, background: 'linear-gradient(135deg,#38bdf8,#2563eb)' }} />
        <div
          style={{
            width: 220,
            height: 34,
            borderRadius: 999,
            backgroundColor: 'rgba(255,255,255,0.08)',
            border: '1px solid rgba(255,255,255,0.12)',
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
        {['📁', '🌐', 'Ae'].map((t, i) => (
          <div
            key={i}
            style={{
              width: 34,
              height: 34,
              borderRadius: 8,
              backgroundColor: t === 'Ae' ? '#00005b' : 'rgba(255,255,255,0.08)',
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

      {/* Chrome Browser Window + World Map Canvas */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translate(${browserTx}px, ${browserTy}px) scale(${browserScale})`,
          borderRadius: browserRadius,
          overflow: 'hidden',
          boxShadow: '0 32px 100px rgba(0,0,0,0.85), 0 0 0 1px rgba(255,255,255,0.14)',
          backgroundColor: '#050811',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 10,
        }}
      >
        {/* Chrome Top Address Bar (visible while window is framed) */}
        {winOpen < 0.98 && (
          <div
            style={{
              height: 52,
              backgroundColor: '#1f2023',
              borderBottom: '1px solid #32343a',
              padding: '0 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
              flexShrink: 0,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, color: '#9aa0a6', fontSize: 16 }}>
              <span>←</span>
              <span>→</span>
              <span>↻</span>
            </div>
            <div
              style={{
                flex: 1,
                height: 32,
                borderRadius: 999,
                backgroundColor: '#2b2d31',
                padding: '0 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                color: '#cbd5e1',
                fontSize: 13,
              }}
            >
              <span>🔒 google.com/maps/@36.972089,58.8847581,3z/data=!3m1!1e3?entry=ttu</span>
              <span style={{ color: '#93c5fd', fontWeight: 600 }}>✦ Ask Gemini</span>
            </div>
            <div style={{ display: 'flex', gap: 12, color: '#9aa0a6', fontSize: 14 }}>
              <span>─</span>
              <span>▢</span>
              <span>×</span>
            </div>
          </div>
        )}

        {/* Map Viewport with Smooth Camera Pan & Zoom */}
        <div style={{ position: 'relative', flex: 1, overflow: 'hidden', backgroundColor: '#040812' }}>
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: 1920,
              height: 1080,
              transform: `translate(${960 - cam.x * cam.s + floatX}px, ${540 - cam.y * cam.s + floatY}px) scale(${cam.s})`,
              transformOrigin: '0 0',
            }}
          >
            {/* Dark Satellite Night World Map Image */}
            <Img
              src={worldMapUrl}
              style={{
                position: 'absolute',
                inset: 0,
                width: 1920,
                height: 1080,
                objectFit: 'cover',
                filter: 'contrast(1.12) brightness(0.9)',
              }}
            />

            {/* Subtle Ocean Depth Vignette */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background:
                  'radial-gradient(circle at 50% 48%, rgba(56,189,248,0.06) 0%, rgba(4,8,18,0.35) 65%, rgba(2,5,12,0.72) 100%)',
              }}
            />

            {/* SVG Network Arcs + Arched ANYWHERE WHENEVER Typography */}
            <svg
              width="1920"
              height="1080"
              viewBox="0 0 1920 1080"
              style={{ position: 'absolute', inset: 0, overflow: 'visible' }}
            >
              <defs>
                <linearGradient id="heroGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
                  <stop offset="50%" stopColor="#bae6fd" stopOpacity="0.88" />
                  <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0.72" />
                </linearGradient>
                <path id="arch1" d="M 480 420 Q 940 245 1410 340" />
                <path id="arch2" d="M 495 505 Q 955 330 1425 425" />
              </defs>

              {/* Glowing Connector Arcs */}
              {arcs.map((d, idx) => {
                const dashLen = 1400;
                const delay = idx * 0.04;
                const localP = Math.max(0, Math.min(1, (arcProgress - delay) / (1 - delay)));
                const pulse = 0.45 + 0.25 * Math.sin(f * 0.08 + idx);
                return (
                  <g key={idx}>
                    <path
                      d={d}
                      fill="none"
                      stroke={arcColor}
                      strokeWidth={6}
                      strokeOpacity={0.18 * localP}
                      strokeDasharray={dashLen}
                      strokeDashoffset={dashLen * (1 - localP)}
                    />
                    <path
                      d={d}
                      fill="none"
                      stroke="#bae6fd"
                      strokeWidth={2}
                      strokeOpacity={pulse * localP}
                      strokeDasharray={dashLen}
                      strokeDashoffset={dashLen * (1 - localP)}
                    />
                  </g>
                );
              })}

              {/* Curved Hero Typography: ANYWHERE / WHENEVER */}
              <g
                opacity={heroProgress * 0.88}
                transform={`translate(0, ${(1 - heroProgress) * 24})`}
              >
                <text
                  fill="url(#heroGrad)"
                  fontFamily={FONT}
                  fontSize={72}
                  fontWeight={800}
                  letterSpacing={18}
                  textAnchor="middle"
                >
                  <textPath href="#arch1" startOffset="50%">
                    {heroLine1}
                  </textPath>
                </text>
                <text
                  fill="url(#heroGrad)"
                  fontFamily={FONT}
                  fontSize={72}
                  fontWeight={800}
                  letterSpacing={18}
                  textAnchor="middle"
                >
                  <textPath href="#arch2" startOffset="50%">
                    {heroLine2}
                  </textPath>
                </text>
              </g>

              {/* Animated L-Shaped HUD Connector Lines to Community Cards */}
              {nodes.map((n) => {
                const cardAppear = seg(f, n.appearFrame, n.appearFrame + 16, 0, 1, easeOutExpo);
                if (cardAppear <= 0.01) return null;
                const d = `M ${n.pinX} ${n.pinY} L ${n.elbowX} ${n.elbowY} L ${n.cardX + 120} ${n.cardY + 60}`;
                return (
                  <path
                    key={`line-${n.id}`}
                    d={d}
                    fill="none"
                    stroke={arcColor}
                    strokeWidth={2.2}
                    strokeOpacity={0.85 * cardAppear}
                    strokeDasharray={500}
                    strokeDashoffset={500 * (1 - cardAppear)}
                  />
                );
              })}
            </svg>

            {/* Pulsing Pin Markers + Country Pills + Glassmorphic Community Cards */}
            {nodes.map((n, idx) => {
              const pinP = seg(f, 20 + idx * 4, 34 + idx * 4, 0, 1, easeOutExpo);
              const cardSpring = spring({
                frame: Math.max(0, f - n.appearFrame),
                fps,
                config: { damping: 14, stiffness: 130 },
              });
              const count = Math.round(
                interpolate(f, [n.appearFrame, n.typeEnd + 10], [n.walkersBase, n.walkersEnd], clamp)
              );
              const quoteChars = Math.floor(seg(f, n.typeStart, n.typeEnd, 0, n.quote.length, Easing.linear));
              const showCaret = f >= n.typeStart && f <= n.typeEnd + 6 && Math.floor(f / 5) % 2 === 0;
              const ringPulse = ((f * 0.04 + idx * 0.25) % 1);

              return (
                <React.Fragment key={n.id}>
                  {/* Glowing Map Node Pin + Flag Pill */}
                  <div
                    style={{
                      position: 'absolute',
                      left: n.pinX,
                      top: n.pinY,
                      opacity: pinP,
                      transform: `scale(${pinP})`,
                    }}
                  >
                    {/* Expanding Radar Pulse */}
                    <div
                      style={{
                        position: 'absolute',
                        left: -18,
                        top: -18,
                        width: 36,
                        height: 36,
                        borderRadius: '50%',
                        border: `2px solid ${arcColor}`,
                        opacity: 1 - ringPulse,
                        transform: `scale(${0.6 + ringPulse * 1.4})`,
                      }}
                    />
                    {/* Glowing Cyan Core Dot */}
                    <div
                      style={{
                        position: 'absolute',
                        left: -8,
                        top: -8,
                        width: 16,
                        height: 16,
                        borderRadius: '50%',
                        backgroundColor: '#e0f2fe',
                        boxShadow: `0 0 22px 6px ${arcColor}`,
                      }}
                    />
                    {/* Country Flag & Live Counter Pill */}
                    <div
                      style={{
                        position: 'absolute',
                        left: 16,
                        top: -26,
                        backgroundColor: 'rgba(15, 23, 42, 0.88)',
                        border: '1px solid rgba(148, 163, 184, 0.35)',
                        borderRadius: 999,
                        padding: '6px 14px 6px 8px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 9,
                        boxShadow: '0 8px 24px rgba(0,0,0,0.6)',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      <div
                        style={{
                          width: 24,
                          height: 24,
                          borderRadius: '50%',
                          backgroundColor: '#1e293b',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 15,
                        }}
                      >
                        {n.flag}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
                        <span style={{ fontSize: 12, fontWeight: 700, color: '#ffffff' }}>{n.country}</span>
                        <span style={{ fontSize: 11, color: '#94a3b8' }}>{count}k Walkers</span>
                      </div>
                    </div>
                  </div>

                  {/* Glassmorphic Community Callout Card */}
                  {cardSpring > 0.01 && (
                    <div
                      style={{
                        position: 'absolute',
                        left: n.cardX,
                        top: n.cardY,
                        width: 270,
                        backgroundColor: 'rgba(12, 18, 32, 0.92)',
                        border: `1.5px solid rgba(56, 189, 248, 0.55)`,
                        borderRadius: 14,
                        padding: 12,
                        boxShadow: '0 18px 46px rgba(0,0,0,0.75), 0 0 24px rgba(56,189,248,0.18)',
                        opacity: cardSpring,
                        transform: `scale(${0.84 + cardSpring * 0.16})`,
                        transformOrigin: 'left center',
                        display: 'flex',
                        gap: 11,
                        zIndex: 25,
                      }}
                    >
                      {/* Real Concert / Crowd Thumbnail */}
                      <div
                        style={{
                          width: 82,
                          height: 92,
                          borderRadius: 9,
                          overflow: 'hidden',
                          flexShrink: 0,
                          border: '1px solid rgba(255,255,255,0.14)',
                        }}
                      >
                        <Img src={n.photo} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </div>

                      {/* Card Details */}
                      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, color: '#fff' }}>
                            <span>{n.country}</span>
                            <span>{n.flag}</span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 2, fontSize: 10, color: '#94a3b8' }}>
                            <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#22c55e' }} />
                            <span>{n.online}</span>
                          </div>

                          {/* Stacked Mini Avatars */}
                          <div style={{ display: 'flex', alignItems: 'center', marginTop: 6 }}>
                            {MINI_AVATARS.map((av, aIdx) => (
                              <div
                                key={aIdx}
                                style={{
                                  width: 18,
                                  height: 18,
                                  borderRadius: '50%',
                                  overflow: 'hidden',
                                  border: '1.5px solid #0f172a',
                                  marginLeft: aIdx === 0 ? 0 : -6,
                                }}
                              >
                                <Img src={av} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                              </div>
                            ))}
                            <span
                              style={{
                                marginLeft: 4,
                                fontSize: 9,
                                fontWeight: 700,
                                color: '#e2e8f0',
                                backgroundColor: '#1e293b',
                                padding: '2px 5px',
                                borderRadius: 999,
                              }}
                            >
                              {n.extraCount}
                            </span>
                          </div>
                        </div>

                        {/* Typed Quote */}
                        <div style={{ marginTop: 6, fontSize: 11.5, color: '#e2e8f0', fontWeight: 500, minHeight: 16 }}>
                          — {n.quote.slice(0, quoteChars)}
                          {showCaret && <span style={{ color: '#38bdf8' }}>|</span>}
                        </div>

                        <div style={{ textAlign: 'right', fontSize: 10, color: '#38bdf8', fontWeight: 600 }}>
                          View Community ›
                        </div>
                      </div>
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
}
