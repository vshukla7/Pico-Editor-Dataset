// src/scenes/08-R-Outro.tsx
//
// PASTOR — R (request / response)
// One clear call to action. A URL, a name, a next step.
// Don't stack multiple asks — pick one.

import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig } from 'remotion';
import { CINEMATIC, SPRING_LOGO, C } from '../lib/easing';
import { INTER } from '../lib/fonts';

export const OutroScene = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Everything fades in over first 20 frames
  const opacity = interpolate(frame, [0, 20], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: CINEMATIC,
  });

  // Logo/mark scales in with a spring physics for weight
  const logoScale = spring({
    frame: frame - 10,
    fps,
    config: SPRING_LOGO,
  });

  return (
    <AbsoluteFill style={{
      background: C.BG,
      justifyContent: 'center',
      alignItems: 'center',
      fontFamily: INTER,
    }}>
      {/* Logo mark — replace with your <svg> or <Img> */}
      <div style={{
        opacity,
        transform: `scale(${logoScale})`,
        width: 110,
        height: 110,
        borderRadius: '50%',
        background: `radial-gradient(circle at 30% 30%, ${C.LOGO_RING}, ${C.ACCENT})`,
        marginBottom: 40,
      }} />

      {/* Wordmark */}
      <div style={{
        opacity,
        color: C.TEXT_PRIMARY,
        fontSize: 68,
        fontWeight: 300,
        letterSpacing: '-0.02em',
      }}>
        YOUR PRODUCT
      </div>

      {/* Tagline */}
      <div style={{
        opacity,
        color: C.TEXT_SECONDARY,
        fontSize: 22,
        fontStyle: 'italic',
        marginTop: 14,
      }}>
        Your one-line promise.
      </div>

      {/* URL — the actual R */}
      <div style={{
        opacity,
        color: C.ACCENT,
        fontSize: 18,
        letterSpacing: '0.12em',
        marginTop: 60,
        fontWeight: 500,
      }}>
        yourproduct.com
      </div>
    </AbsoluteFill>
  );
};
