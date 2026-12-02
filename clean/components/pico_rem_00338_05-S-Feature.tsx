// src/scenes/05-S-Feature.tsx
//
// PASTOR — S (feature reveal — the product does the thing)
// This is where product screencaps shine. Show, don't tell.
// Voiceover narrates while the product moves.
//
// Drop your product captures at: public/screens/*
// Typically split into 2-4 sub-beats within this scene.

import { AbsoluteFill, Sequence, useCurrentFrame, interpolate, staticFile } from 'remotion';
import { Video } from '@remotion/media';
import { CINEMATIC, C } from '../lib/easing';
import { INTER } from '../lib/fonts';

export const FeatureScene = () => {
  const frame = useCurrentFrame();

  // Whole-scene fade in
  const opacity = interpolate(frame, [0, 15], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: CINEMATIC,
  });

  return (
    <AbsoluteFill style={{ background: C.BG, opacity }}>
      {/* Sub-beat 1: hero product shot — first 15 seconds */}
      <Sequence from={0} durationInFrames={450}>
        <FeatureBeat
          videoPath="screens/hero.mp4"
          caption="A place with a personality."
        />
      </Sequence>

      {/* Sub-beat 2: interaction — next 15 seconds */}
      <Sequence from={450} durationInFrames={450}>
        <FeatureBeat
          videoPath="screens/interaction.mp4"
          caption="You leave a memory. It remembers."
        />
      </Sequence>

      {/* Sub-beat 3: transformation — final 15 seconds */}
      <Sequence from={900} durationInFrames={450}>
        <FeatureBeat
          videoPath="screens/transformation.mp4"
          caption="Come back, and it knows you."
        />
      </Sequence>
    </AbsoluteFill>
  );
};

// Reusable sub-beat: video on the left, caption slides in on the right
const FeatureBeat = ({ videoPath, caption }: { videoPath: string; caption: string }) => {
  const frame = useCurrentFrame();

  const captionX = interpolate(frame, [30, 60], [40, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: CINEMATIC,
  });
  const captionOpacity = interpolate(frame, [30, 60], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 80,
      padding: 80,
    }}>
      <Video
        src={staticFile(videoPath)}
        style={{
          width: '55%',
          height: 'auto',
          borderRadius: 16,
          border: `1px solid ${C.TEXT_SECONDARY}30`,
        }}
      />
      <div style={{
        maxWidth: '25%',
        opacity: captionOpacity,
        transform: `translateX(${captionX}px)`,
        color: C.TEXT_PRIMARY,
        fontFamily: INTER,
        fontSize: 44,
        fontWeight: 300,
        letterSpacing: '-0.01em',
        lineHeight: 1.2,
      }}>
        {caption}
      </div>
    </AbsoluteFill>
  );
};
