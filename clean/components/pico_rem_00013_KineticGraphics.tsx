import React from 'react';
import { z } from 'zod';
import { useCurrentFrame, spring, interpolate, useVideoConfig } from 'remotion';

export const schema = z.object({
  line1: z.string().describe('First Line Text').default('DESIGN'),
  line2: z.string().describe('Second Line Text').default('KINETIC'),
  line3: z.string().describe('Third Line Text').default('MOTION'),
  accentColor: z.string().describe('Neon Accent Color').default('#00F0FF'),
  secondaryColor: z.string().describe('Secondary Accent').default('#FF007F'),
  textColor: z.string().describe('Main Text Color').default('#FFFFFF'),
  bgColor: z.string().describe('Background Color').default('#07090E'),
  fontSize: z.number().min(40).max(200).step(2).describe('Font Size').default(110),
  speed: z.number().min(0.5).max(2.5).step(0.1).describe('Animation Speed').default(1.0),
  showGrid: z.boolean().describe('Show Background Grid').default(true),
  glowIntensity: z.number().min(0).max(5).step(0.1).describe('Glow Intensity').default(2.0),
  theme: z.enum(['cyber', 'minimal', 'monochrome']).describe('Visual Theme').default('cyber')
});

export default function KineticGraphics(props) {
  const {
    line1,
    line2,
    line3,
    accentColor,
    secondaryColor,
    textColor,
    bgColor,
    fontSize,
    speed,
    showGrid,
    glowIntensity,
    theme
  } = { ...schema.parse({}), ...props };

  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Base timing adjusted by speed multiplier
  const t = (f) => f / speed;

  // Spring physics for each line
  const spring1 = spring({ frame: frame - t(5), fps, config: { damping: 12, stiffness: 120 } });
  const spring2 = spring({ frame: frame - t(20), fps, config: { damping: 10, stiffness: 100 } });
  const spring3 = spring({ frame: frame - t(35), fps, config: { damping: 14, stiffness: 110 } });

  // Line 1: Slide from left + rotate
  const x1 = interpolate(spring1, [0, 1], [-400, 0]);
  const rot1 = interpolate(spring1, [0, 1], [-15, 0]);
  const op1 = interpolate(spring1, [0, 1], [0, 1]);

  // Line 2: Scale up + glow pop
  const scale2 = interpolate(spring2, [0, 1], [0.5, 1]);
  const op2 = interpolate(spring2, [0, 1], [0, 1]);
  const glow2 = interpolate(spring2, [0, 1], [0, glowIntensity * 15]);

  // Line 3: Slide up from bottom
  const y3 = interpolate(spring3, [0, 1], [200, 0]);
  const op3 = interpolate(spring3, [0, 1], [0, 1]);

  // Background grid animation
  const gridOffset = (frame * 0.8) % 40;

  return (
    <div style={{
      width: '100%',
      height: '100%',
      backgroundColor: bgColor,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: '"Montserrat", "Helvetica Neue", Arial, sans-serif',
      fontWeight: 900,
      overflow: 'hidden',
      position: 'relative'
    }}>
      {/* Grid Overlay */}
      {showGrid && (
        <div style={{
          position: 'absolute',
          top: -100,
          left: -100,
          right: -100,
          bottom: -100,
          backgroundImage: `linear-gradient(to right, rgba(255, 255, 255, 0.03) 1px, transparent 1px),
                            linear-gradient(to bottom, rgba(255, 255, 255, 0.03) 1px, transparent 1px)`,
          backgroundSize: '40px 40px',
          transform: `translate(${gridOffset}px, ${gridOffset}px)`,
          opacity: theme === 'minimal' ? 0.3 : 1,
          pointerEvents: 'none'
        }} />
      )}

      {/* Ambient background glow */}
      {theme === 'cyber' && (
        <div style={{
          position: 'absolute',
          width: 600,
          height: 600,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${secondaryColor}15 0%, transparent 70%)`,
          filter: 'blur(80px)',
          top: '20%',
          left: '15%',
          pointerEvents: 'none'
        }} />
      )}

      {/* Kinetic Typography Container */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 10,
        zIndex: 10,
        textTransform: 'uppercase',
        letterSpacing: '-0.04em'
      }}>
        
        {/* Line 1 */}
        <div style={{
          fontSize,
          color: textColor,
          transform: `translateX(${x1}px) rotate(${rot1}deg)`,
          opacity: op1,
          lineHeight: 0.9
        }}>
          {line1}
        </div>

        {/* Line 2 */}
        <div style={{
          fontSize: fontSize * 1.1,
          color: theme === 'monochrome' ? textColor : accentColor,
          transform: `scale(${scale2})`,
          opacity: op2,
          textShadow: theme !== 'minimal' ? `0 0 ${glow2}px ${accentColor}` : 'none',
          lineHeight: 0.9,
          fontWeight: 950
        }}>
          {line2}
        </div>

        {/* Line 3 */}
        <div style={{
          fontSize,
          color: theme === 'cyber' ? secondaryColor : textColor,
          transform: `translateY(${y3}px)`,
          opacity: op3,
          lineHeight: 0.9
        }}>
          {line3}
        </div>

      </div>
    </div>
  );
}