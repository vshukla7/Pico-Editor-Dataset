import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { SceneA, SceneB } from "./components/NobodyIntro.jsx";
import { SceneC, SceneD } from "./components/NobodyIntro2.jsx";
import { SceneE } from "./components/NobodyIntro3.jsx";
import { Video } from "@remotion/media";
export const ayphic = {
  schemaVersion: 1,
  width: 1920,
  height: 1080,
  fps: 30,
  durationInFrames: 624,
  backgroundColor: "#000000",
  tracks: [{
    id: "T1",
    name: "Visual Track 1"
  }, {
    id: "T2",
    name: "Track 2"
  }]
};
export default function AyphicProject() {
  return <AbsoluteFill style={{
    backgroundColor: "#000000"
  }}>
      <Sequence from={0} durationInFrames={60}>
        <div data-ayphic-id="el_scene_light" data-ayphic-track="T1" data-ayphic-type="motion" data-ayphic-name="Scene 1 - Nobody (0-2s)" style={{
        position: "absolute",
        inset: 0,
        zIndex: 0
      }}>
          <SceneA />
        </div>
      </Sequence>
      <Sequence from={60} durationInFrames={93}>
        <div data-ayphic-id="el_scene_red" data-ayphic-track="T1" data-ayphic-type="motion" data-ayphic-name="Scene 2 - Gold text to Pricing Card (2-5s)" style={{
        position: "absolute",
        inset: 0,
        zIndex: 1
      }}>
          <SceneB />
        </div>
      </Sequence>
      <Sequence from={150} durationInFrames={100}>
        <div data-ayphic-id="el_scene_slide" data-ayphic-track="T1" data-ayphic-type="motion" data-ayphic-name="Scene 3 - Card to Q4 Kickoff Slide (5-8.3s)" style={{
        position: "absolute",
        inset: 0,
        zIndex: 2
      }}>
          <SceneC />
        </div>
      </Sequence>
      <Sequence from={240} durationInFrames={60}>
        <div data-ayphic-id="el_scene_worry" data-ayphic-track="T1" data-ayphic-type="motion" data-ayphic-name="Scene 4 - But you don't have to WORRY (8-10s)" style={{
        position: "absolute",
        inset: 0,
        zIndex: 3
      }}>
          <SceneD />
        </div>
      </Sequence>
      <Sequence from={300} durationInFrames={323}>
        <div data-ayphic-id="el_scene_platiroll" data-ayphic-track="T1" data-ayphic-type="motion" data-ayphic-name="Scene 5 - PlatiRoll logo, product cards, editor cards (10-20s)" style={{
        position: "absolute",
        inset: 0,
        zIndex: 4
      }}>
          <SceneE />
        </div>
      </Sequence>
    <Sequence from={0} durationInFrames={624} name="video.mp4"><div data-ayphic-id="el_78abadcf" data-ayphic-type="video" data-ayphic-track="T2" data-ayphic-name="video.mp4" style={{
        position: "absolute",
        left: 2008,
        top: 794,
        width: 1920,
        height: 1080,
        zIndex: 1000
      }}><Video src="/uploads/6a6b14bdb1fc271bc9c8d0e7/videos/proxy_1794669152396-des5ip98.mp4" trimBefore={0} objectFit="cover" style={{
          width: "100%",
          height: "100%"
        }} trimAfter={624} /></div></Sequence></AbsoluteFill>;
}
