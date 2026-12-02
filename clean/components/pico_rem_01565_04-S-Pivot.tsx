// src/scenes/04-S-Pivot.tsx
//
// PASTOR — S (pivot into the solution)
// The bridge from problem to solution. Short — 3-5 seconds.
// "But what if…" — the moment the tone shifts from heavy to hopeful.

import { AbsoluteFill, useCurrentFrame, interpolate } from 'remotion';
import { CINEMATIC, C } from '../lib/easing';
import { INTER } from '../lib/fonts';

export const PivotScene = () => {
  const frame = useCurrentFrame();

  const opacity = interpolate(frame, [0, 15, 120, 145], [0, 1, 1, 0], {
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
        color: C.ACCENT,   // shift to the accent color — signals the emotional turn
        fontSize: 84,
        fontWeight: 300,
        letterSpacing: '-0.02em',
        fontStyle: 'italic',
        textAlign: 'center',
      }}>
        But what if the city
        <br />
        could talk back?
      </div>
    </AbsoluteFill>
  );
};
