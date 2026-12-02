import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { Audio } from "@remotion/media";
import OpusMotionFilm from "./components/OpusMotionFilm.jsx";
export const ayphic = {
  schemaVersion: 1,
  width: 1920,
  height: 1080,
  fps: 60,
  durationInFrames: 900,
  backgroundColor: "#F4EFE6",
  tracks: [{
    id: "T1",
    name: "Motion Film"
  }, {
    id: "A1",
    name: "Sound Design (120 BPM)"
  }]
};
const sfxBox = {
  position: "absolute",
  left: 0,
  top: 0,
  zIndex: 1000
};
export default function AyphicProject() {
  return <AbsoluteFill style={{
    backgroundColor: "#F4EFE6"
  }}>
      <Sequence from={0} durationInFrames={900}>
        <div data-ayphic-id="el_126b00ea" data-ayphic-track="T1" data-ayphic-type="motion" data-ayphic-name="Opus 5.5 Motion Film" style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1920,
        height: 1080,
        zIndex: 0,
        clipPath: "none"
      }}>
          <OpusMotionFilm t="" />
        </div>
      </Sequence>

      <Sequence from={60} durationInFrames={6} name="Click 1.0s">
        <div data-ayphic-id="el_sfx_click" data-ayphic-type="audio" data-ayphic-track="A1" data-ayphic-name="Click 1.0s" style={sfxBox}>
          <Audio src="/sfx/cinematic-click.wav" />
        </div>
      </Sequence>
      <Sequence from={60} durationInFrames={30} name="Toggle switch 1.0s">
        <div data-ayphic-id="el_sfx_switch" data-ayphic-type="audio" data-ayphic-track="A1" data-ayphic-name="Toggle switch 1.0s" style={sfxBox}>
          <Audio src="/sfx/switch.wav" />
        </div>
      </Sequence>
      <Sequence from={90} durationInFrames={44} name="Letters bend 1.5s">
        <div data-ayphic-id="el_sfx_gear1" data-ayphic-type="audio" data-ayphic-track="A1" data-ayphic-name="Letters bend 1.5s" style={sfxBox}>
          <Audio src="/sfx/soft-gear-1.wav" />
        </div>
      </Sequence>
      <Sequence from={180} durationInFrames={54} name="Dot jump 3.0s">
        <div data-ayphic-id="el_sfx_jump" data-ayphic-type="audio" data-ayphic-track="A1" data-ayphic-name="Dot jump 3.0s" style={sfxBox}>
          <Audio src="/sfx/smooth-and-fast-whoosh.wav" />
        </div>
      </Sequence>
      <Sequence from={210} durationInFrames={60} name="Dot lands 3.5s">
        <div data-ayphic-id="el_sfx_land" data-ayphic-type="audio" data-ayphic-track="A1" data-ayphic-name="Dot lands 3.5s" style={sfxBox}>
          <Audio src="/sfx/data-collect.wav" />
        </div>
      </Sequence>
      <Sequence from={354} durationInFrames={36} name="Riser 5.9s">
        <div data-ayphic-id="el_sfx_riser1" data-ayphic-type="audio" data-ayphic-track="A1" data-ayphic-name="Riser 5.9s" style={sfxBox}>
          <Audio src="/sfx/premium-riser.wav" />
        </div>
      </Sequence>
      <Sequence from={390} durationInFrames={30} name="Circle fills 6.5s">
        <div data-ayphic-id="el_sfx_fill" data-ayphic-type="audio" data-ayphic-track="A1" data-ayphic-name="Circle fills 6.5s" style={sfxBox}>
          <Audio src="/sfx/smooth-pop.wav" />
        </div>
      </Sequence>
      <Sequence from={420} durationInFrames={36} name="Square rotates 7.0s">
        <div data-ayphic-id="el_sfx_rotate" data-ayphic-type="audio" data-ayphic-track="A1" data-ayphic-name="Square rotates 7.0s" style={sfxBox}>
          <Audio src="/sfx/soft-gear-2.wav" />
        </div>
      </Sequence>
      <Sequence from={450} durationInFrames={30} name="Pill stretch 7.5s">
        <div data-ayphic-id="el_sfx_stretch" data-ayphic-type="audio" data-ayphic-track="A1" data-ayphic-name="Pill stretch 7.5s" style={sfxBox}>
          <Audio src="/sfx/ui-stretch.wav" />
        </div>
      </Sequence>
      <Sequence from={480} durationInFrames={30} name="Contract to dot 8.0s">
        <div data-ayphic-id="el_sfx_contract" data-ayphic-type="audio" data-ayphic-track="A1" data-ayphic-name="Contract to dot 8.0s" style={sfxBox}>
          <Audio src="/sfx/meadia-pop.wav" />
        </div>
      </Sequence>
      <Sequence from={600} durationInFrames={48} name="Type opens 10.0s">
        <div data-ayphic-id="el_sfx_open" data-ayphic-type="audio" data-ayphic-track="A1" data-ayphic-name="Type opens 10.0s" style={sfxBox}>
          <Audio src="/sfx/high-and-fast-whoosh.wav" />
        </div>
      </Sequence>
      <Sequence from={630} durationInFrames={60} name="Halftone swells 10.5s">
        <div data-ayphic-id="el_sfx_swell" data-ayphic-type="audio" data-ayphic-track="A1" data-ayphic-name="Halftone swells 10.5s" style={sfxBox}>
          <Audio src="/sfx/rjd-riser.wav" />
        </div>
      </Sequence>
      <Sequence from={690} durationInFrames={60} name="Flip to black 11.5s">
        <div data-ayphic-id="el_sfx_flip" data-ayphic-type="audio" data-ayphic-track="A1" data-ayphic-name="Flip to black 11.5s" style={sfxBox}>
          <Audio src="/sfx/sweet-ui-open.wav" />
        </div>
      </Sequence>
      <Sequence from={720} durationInFrames={10} name="Line 2 12.0s">
        <div data-ayphic-id="el_sfx_line2" data-ayphic-type="audio" data-ayphic-track="A1" data-ayphic-name="Line 2 12.0s" style={sfxBox}>
          <Audio src="/sfx/ui-granular-button-select.wav" />
        </div>
      </Sequence>
      <Sequence from={750} durationInFrames={14} name="Line 3 12.5s">
        <div data-ayphic-id="el_sfx_line3" data-ayphic-type="audio" data-ayphic-track="A1" data-ayphic-name="Line 3 12.5s" style={sfxBox}>
          <Audio src="/sfx/ui-granular-button-select-9.wav" />
        </div>
      </Sequence>
      <Sequence from={780} durationInFrames={120} name="Return 13.0s">
        <div data-ayphic-id="el_sfx_return" data-ayphic-type="audio" data-ayphic-track="A1" data-ayphic-name="Return 13.0s" style={sfxBox}>
          <Audio src="/sfx/cinematic-low-whoosh.wav" />
        </div>
      </Sequence>
      
    </AbsoluteFill>;
}
