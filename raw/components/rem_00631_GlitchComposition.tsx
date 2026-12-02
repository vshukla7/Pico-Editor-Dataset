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

type GlState = {
  gl: WebGL2RenderingContext;
  program: WebGLProgram;
  uTex: WebGLUniformLocation | null;
  uTime: WebGLUniformLocation | null;
  uIntensity: WebGLUniformLocation | null;
  uSeed: WebGLUniformLocation | null;
  uResolution: WebGLUniformLocation | null;
  uBg: WebGLUniformLocation | null;
  texture: WebGLTexture;
  vao: WebGLVertexArrayObject;
};

// Parse a CSS-ish color (#rgb, #rrggbb, #rrggbbaa, rgb(...), rgba(...),
// or the keyword "transparent") into a straight-alpha vec4 in [0, 1].
// Returns (0, 0, 0, 0) for unrecognized inputs — which is also the
// sentinel "no substrate" value the shader checks for.
const parseColor = (input: string): [number, number, number, number] => {
  const s = input.trim().toLowerCase();
  if (s === "transparent" || s.length === 0) {
    return [0, 0, 0, 0];
  }
  if (s.startsWith("#")) {
    const hex = s.slice(1);
    const expand = (h: string): string =>
      h.length === 3 || h.length === 4
        ? h
            .split("")
            .map((c) => c + c)
            .join("")
        : h;
    const full = expand(hex);
    if (full.length === 6 || full.length === 8) {
      const r = parseInt(full.slice(0, 2), 16) / 255;
      const g = parseInt(full.slice(2, 4), 16) / 255;
      const b = parseInt(full.slice(4, 6), 16) / 255;
      const a = full.length === 8 ? parseInt(full.slice(6, 8), 16) / 255 : 1;
      return [r, g, b, a];
    }
  }
  const match = s.match(
    /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/,
  );
  if (match) {
    return [
      Number(match[1]) / 255,
      Number(match[2]) / 255,
      Number(match[3]) / 255,
      match[4] === undefined ? 1 : Number(match[4]),
    ];
  }
  return [0, 0, 0, 0];
};

// Deterministic hash so the glitch pattern is identical across renders.
const hash = (n: number): number => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const VS = `#version 300 es
in vec2 a_pos;
in vec2 a_uv;
out vec2 v_uv;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
  v_uv = a_uv;
}`;

