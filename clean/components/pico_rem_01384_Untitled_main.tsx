import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import KineticGraphics from './src/components/KineticGraphics.jsx';

export const ayphic = {
  schemaVersion: 1,
  width: 1920,
  height: 1080,
  fps: 30,
  durationInFrames: 186,
  backgroundColor: '#07090E',
  tracks: [{
    id: "T1",
    name: "Track 1"
  }]
};

export default function AyphicProject() {
  return (
    <AbsoluteFill style={{
      backgroundColor: '#07090E'
    }}>
      <Sequence from={0} durationInFrames={186}>
        <KineticGraphics />
      </Sequence>
    </AbsoluteFill>
  );
}
