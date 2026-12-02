// src/scenes/01-P-Opener.tsx
//
// PASTOR — P (opener/hook)
// The very first beat. Title card, tagline, first music cue.
// Keep it short — 3-5 seconds. No voiceover yet (that starts in scene 2).

import { AbsoluteFill, useCurrentFrame, interpolate } from 'remotion';
import { CINEMATIC, C } from '../lib/easing';
import { INTER } from '../lib/fonts';

export const OpenerScene = () => {
  const frame = useCurrentFrame();

  // Title fades in over ~1 second, holds, then eases out at the end
  const opacity = interpolate(frame, [10, 30, 120, 150], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: CINEMATIC,
  });

  return (
    <AbsoluteFill style={{
      background: C.BG,
      justifyContent: 'center',
      alignItems: 'center',
      fontFamily: INTER,
    }}>
      <div style={{
        opacity,
        color: C.TEXT_PRIMARY,
        fontSize: 96,
        fontWeight: 300,
        letterSpacing: '-0.02em',
        textAlign: 'center',
      }}>
        YOUR PRODUCT NAME
      </div>
      <div style={{
        opacity,
        color: C.TEXT_SECONDARY,
        fontSize: 26,
        marginTop: 20,
        letterSpacing: '0.02em',
      }}>
        Your product's one-line promise.
      </div>
    </AbsoluteFill>
  );
};
