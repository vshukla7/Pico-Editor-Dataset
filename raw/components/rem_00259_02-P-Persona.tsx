// src/scenes/02-P-Persona.tsx
//
// PASTOR — P (persona introduces the pain)
// The first HeyGen clip runs here. A real-feeling person describes the pain
// in their own words while the voiceover starts.
//
// Drop your persona MP4 at: public/footage/persona-1.mp4
// This scene shows the video full-frame with the persona's name overlaid.

import { AbsoluteFill, useCurrentFrame, interpolate, staticFile } from 'remotion';
import { Video } from '@remotion/media';
import { CINEMATIC, C } from '../lib/easing';
import { INTER } from '../lib/fonts';

export const PersonaScene = () => {
  const frame = useCurrentFrame();

  // Fade in the whole scene over the first 15 frames
  const sceneOpacity = interpolate(frame, [0, 15], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: CINEMATIC,
  });

  // Name overlay slides in from below at frame 30, holds
  const nameY = interpolate(frame, [30, 55], [40, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: CINEMATIC,
  });
  const nameOpacity = interpolate(frame, [30, 55], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ background: C.BG, opacity: sceneOpacity }}>
      <Video
        src={staticFile('footage/persona-1.mp4')}
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />

      {/* Bottom-left name/title overlay */}
      <div style={{
        position: 'absolute',
        bottom: 80,
        left: 80,
        opacity: nameOpacity,
        transform: `translateY(${nameY}px)`,
        fontFamily: INTER,
      }}>
        <div style={{
          color: C.TEXT_PRIMARY,
          fontSize: 40,
          fontWeight: 500,
          letterSpacing: '-0.01em',
        }}>
          Ali
        </div>
        <div style={{
          color: C.TEXT_SECONDARY,
          fontSize: 20,
          fontWeight: 300,
          marginTop: 6,
          letterSpacing: '0.02em',
        }}>
          Librarian · New York
        </div>
      </div>
    </AbsoluteFill>
  );
};
