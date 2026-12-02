import React from 'react';
import { z } from 'zod';
import { AbsoluteFill, Img, useCurrentFrame, interpolate, Easing } from 'remotion';

export const schema = z.object({
  searchQuery: z.string().describe('Search Typing Text').default('At least we are'),
  topChatName: z.string().describe('Highlighted Chat Name').default('TOGETHER!!'),
  accentColor: z.string().describe('WhatsApp Emerald Accent').default('#25d366'),
  backgroundColor: z.string().describe('WhatsApp Background').default('#111b21'),
  subzAvatarUrl: z
    .string()
    .describe('Pop-out Subz Avatar URL')
    .default('https://images.pexels.com/photos/28181734/pexels-photo-28181734.jpeg?auto=compress&cs=tinysrgb&w=1080&h=1080&fit=crop'),
  groupAvatarUrl: z
    .string()
    .describe('Group Chat Photo URL')
    .default('https://images.pexels.com/photos/426976/pexels-photo-426976.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'),
  walker1AvatarUrl: z
    .string()
    .describe('Walker 1 Avatar URL')
    .default('https://images.pexels.com/photos/2416871/pexels-photo-2416871.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'),
  walker2AvatarUrl: z
    .string()
    .describe('Walker 2 Avatar URL')
    .default('https://images.pexels.com/photos/33342192/pexels-photo-33342192.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'),
  walker3AvatarUrl: z
    .string()
    .describe('Walker 3 Avatar URL')
    .default('https://images.pexels.com/photos/2247678/pexels-photo-2247678.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'),
  speed: z.number().min(0.5).max(2).step(0.1).describe('Animation Speed').default(1.0),
});

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const easeOutExpo = Easing.bezier(0.16, 1, 0.3, 1);
const easeInOutCubic = Easing.bezier(0.65, 0, 0.35, 1);

const seg = (f, a, b, from = 0, to = 1, easing = easeOutExpo) =>
  interpolate(f, [a, b], [from, to], { ...clamp, easing });

const FONT = "'Segoe UI', 'Inter', 'Roboto', Arial, sans-serif";

