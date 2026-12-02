import React from 'react';
import { z } from 'zod';
import { AbsoluteFill, useCurrentFrame, interpolate, Easing } from 'remotion';

export const schema = z.object({
  popupTitle: z.string().describe('Popup Event Title').default('IF THIS...'),
  event1Title: z.string().describe('First Event Text').default('Night is Not'),
  event2Title: z.string().describe('Second Event Text').default('FOREVER'),
  ownerName: z.string().describe('Calendar Owner').default('Subhan Fadarma Rahman'),
  dateLabel: z.string().describe('Date Header').default('November 14, 2026'),
  event1Color: z.string().describe('First Event Color').default('#e07f78'),
  event2Color: z.string().describe('Second Event Color').default('#ecc75a'),
  accentStripe: z.string().describe('Left Stripe Color').default('#4fc3f7'),
  backgroundColor: z.string().describe('Calendar Background').default('#131314'),
  speed: z.number().min(0.5).max(2).step(0.1).describe('Animation Speed').default(1.0),
});

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const easeOutExpo = Easing.bezier(0.16, 1, 0.3, 1);
const easeInOutCubic = Easing.bezier(0.65, 0, 0.35, 1);

const seg = (f, a, b, from = 0, to = 1, easing = easeOutExpo) =>
  interpolate(f, [a, b], [from, to], { ...clamp, easing });

const FONT = "'Google Sans', 'Roboto', 'Inter', 'Segoe UI', Arial, sans-serif";

const MINI_DAYS = [
  [1, 2, 3, 4, 5, 6, 7],
  [8, 9, 10, 11, 12, 13, 14],
  [15, 16, 17, 18, 19, 20, 21],
  [22, 23, 24, 25, 26, 27, 28],
  [29, 30, 1, 2, 3, 4, 5],
];

const HOURS = ['10 AM', '11 AM', '12 PM', '1 PM', '2 PM', '3 PM', '4 PM', '5 PM', '6 PM', '7 PM', '8 PM'];

