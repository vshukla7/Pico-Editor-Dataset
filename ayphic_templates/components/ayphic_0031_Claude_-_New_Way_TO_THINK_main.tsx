import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { Audio, Video } from "@remotion/media";
import { PaperBackground, TypeScene, FlashTile, CollageScene } from "./src/components/Scenes";
import { AsteriskGlyph, PixelBurst, FireVideo, FireText, Clip, VID } from "./src/components/Scenes2";
import { GradeClip, TempleScene, PlateII, VID3 } from "./src/components/Scenes3";
import { PlateTools } from "./src/components/Scenes4";
export const ayphic = {
  schemaVersion: 1,
  width: 1920,
  height: 1080,
  fps: 30,
  durationInFrames: 600,
  backgroundColor: "#F6F4F7",
  tracks: [{
    id: "T2",
    name: "Paper Background",
    type: "video"
  }, {
    id: "T3",
    name: "Kinetic Type",
    type: "video"
  }, {
    id: "T4",
    name: "Flash Tile",
    type: "video"
  }, {
    id: "T5",
    name: "Collage Burst",
    type: "video"
  }, {
    id: "T6",
    name: "Glyph + Pixel Burst",
    type: "video"
  }, {
    id: "T7",
    name: "Bonfire Plate",
    type: "video"
  }, {
    id: "T8",
    name: "Fire Text",
    type: "video"
  }, {
    id: "T9",
    name: "History Montage",
    type: "video"
  }, {
    id: "T10",
    name: "Plate II",
    type: "video"
  }, {
    id: "A1",
    name: "Voiceover",
    type: "audio",
    hidden: true
  }, {
    id: "A2",
    name: "SFX",
    type: "audio",
    muted: false,
    hidden: false
  }]
};
const full = {
  position: "absolute",
  left: 0,
  top: 0,
  width: 1920,
  height: 1080
};
const aud = {
  position: "absolute",
  left: 0,
  top: 0,
  zIndex: 5000
};
export default function AyphicProject() {
  return <AbsoluteFill style={{
    backgroundColor: "#F6F4F7"
  }}>
      

      <Sequence from={0} durationInFrames={300} name="Paper Background">
        <div data-ayphic-id="el_paperbg" data-ayphic-type="motion" data-ayphic-track="T2" data-ayphic-name="Paper + Dot Grid" style={{
        ...full,
        zIndex: 1
      }}>
          <PaperBackground />
        </div>
      </Sequence>

      <Sequence from={0} durationInFrames={80} name="Kinetic Type">
        <div data-ayphic-id="el_typescene" data-ayphic-type="motion" data-ayphic-track="T3" data-ayphic-name="long before we had language" style={{
        ...full,
        zIndex: 2
      }}>
          <TypeScene />
        </div>
      </Sequence>

      <Sequence from={75} durationInFrames={38} name="Flash Tile">
        <div data-ayphic-id="el_flashtile" data-ayphic-type="motion" data-ayphic-track="T4" data-ayphic-name="Image Flash Tile" style={{
        ...full,
        zIndex: 3
      }}>
          <FlashTile />
        </div>
      </Sequence>

      <Sequence from={112} durationInFrames={62} name="Collage Burst">
        <div data-ayphic-id="el_collage" data-ayphic-type="motion" data-ayphic-track="T5" data-ayphic-name="Cave-art Collage Burst" style={{
        ...full,
        zIndex: 4
      }}>
          <CollageScene />
        </div>
      </Sequence>

      

      <Sequence from={162} durationInFrames={22} name="Asterisk Glyph">
        <div data-ayphic-id="el_asterisk" data-ayphic-type="motion" data-ayphic-track="T6" data-ayphic-name="Asterisk + Corner Dots" style={{
        ...full,
        zIndex: 5
      }}>
          <AsteriskGlyph />
        </div>
      </Sequence>

      <Sequence from={186} durationInFrames={40} name="Bonfire">
        <div data-ayphic-id="el_fire" data-ayphic-type="video" data-ayphic-track="T7" data-ayphic-name="Bonfire (Pexels)" style={{
        ...full,
        zIndex: 6,
        left: -11,
        top: 3,
        x: -11,
        y: 3
      }} data-ayphic-src="https://videos.pexels.com/video-files/6900893/6900893-hd_1280_720_30fps.mp4" data-ayphic-muted="true">
          <FireVideo />
        </div>
      </Sequence>

      <Sequence from={176} durationInFrames={18} name="Pixel Burst">
        <div data-ayphic-id="el_pixelburst" data-ayphic-type="motion" data-ayphic-track="T6" data-ayphic-name="Pixel Fire Burst" style={{
        ...full,
        zIndex: 8
      }}>
          <PixelBurst />
        </div>
      </Sequence>

      <Sequence from={186} durationInFrames={40} name="Fire Text">
        <div data-ayphic-id="el_firetext" data-ayphic-type="text" data-ayphic-track="T8" data-ayphic-name="✳ We had fire" style={{
        ...full,
        zIndex: 9,
        left: 50,
        top: 0,
        x: 50,
        y: 0,
        width: 1870,
        height: 88,
        fontSize: 74
      }}>
          <FireText />
        </div>
      </Sequence>

      <Sequence from={225} durationInFrames={30} name="Petra">
        <div data-ayphic-id="el_m_petra" data-ayphic-type="video" data-ayphic-track="T9" data-ayphic-name="Petra (Pexels)" style={{
        ...full,
        zIndex: 7
      }} data-ayphic-src="https://videos.pexels.com/video-files/5362455/5362455-hd_1280_720_25fps.mp4" data-ayphic-muted="true">
          <Clip src={VID.petra} dur={30} from={1.0} to={1.14} origin="62% 60%" filter="contrast(1.05) saturate(1.1)" />
        </div>
      </Sequence>
      <Sequence from={255} durationInFrames={8} name="Palm Sky">
        <div data-ayphic-id="el_m_palm" data-ayphic-type="video" data-ayphic-track="T9" data-ayphic-name="Palms + Sky (Pexels)" style={{
        ...full,
        zIndex: 7
      }} data-ayphic-src="https://videos.pexels.com/video-files/5744351/5744351-hd_1366_656_28fps.mp4" data-ayphic-muted="true">
          <Clip src={VID.palm} dur={8} from={1.0} to={1.05} filter="sepia(0.25) saturate(1.1)" />
        </div>
      </Sequence>
      <Sequence from={263} durationInFrames={7} name="Stone Relief">
        <div data-ayphic-id="el_m_relief" data-ayphic-type="video" data-ayphic-track="T9" data-ayphic-name="Stone Relief (Pexels)" style={{
        ...full,
        zIndex: 7
      }} data-ayphic-src="https://videos.pexels.com/video-files/20143616/20143616-hd_1920_1080_24fps.mp4" data-ayphic-muted="true">
          <Clip src={VID.relief} dur={7} from={1.08} to={1.0} filter="grayscale(0.4) contrast(1.05)" />
        </div>
      </Sequence>
      <Sequence from={270} durationInFrames={20} name="Smokestacks">
        <div data-ayphic-id="el_m_smoke" data-ayphic-type="video" data-ayphic-track="T9" data-ayphic-name="Smokestacks (Pexels)" style={{
        ...full,
        zIndex: 7
      }} data-ayphic-src="https://videos.pexels.com/video-files/6535157/6535157-hd_1920_1080_25fps.mp4" data-ayphic-muted="true">
          <Clip src={VID.smoke} dur={20} from={1.0} to={1.1} origin="30% 80%" filter="saturate(1.15)" />
        </div>
      </Sequence>
      <Sequence from={290} durationInFrames={18} name="Watch">
        <div data-ayphic-id="el_m_watch" data-ayphic-type="video" data-ayphic-track="T9" data-ayphic-name="Pocket Watch (Pexels)" style={{
        ...full,
        zIndex: 7
      }} data-ayphic-src="https://videos.pexels.com/video-files/4952881/4952881-hd_1920_1080_30fps.mp4" data-ayphic-muted="true">
          <Clip src={VID.watch} dur={18} from={1.15} to={1.0} filter="sepia(0.2) contrast(1.05)" />
        </div>
      </Sequence>

      <Sequence from={3} durationInFrames={48} name="Glyph Scatter Whoosh">
        <div data-ayphic-id="el_sfx_scatter" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Glyph Scatter Whoosh" style={{
        display: "block",
        zIndex: 10000
      }}>
          <Audio src="/sfx/cinematic-low-whoosh.wav" volume={0.25} />
        </div>
      </Sequence>

      <Sequence from={7} durationInFrames={6} name="Word Tick 1">
        <div data-ayphic-id="el_sfx_w1" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Word Tick: long" style={{
        display: "block",
        zIndex: 10001
      }}>
          <Audio src="/sfx/ui-granular-button-select.wav" volume={0.35} />
        </div>
      </Sequence>
      <Sequence from={14} durationInFrames={6} name="Word Tick 2">
        <div data-ayphic-id="el_sfx_w2" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Word Tick: before" style={{
        display: "block",
        zIndex: 10002
      }}>
          <Audio src="/sfx/ui-granular-button-select.wav" volume={0.35} />
        </div>
      </Sequence>
      <Sequence from={21} durationInFrames={6} name="Word Tick 3">
        <div data-ayphic-id="el_sfx_w3" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Word Tick: we" style={{
        display: "block",
        zIndex: 10003
      }}>
          <Audio src="/sfx/ui-granular-button-select.wav" volume={0.35} />
        </div>
      </Sequence>
      <Sequence from={28} durationInFrames={6} name="Word Tick 4">
        <div data-ayphic-id="el_sfx_w4" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Word Tick: had" style={{
        display: "block",
        zIndex: 10004
      }}>
          <Audio src="/sfx/ui-granular-button-select.wav" volume={0.35} />
        </div>
      </Sequence>
      <Sequence from={36} durationInFrames={6} name="Word Tick 5">
        <div data-ayphic-id="el_sfx_w5" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Word Tick: language" style={{
        display: "block",
        zIndex: 10005
      }}>
          <Audio src="/sfx/ui-granular-button-select-9.wav" volume={0.45} />
        </div>
      </Sequence>

      <Sequence from={50} durationInFrames={14} name="Text Erase">
        <div data-ayphic-id="el_sfx_erase" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Text Erase" style={{
        display: "block",
        zIndex: 10006
      }}>
          <Audio src="/sfx/ui-backspace.wav" volume={0.4} />
        </div>
      </Sequence>

      <Sequence from={75} durationInFrames={15} name="Tile Pop">
        <div data-ayphic-id="el_sfx_pop" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Tile Pop" style={{
        display: "block",
        zIndex: 10007
      }}>
          <Audio src="/sfx/smooth-pop.wav" volume={0.6} />
        </div>
      </Sequence>

      <Sequence from={82} durationInFrames={11} name="Flash Shutter 1">
        <div data-ayphic-id="el_sfx_sh1" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Shutter 1" style={{
        display: "block",
        zIndex: 10008
      }}>
          <Audio src="/sfx/camera-shutter.wav" volume={0.5} />
        </div>
      </Sequence>
      <Sequence from={90} durationInFrames={11} name="Flash Shutter 2">
        <div data-ayphic-id="el_sfx_sh2" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Shutter 2" style={{
        display: "block",
        zIndex: 10009
      }}>
          <Audio src="/sfx/camera-shutter.wav" volume={0.5} />
        </div>
      </Sequence>
      <Sequence from={97} durationInFrames={11} name="Flash Shutter 3">
        <div data-ayphic-id="el_sfx_sh3" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Shutter 3" style={{
        display: "block",
        zIndex: 10010
      }}>
          <Audio src="/sfx/camera-shutter.wav" volume={0.5} />
        </div>
      </Sequence>
      <Sequence from={105} durationInFrames={11} name="Flash Shutter 4">
        <div data-ayphic-id="el_sfx_sh4" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Shutter 4" style={{
        display: "block",
        zIndex: 10011
      }}>
          <Audio src="/sfx/camera-shutter.wav" volume={0.5} />
        </div>
      </Sequence>

      <Sequence from={81} durationInFrames={31} name="Riser">
        <div data-ayphic-id="el_sfx_riser" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Riser to Burst" style={{
        display: "block",
        zIndex: 10012
      }}>
          <Audio src="/sfx/rjd-riser.wav" volume={0.5} />
        </div>
      </Sequence>

      <Sequence from={109} durationInFrames={26} name="Burst Whoosh">
        <div data-ayphic-id="el_sfx_burst" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Collage Burst Whoosh" style={{
        display: "block",
        zIndex: 10013
      }}>
          <Audio src="/sfx/cinematic-fast-normal-whoosh.wav" volume={0.7} />
        </div>
      </Sequence>

      <Sequence from={118} durationInFrames={24} name="Paper Settle">
        <div data-ayphic-id="el_sfx_paper" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Paper Settle" style={{
        display: "block",
        zIndex: 10014
      }}>
          <Audio src="/sfx/page-turn.wav" volume={0.3} />
        </div>
      </Sequence>
    

      

      <Sequence from={150} durationInFrames={30} name="Collage Collapse">
        <div data-ayphic-id="el_sfx_collapse" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Collage Collapse" style={{
        display: "block",
        zIndex: 10015
      }}>
          <Audio src="/sfx/whoosh-deep-short.wav" volume={0.45} />
        </div>
      </Sequence>
      <Sequence from={164} durationInFrames={11} name="Glyph Click">
        <div data-ayphic-id="el_sfx_glyph" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Asterisk Glitch Click" style={{
        display: "block",
        zIndex: 10016
      }}>
          <Audio src="/sfx/ui-glitch-click.wav" volume={0.5} />
        </div>
      </Sequence>
      <Sequence from={174} durationInFrames={24} name="Pixel Burst Whoosh">
        <div data-ayphic-id="el_sfx_pxburst" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Pixel Burst" style={{
        display: "block",
        zIndex: 10017
      }}>
          <Audio src="/sfx/cinematic-fast-normal-whoosh.wav" volume={0.7} />
        </div>
      </Sequence>
      <Sequence from={189} durationInFrames={36} name="Typing">
        <div data-ayphic-id="el_sfx_typing" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Typing" style={{
        display: "block",
        zIndex: 10018
      }}>
          <Audio src="/sfx/ui-typing.wav" volume={0.3} />
        </div>
      </Sequence>
      <Sequence from={225} durationInFrames={10} name="Cut Whip 1">
        <div data-ayphic-id="el_sfx_c1" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Cut: Petra" style={{
        display: "block",
        zIndex: 10019
      }}>
          <Audio src="/sfx/whip.wav" volume={0.5} />
        </div>
      </Sequence>
      <Sequence from={255} durationInFrames={10} name="Cut Whip 2">
        <div data-ayphic-id="el_sfx_c2" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Cut: Palms" style={{
        display: "block",
        zIndex: 10020
      }}>
          <Audio src="/sfx/whip.wav" volume={0.5} />
        </div>
      </Sequence>
      <Sequence from={263} durationInFrames={10} name="Cut Whip 3">
        <div data-ayphic-id="el_sfx_c3" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Cut: Relief" style={{
        display: "block",
        zIndex: 10021
      }}>
          <Audio src="/sfx/whip.wav" volume={0.5} />
        </div>
      </Sequence>
      <Sequence from={270} durationInFrames={10} name="Cut Whip 4">
        <div data-ayphic-id="el_sfx_c4" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Cut: Smokestacks" style={{
        display: "block",
        zIndex: 10022
      }}>
          <Audio src="/sfx/whip.wav" volume={0.5} />
        </div>
      </Sequence>
      <Sequence from={290} durationInFrames={10} name="Cut Whip 5">
        <div data-ayphic-id="el_sfx_c5" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Cut: Watch" style={{
        display: "block",
        zIndex: 10023
      }}>
          <Audio src="/sfx/whip.wav" volume={0.5} />
        </div>
      </Sequence>
      <Sequence from={290} durationInFrames={10} name="Watch Ticking">
        <div data-ayphic-id="el_sfx_tick" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Watch Ticking" style={{
        display: "block",
        zIndex: 10024
      }}>
          <Audio src="/sfx/ma-tuttkile-stopwatch-3.wav" volume={0.3} />
        </div>
      </Sequence>
      <Sequence from={308} durationInFrames={7} name="Crowd">
        <div data-ayphic-id="el_m_crowd" data-ayphic-type="video" data-ayphic-track="T9" data-ayphic-name="Crowd (Pexels)" style={{
        ...full,
        zIndex: 7
      }} data-ayphic-src="https://videos.pexels.com/video-files/855564/855564-hd_1280_720_24fps.mp4" data-ayphic-muted="true">
          <GradeClip src={VID3.crowd} dur={7} from={1.0} to={1.06} filter="saturate(1.05) contrast(1.03)" />
        </div>
      </Sequence>
      <Sequence from={315} durationInFrames={52} name="City Day to Night">
        <div data-ayphic-id="el_m_city" data-ayphic-type="video" data-ayphic-track="T9" data-ayphic-name="City Day→Night (Pexels)" style={{
        ...full,
        zIndex: 7
      }} data-ayphic-src="https://videos.pexels.com/video-files/14549980/14549980-hd_1280_720_24fps.mp4" data-ayphic-muted="true">
          <GradeClip src={VID3.city} dur={52} from={1.0} to={1.12} origin="50% 60%" filter="saturate(1.1) contrast(1.05)" nightFade />
        </div>
      </Sequence>
      <Sequence from={367} durationInFrames={8} name="LA Skyline">
        <div data-ayphic-id="el_m_la" data-ayphic-type="video" data-ayphic-track="T9" data-ayphic-name="LA Skyline (Pexels)" style={{
        ...full,
        zIndex: 7
      }} data-ayphic-src="https://videos.pexels.com/video-files/8782953/8782953-hd_1920_1080_30fps.mp4" data-ayphic-muted="true">
          <GradeClip src={VID3.la} dur={8} from={1.0} to={1.05} filter="saturate(1.1)" />
        </div>
      </Sequence>
      <Sequence from={375} durationInFrames={7} name="Aerial Plains">
        <div data-ayphic-id="el_m_plains" data-ayphic-type="video" data-ayphic-track="T9" data-ayphic-name="Aerial Plains (Pexels)" style={{
        ...full,
        zIndex: 7
      }} data-ayphic-src="https://videos.pexels.com/video-files/12301437/12301437-hd_1920_1080_24fps.mp4" data-ayphic-muted="true">
          <GradeClip src={VID3.plains} dur={7} from={1.0} to={1.06} filter="saturate(1.1)" />
        </div>
      </Sequence>
      <Sequence from={382} durationInFrames={15} name="Venice Canal">
        <div data-ayphic-id="el_m_venice" data-ayphic-type="video" data-ayphic-track="T9" data-ayphic-name="Venice Canal (Pexels)" style={{
        ...full,
        zIndex: 7
      }} data-ayphic-src="https://videos.pexels.com/video-files/8783321/8783321-hd_1920_1080_30fps.mp4" data-ayphic-muted="true">
          <GradeClip src={VID3.venice} dur={15} from={1.0} to={1.08} filter="saturate(1.1)" />
        </div>
      </Sequence>
      <Sequence from={397} durationInFrames={8} name="Pyramid">
        <div data-ayphic-id="el_m_pyramid" data-ayphic-type="video" data-ayphic-track="T9" data-ayphic-name="Pyramid (Pexels)" style={{
        ...full,
        zIndex: 7
      }} data-ayphic-src="https://videos.pexels.com/video-files/16915514/16915514-hd_1280_720_30fps.mp4" data-ayphic-muted="true">
          <GradeClip src={VID3.pyramid} dur={8} from={1.0} to={1.1} origin="30% 80%" filter="contrast(1.1) saturate(1.05)" />
        </div>
      </Sequence>
      <Sequence from={405} durationInFrames={21} name="Temple + Caption">
        <div data-ayphic-id="el_m_temple" data-ayphic-type="video" data-ayphic-track="T9" data-ayphic-name="Temple + Caption (Pexels)" style={{
        ...full,
        zIndex: 7
      }} data-ayphic-src="https://videos.pexels.com/video-files/3985452/3985452-hd_1280_720_30fps.mp4" data-ayphic-muted="true">
          <TempleScene />
        </div>
      </Sequence>
      <Sequence from={426} durationInFrames={24} name="Plate II: Axe">
        <div data-ayphic-id="el_plate2" data-ayphic-type="motion" data-ayphic-track="T10" data-ayphic-name="Plate II — On the Persistence of Form" style={{
        ...full,
        zIndex: 7
      }}>
          <PlateII />
        </div>
      </Sequence>

      <Sequence from={308} durationInFrames={8} name="Cut Whip 6">
        <div data-ayphic-id="el_sfx_c6" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Cut: Crowd" style={{
        display: "block",
        zIndex: 10025
      }}>
          <Audio src="/sfx/whip.wav" volume={0.4} />
        </div>
      </Sequence>
      <Sequence from={315} durationInFrames={52} name="City Whoosh">
        <div data-ayphic-id="el_sfx_city" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX City Time-lapse Whoosh" style={{
        display: "block",
        zIndex: 10026
      }}>
          <Audio src="/sfx/cinematic-low-whoosh.wav" volume={0.3} />
        </div>
      </Sequence>
      <Sequence from={367} durationInFrames={8} name="Cut Whip 7">
        <div data-ayphic-id="el_sfx_c7" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Cut: LA" style={{
        display: "block",
        zIndex: 10027
      }}>
          <Audio src="/sfx/whip.wav" volume={0.4} />
        </div>
      </Sequence>
      <Sequence from={375} durationInFrames={8} name="Cut Whip 8">
        <div data-ayphic-id="el_sfx_c8" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Cut: Plains" style={{
        display: "block",
        zIndex: 10028
      }}>
          <Audio src="/sfx/whip.wav" volume={0.4} />
        </div>
      </Sequence>
      <Sequence from={382} durationInFrames={8} name="Cut Whip 9">
        <div data-ayphic-id="el_sfx_c9" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Cut: Venice" style={{
        display: "block",
        zIndex: 10029
      }}>
          <Audio src="/sfx/whip.wav" volume={0.4} />
        </div>
      </Sequence>
      <Sequence from={397} durationInFrames={8} name="Cut Whip 10">
        <div data-ayphic-id="el_sfx_c10" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Cut: Pyramid" style={{
        display: "block",
        zIndex: 10030
      }}>
          <Audio src="/sfx/whip.wav" volume={0.4} />
        </div>
      </Sequence>
      <Sequence from={408} durationInFrames={18} name="Temple Riser">
        <div data-ayphic-id="el_sfx_riser2" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Riser to Plate" style={{
        display: "block",
        zIndex: 10031
      }}>
          <Audio src="/sfx/rjd-riser.wav" volume={0.4} />
        </div>
      </Sequence>
      <Sequence from={426} durationInFrames={11} name="Plate Hit">
        <div data-ayphic-id="el_sfx_plate" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Plate Hit" style={{
        display: "block",
        zIndex: 10032
      }}>
          <Audio src="/sfx/ui-glitch-click.wav" volume={0.5} />
        </div>
      </Sequence>
      <Sequence from={428} durationInFrames={12} name="ASCII Typing">
        <div data-ayphic-id="el_sfx_ascii" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX ASCII Materialise" style={{
        display: "block",
        zIndex: 10033
      }}>
          <Audio src="/sfx/ui-typing.wav" volume={0.3} />
        </div>
      </Sequence>
      <Sequence from={437} durationInFrames={12} name="Axe Solid Pop">
        <div data-ayphic-id="el_sfx_axe" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Axe Resolves" style={{
        display: "block",
        zIndex: 10034
      }}>
          <Audio src="/sfx/smooth-pop.wav" volume={0.5} />
        </div>
      </Sequence>
      <Sequence from={450} durationInFrames={150} name="Plate II: Ten Tools + Closing Line">
        <div data-ayphic-id="el_platetools" data-ayphic-type="motion" data-ayphic-track="T10" data-ayphic-name="Plate II — Tools Cycle → Wearing a different tool" style={{
        ...full,
        zIndex: 7
      }}>
          <PlateTools />
        </div>
      </Sequence>

      <Sequence from={450} durationInFrames={6} name="Fig Tick 03"><div data-ayphic-id="el_sfx_f03" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Fig 03" style={{
        display: "block",
        zIndex: 10035
      }}><Audio src="/sfx/ui-granular-button-select.wav" volume={0.3} /></div></Sequence>
      <Sequence from={458} durationInFrames={6} name="Fig Tick 04"><div data-ayphic-id="el_sfx_f04" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Fig 04" style={{
        display: "block",
        zIndex: 10036
      }}><Audio src="/sfx/ui-granular-button-select.wav" volume={0.3} /></div></Sequence>
      <Sequence from={465} durationInFrames={6} name="Fig Tick 05"><div data-ayphic-id="el_sfx_f05" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Fig 05" style={{
        display: "block",
        zIndex: 10037
      }}><Audio src="/sfx/ui-granular-button-select.wav" volume={0.3} /></div></Sequence>
      <Sequence from={473} durationInFrames={6} name="Fig Tick 06"><div data-ayphic-id="el_sfx_f06" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Fig 06" style={{
        display: "block",
        zIndex: 10038
      }}><Audio src="/sfx/ui-granular-button-select.wav" volume={0.3} /></div></Sequence>
      <Sequence from={480} durationInFrames={6} name="Fig Tick 07"><div data-ayphic-id="el_sfx_f07" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Fig 07" style={{
        display: "block",
        zIndex: 10039
      }}><Audio src="/sfx/ui-granular-button-select-9.wav" volume={0.35} /></div></Sequence>
      <Sequence from={495} durationInFrames={6} name="Fig Tick 08"><div data-ayphic-id="el_sfx_f08" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Fig 08" style={{
        display: "block",
        zIndex: 10040
      }}><Audio src="/sfx/ui-granular-button-select.wav" volume={0.3} /></div></Sequence>
      <Sequence from={503} durationInFrames={6} name="Fig Tick 09"><div data-ayphic-id="el_sfx_f09" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Fig 09" style={{
        display: "block",
        zIndex: 10041
      }}><Audio src="/sfx/ui-granular-button-select.wav" volume={0.3} /></div></Sequence>
      <Sequence from={510} durationInFrames={6} name="Fig Tick 10"><div data-ayphic-id="el_sfx_f10" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Fig 10" style={{
        display: "block",
        zIndex: 10042
      }}><Audio src="/sfx/ui-granular-button-select.wav" volume={0.3} /></div></Sequence>
      <Sequence from={518} durationInFrames={6} name="Fig Tick 11"><div data-ayphic-id="el_sfx_f11" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Fig 11" style={{
        display: "block",
        zIndex: 10043
      }}><Audio src="/sfx/ui-granular-button-select.wav" volume={0.3} /></div></Sequence>
      <Sequence from={525} durationInFrames={8} name="Fig Tick 12"><div data-ayphic-id="el_sfx_f12" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Fig 12" style={{
        display: "block",
        zIndex: 10044
      }}><Audio src="/sfx/ui-granular-button-select-9.wav" volume={0.4} /></div></Sequence>
      <Sequence from={538} durationInFrames={12} name="Shrink Whoosh"><div data-ayphic-id="el_sfx_shrink" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Shrink to Icon" style={{
        display: "block",
        zIndex: 10045
      }}><Audio src="/sfx/whoosh-deep-short.wav" volume={0.4} /></div></Sequence>
      <Sequence from={546} durationInFrames={11} name="Icon Click"><div data-ayphic-id="el_sfx_icon" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Icon Click" style={{
        display: "block",
        zIndex: 10046
      }}><Audio src="/sfx/ui-glitch-click.wav" volume={0.5} /></div></Sequence>
      <Sequence from={559} durationInFrames={24} name="Closing Typing"><div data-ayphic-id="el_sfx_type2" data-ayphic-type="audio" data-ayphic-track="A2" data-ayphic-name="SFX Typing: Wearing a different tool" style={{
        display: "block",
        zIndex: 10047
      }}><Audio src="/sfx/ui-typing.wav" volume={0.3} /></div></Sequence>
    <Sequence from={0} durationInFrames={600} name="SaveInta.com_AQPgR_eI-C_BkKIFpWGUdG93WaU-8LOQ3BB684CLYm8XQWFGhDtbIrOGS0Pz2slLryGPtvtYyRumAgFt_5d5x64ma0at4M_D-aq74bw.mp4"><div data-ayphic-id="el_d8c53eed" data-ayphic-type="video" data-ayphic-track="A1" data-ayphic-name="SaveInta.com_AQPgR_eI-C_BkKIFpWGUdG93WaU-8LOQ3BB684CLYm8XQWFGhDtbIrOGS0Pz2slLryGPtvtYyRumAgFt_5d5x64ma0at4M_D-aq74bw.mp4" style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1920,
        height: 1080,
        zIndex: 1,
        display: "none"
      }}><Video src="blob:https://app.ayphic.pro/58a935c8-a585-4bcc-ba55-f7106810d010" trimBefore={0} objectFit="cover" style={{
          width: "100%",
          height: "100%"
        }} trimAfter={600} /></div></Sequence></AbsoluteFill>;
}