export default function Scene2WhatsApp(props) {
  const {
    searchQuery,
    topChatName,
    accentColor,
    backgroundColor,
    subzAvatarUrl,
    groupAvatarUrl,
    walker1AvatarUrl,
    walker2AvatarUrl,
    walker3AvatarUrl,
    speed,
  } = { ...schema.parse({}), ...props };

  const rawFrame = useCurrentFrame();
  const f = rawFrame * speed;

  // ── Phase Timing (86 frames ~ 2.87s) ──
  // 0..16: Slide in smoothly over Calendar
  // 16..50: Zoom into Search bar & type "At least we are"
  // 48..66: Pan slightly down to "TOGETHER!!" row
  // 66..86: Subz avatar pops out & WhatsApp shrinks into rounded Meet tile
  const slideIn = seg(f, 0, 16, 0, 1, easeOutExpo);
  const bgFadeIn = seg(f, 2, 14, 0, 1, Easing.linear);

  const zoomSearch = seg(f, 16, 42, 0, 1, easeInOutCubic);
  const panChatRow = seg(f, 46, 62, 0, 1, easeInOutCubic);
  const morphCard = seg(f, 66, 84, 0, 1, easeInOutCubic);
  const exitFade = seg(f, 80, 86, 1, 0, Easing.linear);

  const searchChars = Math.floor(seg(f, 20, 48, 0, searchQuery.length, Easing.linear));
  const showSearchCaret = f >= 19 && f < 56 && Math.floor(f / 5) % 2 === 0;

  const chatNameChars = Math.floor(seg(f, 50, 64, 4, topChatName.length, Easing.linear));
  const showChatCaret = f >= 50 && f < 66 && Math.floor(f / 5) % 2 === 0;

  const avatarPop = seg(f, 64, 76, 0, 1, easeOutExpo);

  // Camera zoom & pan inside the 1920x1080 frame before collapsing to card
  const innerScale = 1 + zoomSearch * 0.92 - panChatRow * 0.08;
  const innerTx = (1 - slideIn) * -580 + zoomSearch * 440;
  const innerTy = zoomSearch * 210 - panChatRow * 145;

  // Collapse WhatsApp UI into centered rounded-square card at end
  const cardScale = 1 - morphCard * 0.78;
  const cardRadius = morphCard * 140;

  const chats = [
    {
      name: f >= 50 ? topChatName.slice(0, chatNameChars) : 'TOGE',
      typing: showChatCaret,
      msg: "You: I know I'm not alone",
      time: '11:55',
      avatar: groupAvatarUrl,
      readTick: true,
      muted: false,
      active: true,
    },
    {
      name: 'WALKER 1',
      typing: false,
      msg: "I know I'm not alone",
      time: '11:16',
      avatar: walker1AvatarUrl,
      readTick: true,
      muted: true,
      active: false,
    },
    {
      name: 'WALKER 2',
      typing: false,
      msg: "I know I'm not alone",
      time: 'Yesterday',
      avatar: walker2AvatarUrl,
      readTick: false,
      muted: false,
      active: false,
    },
    {
      name: 'WALKER 3',
      typing: false,
      msg: "I know I'm not alone",
      time: 'Yesterday',
      avatar: walker3AvatarUrl,
      readTick: false,
      muted: false,
      active: false,
    },
  ];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: morphCard > 0.05 ? `rgba(32, 33, 36, ${bgFadeIn})` : `rgba(11, 20, 26, ${bgFadeIn * 0.85})`,
        overflow: 'hidden',
        fontFamily: FONT,
        opacity: exitFade,
      }}
    >
      {/* Meet Tile Backdrop appearing as WhatsApp shrinks */}
      {morphCard > 0.05 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: '#202124',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: morphCard,
          }}
        >
          <div
            style={{
              width: 560,
              height: 680,
              borderRadius: 24,
              backgroundColor: '#3c4043',
              boxShadow: '0 24px 60px rgba(0,0,0,0.45)',
              position: 'relative',
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: 28,
                bottom: 24,
                fontSize: 28,
                fontWeight: 500,
                color: '#fff',
              }}
            >
              Subz Motion
            </div>
          </div>
        </div>
      )}

      {/* WhatsApp Container (morphs into rounded square tile) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `scale(${cardScale})`,
          borderRadius: cardRadius,
          overflow: 'hidden',
          boxShadow: morphCard > 0.05 ? '0 30px 90px rgba(0,0,0,0.65)' : 'none',
        }}
      >
        <div
          style={{
            width: 1920,
            height: 1080,
            backgroundColor,
            display: 'flex',
            transform: `translate(${innerTx}px, ${innerTy}px) scale(${innerScale})`,
            transformOrigin: '360px 270px',
            opacity: slideIn,
          }}
        >
          {/* Left Icon Rail */}
          <div
            style={{
              width: 74,
              backgroundColor: '#202c33',
              borderRight: '1px solid #2a3942',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '20px 0',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  backgroundColor: '#2a3942',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                }}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="#e9edef">
                  <path d="M20 2H4a2 2 0 0 0-2 2v18l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2z" />
                </svg>
                <div
                  style={{
                    position: 'absolute',
                    top: -4,
                    right: -6,
                    backgroundColor: accentColor,
                    color: '#111b21',
                    fontSize: 11,
                    fontWeight: 800,
                    padding: '1px 5px',
                    borderRadius: 999,
                  }}
                >
                  31
                </div>
              </div>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#aebac1" strokeWidth="2">
                <circle cx="12" cy="12" r="9" strokeDasharray="16 6" />
              </svg>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#aebac1" strokeWidth="2">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              </svg>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
              <div style={{ width: 38, height: 38, borderRadius: '50%', overflow: 'hidden', border: '2px solid #2a3942' }}>
                <Img src={subzAvatarUrl} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 15%' }} />
              </div>
            </div>
          </div>

          {/* Left Chats List Column */}
          <div
            style={{
              width: 700,
              backgroundColor,
              borderRight: '1px solid #222e35',
              display: 'flex',
              flexDirection: 'column',
              padding: '24px 26px',
            }}
          >
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 }}>
              <span style={{ fontSize: 38, fontWeight: 700, color: '#e9edef', letterSpacing: -0.4 }}>Chats</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    backgroundColor: accentColor,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#0b141a',
                    fontWeight: 800,
                    fontSize: 20,
                  }}
                >
                  +
                </div>
                <span style={{ fontSize: 24, color: '#aebac1' }}>⋮</span>
              </div>
            </div>

            {/* Glowing Green Search Bar */}
            <div
              style={{
                height: 64,
                borderRadius: 999,
                backgroundColor: '#202c33',
                border: `2.5px solid ${accentColor}`,
                boxShadow: `0 0 28px rgba(37, 211, 102, 0.24)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0 24px',
                marginBottom: 20,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#aebac1" strokeWidth="2.2">
                  <circle cx="11" cy="11" r="7" />
                  <path d="M21 21l-4.3-4.3" />
                </svg>
                <span style={{ fontSize: 24, color: '#e9edef', fontWeight: 400 }}>
                  {searchQuery.slice(0, searchChars)}
                  {showSearchCaret && (
                    <span
                      style={{
                        display: 'inline-block',
                        width: 2.5,
                        height: 26,
                        backgroundColor: '#e9edef',
                        marginLeft: 3,
                        verticalAlign: 'middle',
                      }}
                    />
                  )}
                </span>
              </div>
              <span style={{ fontSize: 22, color: '#8696a0' }}>×</span>
            </div>

            {/* Filter Chips */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 22 }}>
              <div
                style={{
                  padding: '8px 20px',
                  borderRadius: 999,
                  backgroundColor: '#0a332c',
                  color: accentColor,
                  fontSize: 18,
                  fontWeight: 600,
                }}
              >
                All
              </div>
              {['Unread 31', 'Favourites 2', 'Groups'].map((chip) => (
                <div
                  key={chip}
                  style={{
                    padding: '8px 20px',
                    borderRadius: 999,
                    backgroundColor: '#202c33',
                    color: '#aebac1',
                    fontSize: 18,
                    fontWeight: 500,
                  }}
                >
                  {chip}
                </div>
              ))}
            </div>

            {/* Chat Rows */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {chats.map((chat, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 18,
                    padding: '16px 14px',
                    borderRadius: 16,
                    backgroundColor: chat.active ? '#202c33' : 'transparent',
                    borderBottom: '1px solid rgba(134, 150, 160, 0.12)',
                  }}
                >
                  <div
                    style={{
                      width: 68,
                      height: 68,
                      borderRadius: '50%',
                      overflow: 'hidden',
                      flexShrink: 0,
                      border: '1px solid rgba(255,255,255,0.1)',
                    }}
                  >
                    <Img src={chat.avatar} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                      <span style={{ fontSize: 24, fontWeight: 500, color: '#e9edef', letterSpacing: 0.2 }}>
                        {chat.name}
                        {chat.typing && (
                          <span
                            style={{
                              display: 'inline-block',
                              width: 2.5,
                              height: 22,
                              backgroundColor: '#e9edef',
                              marginLeft: 2,
                              verticalAlign: 'middle',
                            }}
                          />
                        )}
                      </span>
                      <span style={{ fontSize: 15, color: '#8696a0' }}>{chat.time}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 19, color: '#8696a0' }}>
                        <span style={{ color: chat.readTick ? '#53bdeb' : '#8696a0', fontWeight: 700, fontSize: 16 }}>
                          ✓✓
                        </span>
                        <span>{chat.msg}</span>
                      </div>
                      {chat.muted && <span style={{ fontSize: 16, color: '#8696a0' }}>🔇</span>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Chat Thread Area */}
          <div style={{ flex: 1, backgroundColor: '#0b141a', display: 'flex', flexDirection: 'column' }}>
            <div
              style={{
                height: 82,
                backgroundColor: '#202c33',
                padding: '0 28px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderBottom: '1px solid #222e35',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ width: 50, height: 50, borderRadius: '50%', overflow: 'hidden' }}>
                  <Img src={groupAvatarUrl} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <div>
                  <div style={{ fontSize: 21, fontWeight: 600, color: '#e9edef' }}>TOGETHER!!!</div>
                  <div style={{ fontSize: 14, color: '#8696a0' }}>last seen Monday at 12:07</div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 24, color: '#aebac1', fontSize: 20 }}>
                <span>📹</span>
                <span>🔍</span>
                <span>⋮</span>
              </div>
            </div>

            <div
              style={{
                flex: 1,
                padding: '40px 60px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                gap: 18,
                backgroundImage: 'radial-gradient(circle at 50% 40%, rgba(37,211,102,0.06) 0%, transparent 65%)',
              }}
            >
              {[
                { text: 'If this night is not forever', out: false, time: '11:52' },
                { text: 'At least we are together', out: true, time: '11:54' },
                { text: "I know I'm not alone", out: true, time: '11:55' },
              ].map((m, i) => (
                <div
                  key={i}
                  style={{
                    alignSelf: m.out ? 'flex-end' : 'flex-start',
                    backgroundColor: m.out ? '#005c4b' : '#202c33',
                    color: '#e9edef',
                    padding: '14px 22px',
                    borderRadius: 14,
                    fontSize: 22,
                    maxWidth: 520,
                    boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                  }}
                >
                  <div>{m.text}</div>
                  <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.65)', textAlign: 'right', marginTop: 4 }}>
                    {m.time} {m.out ? '✓✓' : ''}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Popping Center Subz Avatar Overlay during Morph */}
      {avatarPop > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: 240,
            height: 240,
            marginLeft: -120,
            marginTop: -120,
            borderRadius: '50%',
            overflow: 'hidden',
            transform: `scale(${0.2 + avatarPop * 0.8})`,
            opacity: avatarPop,
            boxShadow: '0 0 50px rgba(220, 38, 38, 0.55), 0 18px 40px rgba(0,0,0,0.7)',
            border: '3px solid rgba(255,255,255,0.2)',
          }}
        >
          <Img src={subzAvatarUrl} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>
      )}
    </AbsoluteFill>
  );
}
