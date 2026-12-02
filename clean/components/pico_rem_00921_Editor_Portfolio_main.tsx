import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { Audio } from "@remotion/media";
import HookScene from "./src/components/HookScene";
import IdentityScene from "./src/components/IdentityScene";
import ResetScene from "./src/components/ResetScene";
import ProofScene from "./src/components/ProofScene";
import CtaScene from "./src/components/CtaScene";
export const ayphic = {
  schemaVersion: 1,
  width: 1080,
  height: 1920,
  fps: 30,
  durationInFrames: 618,
  backgroundColor: "#FFFFFF",
  tracks: [{
    id: "T1",
    name: "Scenes",
    type: "video"
  }, {
    id: "T2",
    name: "Identity",
    type: "video"
  }, {
    id: "T3",
    name: "Reset Wipe",
    type: "video"
  }, {
    id: "A1",
    name: "SFX 1",
    type: "audio"
  }, {
    id: "A2",
    name: "SFX 2",
    type: "audio"
  }, {
    id: "A3",
    name: "SFX 3 (risers/impacts)",
    type: "audio"
  }]
};
export default function AyphicProject() {
  return <AbsoluteFill style={{
    backgroundColor: "#FFFFFF"
  }}>
      <Sequence from={0} durationInFrames={40}>
        <div data-ayphic-id="el_actA_hook" data-ayphic-track="T1" data-ayphic-type="motion" data-ayphic-name="Act A: Hook (Looking For Video Editor)" style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1080,
        height: 1920,
        zIndex: 0
      }}>
          <HookScene />
        </div>
      </Sequence>
      <Sequence from={37} durationInFrames={216}>
        <div data-ayphic-id="el_actB_identity" data-ayphic-track="T2" data-ayphic-type="motion" data-ayphic-name="Act B: Identity (Hello, I'm Sanju)" style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1080,
        height: 1920,
        zIndex: 2
      }}>
          <IdentityScene />
        </div>
      </Sequence>
      <Sequence from={242} durationInFrames={29}>
        <div data-ayphic-id="el_actC_reset" data-ayphic-track="T3" data-ayphic-type="motion" data-ayphic-name="Act C: Reset Wipe + Arrow" style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1080,
        height: 1920,
        zIndex: 3
      }}>
          <ResetScene />
        </div>
      </Sequence>
      <Sequence from={271} durationInFrames={239}>
        <div data-ayphic-id="el_actD_proof" data-ayphic-track="T1" data-ayphic-type="motion" data-ayphic-name="Act D: Proof (Phone Reel)" style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1080,
        height: 1920,
        zIndex: 1
      }}>
          <ProofScene />
        </div>
      </Sequence>
      <Sequence from={510} durationInFrames={108}>
        <div data-ayphic-id="el_actE_cta" data-ayphic-track="T1" data-ayphic-type="motion" data-ayphic-name="Act E: CTA (DM NOW)" style={{
        position: "absolute",
        left: -8,
        top: 4,
        width: 1080,
        height: 1920,
        zIndex: 1,
        x: -8,
        y: 4
      }}>
          <CtaScene />
        </div>
      </Sequence>

      {/* ---------------- SFX ---------------- */}
      <Sequence from={3} durationInFrames={32} name="Squircle spin-in"><div data-ayphic-id="sfx_01" data-ayphic-type="audio" data-ayphic-track="A1" data-ayphic-name="Squircle spin-in" style={{
        position: "absolute",
        left: 0,
        top: 0,
        zIndex: 3000
      }}><Audio src="/sfx/sweet-ui-open.wav" volume={0.7} /></div></Sequence>
      <Sequence from={13} durationInFrames={15} name="Video pop"><div data-ayphic-id="sfx_02" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="Video pop" style={{
        position: "absolute",
        left: 0,
        top: 0,
        zIndex: 3000
      }}><Audio src="/sfx/smooth-pop.wav" /></div></Sequence>
      <Sequence from={19} durationInFrames={15} name="Editor pop"><div data-ayphic-id="sfx_03" data-ayphic-type="audio" data-ayphic-track="A3" data-ayphic-name="Editor pop" style={{
        position: "absolute",
        left: 0,
        top: 0,
        zIndex: 3000
      }}><Audio src="/sfx/smooth-pop.wav" volume={0.7} /></div></Sequence>
      <Sequence from={30} durationInFrames={26} name="Blob whoosh"><div data-ayphic-id="sfx_04" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="Blob whoosh" style={{
        position: "absolute",
        left: 0,
        top: 0,
        zIndex: 3000
      }}><Audio src="/sfx/cinematic-fast-normal-whoosh.wav" /></div></Sequence>
      <Sequence from={47} durationInFrames={15} name="Hello + pill pop"><div data-ayphic-id="sfx_05" data-ayphic-type="audio" data-ayphic-track="A1" data-ayphic-name="Hello + pill pop" style={{
        position: "absolute",
        left: 0,
        top: 0,
        zIndex: 3000
      }}><Audio src="/sfx/smooth-pop.wav" /></div></Sequence>
      <Sequence from={123} durationInFrames={17} name="Punch-in whoosh"><div data-ayphic-id="sfx_06" data-ayphic-type="audio" data-ayphic-track="A1" data-ayphic-name="Punch-in whoosh" style={{
        position: "absolute",
        left: 0,
        top: 0,
        zIndex: 3000
      }}><Audio src="/sfx/epic-fast-whoosh-345469.mp3" /></div></Sequence>
      <Sequence from={127} durationInFrames={24} name="5+ badge pop"><div data-ayphic-id="sfx_07" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="5+ badge pop" style={{
        position: "absolute",
        left: 0,
        top: 0,
        zIndex: 3000
      }}><Audio src="/sfx/meadia-pop.wav" /></div></Sequence>
      <Sequence from={175} durationInFrames={15} name="Tag slide pop"><div data-ayphic-id="sfx_08" data-ayphic-type="audio" data-ayphic-track="A1" data-ayphic-name="Tag slide pop" style={{
        position: "absolute",
        left: 0,
        top: 0,
        zIndex: 3000
      }}><Audio src="/sfx/smooth-pop.wav" /></div></Sequence>
      <Sequence from={209} durationInFrames={17} name="Punch-out whoosh"><div data-ayphic-id="sfx_09" data-ayphic-type="audio" data-ayphic-track="A1" data-ayphic-name="Punch-out whoosh" style={{
        position: "absolute",
        left: 0,
        top: 0,
        zIndex: 3000
      }}><Audio src="/sfx/epic-fast-whoosh-345469.mp3" /></div></Sequence>
      <Sequence from={238} durationInFrames={9} name="Button click"><div data-ayphic-id="sfx_10" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="Button click" style={{
        position: "absolute",
        left: 0,
        top: 0,
        zIndex: 3000
      }}><Audio src="/sfx/ui-button.wav" /></div></Sequence>
      <Sequence from={240} durationInFrames={30} name="Wipe whoosh"><div data-ayphic-id="sfx_11" data-ayphic-type="audio" data-ayphic-track="A1" data-ayphic-name="Wipe whoosh" style={{
        position: "absolute",
        left: 0,
        top: 0,
        zIndex: 3000
      }}><Audio src="/sfx/cinematic-fast-whoosh.wav" volume={0.9} /></div></Sequence>
      <Sequence from={271} durationInFrames={24} name="Hard cut hit"><div data-ayphic-id="sfx_12" data-ayphic-type="audio" data-ayphic-track="A1" data-ayphic-name="Hard cut hit" style={{
        position: "absolute",
        left: 0,
        top: 0,
        zIndex: 3000
      }}><Audio src="/sfx/ui-enter.wav" /></div></Sequence>
      <Sequence from={272} durationInFrames={24} name="Typing: Talking Head"><div data-ayphic-id="sfx_13" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="Typing: Talking Head" style={{
        position: "absolute",
        left: 0,
        top: 0,
        zIndex: 3000
      }}><Audio src="/sfx/ui-typing.wav" volume={0.5} /></div></Sequence>
      <Sequence from={310} durationInFrames={26} name="Pan 1"><div data-ayphic-id="sfx_14" data-ayphic-type="audio" data-ayphic-track="A1" data-ayphic-name="Pan 1" style={{
        position: "absolute",
        left: 0,
        top: 0,
        zIndex: 3000
      }}><Audio src="/sfx/cinematic-fast-normal-whoosh.wav" volume={0.8} /></div></Sequence>
      <Sequence from={362} durationInFrames={26} name="Pan 2"><div data-ayphic-id="sfx_15" data-ayphic-type="audio" data-ayphic-track="A1" data-ayphic-name="Pan 2" style={{
        position: "absolute",
        left: 0,
        top: 0,
        zIndex: 3000
      }}><Audio src="/sfx/cinematic-fast-normal-whoosh.wav" volume={0.8} /></div></Sequence>
      <Sequence from={383} durationInFrames={14} name="Backspace"><div data-ayphic-id="sfx_16" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="Backspace" style={{
        position: "absolute",
        left: 0,
        top: 0,
        zIndex: 3000
      }}><Audio src="/sfx/ui-backspace.wav" /></div></Sequence>
      <Sequence from={401} durationInFrames={24} name="Hard cut 2 hit"><div data-ayphic-id="sfx_17" data-ayphic-type="audio" data-ayphic-track="A1" data-ayphic-name="Hard cut 2 hit" style={{
        position: "absolute",
        left: 0,
        top: 0,
        zIndex: 3000
      }}><Audio src="/sfx/ui-enter.wav" /></div></Sequence>
      <Sequence from={403} durationInFrames={18} name="Typing: Motion Graphics"><div data-ayphic-id="sfx_18" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="Typing: Motion Graphics" style={{
        position: "absolute",
        left: 0,
        top: 0,
        zIndex: 3000
      }}><Audio src="/sfx/ui-typing.wav" volume={0.5} /></div></Sequence>
      <Sequence from={415} durationInFrames={24} name="Medal slam"><div data-ayphic-id="sfx_19" data-ayphic-type="audio" data-ayphic-track="A3" data-ayphic-name="Medal slam" style={{
        position: "absolute",
        left: 0,
        top: 0,
        zIndex: 3000
      }}><Audio src="/sfx/meadia-pop.wav" /></div></Sequence>
      <Sequence from={434} durationInFrames={26} name="Pan 3"><div data-ayphic-id="sfx_20" data-ayphic-type="audio" data-ayphic-track="A1" data-ayphic-name="Pan 3" style={{
        position: "absolute",
        left: 0,
        top: 0,
        zIndex: 3000
      }}><Audio src="/sfx/cinematic-fast-normal-whoosh.wav" volume={0.8} /></div></Sequence>
      <Sequence from={444} durationInFrames={45} name="Coin to note"><div data-ayphic-id="sfx_21" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="Coin to note" style={{
        position: "absolute",
        left: 0,
        top: 0,
        zIndex: 3000
      }}><Audio src="/sfx/cinematic-money-2.wav" volume={0.7} /></div></Sequence>
      <Sequence from={448} durationInFrames={62} name="Riser into CTA"><div data-ayphic-id="sfx_22" data-ayphic-type="audio" data-ayphic-track="A3" data-ayphic-name="Riser into CTA" style={{
        position: "absolute",
        left: 0,
        top: 0,
        zIndex: 3000
      }}><Audio src="/sfx/riser.wav" volume={0.8} /></div></Sequence>
      <Sequence from={486} durationInFrames={26} name="Pan 4"><div data-ayphic-id="sfx_23" data-ayphic-type="audio" data-ayphic-track="A1" data-ayphic-name="Pan 4" style={{
        position: "absolute",
        left: 0,
        top: 0,
        zIndex: 3000
      }}><Audio src="/sfx/cinematic-fast-normal-whoosh.wav" volume={0.8} /></div></Sequence>
      
      <Sequence from={510} durationInFrames={60} name="Flash impact"><div data-ayphic-id="sfx_25" data-ayphic-type="audio" data-ayphic-track="A3" data-ayphic-name="Flash impact" style={{
        position: "absolute",
        left: 0,
        top: 0,
        zIndex: 3000
      }}><Audio src="/sfx/dramatic-boomer.wav" volume={0.8} /></div></Sequence>
      
      <Sequence from={527} durationInFrames={6} name="Cursor click"><div data-ayphic-id="sfx_27" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="Cursor click" style={{
        position: "absolute",
        left: 0,
        top: 0,
        zIndex: 3000
      }}><Audio src="/sfx/ui-click-digital-04.wav" /></div></Sequence>
      <Sequence from={547} durationInFrames={15} name="DM pop"><div data-ayphic-id="sfx_28" data-ayphic-type="audio" data-ayphic-track="A1" data-ayphic-name="DM pop" style={{
        position: "absolute",
        left: 0,
        top: 0,
        zIndex: 3000
      }}><Audio src="/sfx/smooth-pop.wav" /></div></Sequence>
      <Sequence from={553} durationInFrames={30} name="NOW chime"><div data-ayphic-id="sfx_29" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="NOW chime" style={{
        position: "absolute",
        left: 0,
        top: 0,
        zIndex: 3000
      }}><Audio src="/sfx/ding.wav" volume={0.8} /></div></Sequence>
    </AbsoluteFill>;
}
