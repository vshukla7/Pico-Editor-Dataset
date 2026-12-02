import React, { useCallback, useRef } from "react";
import {
  HtmlInCanvas,
  type HtmlInCanvasOnInit,
  type HtmlInCanvasOnPaint,
  interpolate,
  useCurrentFrame,
} from "remotion";

// ─────────────────────────────────────────────────────────────────────
// ShineSticker — sticker-sized HtmlInCanvas that adds a one-shot
// specular sweep across whatever it wraps.
//
// The component fills its parent's box: it does NOT position itself in
// the page. Wrap it in a positioning div (or pass it as the children of
// another sticker effect like PeelSticker) and the WebGL canvas inside
// will be sized to (width × height). Children should fill 100% of that
// box.
//
// Because the canvas is sticker-sized, the shine band's coordinates are
// LOCAL to the sticker — the band normal direction rotates with the
// parent. So if the parent rotates the sticker by R degrees, the visible
// shine direction in screen-space rotates by R too. That's intentional:
// each sticker's shine is anchored to its own surface, which composes
// cleanly when this gets wrapped inside another effect that further
// transforms the sticker (e.g. peel + shine).
//
// The shader implements a peaked specular highlight: a narrow bright
// "core" Gaussian on top of a wide soft "halo" Gaussian. Single
// Gaussians read as fuzzy bell-curves; stacking gives the "knife of
// light" look you see on real glossy plastic.
// ─────────────────────────────────────────────────────────────────────

