// src/scenes/07-O-Offer.tsx
//
// PASTOR — O (offer)
// What are you offering right now? Be specific: what's launched,
// what's coming, who it's for. Dates and names help.

import { AbsoluteFill, useCurrentFrame, interpolate } from 'remotion';
import { CINEMATIC, C } from '../lib/easing';
import { INTER } from '../lib/fonts';

export const OfferScene = () => {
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
      padding: 80,
      fontFamily: INTER,
    }}>
      <div style={{
        opacity,
        color: C.ACCENT,
        fontSize: 14,
        letterSpacing: '0.28em',
        textTransform: 'uppercase',
        fontWeight: 700,
        marginBottom: 24,
      }}>
        What's next
      </div>
      <div style={{
        opacity,
        color: C.TEXT_PRIMARY,
        fontSize: 56,
        fontWeight: 300,
        letterSpacing: '-0.02em',
        lineHeight: 1.2,
        textAlign: 'center',
        maxWidth: '22em',
      }}>
        Pilot with your first design partner,
        <br />
        Q1 next year.
      </div>
    </AbsoluteFill>
  );
};
