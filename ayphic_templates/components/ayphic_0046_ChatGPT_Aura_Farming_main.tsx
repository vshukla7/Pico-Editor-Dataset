import React from "react";
import { AbsoluteFill, Sequence, Video, useCurrentFrame, interpolate, Easing } from "remotion";
import { Audio } from "@remotion/media";
import { FadeIn } from "ayphic-animations";
export const ayphic = {
  schemaVersion: 1,
  width: 1080,
  height: 1920,
  fps: 30,
  durationInFrames: 554,
  backgroundColor: "#000000",
  tracks: [{
    id: "T1",
    name: "Main",
    type: "video"
  }, {
    id: "T2",
    name: "Caption",
    type: "video"
  }]
};
const W = 1080;
const H = 1920;
const LEFT = 66;
const ANSWER_Y = 800;
const ICON_Y = 1010;
const BUBBLE_Y = 920;
const FONT = 'Roboto, "Helvetica Neue", Arial, sans-serif';
const clampOpts = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
const seg = (f, a, b, from = 0, to = 1, easing = Easing.out(Easing.cubic)) => interpolate(f, [a, b], [from, to], {
  ...clampOpts,
  easing
});

// deterministic pseudo-random in [-1, 1] for a given frame + seed
// deterministic pseudo-random in [-1, 1] for a given frame + seed
// deterministic pseudo-random in [-1, 1] for a given frame + seed
// deterministic pseudo-random in [-1, 1] for a given frame + seed
const rnd = (n, seed) => {
  const s = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453;
  return (s - Math.floor(s)) * 2 - 1;
};
const stroke = {
  fill: "none",
  stroke: "#fff",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round"
};
function Icon({
  kind
}) {
  return <svg width={56} height={56} viewBox="0 0 24 24" style={{
    display: "block"
  }}>
      {kind === "copy" && <g>
          <rect x="8" y="8" width="11" height="11" rx="2.5" {...stroke} />
          <path d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4H6.5A2.5 2.5 0 0 0 4 6.5v7A2.5 2.5 0 0 0 6.5 16H8" {...stroke} />
        </g>}
      {kind === "up" && <path d="M7 11v9H4v-9h3zm0 0l4-7c1.5 0 2.5 1 2.2 2.6L12.6 10H19a1.8 1.8 0 0 1 1.7 2.2l-1.6 6.3A2 2 0 0 1 17.2 20H7" {...stroke} />}
      {kind === "down" && <path d="M7 13V4H4v9h3zm0 0l4 7c1.5 0 2.5-1 2.2-2.6L12.6 14H19a1.8 1.8 0 0 0 1.7-2.2l-1.6-6.3A2 2 0 0 0 17.2 4H7" {...stroke} />}
      {kind === "speaker" && <g>
          <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z" {...stroke} />
          <path d="M15 9.5a3.5 3.5 0 0 1 0 5M17.5 7a7 7 0 0 1 0 10" {...stroke} />
        </g>}
      {kind === "share" && <g>
          <circle cx="6" cy="12" r="2.2" {...stroke} />
          <circle cx="17" cy="6" r="2.2" {...stroke} />
          <circle cx="17" cy="18" r="2.2" {...stroke} />
          <path d="M8 11l7-4M8 13l7 4" {...stroke} />
        </g>}
    </svg>;
}
function Dots({
  opacity
}) {
  return <div style={{
    display: "flex",
    flexDirection: "column",
    gap: 7,
    marginLeft: 12,
    opacity
  }}>
      {[0, 1, 2].map(i => <div key={i} style={{
      width: 7,
      height: 7,
      borderRadius: 7,
      background: "#fff"
    }} />)}
    </div>;
}
function Bubble({
  text,
  style
}) {
  return <div style={{
    position: "absolute",
    left: 0,
    width: W,
    top: BUBBLE_Y,
    display: "flex",
    justifyContent: "center",
    ...style
  }}>
      <div style={{
      padding: "30px 52px",
      borderRadius: 999,
      background: "linear-gradient(180deg,#1b2d63 0%,#0f1c45 100%)",
      boxShadow: "0 0 40px rgba(40,80,200,0.35), inset 0 0 0 2px rgba(120,150,255,0.18)",
      color: "#fff",
      fontFamily: FONT,
      fontSize: 48,
      fontWeight: 500,
      whiteSpace: "nowrap"
    }}>
        {text}
      </div>
    </div>;
}
function Answer({
  f,
  text
}) {
  const words = text.split(" ");
  const dotIn = seg(f, 0, 6);
  const dotShrink = seg(f, 8, 16, 1, 0.45);
  const dotOut = f > 16 ? 0 : 1;
  const iconStart = 40;
  const icons = ["copy", "up", "down", "speaker", "share"];
  return <div style={{
    position: "absolute",
    left: 0,
    top: 0,
    width: W,
    height: H
  }}>
      <div style={{
      position: "absolute",
      left: LEFT,
      top: ANSWER_Y,
      display: "flex",
      alignItems: "center",
      height: 100
    }}>
        <div style={{
        position: "absolute",
        left: 0,
        width: 34,
        height: 34,
        borderRadius: 34,
        background: "#fff",
        opacity: dotIn * dotOut,
        transform: "scale(" + dotShrink + ")"
      }} />
        <div style={{
        display: "flex",
        gap: 22,
        fontFamily: FONT,
        fontSize: 74,
        color: "#fff",
        fontWeight: 400
      }}>
          {words.map((w, i) => {
          const s = 20 + i * 7;
          return <span key={i} style={{
            opacity: seg(f, s, s + 6),
            filter: "blur(" + seg(f, s, s + 7, 10, 0) + "px)"
          }}>
                {w}
              </span>;
        })}
        </div>
      </div>
      <div style={{
      position: "absolute",
      left: LEFT,
      top: ICON_Y,
      display: "flex",
      alignItems: "center",
      gap: 42
    }}>
        {icons.map((k, i) => <div key={k} style={{
        opacity: seg(f, iconStart + i * 2, iconStart + i * 2 + 10)
      }}>
            <Icon kind={k} />
          </div>)}
        <Dots opacity={seg(f, iconStart + 14, iconStart + 22)} />
      </div>
    </div>;
}
function ChatIntro() {
  const frame = useCurrentFrame();
  const question1 = "What if i fail?";
  const question2 = "And if i fail again?";
  const answer = "Get back up.";
  const b1In = seg(frame, 21, 31);
  const b1Out = seg(frame, 38, 45);
  const a1Out = seg(frame, 116, 134, 0, 1, Easing.in(Easing.cubic));
  const b2In = seg(frame, 133, 143);
  const b2Out = seg(frame, 156, 168, 0, 1, Easing.in(Easing.cubic));
  const zoom = seg(frame, 275, 349, 1, 1.75, Easing.inOut(Easing.quad));
  const zoomBlur = seg(frame, 332, 349, 0, 5);
  const driftY = seg(frame, 275, 349, 0, 60, Easing.inOut(Easing.quad));
  return <div style={{
    position: "absolute",
    left: 0,
    top: 0,
    width: W,
    height: H,
    background: "#000",
    overflow: "hidden"
  }}>
      {frame >= 21 && frame < 47 ? <Bubble text={question1} style={{
      opacity: b1In * (1 - b1Out),
      transform: "translateX(" + (1 - b1In) * 260 + "px) scale(" + (1 + b1Out * 0.08) + ")",
      filter: "blur(" + (1 - b1In) * 10 + "px)"
    }} /> : null}

      {frame >= 47 && frame < 136 ? <div style={{
      position: "absolute",
      left: 0,
      top: 0,
      width: W,
      height: H,
      transform: "translateX(" + -a1Out * 1200 + "px)",
      opacity: 1 - a1Out * 0.6
    }}>
          <Answer f={frame - 47} text={answer} />
        </div> : null}

      {frame >= 133 && frame < 170 ? <Bubble text={question2} style={{
      opacity: b2In * (1 - b2Out),
      transform: "translate(" + b2Out * 900 + "px, " + (1 - b2In) * 18 + "px)",
      filter: "blur(" + ((1 - b2In) * 4 + b2Out * 12) + "px)"
    }} /> : null}

      {frame >= 170 ? <div style={{
      position: "absolute",
      left: 0,
      top: 0,
      width: W,
      height: H,
      transformOrigin: LEFT + "px " + ANSWER_Y + "px",
      transform: "translateY(" + driftY + "px) scale(" + zoom + ")",
      filter: "blur(" + zoomBlur + "px)"
    }}>
          <Answer f={frame - 170} text={answer} />
        </div> : null}
    </div>;
}