// Glitch shader.
//
// Combines a few classic CRT/VHS/digital-corruption tricks:
// - Horizontal slice displacement: the screen is split into noisy bands
//   that each get pushed sideways. Magnitude scales with u_intensity.
// - RGB channel split: red and blue are sampled with extra horizontal offset
//   inside slices to mimic chromatic aberration on signal loss.
// - Block tearing: rare strong bursts (driven by u_intensity) shove a small
//   rectangle of the image far to the side.
// - Scanlines: subtle dark horizontal lines and a small luminance jitter to
//   give the surface a CRT feel.
const FS = `#version 300 es
precision highp float;
uniform sampler2D u_tex;
uniform float u_time;
uniform float u_intensity;
uniform float u_seed;
uniform vec2 u_resolution;
// Optional substrate color (straight alpha). When u_bg.a > 0 the whole
// canvas is treated as if it were painted with this color beneath the
// HTML content, which gives chromatic aberration a surface to split
// against and restores the classic wide RGB glitch even when the
// source HTML has a transparent background. When u_bg.a == 0 the
// shader falls back to the tight-fringe behavior (virtual white is
// only synthesized inside the union of the three alpha-shifted masks).
uniform vec4 u_bg;
in vec2 v_uv;
out vec4 o;

float rand(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

float rand1(float x) {
  return fract(sin(x * 91.345) * 47453.5453);
}

void main() {
  vec2 uv = v_uv;

  // --- Horizontal slice displacement ---------------------------------------
  // Quantize y into ~40 horizontal bands; each band gets a random shift.
  float bands = 40.0;
  float band = floor(uv.y * bands);
  float bandRand = rand(vec2(band, floor(u_seed)));
  // Threshold: only some bands are "broken" at any given time.
  float broken = step(0.78 - 0.4 * u_intensity, bandRand);
  float slice = (rand(vec2(band * 1.3, floor(u_seed) + 1.0)) - 0.5)
              * 0.18 * u_intensity * broken;
  uv.x += slice;

  // --- Block tearing -------------------------------------------------------
  // One big rectangular tear that flickers on hard bursts.
  float burst = smoothstep(0.55, 0.95, u_intensity);
  float tearY = rand1(floor(u_seed) * 7.0);
  float tearH = 0.04 + 0.10 * rand1(floor(u_seed) * 13.0);
  float inTear = step(tearY, v_uv.y) * step(v_uv.y, tearY + tearH);
  uv.x += inTear * burst * (rand1(floor(u_seed) * 19.0) - 0.5) * 0.35;

  // --- Wrap so the displaced sample stays inside the texture --------------
  uv.x = fract(uv.x);

  // --- RGB channel split ---------------------------------------------------
  // Stronger chromatic aberration so fringes read clearly even at small
  // text sizes. Take the union (max) of the three sampled alphas so the
  // colored fringe extends past the central sample's alpha edge.
  //
  // The texture is premultiplied alpha, so transparent regions have
  // rgb = 0. If we used the premultiplied samples directly here, then on a
  // transparent background the per-channel "fringe" would be filled with
  // black instead of a colored shift — chromatic aberration only "works"
  // when there is something bright behind the ink for the lens to split.
  // To make the effect look right regardless of whether the user supplied
  // a background, we un-premultiply each sample to recover its actual
  // ink color, falling back to a "virtual substrate" color for fully
  // transparent samples. When u_bg.a == 0 the substrate is virtual white
  // (vec3(1.0)), which only shows up inside the union of the three
  // shifted alpha masks — so a fringe pixel that only the blue shift
  // reached lights up yellow. When u_bg.a > 0 the substrate is u_bg.rgb
  // and we also inflate the output alpha so the whole canvas becomes a
  // glitched surface — this is what you want when the source HTML has a
  // transparent background but you still want the classic wide RGB-split
  // look.
  float chroma = 0.014 + 0.040 * u_intensity + 0.025 * broken * u_intensity;
  vec4 rSamp = texture(u_tex, vec2(uv.x + chroma, uv.y));
  vec4 gSamp = texture(u_tex, uv);
  vec4 bSamp = texture(u_tex, vec2(uv.x - chroma, uv.y));
  vec3 substrate = u_bg.a > 0.0 ? u_bg.rgb : vec3(1.0);
  vec3 cR = rSamp.a > 0.0 ? rSamp.rgb / rSamp.a : substrate;
  vec3 cG = gSamp.a > 0.0 ? gSamp.rgb / gSamp.a : substrate;
  vec3 cB = bSamp.a > 0.0 ? bSamp.rgb / bSamp.a : substrate;
  vec3 col = vec3(cR.r, cG.g, cB.b);
  float a = max(max(max(rSamp.a, gSamp.a), bSamp.a), u_bg.a);

  // --- Scanlines + CRT vignette of brightness ------------------------------
  float scan = 0.92 + 0.08 * sin(v_uv.y * u_resolution.y * 1.5);
  col *= scan;

  // --- Per-line luminance jitter ------------------------------------------
  float jitter = (rand(vec2(floor(v_uv.y * u_resolution.y * 0.5),
                            floor(u_seed))) - 0.5)
               * 0.10 * u_intensity;
  col += jitter;

  // --- Color noise grain ---------------------------------------------------
  float grain = (rand(v_uv * u_resolution + u_seed) - 0.5) * 0.06;
  col += grain * (0.4 + u_intensity);

  // Re-premultiply by alpha so the additive jitter and grain above don't
  // leak into the transparent regions of the canvas. Without this the
  // shader writes non-zero RGB at alpha=0, which composites as garbage
  // when the canvas is laid over another surface.
  col *= a;

  o = vec4(col, a);
}`;

// Two triangles covering the viewport. Each vertex is (x, y, u, v).
const QUAD = new Float32Array([
  -1, -1, 0, 0, 1, -1, 1, 0, -1, 1, 0, 1, 1, -1, 1, 0, -1, 1, 0, 1, 1, 1, 1, 1,
]);

const linkProgram = (
  gl: WebGL2RenderingContext,
  vsSrc: string,
  fsSrc: string,
): WebGLProgram => {
  const vert = gl.createShader(gl.VERTEX_SHADER) as WebGLShader;
  gl.shaderSource(vert, vsSrc);
  gl.compileShader(vert);
  if (!gl.getShaderParameter(vert, gl.COMPILE_STATUS)) {
    throw new Error(`Vertex shader: ${gl.getShaderInfoLog(vert)}`);
  }

  const frag = gl.createShader(gl.FRAGMENT_SHADER) as WebGLShader;
  gl.shaderSource(frag, fsSrc);
  gl.compileShader(frag);
  if (!gl.getShaderParameter(frag, gl.COMPILE_STATUS)) {
    throw new Error(`Fragment shader: ${gl.getShaderInfoLog(frag)}`);
  }

  const program = gl.createProgram() as WebGLProgram;
  gl.attachShader(program, vert);
  gl.attachShader(program, frag);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(`Link: ${gl.getProgramInfoLog(program)}`);
  }
  gl.deleteShader(vert);
  gl.deleteShader(frag);
  return program;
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
        color: "#14110d",
        fontFamily: '"GT Planar", sans-serif',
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