type GlState = {
  gl: WebGL2RenderingContext;
  program: WebGLProgram;
  uChannel0: WebGLUniformLocation | null;
  uResolution: WebGLUniformLocation | null;
  uBandNormal: WebGLUniformLocation | null;
  uStickerCenter: WebGLUniformLocation | null;
  uBandT: WebGLUniformLocation | null;
  uHaloSigma: WebGLUniformLocation | null;
  uCoreSigma: WebGLUniformLocation | null;
  uHaloIntensity: WebGLUniformLocation | null;
  uCoreIntensity: WebGLUniformLocation | null;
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

const FS = `#version 300 es
precision highp float;

uniform vec3 iResolution;
uniform sampler2D iChannel0;
uniform vec2 u_bandNormal;
uniform vec2 u_stickerCenter;
uniform float u_bandT;
uniform float u_haloSigma;
uniform float u_coreSigma;
uniform float u_haloIntensity;
uniform float u_coreIntensity;

in vec2 v_uv;
out vec4 outColor;

void main() {
  vec4 sticker = texture(iChannel0, v_uv);

  // HTML-style pixel coords (y = 0 at top) so the band normal we pass in
  // matches how we reason about screen-space directions.
  vec2 px = vec2(v_uv.x * iResolution.x, (1.0 - v_uv.y) * iResolution.y);

  // Signed distance from this pixel to the moving band's center line,
  // measured along u_bandNormal.
  float dist = dot(px - u_stickerCenter, u_bandNormal) - u_bandT;

  float halo =
    exp(-(dist * dist) / (u_haloSigma * u_haloSigma)) * u_haloIntensity;
  float core =
    exp(-(dist * dist) / (u_coreSigma * u_coreSigma)) * u_coreIntensity;
  float intensity = clamp(halo + core, 0.0, 1.0);

  // Premultiplied-aware blend toward white. Derivation:
  //
  //   final_unpremult = mix(orig, vec3(1.0), intensity)
  //                   = orig * (1 - I) + I
  //   final_premult   = final_unpremult * sticker.a
  //                   = orig * sticker.a * (1 - I) + I * sticker.a
  //                   = sticker.rgb * (1 - I) + I * sticker.a
  //
  // Pixels outside the badge have sticker.a == 0 AND sticker.rgb == 0,
  // so the result stays vec4(0). The shine is naturally masked by the
  // sticker's alpha — no extra clipping needed.
  vec3 finalPremult =
    sticker.rgb * (1.0 - intensity) + intensity * sticker.a;
  outColor = vec4(finalPremult, sticker.a);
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

type ShineStickerProps = {
  /** Visible/CSS width of the sticker box, in pixels. Drives layout
   *  and sizing for parent positioning. */
  width: number;
  /** Visible/CSS height of the sticker box, in pixels. */
  height: number;
  /** Frame on which the shine band starts entering from one side. */
  shineStartFrame: number;
  /** Frames the band takes to sweep all the way across the sticker. */
  shineDurationFrames: number;
  /**
   * Direction the band SWEEPS in LOCAL sticker coords, in degrees. 0°
   * points rightward, 90° points upward (toward the top of the sticker
   * box). The bright stripe itself is perpendicular to this. When this
   * component is wrapped inside a rotating parent, the visible shine
   * direction in screen-space rotates with the parent.
   */
  shineAngleDeg?: number;
  /** Soft outer halo width (1-sigma) of the highlight, in CSS pixels. */
  haloSigma?: number;
  /** Bright core width (1-sigma) of the highlight, in CSS pixels. */
  coreSigma?: number;
  /** Peak halo brightness, 0..1. */
  haloIntensity?: number;
  /** Peak core brightness, 0..1. */
  coreIntensity?: number;
  /**
   * Oversample factor for the WebGL canvas. The GL canvas has
   * `width × pixelRatio` × `height × pixelRatio` pixels but is
   * displayed at `width × height` CSS pixels via a `scale(1/pr)`
   * wrapper. Defaults to 2, which matters because:
   *
   * 1. After CSS rotation the diagonal alpha edge of the sticker has
   *    sub-pixel content that 1× resolution can't represent, so the
   *    edge looks stair-stepped at 1×.
   * 2. When this `<ShineSticker>` is nested inside another
   *    `<HtmlInCanvas>` (e.g. inside `<PeelSticker>`), the outer
   *    captures THIS canvas's pixel buffer — not the underlying HTML —
   *    so any HiDPI advantage from browser HTML rendering is lost
   *    unless we explicitly render the inner canvas at a higher
   *    pixel ratio.
   */
  pixelRatio?: number;
  children: React.ReactNode;
};

export const ShineSticker: React.FC<ShineStickerProps> = ({
  width,
  height,
  shineStartFrame,
  shineDurationFrames,
  shineAngleDeg = 30,
  haloSigma,
  coreSigma,
  haloIntensity = 0.3,
  coreIntensity = 0.4,
  pixelRatio = 2,
  children,
}) => {
  const frame = useCurrentFrame();
  const gpuRef = useRef<GlState | null>(null);

  // GL canvas is `pixelRatio` times larger than the CSS sticker box.
  // The CSS sizes the user passes (and the children's CSS values) all
  // stay in their natural scale; we only oversample the WebGL canvas
  // and downscale it for display.
  const glWidth = Math.round(width * pixelRatio);
  const glHeight = Math.round(height * pixelRatio);

  // Sigmas, the band sweep, and the sticker center all live in GL
  // pixels — every coord the shader sees is GL-pixel native. Default
  // sigmas are derived from the CSS shorter dimension and then scaled
  // by `pixelRatio` so the visible halo size stays the same regardless
  // of oversample factor.
  const cssMinDim = Math.min(width, height);
  const halo = (haloSigma ?? cssMinDim * 0.28) * pixelRatio;
  const core = (coreSigma ?? cssMinDim * 0.09) * pixelRatio;

  const angleRad = (shineAngleDeg * Math.PI) / 180;
  const bandNormalX = Math.cos(angleRad);
  const bandNormalY = -Math.sin(angleRad);

  // How far the band travels: enough to fully cross the sticker plus a
  // 3-sigma fade-in / fade-out margin at each end so the band is fully
  // out of view at start and finish.
  const bboxProjection =
    Math.abs(bandNormalX) * glWidth + Math.abs(bandNormalY) * glHeight;
  const sweepHalfRange = bboxProjection / 2 + 3 * halo;

  const bandT = interpolate(
    frame,
    [shineStartFrame, shineStartFrame + shineDurationFrames],
    [-sweepHalfRange, sweepHalfRange],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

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
      uChannel0: gl.getUniformLocation(program, "iChannel0"),
      uResolution: gl.getUniformLocation(program, "iResolution"),
      uBandNormal: gl.getUniformLocation(program, "u_bandNormal"),
      uStickerCenter: gl.getUniformLocation(program, "u_stickerCenter"),
      uBandT: gl.getUniformLocation(program, "u_bandT"),
      uHaloSigma: gl.getUniformLocation(program, "u_haloSigma"),
      uCoreSigma: gl.getUniformLocation(program, "u_coreSigma"),
      uHaloIntensity: gl.getUniformLocation(program, "u_haloIntensity"),
      uCoreIntensity: gl.getUniformLocation(program, "u_coreIntensity"),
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

      if (gpu.uChannel0) gl.uniform1i(gpu.uChannel0, 0);
      if (gpu.uResolution) gl.uniform3f(gpu.uResolution, glWidth, glHeight, 1);
      if (gpu.uBandNormal)
        gl.uniform2f(gpu.uBandNormal, bandNormalX, bandNormalY);
      if (gpu.uStickerCenter)
        gl.uniform2f(gpu.uStickerCenter, glWidth / 2, glHeight / 2);
      if (gpu.uBandT) gl.uniform1f(gpu.uBandT, bandT);
      if (gpu.uHaloSigma) gl.uniform1f(gpu.uHaloSigma, halo);
      if (gpu.uCoreSigma) gl.uniform1f(gpu.uCoreSigma, core);
      if (gpu.uHaloIntensity) gl.uniform1f(gpu.uHaloIntensity, haloIntensity);
      if (gpu.uCoreIntensity) gl.uniform1f(gpu.uCoreIntensity, coreIntensity);

      gl.bindVertexArray(gpu.vao);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    },
    [
      glWidth,
      glHeight,
      bandNormalX,
      bandNormalY,
      bandT,
      halo,
      core,
      haloIntensity,
      coreIntensity,
    ],
  );

  // External DOM is `width × height` (CSS sticker box) so we still
  // compose with parent positioning and other fill-parent effects.
  // Inside, an oversampled HtmlInCanvas at `glWidth × glHeight` GL
  // pixels is downscaled by `1/pixelRatio` for display. The user's
  // children render at their natural CSS dimensions (their absolute
  // pixel values look correct), then a `scale(pixelRatio)` wrapper
  // makes them fill the high-res canvas so the captured texture has
  // pixelRatio× more samples for the alpha-edge gradient.
  return (
    <div
      style={{
        width,
        height,
        position: "relative",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: glWidth,
          height: glHeight,
          transformOrigin: "top left",
          transform: `scale(${1 / pixelRatio})`,
        }}
      >
        <HtmlInCanvas
          width={glWidth}
          height={glHeight}
          onInit={onInit}
          onPaint={onPaint}
        >
          <div
            style={{
              width,
              height,
              transformOrigin: "top left",
              transform: `scale(${pixelRatio})`,
            }}
          >
            {children}
          </div>
        </HtmlInCanvas>
      </div>
    </div>
  );
};