// Handheld camera shake: smooth wobble + sharp random jitter, with a punchy burst every ~1s
// Handheld camera shake: smooth wobble + sharp random jitter, with a punchy burst every ~1s
// Handheld camera shake: smooth wobble + sharp random jitter, with a punchy burst every ~1s
// Handheld camera shake: smooth wobble + sharp random jitter, with a punchy burst every ~1s
function Shake({
  children
}) {
  const f = useCurrentFrame();
  const beat = f % 30;
  const burst = Math.max(0, 1 - beat / 8);
  const amp = 9 + burst * 22;
  const x = Math.sin(f * 1.9) * amp * 0.5 + rnd(f, 1) * amp * 0.6;
  const y = Math.cos(f * 2.3) * amp * 0.5 + rnd(f, 2) * amp * 0.6;
  const rot = rnd(f, 3) * (0.5 + burst * 1.4);
  const scale = 1.1 + burst * 0.03;
  return <div style={{
    position: "absolute",
    left: 0,
    top: 0,
    width: "100%",
    height: "100%",
    transform: "translate(" + x + "px, " + y + "px) rotate(" + rot + "deg) scale(" + scale + ")"
  }}>
      {children}
    </div>;
}

// "Give" cuts through a different font every 3 frames
// "Give" cuts through a different font every 3 frames
// "Give" cuts through a different font every 3 frames
// "Give" cuts through a different font every 3 frames
const GIVE_FONTS = [{
  family: "'Brush Script MT','Segoe Script',cursive",
  style: "italic",
  weight: 700,
  size: 82
}, {
  family: "Impact, 'Arial Black', sans-serif",
  style: "normal",
  weight: 400,
  size: 72
}, {
  family: "Georgia, 'Times New Roman', serif",
  style: "italic",
  weight: 800,
  size: 76
}, {
  family: "'Courier New', monospace",
  style: "normal",
  weight: 800,
  size: 68
}, {
  family: "'Trebuchet MS', Helvetica, sans-serif",
  style: "italic",
  weight: 900,
  size: 70
}, {
  family: "'Comic Sans MS','Chalkboard SE',cursive",
  style: "normal",
  weight: 700,
  size: 70
}, {
  family: "'Times New Roman', Times, serif",
  style: "normal",
  weight: 900,
  size: 78
}, {
  family: "fantasy, Papyrus, 'Luminari'",
  style: "normal",
  weight: 700,
  size: 74
}];
function GiveWord() {
  const f = useCurrentFrame();
  const idx = Math.floor(f / 3);
  const ft = GIVE_FONTS[idx * 3 % GIVE_FONTS.length];
  return <span style={{
    display: "inline-block",
    minWidth: 200,
    textAlign: "center",
    color: "#e3161f",
    fontFamily: ft.family,
    fontStyle: ft.style,
    fontWeight: ft.weight,
    fontSize: ft.size,
    lineHeight: 1
  }}>
      Give
    </span>;
}
export default function AyphicProject() {
  return <AbsoluteFill style={{
    backgroundColor: "#000000"
  }}>
      <Sequence from={0} durationInFrames={349}>
        <div data-ayphic-id="el_chat_intro" data-ayphic-track="T1" data-ayphic-type="motion" data-ayphic-name="Chat Intro: What if I fail?" style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1080,
        height: 1920,
        zIndex: 0
      }}>
          <ChatIntro />
        </div>
      </Sequence>

      <Sequence from={349} durationInFrames={205}>
        <div data-ayphic-id="el_runner_clip" data-ayphic-track="T1" data-ayphic-type="video" data-ayphic-name="Runner Clip (stock stand-in)" style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1080,
        height: 1920,
        zIndex: 1,
        overflow: "hidden"
      }}>
          <FadeIn duration={32}><Shake>
            <Video src="https://videos.pexels.com/video-files/7187118/7187118-hd_1080_1920_24fps.mp4" style={{
              width: "100%",
              height: "100%",
              objectFit: "cover"
            }} />
          </Shake></FadeIn>
        </div>
      </Sequence>

      <Sequence from={349} durationInFrames={205}>
        <div data-ayphic-id="el_caption_never_give_up" data-ayphic-track="T2" data-ayphic-type="text" data-ayphic-name="Never Give Up..!" style={{
        position: "absolute",
        left: 0,
        top: 880,
        width: 1080,
        height: 79,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        gap: 18,
        fontFamily: "Montserrat, Poppins, 'Helvetica Neue', Arial, sans-serif",
        fontWeight: 800,
        fontSize: 66,
        color: "rgb(255, 255, 255)",
        textShadow: "0 2px 10px rgba(0,0,0,0.55)",
        zIndex: 1000,
        x: 0,
        y: 880
      }}>
          <span>Never</span>
          <GiveWord />
          <span>Up..!</span>
          <span>📈</span>
        </div>
      </Sequence>

      <Sequence from={0} durationInFrames={551} name="bg_music.mp3">
        <div data-ayphic-id="el_9c701c7d" data-ayphic-type="audio" data-ayphic-track="T2" data-ayphic-name="bg_music.mp3" style={{
        position: "absolute",
        left: 200,
        top: 200,
        width: 300,
        height: 300,
        display: "none",
        zIndex: 2000
      }}>
          <Audio src="https://api.ayphic.pro/uploads/6b02811250a652eff934d687/audios/1795962425635-d24dbbvx.mp3" trimBefore={0} />
        </div>
      </Sequence>
    </AbsoluteFill>;
}
