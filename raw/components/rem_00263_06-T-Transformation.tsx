// src/scenes/06-T-Transformation.tsx
//
// PASTOR — T (transformation / testimony)
// Same persona from scene 2 — but changed. Show what's different in their
// life now that the product exists.
// The most emotionally powerful move: same face, same voice, changed
// relationship. Reinforce with a product moment that carried them there.

import { AbsoluteFill, useCurrentFrame, interpolate, staticFile } from 'remotion';
import { Video } from '@remotion/media';
import { CINEMATIC, C } from '../lib/easing';
import { INTER } from '../lib/fonts';

export const TransformationScene = () => {
  const frame = useCurrentFrame();

  const opacity = interpolate(frame, [0, 20], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: CINEMATIC,
  });

  return (
    <AbsoluteFill style={{ background: C.BG, opacity }}>
      <Video
        src={staticFile('footage/persona-1-transformation.mp4')}
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />

      {/* Overlay quote — bottom-center */}
      <div style={{
        position: 'absolute',
        bottom: 80,
        left: '50%',
        transform: 'translateX(-50%)',
        maxWidth: '55%',
        textAlign: 'center',
        fontFamily: INTER,
      }}>
        <div style={{
          color: C.ACCENT,
          fontSize: 14,
          letterSpacing: '0.28em',
          textTransform: 'uppercase',
          fontWeight: 700,
          marginBottom: 12,
        }}>
          Ali · six months later
        </div>
        <div style={{
          color: C.TEXT_PRIMARY,
          fontSize: 34,
          fontWeight: 300,
          fontStyle: 'italic',
          lineHeight: 1.35,
        }}>
          &ldquo;Bryant Park messaged me this morning. It remembered.&rdquo;
        </div>
      </div>
    </AbsoluteFill>
  );
};
