import React from 'react';
import { z } from 'zod';
import { AbsoluteFill, Img, useCurrentFrame, interpolate, spring, useVideoConfig, Easing } from 'remotion';

export const schema = z.object({
  meetingCode: z.string().describe('Meet Call Code').default('10:29 AM | Iknow-Imnot-alone'),
  discordChannel: z.string().describe('Discord Stage Channel').default('fireside-chat'),
  discordTitle: z.string().describe('Discord Stage Title').default("I know I'm not alone"),
  listenersLabel: z.string().describe('Audience Count Label').default('31 people (3 speaking)'),
  subzAvatarUrl: z
    .string()
    .describe('Subz Portrait URL')
    .default('https://images.pexels.com/photos/28181734/pexels-photo-28181734.jpeg?auto=compress&cs=tinysrgb&w=1080&h=1080&fit=crop'),
  aloneWebcamUrl: z
    .string()
    .describe('Active Speaker Webcam URL')
    .default('https://images.pexels.com/photos/6609466/pexels-photo-6609466.jpeg?auto=compress&cs=tinysrgb&w=1080&h=1920&fit=crop'),
  alanAvatarUrl: z
    .string()
    .describe('Alan Card Portrait URL')
    .default('https://images.pexels.com/photos/4396605/pexels-photo-4396605.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'),
  noorieAvatarUrl: z
    .string()
    .describe('Noorie Portrait URL')
    .default('https://images.pexels.com/photos/3054535/pexels-photo-3054535.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'),
  tile2AvatarUrl: z
    .string()
    .describe('I know Tile Avatar URL')
    .default('https://images.pexels.com/photos/2416871/pexels-photo-2416871.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'),
  tile3AvatarUrl: z
    .string()
    .describe("I'm not Tile Avatar URL")
    .default('https://images.pexels.com/photos/2894944/pexels-photo-2894944.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'),
  accentCyan: z.string().describe('Active Speaker Border').default('#38bdf8'),
  speed: z.number().min(0.5).max(2).step(0.1).describe('Animation Speed').default(1.0),
});

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const easeOutExpo = Easing.bezier(0.16, 1, 0.3, 1);
const easeInOutCubic = Easing.bezier(0.65, 0, 0.35, 1);

const seg = (f, a, b, from = 0, to = 1, easing = easeOutExpo) =>
  interpolate(f, [a, b], [from, to], { ...clamp, easing });

const FONT = "'Inter', 'Segoe UI', 'Roboto', Arial, sans-serif";

const AUDIENCE = [
  { name: 'Arjun Mehta', flag: '🇮🇳', img: 'https://images.pexels.com/photos/749091/pexels-photo-749091.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop' },
  { name: 'Aisha', flag: '🇸🇦', img: 'https://images.pexels.com/photos/35725749/pexels-photo-35725749.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop' },
  { name: 'Daniel', flag: '🇩🇪', img: 'https://images.pexels.com/photos/35725746/pexels-photo-35725746.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop' },
  { name: 'Kai', flag: '🇯🇵', img: 'https://images.pexels.com/photos/5514779/pexels-photo-5514779.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop' },
  { name: 'Ryan', flag: '🇺🇸', img: 'https://images.pexels.com/photos/35725753/pexels-photo-35725753.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop' },
  { name: 'Emily', flag: '🇬🇧', img: 'https://images.pexels.com/photos/36271952/pexels-photo-36271952.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop' },
  { name: 'Noah', flag: '🇳🇴', img: 'https://images.pexels.com/photos/32462167/pexels-photo-32462167.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop' },
  { name: 'Lucas', flag: '🇧🇷', img: 'https://images.pexels.com/photos/13784287/pexels-photo-13784287.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop' },
  { name: 'Hana', flag: '🇰🇷', img: 'https://images.pexels.com/photos/36271927/pexels-photo-36271927.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop' },
  { name: 'Adam', flag: '🇨🇦', img: 'https://images.pexels.com/photos/20272960/pexels-photo-20272960.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop' },
  { name: 'Oliver', flag: '🇦🇺', img: 'https://images.pexels.com/photos/28181735/pexels-photo-28181735.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop' },
  { name: 'Sarah', flag: '🇫🇷', img: 'https://images.pexels.com/photos/15074990/pexels-photo-15074990.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop' },
];

const SERVER_COLORS = ['#5865f2', '#248046', '#eb459e', '#faa61a', '#00a8fc', '#ed4245'];

