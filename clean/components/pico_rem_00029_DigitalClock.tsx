import React from 'react';
import { z } from 'zod';
import { useCurrentFrame, useVideoConfig, interpolate } from 'remotion';

export const schema = z.object({
  mode: z.enum(['countup', 'countdown', 'realtime']).describe('Clock Mode').default('countup'),
  startFromSeconds: z.number().min(0).max(3600).step(1).describe('Start Time (Seconds)').default(0),
  accentColor: z.string().describe('Neon Accent Color').default('#00F0FF'),
  textColor: z.string().describe('Time Text Color').default('#FFFFFF'),
  labelColor: z.string().describe('Label Text Color').default('#FF007F'),
  glowColor: z.string().describe('Glow Color').default('#00F0FF'),
  fontSize: z.number().min(30).max(180).step(2).describe('Font Size').default(72),
  showMilliseconds: z.boolean().describe('Show Milliseconds').default(true),
  showGlow: z.boolean().describe('Enable Neon Glow').default(true),
  cardBg: z.string().describe('Card Background').default('rgba(14, 17, 23, 0.75)'),
  borderRadius: z.number().min(0).max(40).step(2).describe('Card Corner Radius').default(16),
  labelText: z.string().describe('Top Label Text').default('SYSTEM TIMER')
});

export default function DigitalClock(props) {
  const {
    mode,
    startFromSeconds,
    accentColor,
    textColor,
    labelColor,
    glowColor,
    fontSize,
    showMilliseconds,
    showGlow,
    cardBg,
    borderRadius,
    labelText
  } = { ...schema.parse({}), ...props };

  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Calculate elapsed time in seconds
  let totalSeconds = frame / fps;

  if (mode === 'countdown') {
    const maxDuration = 10; // 10s countdown default
    totalSeconds = Math.max(0, maxDuration - (frame / fps));
  } else if (mode === 'realtime') {
    // Simulate a running clock starting from a custom hour
    totalSeconds = startFromSeconds + (frame / fps);
  }

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = Math.floor(totalSeconds % 60);
  const milliseconds = Math.floor((totalSeconds % 1) * 100);

  // Formatting helpers
  const pad = (num) => String(num).padStart(2, '0');

  // Blink colon every half second
  const blink = Math.floor(frame / (fps / 2)) % 2 === 0;

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px 40px',
      background: cardBg,
      borderRadius,
      border: '1px solid rgba(255, 255, 255, 0.1)',
      backdropFilter: 'blur(12px)',
      boxShadow: showGlow ? `0 20px 50px rgba(0, 0, 0, 0.5), 0 0 30px ${glowColor}20` : 'none',
      fontFamily: 'monospace, Courier, sans-serif',
      minWidth: 320
    }}>
      {/* Top Label Badge */}
      {labelText && (
        <div style={{
          fontSize: 14,
          color: labelColor,
          fontWeight: 'bold',
          letterSpacing: '0.2em',
          marginBottom: 12,
          textTransform: 'uppercase',
          opacity: 0.8
        }}>
          {labelText}
        </div>
      )}

      {/* Digital Time Display */}
      <div style={{
        display: 'flex',
        alignItems: 'baseline',
        fontSize,
        fontWeight: 'bold',
        color: textColor,
        textShadow: showGlow ? `0 0 15px ${glowColor}80` : 'none',
        letterSpacing: '0.05em'
      }}>
        {/* Hours if applicable */}
        {hours > 0 && (
          <>
            <span>{pad(hours)}</span>
            <span style={{ opacity: blink ? 1 : 0.3, color: accentColor }}>:</span>
          </>
        )}

        {/* Minutes */}
        <span>{pad(minutes)}</span>
        <span style={{ opacity: blink ? 1 : 0.3, color: accentColor }}>:</span>

        {/* Seconds */}
        <span>{pad(seconds)}</span>

        {/* Milliseconds */}
        {showMilliseconds && (
          <>
            <span style={{ fontSize: fontSize * 0.6, color: accentColor, marginLeft: 4 }}>.</span>
            <span style={{ fontSize: fontSize * 0.6, color: accentColor }}>{pad(milliseconds)}</span>
          </>
        )}
      </div>
    </div>
  );
}