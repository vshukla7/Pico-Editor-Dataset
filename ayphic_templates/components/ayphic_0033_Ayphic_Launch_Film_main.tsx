import React from 'react';
import {Sequence} from 'remotion';
import Film from './components/Film.jsx';

export const ayphic = {
  schemaVersion: 1,
  width: 1440,
  height: 1440,
  fps: 30,
  durationInFrames: 810,
  tracks: [{id: 'T1', name: 'Ayphic Launch Film'}],
};

export default function Main() {
  return (
    <>
      <Sequence from={0} durationInFrames={810}>
        <div data-ayphic-id="el_film" data-ayphic-track="T1" data-ayphic-type="motion" data-ayphic-name="Ayphic Launch Film" style={{position: 'absolute', inset: 0}}>
          <Film />
        </div>
      </Sequence>
    </>
  );
}