export default function Scene3MeetDiscord(props) {
  const {
    meetingCode,
    discordChannel,
    discordTitle,
    listenersLabel,
    subzAvatarUrl,
    aloneWebcamUrl,
    alanAvatarUrl,
    noorieAvatarUrl,
    tile2AvatarUrl,
    tile3AvatarUrl,
    accentCyan,
    speed,
  } = { ...schema.parse({}), ...props };

  const rawFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = rawFrame * speed;

  // ── Meet Pan & Morph Timing ──
  // 0..84: Google Meet horizontal pan from Tile 1 -> Tile 4 ("Alone")
  // 80..102: Meet docks into bottom-right 2x2 PiP while Discord zooms out
  // 154..168: Discord lifts & exits smoothly to top-right
  const meetPan1 = seg(f, 8, 30, 0, 1, easeInOutCubic);
  const meetPan2 = seg(f, 30, 56, 0, 1, easeInOutCubic);
  const meetPan3 = seg(f, 52, 74, 0, 1, easeInOutCubic);
  const toDiscord = seg(f, 80, 102, 0, 1, easeInOutCubic);

  // Meet typing labels
  const label2Chars = Math.floor(seg(f, 16, 28, 0, 'I know'.length, Easing.linear));
  const label3Chars = Math.floor(seg(f, 38, 52, 0, "I'm not".length, Easing.linear));
  const label4Chars = Math.floor(seg(f, 60, 74, 0, 'Alone'.length, Easing.linear));

  // Discord camera zoom-out: starts tight on "I know I'm not alone" header, zooms out cleanly to full stage
  const discZoomOut = seg(f, 88, 124, 0, 1, easeOutExpo);
  const discScale = 1.95 - discZoomOut * 0.95;
  const discTx = (1 - discZoomOut) * 280;
  const discTy = (1 - discZoomOut) * 160;

  const discTitleChars = Math.floor(seg(f, 88, 118, 1, discordTitle.length, Easing.linear));
  const showDiscCaret = f >= 88 && f < 124 && Math.floor(f / 5) % 2 === 0;

  // Webcam natural lively wave/bounce animation
  const waveY = Math.sin(f * 0.42) * 8;
  const waveRot = Math.sin(f * 0.28) * 1.8;
  const waveScale = 1.06 + Math.abs(Math.sin(f * 0.35)) * 0.035;

  // Discord exit slide at end (frames 154..168)
  const discExit = seg(f, 152, 168, 0, 1, easeInOutCubic);

  const meetStripShift = -(meetPan1 * 480 + meetPan2 * 480 + meetPan3 * 520);

  const meetTiles = [
    { name: 'Subz Motion', img: subzAvatarUrl, isWebcam: false, speaking: false },
    { name: 'I know'.slice(0, label2Chars), img: tile2AvatarUrl, isWebcam: false, speaking: false },
    { name: "I'm not".slice(0, label3Chars), img: tile3AvatarUrl, isWebcam: false, speaking: false },
    { name: 'Alone'.slice(0, label4Chars), img: aloneWebcamUrl, isWebcam: true, speaking: true },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: '#1a1a1e', overflow: 'hidden', fontFamily: FONT }}>
      {/* ══════════════════════════════════════════════════════════════════ */}
      {/* LAYER 1: DISCORD VOICE STAGE (revealed as Meet docks to PiP)      */}
      {/* ══════════════════════════════════════════════════════════════════ */}
      {toDiscord > 0.02 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: '#1a1a1e',
            opacity: seg(f, 80, 92, 0, 1, Easing.linear) * (1 - discExit * 0.35),
            transform: `translate(${discTx + discExit * 540}px, ${discTy - discExit * 220}px) scale(${discScale * (1 - discExit * 0.25)})`,
            transformOrigin: '240px 140px',
            filter: discExit > 0.05 ? `blur(${discExit * 10}px)` : 'none',
            display: 'flex',
            borderRadius: discExit > 0.05 ? 24 : 0,
            overflow: 'hidden',
          }}
        >
          {/* Left Server Rail */}
          <div
            style={{
              width: 88,
              backgroundColor: '#121316',
              borderRight: '1px solid rgba(255,255,255,0.06)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: '20px 0',
              gap: 14,
            }}
          >
            {/* Discord Home Pill */}
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: 18,
                backgroundColor: '#5865f2',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 6px 16px rgba(88,101,242,0.45)',
              }}
            >
              <svg width="30" height="30" viewBox="0 0 24 24" fill="#fff">
                <path d="M19.3 5.3A16 16 0 0 0 15.2 4l-.2.4a14.4 14.4 0 0 1 3.7 1.9 12.6 12.6 0 0 0-13.4 0A14.4 14.4 0 0 1 9 4.4L8.8 4a16 16 0 0 0-4.1 1.3C2.1 9.2 1.4 13 1.7 16.7a16.2 16.2 0 0 0 4.9 2.5l1-1.7a10.4 10.4 0 0 1-1.6-.8l.4-.3a11.5 11.5 0 0 0 11.2 0l.4.3a10.4 10.4 0 0 1-1.6.8l1 1.7a16.2 16.2 0 0 0 4.9-2.5c.4-4.3-.6-8-3-11.4ZM8.7 14.4c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Zm6.6 0c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Z" />
              </svg>
            </div>
            <div style={{ width: 38, height: 2, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 2 }} />
            {SERVER_COLORS.map((col, idx) => (
              <div
                key={idx}
                style={{
                  width: 54,
                  height: 54,
                  borderRadius: idx === 1 ? 16 : '50%',
                  backgroundColor: col,
                  overflow: 'hidden',
                  border: idx === 1 ? '2px solid #fff' : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: 18,
                }}
              >
                {AUDIENCE[idx] ? (
                  <Img src={AUDIENCE[idx].img} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  'W'
                )}
              </div>
            ))}
            <div
              style={{
                width: 54,
                height: 54,
                borderRadius: '50%',
                backgroundColor: '#23a55a',
                color: '#fff',
                fontSize: 28,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              +
            </div>
          </div>

          {/* Main Stage Area */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '26px 48px', position: 'relative' }}>
            {/* Top Channel Breadcrumb */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 26 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: '#b5bac1', fontSize: 22, fontWeight: 600 }}>
                <span style={{ fontSize: 24 }}>🔊</span>
                <span style={{ color: '#f2f3f5' }}>{discordChannel}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, color: '#b5bac1', fontSize: 18 }}>
                <span style={{ padding: '6px 14px', borderRadius: 999, backgroundColor: '#2b2d31' }}>Invite</span>
                <span style={{ padding: '6px 14px', borderRadius: 999, backgroundColor: '#2b2d31' }}>Chat</span>
              </div>
            </div>

            {/* Stage Title ("I know I'm not alone") */}
            <div style={{ marginBottom: 32 }}>
              <div style={{ fontSize: 48, fontWeight: 700, color: '#ffffff', letterSpacing: -0.5, minHeight: 58 }}>
                {discordTitle.slice(0, discTitleChars)}
                {showDiscCaret && (
                  <span
                    style={{
                      display: 'inline-block',
                      width: 4,
                      height: 44,
                      backgroundColor: '#fff',
                      marginLeft: 4,
                      verticalAlign: 'middle',
                    }}
                  />
                )}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8, fontSize: 22, color: '#949ba4' }}>
                <span>👥</span>
                <span>{listenersLabel}</span>
              </div>
            </div>

            {/* 3 Large Colorful Speaker Stage Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24, marginBottom: 38 }}>
              {[
                { name: 'Alan', bg: '#dbe4ff', textCol: '#1e1f22', img: alanAvatarUrl, ring: '#23a55a' },
                { name: 'Subz', bg: '#6b7cff', textCol: '#ffffff', img: subzAvatarUrl, ring: '#23a55a' },
                { name: 'Noorie', bg: '#f07195', textCol: '#ffffff', img: noorieAvatarUrl, ring: 'transparent' },
              ].map((card, i) => {
                const sp = spring({ frame: Math.max(0, f - (96 + i * 5)), fps, config: { damping: 14, stiffness: 120 } });
                const pulse = 1 + Math.sin(f * 0.3 + i) * 0.015;
                return (
                  <div
                    key={card.name}
                    style={{
                      height: 310,
                      borderRadius: 24,
                      backgroundColor: card.bg,
                      position: 'relative',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 18px 44px rgba(0,0,0,0.35)',
                      transform: `scale(${0.86 + sp * 0.14})`,
                      opacity: sp,
                    }}
                  >
                    <div
                      style={{
                        width: 152,
                        height: 152,
                        borderRadius: '50%',
                        overflow: 'hidden',
                        border: card.ring !== 'transparent' ? `5px solid ${card.ring}` : '4px solid rgba(255,255,255,0.35)',
                        transform: `scale(${pulse})`,
                        boxShadow: '0 14px 32px rgba(0,0,0,0.35)',
                      }}
                    >
                      <Img src={card.img} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 15%' }} />
                    </div>
                    <div
                      style={{
                        position: 'absolute',
                        left: 22,
                        bottom: 18,
                        fontSize: 22,
                        fontWeight: 600,
                        color: card.textCol,
                        backgroundColor: i === 0 ? 'rgba(255,255,255,0.65)' : 'rgba(0,0,0,0.28)',
                        padding: '4px 14px',
                        borderRadius: 10,
                      }}
                    >
                      {card.name}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Audience Member Grid (12 Real Portrait Avatars) */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '26px 18px', maxWidth: 1180 }}>
              {AUDIENCE.map((member, idx) => {
                const sp = spring({ frame: Math.max(0, f - (108 + idx * 1.8)), fps, config: { damping: 15, stiffness: 140 } });
                return (
                  <div
                    key={member.name}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 10,
                      transform: `scale(${sp})`,
                      opacity: sp,
                    }}
                  >
                    <div style={{ position: 'relative' }}>
                      <div
                        style={{
                          width: 92,
                          height: 92,
                          borderRadius: '50%',
                          overflow: 'hidden',
                          border: idx % 4 === 0 ? '3px solid #23a55a' : '2px solid rgba(255,255,255,0.12)',
                          boxShadow: '0 8px 20px rgba(0,0,0,0.4)',
                        }}
                      >
                        <Img src={member.img} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </div>
                      <div
                        style={{
                          position: 'absolute',
                          right: -4,
                          bottom: -2,
                          width: 28,
                          height: 28,
                          borderRadius: '50%',
                          backgroundColor: '#1e1f22',
                          border: '2px solid #1a1a1e',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 15,
                        }}
                      >
                        {member.flag}
                      </div>
                    </div>
                    <span style={{ fontSize: 16, fontWeight: 500, color: '#dbdee1', whiteSpace: 'nowrap' }}>
                      {member.name}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════ */}
      {/* LAYER 2: GOOGLE MEET CALL -> SHRINKS TO BOTTOM-RIGHT 2x2 PiP      */}
      {/* ══════════════════════════════════════════════════════════════════ */}
      {(() => {
        // Interpolate Meet full-screen (0..80) -> PiP card (80..102) -> exits with Discord (152..168)
        const pipLeft = interpolate(toDiscord, [0, 1], [0, 1280], clamp);
        const pipTop = interpolate(toDiscord, [0, 1], [0, 620], clamp);
        const pipWidth = interpolate(toDiscord, [0, 1], [1920, 580], clamp);
        const pipHeight = interpolate(toDiscord, [0, 1], [1080, 410], clamp);
        const pipRadius = toDiscord * 24;

        return (
          <div
            style={{
              position: 'absolute',
              left: pipLeft + discExit * 540,
              top: pipTop - discExit * 220,
              width: pipWidth,
              height: pipHeight,
              borderRadius: pipRadius,
              backgroundColor: '#202124',
              overflow: 'hidden',
              boxShadow: toDiscord > 0.05 ? '0 28px 80px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.14)' : 'none',
              opacity: 1 - discExit,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* Full Meet View (fades out into clean 2x2 grid inside PiP) */}
            {toDiscord < 0.7 && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  opacity: 1 - seg(toDiscord, 0.25, 0.7, 0, 1, Easing.linear),
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                {/* Top Header */}
                <div
                  style={{
                    height: 74,
                    padding: '0 36px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    color: '#e8eaed',
                    fontSize: 22,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ fontWeight: 500 }}>{meetingCode}</span>
                    <span style={{ color: '#9aa0a6' }}>ⓘ</span>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '8px 16px',
                      borderRadius: 999,
                      backgroundColor: '#303134',
                    }}
                  >
                    <div style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#25d366' }} />
                    <span style={{ fontSize: 18, fontWeight: 600 }}>4</span>
                  </div>
                </div>

                {/* Horizontal Panning Tiles Stage */}
                <div style={{ flex: 1, position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center' }}>
                  <div
                    style={{
                      display: 'flex',
                      gap: 32,
                      paddingLeft: 680,
                      transform: `translateX(${meetStripShift}px)`,
                    }}
                  >
                    {meetTiles.map((tile, idx) => (
                      <div
                        key={idx}
                        style={{
                          width: 460,
                          height: 680,
                          borderRadius: 24,
                          backgroundColor: '#3c4043',
                          position: 'relative',
                          overflow: 'hidden',
                          flexShrink: 0,
                          border: tile.speaking ? `4px solid ${accentCyan}` : '1px solid rgba(255,255,255,0.08)',
                          boxShadow: tile.speaking
                            ? '0 0 40px rgba(56,189,248,0.35), 0 24px 60px rgba(0,0,0,0.45)'
                            : '0 20px 50px rgba(0,0,0,0.35)',
                        }}
                      >
                        {tile.isWebcam ? (
                          <div
                            style={{
                              position: 'absolute',
                              inset: 0,
                              transform: `translateY(${waveY}px) rotate(${waveRot}deg) scale(${waveScale})`,
                            }}
                          >
                            <Img src={tile.img} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 18%' }} />
                          </div>
                        ) : (
                          <div
                            style={{
                              position: 'absolute',
                              inset: 0,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <div
                              style={{
                                width: 196,
                                height: 196,
                                borderRadius: '50%',
                                overflow: 'hidden',
                                boxShadow: '0 14px 36px rgba(0,0,0,0.5)',
                              }}
                            >
                              <Img src={tile.img} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 18%' }} />
                            </div>
                          </div>
                        )}

                        {/* Top-right status icon */}
                        <div
                          style={{
                            position: 'absolute',
                            top: 18,
                            right: 18,
                            width: 40,
                            height: 40,
                            borderRadius: '50%',
                            backgroundColor: tile.speaking ? '#1a73e8' : 'rgba(32,33,36,0.75)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#fff',
                            fontSize: 17,
                          }}
                        >
                          {tile.speaking ? 'ılı' : '🎙️'}
                        </div>

                        {/* Bottom-left participant name */}
                        <div
                          style={{
                            position: 'absolute',
                            left: 24,
                            bottom: 22,
                            fontSize: 28,
                            fontWeight: 500,
                            color: '#ffffff',
                            textShadow: '0 2px 10px rgba(0,0,0,0.75)',
                          }}
                        >
                          {tile.name}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bottom Google Meet Controls Bar */}
                <div
                  style={{
                    height: 108,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 18,
                  }}
                >
                  {['🎙️', '📹', '🖥️', '😊', 'CC', '✋', '⋮'].map((ic, idx) => (
                    <div
                      key={idx}
                      style={{
                        width: 58,
                        height: 58,
                        borderRadius: '50%',
                        backgroundColor: '#3c4043',
                        color: '#fff',
                        fontSize: 20,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        position: 'relative',
                      }}
                    >
                      {ic}
                      {idx < 2 && (
                        <div
                          style={{
                            position: 'absolute',
                            top: 2,
                            right: 2,
                            width: 14,
                            height: 14,
                            borderRadius: '50%',
                            backgroundColor: '#fbbc04',
                            color: '#111',
                            fontSize: 10,
                            fontWeight: 800,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          !
                        </div>
                      )}
                    </div>
                  ))}
                  <div
                    style={{
                      width: 88,
                      height: 58,
                      borderRadius: 999,
                      backgroundColor: '#ea4335',
                      color: '#fff',
                      fontSize: 22,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    📞
                  </div>
                </div>
              </div>
            )}

            {/* 2x2 PiP Grid Mode inside bottom-right overlay */}
            {toDiscord > 0.25 && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  padding: 14,
                  backgroundColor: '#1e1f22',
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gridTemplateRows: '1fr 1fr',
                  gap: 12,
                  opacity: seg(toDiscord, 0.25, 0.65, 0, 1, Easing.linear),
                }}
              >
                {[
                  { name: 'I know', img: tile2AvatarUrl, webcam: false, speaking: false },
                  { name: 'Alone', img: aloneWebcamUrl, webcam: true, speaking: true },
                  { name: 'Subz Motion', img: subzAvatarUrl, webcam: false, speaking: false },
                  { name: "I'm not", img: tile3AvatarUrl, webcam: false, speaking: false },
                ].map((pTile, idx) => (
                  <div
                    key={idx}
                    style={{
                      borderRadius: 14,
                      backgroundColor: '#3c4043',
                      position: 'relative',
                      overflow: 'hidden',
                      border: pTile.speaking ? `3px solid ${accentCyan}` : '1px solid rgba(255,255,255,0.08)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {pTile.webcam ? (
                      <div style={{ width: '100%', height: '100%', transform: `translateY(${waveY * 0.4}px) scale(1.08)` }}>
                        <Img src={pTile.img} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </div>
                    ) : (
                      <div style={{ width: 82, height: 82, borderRadius: '50%', overflow: 'hidden' }}>
                        <Img src={pTile.img} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </div>
                    )}
                    <div
                      style={{
                        position: 'absolute',
                        left: 12,
                        bottom: 8,
                        fontSize: 15,
                        fontWeight: 600,
                        color: '#fff',
                        textShadow: '0 2px 6px rgba(0,0,0,0.8)',
                      }}
                    >
                      {pTile.name}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })()}
    </AbsoluteFill>
  );
}
