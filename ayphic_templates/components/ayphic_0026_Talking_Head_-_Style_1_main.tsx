import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { Video, Audio } from "@remotion/media";
import ReelStyleIntro from "./src/components/ReelStyleIntro.jsx";
export const ayphic = {
  schemaVersion: 1,
  width: 1920,
  height: 1080,
  fps: 30,
  durationInFrames: 300,
  backgroundColor: "#000000",
  tracks: [{
    id: "T1",
    name: "Track 1"
  }, {
    id: "T2",
    name: "Reel Style Intro"
  }, {
    id: "A1",
    name: "SFX"
  }]
};
export default function AyphicProject() {
  return <AbsoluteFill style={{
    backgroundColor: "#000000"
  }}><Sequence from={0} durationInFrames={300} name="videoplayback.mp4"><div data-ayphic-id="el_8bb30fad" data-ayphic-type="video" data-ayphic-track="T1" data-ayphic-name="videoplayback.mp4" style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1920,
        height: 1080,
        zIndex: 0
      }}><Video src="https://api.ayphic.pro/uploads/6b02811250a652eff934d687/videos/1796097638938-pb3u2d55.mp4" trimBefore={0} objectFit="cover" style={{
          width: "100%",
          height: "100%"
        }} volume={1} trimAfter={300} /></div></Sequence><Sequence from={0} durationInFrames={300} name="Reel Style Intro (0-10s)"><div data-ayphic-id="el_reelintro" data-ayphic-type="motion" data-ayphic-track="T2" data-ayphic-name="Reel Style Intro (0-10s)" style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1920,
        height: 1080,
        zIndex: 5
      }}><ReelStyleIntro videoSrc="https://api.ayphic.pro/uploads/6b02811250a652eff934d687/videos/1796097638938-pb3u2d55.mp4" hookLead="What If I Told You" hookBold="Pro Sound" hookBoldFontSize={80} hookBold2="For $0?" greeting="Sound" nameLead="Like A" name="Studio" role="NO NEW GEAR | NO BUDGET" pillText="Free audio tip" label1a="Audio" label1b="Tip" label2a="Zero" label2b="Gear" badgeBig="10x" badgeSmall="BETTER SOUND" broll1="WHERE YOU RECORD" broll2="ZERO DOLLARS" broll3="No new mic. Just a new spot." broll4="NO GEAR NEEDED" /></div></Sequence><Sequence from={3} durationInFrames={21} name="SFX Hook Card Spin"><div data-ayphic-id="el_sfx01" data-ayphic-type="audio" data-ayphic-track="A1" data-ayphic-name="SFX Hook Card Spin" style={{
        position: "absolute",
        left: 0,
        top: 0,
        zIndex: 2000
      }}><Audio src="/sfx/whoosh.wav" /></div></Sequence><Sequence from={28} durationInFrames={15} name="SFX White Blob"><div data-ayphic-id="el_sfx02" data-ayphic-type="audio" data-ayphic-track="A1" data-ayphic-name="SFX White Blob" style={{
        position: "absolute",
        left: 0,
        top: 0,
        zIndex: 2001
      }}><Audio src="/sfx/fast-whoosh.wav" /></div></Sequence><Sequence from={50} durationInFrames={15} name="SFX Pill Pop"><div data-ayphic-id="el_sfx03" data-ayphic-type="audio" data-ayphic-track="A1" data-ayphic-name="SFX Pill Pop" style={{
        position: "absolute",
        left: 0,
        top: 0,
        zIndex: 2002
      }}><Audio src="/sfx/premium-and-smooth-pop.wav" /></div></Sequence><Sequence from={120} durationInFrames={21} name="SFX Punch-In"><div data-ayphic-id="el_sfx04" data-ayphic-type="audio" data-ayphic-track="A1" data-ayphic-name="SFX Punch-In" style={{
        position: "absolute",
        left: 0,
        top: 0,
        zIndex: 2003
      }}><Audio src="/sfx/whoosh.wav" /></div></Sequence><Sequence from={124} durationInFrames={12} name="SFX Badge Pop"><div data-ayphic-id="el_sfx05" data-ayphic-type="audio" data-ayphic-track="A1" data-ayphic-name="SFX Badge Pop" style={{
        position: "absolute",
        left: 0,
        top: 0,
        zIndex: 2004
      }}><Audio src="/sfx/smooth-pop.wav" /></div></Sequence><Sequence from={144} durationInFrames={12} name="SFX Label Backspace"><div data-ayphic-id="el_sfx06" data-ayphic-type="audio" data-ayphic-track="A1" data-ayphic-name="SFX Label Backspace" style={{
        position: "absolute",
        left: 0,
        top: 0,
        zIndex: 2005
      }}><Audio src="/sfx/ui-backspace.wav" /></div></Sequence><Sequence from={150} durationInFrames={24} name="SFX B-Roll Rise"><div data-ayphic-id="el_sfx07" data-ayphic-type="audio" data-ayphic-track="A1" data-ayphic-name="SFX B-Roll Rise" style={{
        position: "absolute",
        left: 0,
        top: 0,
        zIndex: 2006
      }}><Audio src="/sfx/simple-whoosh.wav" /></div></Sequence><Sequence from={188} durationInFrames={18} name="SFX B-Roll Pan"><div data-ayphic-id="el_sfx08" data-ayphic-type="audio" data-ayphic-track="A1" data-ayphic-name="SFX B-Roll Pan" style={{
        position: "absolute",
        left: 0,
        top: 0,
        zIndex: 2007
      }}><Audio src="/sfx/simple-whoosh-2.wav" /></div></Sequence><Sequence from={230} durationInFrames={18} name="SFX White Wipe"><div data-ayphic-id="el_sfx09" data-ayphic-type="audio" data-ayphic-track="A1" data-ayphic-name="SFX White Wipe" style={{
        position: "absolute",
        left: 0,
        top: 0,
        zIndex: 2008
      }}><Audio src="/sfx/fast-whoosh-2.wav" /></div></Sequence><Sequence from={262} durationInFrames={21} name="SFX Whip Reveal"><div data-ayphic-id="el_sfx10" data-ayphic-type="audio" data-ayphic-track="A1" data-ayphic-name="SFX Whip Reveal" style={{
        position: "absolute",
        left: 0,
        top: 0,
        zIndex: 2009
      }}><Audio src="/sfx/whip.wav" /></div></Sequence></AbsoluteFill>;
}
