import React, { useCallback, useRef } from "react";
import {
  AbsoluteFill,
  HtmlInCanvas,
  type HtmlInCanvasOnInit,
  type HtmlInCanvasOnPaint,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { type GlState, initGl, paintGl } from "./gl";

// Deterministic 1D value noise so the jitter is identical across renders.
// Smooth (cosine) interpolation between integer samples gives continuous motion
// rather than per-frame hash snaps.
const hash1 = (n: number): number => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const valueNoise = (x: number, seed: number): number => {
  const i = Math.floor(x);
  const f = x - i;
  const a = hash1(i + seed);
  const b = hash1(i + 1 + seed);
  const u = 0.5 - 0.5 * Math.cos(f * Math.PI);
  return a * (1 - u) + b * u;
};

// Layered fBm — a few octaves of value noise — gives a nicely irregular but
// still smooth wander, instead of a pure sine.
const fbm = (x: number, seed: number): number => {
  let sum = 0;
  let amp = 1;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < 4; i++) {
    sum += valueNoise(x * freq, seed + i * 17) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return sum / norm;
};

const DemoContent: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scale = spring({
    fps,
    frame,
    config: { damping: 200 },
    durationInFrames: 30,
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#fff",
        color: "#14110d",
        fontFamily: "Arial, sans-serif",
        fontWeight: 500,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div
        style={{
          fontSize: 80,
          fontWeight: "bold",
          transform: `scale(${scale})`,
        }}
      >
        HTML-in-canvas
      </div>
    </AbsoluteFill>
  );
};

export const MagnifyingGlassComposition: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const gpuRef = useRef<GlState | null>(null);

  const aspect = width / height;

  const scale = spring({
    fps,
    frame,
    config: { damping: 200 },
    durationInFrames: 30,
    delay: 20,
  });

  // Lens radius in height-normalized units (0.2 = 20% of the frame height).
  const lensRadius = 0.2 * scale;
  const magnify = 2.4;

  // Noise-driven jitter around the center. Far more travel on X than Y so it
  // reads like someone scanning a line of text rather than drifting around.
  // Amplitudes are in v_uv space (0..1 across each axis).
  const jitterAmpX = 0.32; // ~410 px of horizontal sway
  const jitterAmpY = 0.025; // ~18 px of vertical sway
  const jitterSpeed = 0.3; // noise cycles per second

  const t = (frame / fps) * jitterSpeed;
  const nx = fbm(t, 0) * 2 - 1; // remap noise from [0,1] to [-1,1]
  const ny = fbm(t, 101) * 2 - 1;

  const lensX = 0.5 + nx * jitterAmpX;
  const lensY = 0.5 + ny * jitterAmpY;

  const onInit: HtmlInCanvasOnInit = useCallback(({ canvas }) => {
    const { gpu, cleanup } = initGl(canvas);
    gpuRef.current = gpu;
    return () => {
      cleanup();
      gpuRef.current = null;
    };
  }, []);

  const onPaint: HtmlInCanvasOnPaint = useCallback(
    ({ elementImage }) => {
      const gpu = gpuRef.current;
      if (!gpu) {
        return;
      }
      paintGl(gpu, elementImage, {
        lensX,
        lensY,
        lensRadius,
        aspect,
        magnify,
      });
    },
    [lensX, lensY, lensRadius, aspect, magnify],
  );

  return (
    <HtmlInCanvas
      width={width}
      height={height}
      onInit={onInit}
      onPaint={onPaint}
    >
      <DemoContent />
    </HtmlInCanvas>
  );
};
