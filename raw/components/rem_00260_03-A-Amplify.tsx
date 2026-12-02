// src/scenes/03-A-Amplify.tsx
//
// PASTOR — A (amplify the consequences)
// Turn up the stakes. What if the pain from scene 2 never gets solved?
// Often: darker mood, tighter framing, text overlays that state the
// consequences plainly.

import { AbsoluteFill, useCurrentFrame, interpolate } from 'remotion';
import { CINEMATIC, C } from '../lib/easing';
import { INTER } from '../lib/fonts';

export const AmplifyScene = () => {
  const frame = useCurrentFrame();

  const opacity = interpolate(frame, [0, 20], [0, 1], {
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
        fontSize: 68,
        fontWeight: 300,
        letterSpacing: '-0.02em',
        lineHeight: 1.15,
        textAlign: 'center',
        maxWidth: '20em',
      }}>
        A whole life in a city,
        <br />
        and the city never becomes yours.
      </div>
    </AbsoluteFill>
  );
};