export default function Scene1Calendar(props) {
  const {
    popupTitle,
    event1Title,
    event2Title,
    ownerName,
    dateLabel,
    event1Color,
    event2Color,
    accentStripe,
    backgroundColor,
    speed,
  } = { ...schema.parse({}), ...props };

  const rawFrame = useCurrentFrame();
  const f = rawFrame * speed;

  // ── Typing Progress ──
  const popupChars = Math.floor(seg(f, 0, 24, 2, popupTitle.length, Easing.linear));
  const showPopupCaret = f < 28 && Math.floor(f / 6) % 2 === 0;

  const ev1Chars = Math.floor(seg(f, 30, 56, 0, event1Title.length, Easing.linear));
  const showEv1Caret = f >= 29 && f < 62 && Math.floor(f / 6) % 2 === 0;

  const ev2Chars = Math.floor(seg(f, 62, 82, 0, event2Title.length, Easing.linear));
  const showEv2Caret = f >= 61 && f < 88 && Math.floor(f / 6) % 2 === 0;

  // ── Popup Entrance & Exit ──
  const popupIn = seg(f, 0, 10, 0, 1);
  const popupOut = seg(f, 25, 36, 0, 1, easeInOutCubic);
  const popupOpacity = popupIn * (1 - popupOut);
  const popupScale = 0.94 + popupIn * 0.06 - popupOut * 0.08;
  const popupBlur = (1 - popupIn) * 8 + popupOut * 10;

  // ── Camera Choreography (1920x1080) ──
  // Phase A (0..26): Tightly framed around center-right popup & pink block
  // Phase B (26..60): Zoom & pan into Coral event block ("Night is Not")
  // Phase C (60..84): Pan downward into Gold event block ("FOREVER")
  // Phase D (84..106): Zoom out & slide smoothly right to dock next to WhatsApp
  const pZoomToEv1 = seg(f, 22, 46, 0, 1, easeInOutCubic);
  const pPanToEv2 = seg(f, 58, 78, 0, 1, easeInOutCubic);
  const pExitDock = seg(f, 84, 106, 0, 1, easeInOutCubic);

  // Focus point around Coral event block: (x ~ 580, y ~ 415) on 1920x1080 grid
  // Start slightly zoomed in (1.28x), push to 2.15x on Event 1, pan down 180px to Event 2, then zoom out to 0.64x & slide right
  const camScale =
    1.28 +
    pZoomToEv1 * 0.87 -
    pPanToEv2 * 0.12 -
    pExitDock * 1.38;

  const camX =
    -110 +
    pZoomToEv1 * 290 -
    pExitDock * -440;

  const camY =
    -30 +
    pZoomToEv1 * 80 -
    pPanToEv2 * 265 +
    pExitDock * 165;

  const camRot = -pExitDock * 1.4;
  const floatX = Math.sin(f * 0.09) * 4 * (1 - pExitDock);
  const floatY = Math.cos(f * 0.07) * 3 * (1 - pExitDock);
  const entryBlur = seg(f, 0, 6, 6, 0, Easing.linear);
  const exitOpacity = seg(f, 96, 106, 1, 0, Easing.linear);

  const HOUR_H = 114;
  // 10 AM = top 0; 12:45 PM = 2.75 * HOUR_H = 313.5; duration 1.5h = 171px
  const ev1Top = 2.75 * HOUR_H;
  const ev1H = 1.5 * HOUR_H;
  const ev2Top = 4.25 * HOUR_H;
  const ev2H = 1.5 * HOUR_H;
  const nowTop = 2.52 * HOUR_H;

  return (
    <AbsoluteFill style={{ backgroundColor, overflow: 'hidden', fontFamily: FONT }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: exitOpacity,
          filter: entryBlur > 0.1 ? `blur(${entryBlur}px)` : 'none',
          transform: `translate(${camX + floatX}px, ${camY + floatY}px) scale(${camScale}) rotate(${camRot}deg)`,
          transformOrigin: '50% 45%',
        }}
      >
        {/* Chrome Browser / Calendar App Frame */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: 1920,
            height: 1080,
            backgroundColor: '#1b1b1f',
            display: 'flex',
            flexDirection: 'column',
            borderRadius: pExitDock > 0.05 ? 24 * pExitDock : 0,
            overflow: 'hidden',
            boxShadow: pExitDock > 0.05 ? '0 30px 90px rgba(0,0,0,0.85)' : 'none',
            border: pExitDock > 0.05 ? '1px solid rgba(255,255,255,0.12)' : 'none',
          }}
        >
          {/* Top Calendar Navigation Bar */}
          <div
            style={{
              height: 68,
              padding: '0 24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: '1px solid #2e3035',
              backgroundColor: '#1b1b1f',
              color: '#e3e3e3',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              {/* Hamburger */}
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#c4c7c5" strokeWidth="2">
                <path d="M3 6h18M3 12h18M3 18h18" />
              </svg>
              {/* Google Calendar Logo */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 7,
                    background: '#fff',
                    border: '3px solid #4285f4',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#1a73e8',
                    fontWeight: 700,
                    fontSize: 16,
                  }}
                >
                  14
                </div>
                <span style={{ fontSize: 22, fontWeight: 400, color: '#e3e3e3' }}>Calendar</span>
              </div>
              <div
                style={{
                  marginLeft: 28,
                  padding: '8px 20px',
                  borderRadius: 999,
                  border: '1px solid #5f6368',
                  fontSize: 15,
                  fontWeight: 500,
                }}
              >
                Today
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, color: '#c4c7c5', fontSize: 18 }}>
                <span>‹</span>
                <span>›</span>
              </div>
              <span style={{ fontSize: 22, fontWeight: 400, color: '#e3e3e3' }}>{dateLabel}</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 22, color: '#c4c7c5' }}>
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="7" />
                <path d="M21 21l-4.3-4.3" />
              </svg>
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="9" />
                <path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7v.5" />
                <circle cx="12" cy="17" r="0.6" fill="currentColor" />
              </svg>
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="3" />
                <path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1" />
              </svg>
              <div
                style={{
                  padding: '7px 16px',
                  borderRadius: 999,
                  border: '1px solid #5f6368',
                  fontSize: 14,
                  color: '#e3e3e3',
                }}
              >
                Day ▾
              </div>
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  background: '#8c2d19',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 600,
                  fontSize: 15,
                }}
              >
                S
              </div>
            </div>
          </div>

          {/* Main Body: Sidebar + Day Schedule */}
          <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
            {/* Left Sidebar */}
            <div
              style={{
                width: 265,
                backgroundColor: '#1b1b1f',
                padding: '18px 18px',
                display: 'flex',
                flexDirection: 'column',
                gap: 22,
                color: '#e3e3e3',
                borderRight: '1px solid #2e3035',
              }}
            >
              {/* + Create Button */}
              <div
                style={{
                  width: 136,
                  height: 52,
                  borderRadius: 16,
                  backgroundColor: '#33353a',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 10,
                  fontSize: 15,
                  fontWeight: 500,
                }}
              >
                <span style={{ fontSize: 24, color: '#a8c7fa', lineHeight: 1 }}>+</span>
                <span>Create</span>
                <span style={{ fontSize: 11, color: '#9aa0a6' }}>▾</span>
              </div>

              {/* Mini Month Grid */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, fontWeight: 500, marginBottom: 10, padding: '0 4px' }}>
                  <span>November 2026</span>
                  <span style={{ color: '#9aa0a6' }}>‹  ›</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', textAlign: 'center', fontSize: 11, color: '#9aa0a6', rowGap: 7 }}>
                  {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                    <div key={i} style={{ fontWeight: 600 }}>{d}</div>
                  ))}
                  {MINI_DAYS.flat().map((d, idx) => {
                    const is14 = d === 14;
                    const muted = idx > 29;
                    return (
                      <div
                        key={idx}
                        style={{
                          width: 24,
                          height: 24,
                          margin: '0 auto',
                          borderRadius: '50%',
                          backgroundColor: is14 ? '#a8c7fa' : 'transparent',
                          color: is14 ? '#062e6f' : muted ? '#5f6368' : '#e3e3e3',
                          fontWeight: is14 ? 700 : 400,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {d}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Search for people */}
              <div
                style={{
                  backgroundColor: '#2b2d31',
                  borderRadius: 10,
                  padding: '10px 14px',
                  fontSize: 13,
                  color: '#9aa0a6',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <span>👥</span>
                <span>Search for people</span>
              </div>

              <div style={{ fontSize: 13, color: '#c4c7c5', display: 'flex', justifyContent: 'space-between' }}>
                <span>Booking pages</span>
                <span>+</span>
              </div>

              {/* My calendars */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13, color: '#c4c7c5' }}>
                <div style={{ fontWeight: 500, color: '#e3e3e3' }}>My calendars</div>
                {[
                  { label: ownerName, col: '#8ab4f8' },
                  { label: 'Birthdays', col: '#5bb974' },
                  { label: 'Tasks', col: '#a8c7fa' },
                ].map((c, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div
                      style={{
                        width: 15,
                        height: 15,
                        borderRadius: 3,
                        backgroundColor: c.col,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#131314',
                        fontSize: 11,
                        fontWeight: 900,
                      }}
                    >
                      ✓
                    </div>
                    <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Day Schedule Column */}
            <div style={{ flex: 1, backgroundColor, position: 'relative', display: 'flex', flexDirection: 'column' }}>
              {/* Day Header (SAT 14) */}
              <div
                style={{
                  height: 92,
                  borderBottom: '1px solid #2e3035',
                  display: 'flex',
                  alignItems: 'flex-end',
                  padding: '0 0 12px 18px',
                }}
              >
                <div style={{ width: 68, fontSize: 11, color: '#9aa0a6', paddingBottom: 2 }}>GMT+7</div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginLeft: 18 }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: '#a8c7fa', letterSpacing: 1 }}>SAT</span>
                  <div
                    style={{
                      width: 46,
                      height: 46,
                      borderRadius: '50%',
                      backgroundColor: '#a8c7fa',
                      color: '#062e6f',
                      fontSize: 24,
                      fontWeight: 500,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginTop: 4,
                    }}
                  >
                    14
                  </div>
                </div>
              </div>

              {/* Scrollable-look Grid Body */}
              <div style={{ position: 'relative', flex: 1 }}>
                {HOURS.map((hr, idx) => (
                  <div
                    key={hr}
                    style={{
                      position: 'absolute',
                      left: 0,
                      right: 0,
                      top: idx * HOUR_H,
                      height: HOUR_H,
                      display: 'flex',
                    }}
                  >
                    <div
                      style={{
                        width: 78,
                        textAlign: 'right',
                        paddingRight: 12,
                        fontSize: 12,
                        color: '#9aa0a6',
                        transform: 'translateY(-8px)',
                      }}
                    >
                      {idx > 0 ? hr : ''}
                    </div>
                    <div
                      style={{
                        flex: 1,
                        borderTop: '1px solid #2e3035',
                        borderLeft: '1px solid #2e3035',
                      }}
                    />
                  </div>
                ))}

                {/* Current Time Red Indicator */}
                <div
                  style={{
                    position: 'absolute',
                    left: 72,
                    right: 24,
                    top: nowTop,
                    display: 'flex',
                    alignItems: 'center',
                    zIndex: 5,
                  }}
                >
                  <div
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: '50%',
                      backgroundColor: '#ea4335',
                      boxShadow: '0 0 12px rgba(234,67,53,0.75)',
                      marginLeft: -1,
                    }}
                  />
                  <div style={{ flex: 1, height: 2.5, backgroundColor: '#ea4335' }} />
                </div>

                {/* Event 1: Pink/Coral Block ("Night is Not", 12:45 - 2:15pm) */}
                <div
                  style={{
                    position: 'absolute',
                    left: 84,
                    width: 820,
                    top: ev1Top,
                    height: ev1H - 4,
                    backgroundColor: event1Color,
                    borderRadius: 8,
                    overflow: 'hidden',
                    display: 'flex',
                    boxShadow: '0 6px 20px rgba(0,0,0,0.35)',
                  }}
                >
                  <div style={{ width: 9, backgroundColor: accentStripe }} />
                  <div style={{ padding: '14px 20px', color: '#111315', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 4 }}>
                    {ev1Chars > 0 && (
                      <div style={{ fontSize: 32, fontWeight: 500, letterSpacing: -0.3, lineHeight: 1.15 }}>
                        {event1Title.slice(0, ev1Chars)}
                        {showEv1Caret && <span style={{ display: 'inline-block', width: 2.5, height: 30, backgroundColor: '#111315', marginLeft: 3, verticalAlign: 'middle' }} />}
                      </div>
                    )}
                    <div style={{ fontSize: 22, fontWeight: 500, opacity: 0.9 }}>12:45 – 2:15pm</div>
                  </div>
                </div>

                {/* Event 2: Gold/Amber Block ("FOREVER", 2:15 - 3:45pm) */}
                <div
                  style={{
                    position: 'absolute',
                    left: 84,
                    width: 820,
                    top: ev2Top,
                    height: ev2H - 4,
                    backgroundColor: event2Color,
                    borderRadius: 8,
                    overflow: 'hidden',
                    display: 'flex',
                    boxShadow: '0 6px 20px rgba(0,0,0,0.35)',
                  }}
                >
                  <div style={{ width: 9, backgroundColor: accentStripe }} />
                  <div style={{ padding: '14px 20px', color: '#111315', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 4 }}>
                    <div style={{ fontSize: 32, fontWeight: 600, letterSpacing: 0.4, lineHeight: 1.15, minHeight: 36 }}>
                      {event2Title.slice(0, ev2Chars)}
                      {showEv2Caret && <span style={{ display: 'inline-block', width: 2.5, height: 30, backgroundColor: '#111315', marginLeft: 3, verticalAlign: 'middle' }} />}
                    </div>
                    <div style={{ fontSize: 22, fontWeight: 500, opacity: 0.9 }}>2:15 – 3:45pm</div>
                  </div>
                </div>

                {/* Floating Event Detail Popup ("IF THIS...") */}
                {popupOpacity > 0.01 && (
                  <div
                    style={{
                      position: 'absolute',
                      left: 410,
                      top: 195,
                      width: 610,
                      backgroundColor: '#202124',
                      borderRadius: 28,
                      padding: '28px 34px 32px',
                      boxShadow: '0 32px 90px rgba(0,0,0,0.82), 0 0 0 1px rgba(255,255,255,0.08)',
                      color: '#e8eaed',
                      opacity: popupOpacity,
                      transform: `scale(${popupScale})`,
                      filter: popupBlur > 0.1 ? `blur(${popupBlur}px)` : 'none',
                      zIndex: 20,
                    }}
                  >
                    {/* Top Action Icons */}
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 20, color: '#9aa0a6', marginBottom: 14 }}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                        <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                      </svg>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                        <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" />
                      </svg>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                        <rect x="3" y="5" width="18" height="14" rx="2" />
                        <path d="M3 7l9 6 9-6" />
                      </svg>
                      <span style={{ fontSize: 20, lineHeight: '20px' }}>⋮</span>
                      <span style={{ fontSize: 22, lineHeight: '20px' }}>×</span>
                    </div>

                    {/* Event Title Typing */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                      <div style={{ width: 20, height: 20, borderRadius: 5, backgroundColor: event1Color, flexShrink: 0 }} />
                      <div style={{ fontSize: 40, fontWeight: 500, letterSpacing: -0.3, color: '#f1f3f4' }}>
                        {popupTitle.slice(0, popupChars)}
                        {showPopupCaret && (
                          <span
                            style={{
                              display: 'inline-block',
                              width: 3,
                              height: 36,
                              backgroundColor: '#f1f3f4',
                              marginLeft: 4,
                              verticalAlign: 'middle',
                            }}
                          />
                        )}
                      </div>
                    </div>

                    <div style={{ marginLeft: 40, marginTop: 8, fontSize: 21, color: '#c4c7c5' }}>
                      Saturday, November 14 · 12:45 – 2:15pm
                    </div>

                    {/* Invite via link Pill */}
                    <div style={{ marginLeft: 40, marginTop: 22 }}>
                      <div
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 12,
                          padding: '10px 22px',
                          borderRadius: 999,
                          border: '1px solid #5f6368',
                          color: '#a8c7fa',
                          fontSize: 19,
                          fontWeight: 500,
                        }}
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <circle cx="18" cy="5" r="3" />
                          <circle cx="6" cy="12" r="3" />
                          <circle cx="18" cy="19" r="3" />
                          <path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" />
                        </svg>
                        <span>Invite via link</span>
                      </div>
                    </div>

                    {/* 30 minutes before */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: 28, fontSize: 21, color: '#e8eaed' }}>
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#c4c7c5" strokeWidth="1.9">
                        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
                        <path d="M13.7 21a2 2 0 0 1-3.4 0" />
                      </svg>
                      <span>30 minutes before</span>
                    </div>

                    {/* Owner */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: 18, fontSize: 21, color: '#e8eaed' }}>
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#c4c7c5" strokeWidth="1.9">
                        <rect x="3" y="4" width="18" height="18" rx="2" />
                        <path d="M16 2v4M8 2v4M3 10h18" />
                      </svg>
                      <span>{ownerName}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Subtle Bottom Bar matching creator watermark feel */}
          <div
            style={{
              height: 36,
              backgroundColor: '#1b1b1f',
              borderTop: '1px solid #2e3035',
              padding: '0 24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: 14,
              color: '#9aa0a6',
            }}
          >
            <span>Subz Motion</span>
            <span>13:02</span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
}
