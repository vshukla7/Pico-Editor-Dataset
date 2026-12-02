import React, { useCallback, useRef } from "react";
import {
  AbsoluteFill,
  HtmlInCanvas,
  type HtmlInCanvasOnInit,
  type HtmlInCanvasOnPaint,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

type GlState = {
  gl: WebGL2RenderingContext;
  program: WebGLProgram;
  uTex: WebGLUniformLocation | null;
  uStrength: WebGLUniformLocation | null;
  uAngle: WebGLUniformLocation | null;
  uShake: WebGLUniformLocation | null;
  texture: WebGLTexture;
  vao: WebGLVertexArrayObject;
};

// Deterministic per-frame hash so the shake is identical across renders.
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

const FS = `#version 300 es
precision highp float;
uniform sampler2D u_tex;
uniform float u_strength;
uniform float u_angle;
uniform vec2 u_shake;
in vec2 v_uv;
out vec4 o;

void main() {
  // Whole-frame shake: translate the sample point so the content jitters.
  vec2 uv = v_uv + u_shake;

  vec2 center = vec2(0.5);
  vec2 dir = uv - center;
  float dist = length(dir);

  // Radial split that grows toward edges, plus a swirling wobble.
  vec2 radial = dir * dist * u_strength;
  vec2 wobble = vec2(cos(u_angle), sin(u_angle)) * u_strength * 0.25;
  vec2 offset = radial + wobble;

  // Two taps per outer channel for a slightly smeared fringe.
  vec4 sR0 = texture(u_tex, uv + offset);
  vec4 sR1 = texture(u_tex, uv + offset * 1.25);
  vec4 sG  = texture(u_tex, uv);
  vec4 sB0 = texture(u_tex, uv - offset);
  vec4 sB1 = texture(u_tex, uv - offset * 1.25);

  float r = max(sR0.r, sR1.r * 0.85);
  float g = sG.g;
  float b = max(sB0.b, sB1.b * 0.85);

  float a = max(max(sR0.a, sR1.a), max(max(sG.a, sB0.a), sB1.a));
  o = vec4(r, g, b, a);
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
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "white",
        color: "black",
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        justifyContent: "center",
        alignItems: "center",
        fontSize: 140,
        fontWeight: 800,
      }}
    >
      Hello
    </AbsoluteFill>
  );
};

export const MyComposition: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const gpuRef = useRef<GlState | null>(null);

  // Aggressive, jittery strength: big base, fast pulses, plus per-frame jitter.
  const t = frame / fps;
  const ramp = interpolate(frame, [0, 15], [0, 1], {
    extrapolateRight: "clamp",
  });
  const pulse = 0.5 + 0.5 * Math.sin(t * 6.0);
  const burst = Math.pow(0.5 + 0.5 * Math.sin(t * 2.3), 4);
  const jitter = hash(frame);
  // Peaks at ~0.05 UV — about 1.5× the original baseline.
  const strength =
    ramp * (0.012 + 0.018 * pulse + 0.012 * burst + 0.008 * jitter);

  // Angle whirls fast and stutters with extra jitter so the wobble swings around.
  const angle = t * 12 + hash(frame + 7) * Math.PI * 2;

  // Whole-frame UV shake — small, high-frequency, deterministic.
  const shakeAmp = ramp * 0.004;
  const shakeX = (hash(frame) - 0.5) * 2 * shakeAmp;
  const shakeY = (hash(frame + 31) - 0.5) * 2 * shakeAmp;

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
    const uStrength = gl.getUniformLocation(program, "u_strength");
    const uAngle = gl.getUniformLocation(program, "u_angle");
    const uShake = gl.getUniformLocation(program, "u_shake");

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
      uStrength,
      uAngle,
      uShake,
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
      if (gpu.uStrength) gl.uniform1f(gpu.uStrength, strength);
      if (gpu.uAngle) gl.uniform1f(gpu.uAngle, angle);
      if (gpu.uShake) gl.uniform2f(gpu.uShake, shakeX, shakeY);

      gl.bindVertexArray(gpu.vao);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    },
    [strength, angle, shakeX, shakeY],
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
