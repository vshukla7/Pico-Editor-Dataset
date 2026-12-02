import React, { useCallback, useRef } from "react";
import {
  AbsoluteFill,
  HtmlInCanvas,
  type HtmlInCanvasOnInit,
  type HtmlInCanvasOnPaint,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

type GlState = {
  gl: WebGL2RenderingContext;
  program: WebGLProgram;
  uTex: WebGLUniformLocation | null;
  uTime: WebGLUniformLocation | null;
  uProgress: WebGLUniformLocation | null;
  uResolution: WebGLUniformLocation | null;
  uNoiseScale: WebGLUniformLocation | null;
  texture: WebGLTexture;
  vao: WebGLVertexArrayObject;
};

const VS = `#version 300 es
in vec2 a_pos;
in vec2 a_uv;
out vec2 v_uv;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
  v_uv = a_uv;
}`;

// Burning-edges dissolve.
//
// At each pixel we sample a deterministic fbm noise field whose value sits
// roughly in [0, 1]. As progress climbs from 0 to 1 we slide a threshold
// across that field. Pixels whose noise value is below the threshold are
// already gone (discarded). Pixels whose noise sits just above the threshold
// are inside the burn front — those get painted with a hot fire palette
// (deep ember -> orange -> yellow-white at the very edge). Slightly past
// the fire band we mix the original pixel toward charcoal black so the
// surviving paper looks scorched. Past that, the source is untouched.
//
// A directional bias subtracts a gentle gradient from the noise so the
// burn naturally sweeps in from one corner instead of consuming the whole
// frame uniformly. A small temporal wobble of the noise coordinate keeps
// the burn front shimmering as it advances, the way real fire eats paper.
//
// We discard rather than fade alpha so the silhouette of what's left has
// a crisp organic edge driven by the noise, not a soft falloff.
const FS = `#version 300 es
precision highp float;
uniform sampler2D u_tex;
uniform float u_time;
uniform float u_progress;    // 0 = intact, 1 = fully burned away
uniform vec2 u_resolution;
uniform float u_noiseScale;  // ~ number of noise cells across the short edge
in vec2 v_uv;
out vec4 o;

// Cheap 2D hash for value-noise lattice corners. The constants are arbitrary
// large primes; the only requirement is a smooth-looking but deterministic
// scramble of the integer grid.
float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

// Standard value noise: bilinearly interpolate the four corner hashes of
// the integer cell containing p, with a smoothstep fade so derivatives
// are continuous and the field doesn't show grid creases.
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

// fbm = sum of value-noise octaves, each at double frequency and half
// amplitude, with a small rotation between octaves so the lobes don't
// stack into visible diagonal banding.
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 r = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 5; i++) {
    v += a * vnoise(p);
    p = r * p * 2.02;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec4 src = texture(u_tex, v_uv);

  // Hard alpha gate. Anything that wasn't (close to) fully opaque in the
  // source is treated as background and stays transparent — we don't want
  // the burn to consume soft halos like box-shadows, drop-shadows, or
  // outer glows, because visually those aren't part of the "paper" that
  // is supposed to be catching fire. A near-1.0 cutoff means antialiased
  // edges of opaque shapes still survive (they're > 0.5 quickly), but
  // long, low-alpha falloffs are skipped entirely. The burn front's own
  // organic silhouette comes from the noise field, not from the alpha
  // ramp of the source, so cutting the gradient hard here doesn't show.
  if (src.a < 0.5) {
    discard;
  }

  // Un-premultiply so we have the perceptual ink color to work with when
  // we mix toward char. captureElementImage delivers premultiplied alpha,
  // and a soft-edged glyph at half alpha would otherwise read as 50% gray
  // when we mixed it toward black instead of as the original ink darkened.
  vec3 baseRgb = src.rgb / max(src.a, 0.001);

  // Aspect-corrected noise coordinates so cells stay square regardless of
  // the framebuffer aspect ratio. Without this, a 16:9 canvas would stretch
  // the cells horizontally and the burn pattern would look squashed.
  float aspect = u_resolution.x / u_resolution.y;
  vec2 p = vec2(v_uv.x * aspect, v_uv.y) * u_noiseScale;

  // Slow temporal wobble of the lookup point. This makes the burn front
  // crawl a little, like flames eating into the paper, instead of being a
  // perfectly stationary silhouette that just contracts.
  p += vec2(sin(u_time * 0.7), cos(u_time * 0.55)) * 0.4;

  float n = fbm(p);

  // Directional bias: subtract a gentle gradient from the noise so the
  // burn starts in the bottom-left corner and sweeps up and to the right.
  // The magnitude controls how strongly directional the dissolve is — at
  // 0 it's purely random, at large values the noise pattern is hidden by
  // the gradient and you get a clean wipe.
  float bias = 0.45 * ((1.0 - v_uv.y) * 0.6 + (1.0 - v_uv.x) * 0.4);
  n -= bias;

  // Map progress to a threshold that sweeps across the full range of the
  // biased noise field, with overshoot at both ends so progress=0 leaves
  // every pixel intact and progress=1 leaves nothing.
  float threshold = mix(-0.55, 1.15, u_progress);

  // Signed distance from the burn front in noise units. d < 0 is already
  // gone; small positive d is inside the fire band; larger d is unburned.
  float d = n - threshold;
  if (d < 0.0) {
    discard;
  }

  // Width of the bright fire band and the warm scorch band that trails it,
  // both measured in the same noise units as d. The scorch is intentionally
  // narrower than the fire band so unburned paper stays mostly clean and
  // the overall image doesn't read as a dark vignette around the burn.
  float fireWidth = 0.07;
  float charWidth = 0.05;

  // fireMix is 1 right at the burn front and falls to 0 at the outer edge
  // of the fire band. charMix activates only past the fire band and fades
  // out as we move further away from the front into untouched paper.
  float fireMix = 1.0 - smoothstep(0.0, fireWidth, d);
  float charMix =
    (1.0 - smoothstep(fireWidth, fireWidth + charWidth, d)) * (1.0 - fireMix);

  // Cap the maximum char strength so the scorch tints the paper instead of
  // overwriting it. Going to a full mix toward the scorch color made the
  // trailing edge read as a dark halo; ~0.45 keeps the original ink
  // readable through the scorch.
  charMix *= 0.45;

  // Three-stop fire palette. Hot core is near-white yellow, mid is a warm
  // orange, the trailing ember is a glowing orange so the band reads as
  // hot paper rather than a deep red-brown ring.
  vec3 ember = vec3(1.00, 0.45, 0.10);
  vec3 mid   = vec3(1.00, 0.65, 0.20);
  vec3 hot   = vec3(1.00, 0.95, 0.70);
  vec3 fireCol = mix(ember, mid, smoothstep(0.0, 0.55, fireMix));
  fireCol = mix(fireCol, hot, smoothstep(0.55, 1.0, fireMix));

  // Scorch zone: tint the original ink toward warm orange-brown instead of
  // charcoal. This reads as singed/toasted paper around the flame, not a
  // dark vignette.
  vec3 charDark = vec3(0.85, 0.40, 0.12);
  vec3 charCol = mix(baseRgb, charDark, charMix);

  // Compose: start from the (possibly charred) source and overlay fire on
  // top within the burn band.
  vec3 col = mix(charCol, fireCol, fireMix);

  // Use the source alpha as-is. We deliberately do not max() with fireMix
  // here: that would let the fire band "fill in" alpha for pixels that
  // were never opaque in the source, painting orange streaks across the
  // shadow halo around the card. Because the early discard above already
  // gates on src.a >= 0.5, every surviving fragment is essentially fully
  // opaque, so we can re-premultiply with src.a without losing flame
  // intensity inside the silhouette.
  float a = src.a;
  o = vec4(col * a, a);
}`;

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

  const enter = spring({
    fps,
    frame,
    config: { damping: 200 },
    durationInFrames: 25,
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        fontFamily: '"GT Planar", sans-serif',
      }}
    >
      <div
        style={{
          background: "#f3e9d0",
          color: "#2b1d12",
          padding: "70px 90px",
          borderRadius: 8,
          boxShadow: "0 30px 90px rgba(0, 0, 0, 0.45)",
          transform: `translateY(${(1 - enter) * 40}px) scale(${
            0.94 + 0.06 * enter
          })`,
          opacity: enter,
          maxWidth: 980,
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontSize: 110,
            fontWeight: 700,
            letterSpacing: -3,
            lineHeight: 1,
          }}
        >
          HTML-in-canvas
        </div>
        <div
          style={{
            marginTop: 30,
            fontSize: 30,
            lineHeight: 1.3,
            opacity: 0.7,
            fontWeight: 500,
          }}
        >
          Burning edges dissolve.
          <br />A procedural shader eats pixels from the corner inward.
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const BurnDissolveComposition: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const gpuRef = useRef<GlState | null>(null);

  // Hold for ~30 frames so the card reads, then dissolve over ~120 frames,
  // then sit at fully-burned for the remainder.
  const progress = interpolate(frame, [30, 150], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Wall-clock time for the noise wobble.
  const t = frame / fps;

  // Cells across the noise field. Smaller = bigger, chunkier flame tongues;
  // larger = finer, more papery burn texture.
  const noiseScale = 6.0;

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
    const uProgress = gl.getUniformLocation(program, "u_progress");
    const uResolution = gl.getUniformLocation(program, "u_resolution");
    const uNoiseScale = gl.getUniformLocation(program, "u_noiseScale");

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
      uProgress,
      uResolution,
      uNoiseScale,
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
      if (gpu.uProgress) gl.uniform1f(gpu.uProgress, progress);
      if (gpu.uNoiseScale) gl.uniform1f(gpu.uNoiseScale, noiseScale);
      if (gpu.uResolution)
        gl.uniform2f(
          gpu.uResolution,
          gl.drawingBufferWidth,
          gl.drawingBufferHeight,
        );

      gl.bindVertexArray(gpu.vao);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    },
    [t, progress, noiseScale],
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