// Default substrate for the glitch. Chromatic aberration needs a bright
// surface behind the ink for the RGB channels to split into colored
// fringes; without one, the effect shrinks to a thin halo at glyph
// edges and the bulk of the output reads as dark ink. Painting the
// substrate inside the shader means the demo content doesn't have to
// include a white <div> just to get the classic look, and callers can
// swap in any other color (or "transparent") if they'd rather
// composite the glitched ink over something else.
export const GlitchComposition: React.FC<{
  backgroundColor?: string;
}> = ({ backgroundColor = "white" }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const gpuRef = useRef<GlState | null>(null);

  const [bgR, bgG, bgB, bgA] = parseColor(backgroundColor);

  // Time in seconds.
  const t = frame / fps;

  // Base intensity: a slow breathing motion so the surface always shimmers.
  const base = 0.2 + 0.1 * (0.5 + 0.5 * Math.sin(t * 1.3));

  // Hard bursts: roughly one every ~60 frames, lasting ~6 frames each.
  // Pick the burst window from a hash of (frame / 60) so it's deterministic.
  const burstWindow = Math.floor(frame / 60);
  const burstStart = Math.floor(hash(burstWindow) * 54);
  const burstLen = 4 + Math.floor(hash(burstWindow + 1) * 6);
  const localFrame = frame - burstWindow * 60;
  const inBurst =
    localFrame >= burstStart && localFrame < burstStart + burstLen;
  const burstAmt = inBurst ? 0.6 + 0.4 * hash(frame * 2 + 5) : 0;

  // Final intensity: clamped to [0, 1].
  const intensity = Math.min(1, base + burstAmt);

  // Per-frame deterministic seed for the shader's noise.
  const seed = frame + 1;

  const onInit: HtmlInCanvasOnInit = useCallback(({ canvas }) => {
    const gl = canvas.getContext("webgl2", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
    });
    if (!gl) {
      throw new Error("WebGL2 unavailable");
    }

    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

    const program = linkProgram(gl, VS, FS);
    const uTex = gl.getUniformLocation(program, "u_tex");
    const uTime = gl.getUniformLocation(program, "u_time");
    const uIntensity = gl.getUniformLocation(program, "u_intensity");
    const uSeed = gl.getUniformLocation(program, "u_seed");
    const uResolution = gl.getUniformLocation(program, "u_resolution");
    const uBg = gl.getUniformLocation(program, "u_bg");

    const texture = gl.createTexture() as WebGLTexture;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    const buffer = gl.createBuffer() as WebGLBuffer;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, QUAD, gl.STATIC_DRAW);

    const vao = gl.createVertexArray() as WebGLVertexArrayObject;
    gl.bindVertexArray(vao);
    const locPos = gl.getAttribLocation(program, "a_pos");
    const locUv = gl.getAttribLocation(program, "a_uv");
    gl.enableVertexAttribArray(locPos);
    gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, 16, 0);
    gl.enableVertexAttribArray(locUv);
    gl.vertexAttribPointer(locUv, 2, gl.FLOAT, false, 16, 8);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    gpuRef.current = {
      gl,
      program,
      uTex,
      uTime,
      uIntensity,
      uSeed,
      uResolution,
      uBg,
      texture,
      vao,
    };

    return () => {
      gl.deleteProgram(program);
      gl.deleteTexture(texture);
      gl.deleteVertexArray(vao);
      gl.deleteBuffer(buffer);
      gpuRef.current = null;
    };
  }, []);

  const onPaint: HtmlInCanvasOnPaint = useCallback(
    ({ elementImage }) => {
      const gpu = gpuRef.current;
      if (!gpu) {
        return;
      }

      const { gl } = gpu;
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(gpu.program);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, gpu.texture);
      gl.texElementImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        elementImage,
      );

      if (gpu.uTex) gl.uniform1i(gpu.uTex, 0);
      if (gpu.uTime) gl.uniform1f(gpu.uTime, t);
      if (gpu.uIntensity) gl.uniform1f(gpu.uIntensity, intensity);
      if (gpu.uSeed) gl.uniform1f(gpu.uSeed, seed);
      if (gpu.uResolution)
        gl.uniform2f(
          gpu.uResolution,
          gl.drawingBufferWidth,
          gl.drawingBufferHeight,
        );
      if (gpu.uBg) gl.uniform4f(gpu.uBg, bgR, bgG, bgB, bgA);

      gl.bindVertexArray(gpu.vao);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    },
    [t, intensity, seed, bgR, bgG, bgB, bgA],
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
