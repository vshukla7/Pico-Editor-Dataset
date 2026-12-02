import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { Video } from "@remotion/media";
import PaperBackground from "./src/components/PaperBackground";
import Footprints from "./src/components/Footprints";
import Visuals from "./src/components/Visuals";
import LyricLine from "./src/components/LyricLine";
export const ayphic = {
  schemaVersion: 1,
  width: 1920,
  height: 1080,
  fps: 30,
  durationInFrames: 1150,
  backgroundColor: "#000000",
  tracks: [{
    id: "T1",
    name: "Song (audio)",
    type: "video"
  }, {
    id: "T2",
    name: "Paper Background",
    type: "video"
  }, {
    id: "T3",
    name: "Lyric Visuals",
    type: "video"
  }, {
    id: "T5",
    name: "Footprints",
    type: "video",
    hidden: true
  }, {
    id: "T4",
    name: "Lyrics",
    type: "video"
  }]
};
export default function AyphicProject() {
  return <AbsoluteFill style={{
    backgroundColor: "#000000"
  }}>
      <Sequence from={0} durationInFrames={1150} name="GUZARISH (गुज़ारिश) - SATINDER SARTAAJ _ BHUSHAN KUMAR_360p.mp4">
        <div data-ayphic-id="el_f9f219b2" data-ayphic-type="video" data-ayphic-track="T1" data-ayphic-name="GUZARISH (गुज़ारिश) - SATINDER SARTAAJ _ BHUSHAN KUMAR_360p.mp4" style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1920,
        height: 1080,
        zIndex: 0,
        opacity: 0
      }}>
          <Video src="https://storage.googleapis.com/ayphic-media-prod/uploads/6b02811250a652eff934d687/videos/1795445523887-dxksnvie.mp4" trimBefore={1812} objectFit="cover" style={{
          width: "100%",
          height: "100%"
        }} trimAfter={2962} />
        </div>
      </Sequence>

      <Sequence from={0} durationInFrames={1150}>
        <div data-ayphic-id="el_paperbg" data-ayphic-type="motion" data-ayphic-track="T2" data-ayphic-name="Paper Background" style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1920,
        height: 1080,
        zIndex: 1
      }}>
          <PaperBackground />
        </div>
      </Sequence>

      <Sequence from={0} durationInFrames={210}>
        <div data-ayphic-id="el_vis1" data-ayphic-type="motion" data-ayphic-track="T3" data-ayphic-name="Visual 1: Clouds, Moon & Stars" style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1920,
        height: 1080,
        zIndex: 2
      }}>
          <Visuals scene={1} total={210} />
        </div>
      </Sequence>

      <Sequence from={210} durationInFrames={180}>
        <div data-ayphic-id="el_vis2" data-ayphic-type="motion" data-ayphic-track="T3" data-ayphic-name="Visual 2: Moon & Letters" style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1920,
        height: 1080,
        zIndex: 2
      }}>
          <Visuals scene={2} total={180} />
        </div>
      </Sequence>

      <Sequence from={390} durationInFrames={180}>
        <div data-ayphic-id="el_vis3" data-ayphic-type="motion" data-ayphic-track="T3" data-ayphic-name="Visual 3: Unveiled Eye" style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1920,
        height: 1080,
        zIndex: 2
      }}>
          <Visuals scene={3} total={180} />
        </div>
      </Sequence>

      <Sequence from={570} durationInFrames={210}>
        <div data-ayphic-id="el_vis4" data-ayphic-type="motion" data-ayphic-track="T3" data-ayphic-name="Visual 4: Handwritten Plea" style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1920,
        height: 1080,
        zIndex: 2
      }}>
          <Visuals scene={4} total={210} />
        </div>
      </Sequence>

      <Sequence from={780} durationInFrames={210}>
        <div data-ayphic-id="el_vis5" data-ayphic-type="motion" data-ayphic-track="T3" data-ayphic-name="Visual 5: Rose & Spring" style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1920,
        height: 1080,
        zIndex: 2
      }}>
          <Visuals scene={5} total={210} />
        </div>
      </Sequence>

      <Sequence from={990} durationInFrames={160}>
        <div data-ayphic-id="el_vis6" data-ayphic-type="motion" data-ayphic-track="T3" data-ayphic-name="Visual 6: Playful Butterflies" style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1920,
        height: 1080,
        zIndex: 2
      }}>
          <Visuals scene={6} total={160} />
        </div>
      </Sequence>

      <Sequence from={0} durationInFrames={210}>
        <div data-ayphic-id="el_footprints" data-ayphic-type="motion" data-ayphic-track="T5" data-ayphic-name="Walking Footprints (Line 1)" style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1920,
        height: 1080,
        zIndex: 2,
        display: "none"
      }}>
          <Footprints centerX={1500} stepEvery={20} visibleSteps={7} />
        </div>
      </Sequence>

      <Sequence from={0} durationInFrames={210}>
        <div data-ayphic-id="el_lyric1" data-ayphic-type="text" data-ayphic-track="T4" data-ayphic-name="Lyric 1 (01:00)" style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1920,
        height: 1080,
        zIndex: 3
      }}>
          <LyricLine a="ख़्वाबगाहों से हो चुकी है रवानगी" b="अभी बादलों पे छाएगी दीवानगी" total={210} />
        </div>
      </Sequence>

      <Sequence from={210} durationInFrames={180}>
        <div data-ayphic-id="el_lyric2" data-ayphic-type="text" data-ayphic-track="T4" data-ayphic-name="Lyric 2 (01:07)" style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1920,
        height: 1080,
        zIndex: 3
      }}>
          <LyricLine a="हमें चिट्ठियाँ मिली हैं माहताब से" b="चिट्ठियाँ मिली हैं माहताब से" total={180} />
        </div>
      </Sequence>

      <Sequence from={390} durationInFrames={180}>
        <div data-ayphic-id="el_lyric3" data-ayphic-type="text" data-ayphic-track="T4" data-ayphic-name="Lyric 3 (01:13)" style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1920,
        height: 1080,
        zIndex: 3
      }}>
          <LyricLine a="कोई बच नहीं पाएगा शबाब से" b="आज आए हैं हुज़ूर बेनक़ाब से" total={180} />
        </div>
      </Sequence>

      <Sequence from={570} durationInFrames={210}>
        <div data-ayphic-id="el_lyric4" data-ayphic-type="text" data-ayphic-track="T4" data-ayphic-name="Lyric 4 (01:19)" style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1920,
        height: 1080,
        zIndex: 3
      }}>
          <LyricLine a="गुज़ारिशों पे ग़ौर कीजिए" b="गुज़ारिशों पे ग़ौर कीजिए" total={210} />
        </div>
      </Sequence>

      <Sequence from={780} durationInFrames={210}>
        <div data-ayphic-id="el_lyric5" data-ayphic-type="text" data-ayphic-track="T4" data-ayphic-name="Lyric 5 (01:26)" style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1920,
        height: 1080,
        zIndex: 3
      }}>
          <LyricLine a="बात हुई है बहारों की गुलाब से" b="वाक़फ़ियतें भी हो गईं शादाब से" total={210} />
        </div>
      </Sequence>

      <Sequence from={990} durationInFrames={160}>
        <div data-ayphic-id="el_lyric6" data-ayphic-type="text" data-ayphic-track="T4" data-ayphic-name="Lyric 6 (01:33)" style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1920,
        height: 1080,
        zIndex: 3
      }}>
          <LyricLine a="वो तो माँगते हैं शोख़ियाँ जनाब से" b="गुज़ारिशों पे ग़ौर कीजिए" total={160} />
        </div>
      </Sequence>
    </AbsoluteFill>;
}
