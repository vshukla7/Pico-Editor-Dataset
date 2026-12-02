import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useCurrentFrame, delayRender, continueRender, interpolate } from 'remotion';
import { Video } from '@remotion/media';

function hexToRgb(hex) {
  const clean = String(hex || '').replace('#', '');
  const num = parseInt(clean, 16);
  if (Number.isNaN(num)) return { r: 0, g: 255, b: 0 };
  return { r: (num >> 16) & 0xff, g: (num >> 8) & 0xff, b: num & 0xff };
}

/**
 * AyphicVideo — enhanced <Video> that supports two real-time, canvas-based
 * effects and renders identically in the Remotion Player preview AND in
 * `renderMediaOnWeb` exports:
 *
 *   - `isBgRemoved`  : AI subject segmentation via MediaPipe selfie segmenter
 *                      (IMAGE mode → synchronous `segment()`, frame-by-frame safe).
 *   - `chromaKey`    : { color, strength, smoothness } pixel-level color keying.
 *
 * Because this component lives inside `ayphic-animations` (an allowed portable
 * import), the compiled project source stays self-contained: it imports
 * `AyphicVideo` instead of raw `Video` whenever either effect is active, so
 * both preview and export use the exact same rendering path.
 */
export function AyphicVideo({
  chromaKey,
  style,
  src,
  objectFit = 'cover',
  ...rest
}) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const frame = useCurrentFrame();
  const [videoEl, setVideoEl] = useState(null);
  const [drawTick, setDrawTick] = useState(0);

  const hasChromaKey = Boolean(chromaKey && (chromaKey.color || chromaKey === true));
  const processing = hasChromaKey;

  // Attach media events to the underlying <video> so we know when it is ready
  // or has finished seeking to a new frame. Each event bumps `drawTick`,
  // which retriggers the canvas draw effect below.
  useEffect(() => {
    if (!videoEl) return;
    const bump = () => setDrawTick((t) => t + 1);
    const events = ['loadeddata', 'canplay', 'seeked', 'seeking', 'play', 'playing'];
    events.forEach((evt) => videoEl.addEventListener(evt, bump));
    return () => {
      events.forEach((evt) => videoEl.removeEventListener(evt, bump));
    };
  }, [videoEl]);

  // Draw + process every frame.
  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    // No processing requested — skip the canvas pipeline entirely. The raw
    // <video> is already visible (opacity 1) in this case.
    if (!processing) return;

    // Wait until video has metadata and dimensions
    if (video.readyState < 2 || !video.videoWidth || !video.videoHeight) {
      return;
    }

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const width = video.videoWidth;
    const height = video.videoHeight;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(video, 0, 0, width, height);

    // ── Chroma Key: pixel-level color removal ──
    if (hasChromaKey && chromaKey && chromaKey !== true && chromaKey.color) {
      try {
        const imageData = ctx.getImageData(0, 0, width, height);
        const data = imageData.data;
        const keyRgb = hexToRgb(chromaKey.color);
        const strength = Number(chromaKey.strength ?? 15);
        const smoothness = Number(chromaKey.smoothness ?? 10);
        const tolerance = (strength / 100) * 120 + 15;
        const feather = (smoothness / 100) * 60 + 1;
        for (let i = 0; i < data.length; i += 4) {
          const dr = data[i] - keyRgb.r;
          const dg = data[i + 1] - keyRgb.g;
          const db = data[i + 2] - keyRgb.b;
          const dist = Math.sqrt(dr * dr + dg * dg + db * db);
          if (dist < tolerance) {
            data[i + 3] = 0;
          } else if (dist < tolerance + feather) {
            const t = (dist - tolerance) / feather;
            data[i + 3] = Math.round(data[i + 3] * t);
          }
        }
        ctx.putImageData(imageData, 0, 0);
      } catch (err) {
        // keep unprocessed frame
      }
      return;
    }
  }, [frame, drawTick, processing, hasChromaKey, chromaKey]);

  // Combine parent ref and local video ref. Also mirror the element into state
  // so the event-listener effect re-runs whenever the <video> is swapped out.
  const setVideoRefs = (el) => {
    videoRef.current = el;
    setVideoEl(el);
  };

  // Always render the same wrapper structure (a hidden <video> + a <canvas>)
  // so toggling isBgRemoved / chromaKey never remounts the underlying
  // <video> element. Remounting would reload the media, causing a blank
  // canvas window and a flash. Instead we keep the <video> alive and just
  // flip which surface is visible.
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', ...(style || {}) }}>
      <Video
        ref={setVideoRefs}
        src={src}
        {...rest}
        style={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          objectFit,
          // Hide the raw video only while we are compositing on the canvas;
          // otherwise show it directly so the normal path is unchanged.
          opacity: processing ? 0 : 1,
          pointerEvents: processing ? 'none' : 'auto',
        }}
      />
      {/* Canvas overlay. Hidden (display:none) when no processing is needed so
          it never intercepts pointer events or affects layout. */}
      <canvas
        ref={canvasRef}
        style={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          objectFit,
          display: processing ? 'block' : 'none',
        }}
      />
    </div>
  );
}

export function AyphicKeyedVideo({ src, chromaKey, tolerance, style, ...rest }) {
  return (
    <Video
      src={src}
      style={{
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        mixBlendMode: 'screen',
        ...(style || {}),
      }}
      {...rest}
    />
  );
}

export function AyphicCaptionStyle(template) {
  const base = {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 80,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    textAlign: 'center',
    fontFamily: 'Inter, sans-serif',
    fontWeight: 700,
    fontSize: 56,
    lineHeight: 1.15,
    color: '#ffffff',
    textShadow: '0 2px 12px rgba(0,0,0,0.55)',
    padding: '0 80px',
  };
  if (template === 'minimal') {
    return { ...base, background: 'rgba(0,0,0,0.55)', padding: '12px 28px', bottom: 100, fontSize: 44 };
  }
  if (template === 'bold') {
    return { ...base, fontSize: 72, fontWeight: 900, textTransform: 'uppercase', letterSpacing: 1 };
  }
  if (template === 'karaoke') {
    return { ...base, fontSize: 60, fontWeight: 800 };
  }
  return base;
}

export function AyphicCaptions({ captions, template, style, highlightStyle }) {
  const frame = useCurrentFrame();
  const list = Array.isArray(captions) ? captions : [];
  const active = list.find((caption) => {
    const start = Number(caption.start) || 0;
    const end = caption.end === undefined ? start + 30 : Number(caption.end);
    return frame >= start && frame < end;
  });
  if (!active) return null;
  const base = { ...AyphicCaptionStyle(template), ...(style || {}) };
  const words = Array.isArray(active.words) ? active.words : null;
  const start = Number(active.start) || 0;
  const elapsed = frame - start;
  return (
    <div style={base}>
      <span>
        {words
          ? words.map((word, index) => {
              const wordStart = Number(word.start) || index;
              const wordEnd = word.end === undefined ? wordStart + 1 : Number(word.end);
              const isActive = elapsed >= wordStart && elapsed < wordEnd;
              return (
                <span
                  key={index}
                  style={{
                    ...(isActive ? { color: '#facc15' } : null),
                    ...(isActive ? highlightStyle : null),
                  }}
                >
                  {word.text || word}{' '}
                </span>
              );
            })
          : active.text}
      </span>
    </div>
  );
}

export function AyphicPresetStyle(rawKind, progress, direction) {
  const id = String(rawKind || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const outbound = direction === 'out';
  if (!id || id === 'none') return {};

  const clamp01 = (value) => Math.min(1, Math.max(0, value));
  const rise = (value, input, output) => interpolate(value, input, output, {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const easeOutBack = (value) => {
    const t = value - 1;
    return 1 + t * t * (2.70158 * t + 1.70158);
  };
  const easeOutCubic = (value) => 1 - Math.pow(1 - value, 3);

  if (direction === 'loop') {
    if (id === 'float') return { translateY: Math.sin(progress * Math.PI * 2) * 10 };
    if (id === 'pulse') return { scale: 1 + Math.sin(progress * Math.PI * 2) * 0.05 };
    if (id === 'bounce') return { translateY: -Math.abs(Math.sin(progress * Math.PI)) * 14 };
    if (id === 'shake') return { translateX: Math.sin(progress * Math.PI * 4) * 4 };
    if (id === 'spin') return { rotate: progress * 360 };
    if (id === 'breathe') {
      return {
        scale: 1 + Math.sin(progress * Math.PI * 2) * 0.03,
        opacity: 1 - Math.abs(Math.sin(progress * Math.PI)) * 0.12,
      };
    }
    if (id === 'glow') return { brightness: 1 + Math.abs(Math.sin(progress * Math.PI)) * 0.25 };
    if (id === 'rainbow') return { hue: progress * 360 };
    if (id === 'wiggle') return { rotate: Math.sin(progress * Math.PI * 4) * 5 };
    if (id === 'ghosttrail') {
      return {
        scale: 1 + Math.sin(progress * Math.PI * 2) * 0.02,
        opacity: 1 - Math.abs(Math.sin(progress * Math.PI)) * 0.2,
      };
    }
    if (id === 'pulsingtext') {
      return {
        scale: 1 + Math.sin(progress * Math.PI * 2) * 0.2,
        opacity: 0.7 + Math.abs(Math.sin(progress * Math.PI)) * 0.3,
      };
    }
    return {};
  }

  if (id === 'fade' || id === 'fadein' || id === 'fadeout') {
    return { opacity: outbound ? 1 - progress : progress };
  }
  if (id === 'scale' || id === 'scalein' || id === 'zoomin' || id === 'zoom') {
    return { scale: outbound ? 1 - 0.5 * progress : 0.8 + 0.2 * progress, opacity: outbound ? 1 - progress : progress };
  }
  if (id === 'scaleout' || id === 'zoomout') {
    return { scale: 1 - 0.5 * progress, opacity: 1 - progress };
  }
  if (id === 'pop' || id === 'popin' || id === 'bubblepoptext' || id === 'bubblepop') {
    const scale = rise(easeOutBack(progress), [0, 0.5, 1], [0.2, 1.12, 1]);
    return { scale: scale, opacity: rise(progress, [0, 0.4], [0, 1]) };
  }
  if (id === 'popout' || id === 'bubblepoptextout' || id === 'bubblefadeout') {
    return { scale: 1 - 0.7 * progress, opacity: 1 - progress };
  }
  if (id === 'slideup') return { translateY: outbound ? -100 * progress : 100 * (1 - progress), opacity: outbound ? 1 - progress : progress };
  if (id === 'slidedown') return { translateY: outbound ? 100 * progress : -100 * (1 - progress), opacity: outbound ? 1 - progress : progress };
  if (id === 'slideleft') return { translateX: outbound ? -100 * progress : 100 * (1 - progress), opacity: outbound ? 1 - progress : progress };
  if (id === 'slideright') return { translateX: outbound ? 100 * progress : -100 * (1 - progress), opacity: outbound ? 1 - progress : progress };
  if (id === 'blur' || id === 'blurin' || id === 'blurout') {
    return { blur: outbound ? 15 * progress : 15 * (1 - progress), opacity: outbound ? 1 - progress : progress };
  }
  if (id === 'rotate' || id === 'rotatein') return { rotate: outbound ? 180 * progress : -180 * (1 - progress), opacity: outbound ? 1 - progress : progress };
  if (id === 'rotateout') return { rotate: 180 * progress, opacity: 1 - progress };
  if (id === 'bounce' || id === 'bouncein' || id === 'bounceout') {
    return { translateY: outbound ? 100 * progress : -120 * (1 - easeOutCubic(progress)), opacity: rise(progress, [0, 0.4], [0, 1]) };
  }
  if (id === 'reveal' || id === 'revealin') {
    return { clip: 'inset(0 ' + (100 - progress * 100).toFixed(3) + '% 0 0)' };
  }
  if (id === 'glitch' || id === 'glitchin') {
    return { translateX: Math.sin(progress * Math.PI * 18) * 10 * (1 - progress), opacity: rise(progress, [0, 0.3], [0, 1]) };
  }
  if (id === 'rotate3d' || id === 'rotate3din') {
    return { scale: 0.7 + 0.3 * progress, opacity: progress };
  }
  if (id === 'perspectivefall') {
    return { translateY: -80 * (1 - progress), blur: 8 * (1 - progress), opacity: progress };
  }
  if (id === 'neon' || id === 'neonpulse') {
    return { opacity: progress, brightness: 1 + 0.6 * (1 - progress) };
  }
  if (id === 'trackingin' || id === 'trackinginzoomout' || id === 'tracking') {
    return { scale: outbound ? 1 + 0.5 * progress : 1.5 - 0.5 * progress, blur: 10 * (1 - progress), opacity: outbound ? 1 - progress : progress };
  }
  if (id === 'trackingoutzoomin') {
    return { scale: 1 + 0.5 * progress, blur: 10 * progress, opacity: 1 - progress };
  }
  if (id === 'slideblur' || id === 'wordslideblur' || id === 'wordsaaslaunch') {
    return { translateX: outbound ? 100 * progress : -100 * (1 - progress), blur: 15 * (1 - progress), opacity: outbound ? 1 - progress : progress };
  }
  if (id === 'typewriter' || id === 'typewriterin' || id === 'typewritersubtitle' || id === 'typewriterout' || id === 'wavy' || id === 'wavyin' || id === 'animatedtext' || id === 'animated' || id === 'pulsingtext' || id === 'pulsing') {
    return { opacity: outbound ? 1 - progress : progress };
  }
  if (id === 'bouncezoom' || id === 'bouncezoomin') {
    const scale = rise(progress, [0, 0.3, 0.55, 0.78, 1], [2.8, 0.95, 1.03, 0.99, 1]);
    return { scale: scale, opacity: rise(progress, [0, 0.2], [0, 1]), blur: 8 * (1 - Math.min(1, progress / 0.3)) };
  }
  if (id === 'smoothzoom' || id === 'smoothzoomin') {
    return { scale: rise(progress, [0, 0.15, 1], [1, 1.05, 1.4]), opacity: rise(progress, [0, 0.25], [0.92, 1]), blur: 3 * (1 - Math.min(1, progress / 0.4)) };
  }
  if (id === 'smoothzoomout') {
    return { scale: rise(progress, [0, 0.15, 1], [1.4, 1.37, 1]), opacity: rise(progress, [0.75, 1], [1, 0.92]), blur: 3 * Math.max(0, (progress - 0.5) / 0.5) };
  }
  if (id === 'beatflashshake' || id === 'beatflash') {
    const scale = rise(progress, [0, 0.4], [1.25, 1]);
    const flash = 1 - Math.min(1, progress / 0.1);
    const shake = Math.exp(-4.605 * progress);
    return { scale: scale, brightness: 1 + 2.5 * flash, saturate: 1 - 0.9 * flash, translateX: Math.sin(progress * 60) * 18 * shake, translateY: Math.cos(progress * 45) * 18 * shake };
  }
  if (id === 'shakezoomin' || id === 'shakezoomout') {
    const scale = id === 'shakezoomin' ? rise(progress, [0, 1], [1, 1.35]) : rise(progress, [0, 1], [1.35, 1]);
    const shake = Math.exp(-6.908 * progress);
    const blur = progress > 0.5 ? rise(progress, [0.5, 1], [0, 24]) : 0;
    return { scale: scale, blur: blur, translateX: Math.sin(progress * 60) * 18 * shake, translateY: Math.cos(progress * 45) * 18 * shake };
  }
  if (id === 'curvezoom' || id === 'curvezoomout') {
    const scale = rise(progress, [0, 0.15, 0.7, 1], [2.2, 1.35, 1.2, 1]);
    return { scale: scale, blur: 16 * (1 - Math.min(1, progress / 0.15)), opacity: rise(progress, [0, 0.1], [0, 1]) };
  }
  if (id === 'ghosttrail') {
    const p = Math.min(1, progress / 0.7);
    return { scale: 1 + 0.6 * p, opacity: Math.max(0, 0.8 - 0.8 * p) };
  }
  return { opacity: outbound ? 1 - progress : progress };
}

export function AyphicAnimate({ kind, direction, duration, total, style, children }) {
  const frame = useCurrentFrame();
  const length = Math.max(1, Number(duration) || 15);
  let progress = 0;
  if (direction === 'loop') {
    progress = (((frame % length) + length) % length) / length;
  } else if (direction === 'out') {
    const totalFrames = Math.max(1, Number(total) || length);
    const start = Math.max(0, totalFrames - length);
    progress = Math.min(1, Math.max(0, (frame - start) / length));
  } else {
    progress = Math.min(1, Math.max(0, frame / length));
  }

  const result = AyphicPresetStyle(kind, progress, direction);
  const merged = { width: '100%', height: '100%', ...(style || {}) };
  if (result.opacity !== undefined) merged.opacity = result.opacity;
  if (result.scale !== undefined) merged.scale = String(result.scale);
  if (result.rotate !== undefined) merged.rotate = result.rotate + 'deg';
  if (result.translateX !== undefined || result.translateY !== undefined) {
    merged.translate = (result.translateX || 0).toFixed(3) + 'px ' + (result.translateY || 0).toFixed(3) + 'px';
  }
  const filters = [];
  if (result.blur !== undefined && result.blur > 0.01) filters.push('blur(' + result.blur.toFixed(2) + 'px)');
  if (result.brightness !== undefined && Math.abs(result.brightness - 1) > 0.001) filters.push('brightness(' + result.brightness.toFixed(3) + ')');
  if (result.saturate !== undefined && Math.abs(result.saturate - 1) > 0.001) filters.push('saturate(' + result.saturate.toFixed(3) + ')');
  if (result.hue !== undefined && result.hue > 0.01) filters.push('hue-rotate(' + result.hue.toFixed(2) + 'deg)');
  if (filters.length) merged.filter = filters.join(' ');
  if (result.clip !== undefined) merged.clipPath = result.clip;
  return <div style={merged}>{children}</div>;
}

export function AyphicAnimation({ animation, duration, style, children }) {
  const frame = useCurrentFrame();
  const config = animation || {};
  const total = Math.max(1, Number(duration) || 1);
  const result = {};

  const mix = (styles) => {
    if (!styles) return;
    if (styles.opacity !== undefined) result.opacity = result.opacity === undefined ? styles.opacity : result.opacity * styles.opacity;
    if (styles.scale !== undefined) result.scale = result.scale === undefined ? styles.scale : result.scale * styles.scale;
    if (styles.rotate !== undefined) result.rotate = (result.rotate || 0) + styles.rotate;
    if (styles.translateX !== undefined) result.translateX = (result.translateX || 0) + styles.translateX;
    if (styles.translateY !== undefined) result.translateY = (result.translateY || 0) + styles.translateY;
    if (styles.blur !== undefined) result.blur = (result.blur || 0) + styles.blur;
    if (styles.brightness !== undefined) result.brightness = (result.brightness || 1) * styles.brightness;
    if (styles.saturate !== undefined) result.saturate = (result.saturate || 1) * styles.saturate;
    if (styles.hue !== undefined) result.hue = (result.hue || 0) + styles.hue;
    if (styles.clip !== undefined) result.clip = styles.clip;
  };

  if (config.in) {
    const item = config.in;
    const length = Math.max(1, Number(item.duration) || 15);
    mix(AyphicPresetStyle(item.type || item.name || 'fadeIn', Math.min(1, Math.max(0, frame / length)), 'in'));
  }
  if (config.loop) {
    const item = config.loop;
    const loopLength = Math.max(1, Number(item.duration) || 30);
    const progress = (((frame % loopLength) + loopLength) % loopLength) / loopLength;
    mix(AyphicPresetStyle(item.type || item.name || 'pulse', progress, 'loop'));
  }
  if (config.out) {
    const item = config.out;
    const length = Math.max(1, Number(item.duration) || 15);
    const start = Math.max(0, total - length);
    mix(AyphicPresetStyle(item.type || item.name || 'fadeOut', Math.min(1, Math.max(0, (frame - start) / length)), 'out'));
  }

  const merged = { width: '100%', height: '100%', ...(style || {}) };
  if (result.opacity !== undefined) merged.opacity = result.opacity;
  if (result.scale !== undefined) merged.scale = String(result.scale);
  if (result.rotate !== undefined) merged.rotate = result.rotate + 'deg';
  if (result.translateX !== undefined || result.translateY !== undefined) {
    merged.translate = (result.translateX || 0).toFixed(3) + 'px ' + (result.translateY || 0).toFixed(3) + 'px';
  }
  const filters = [];
  if (result.blur !== undefined && result.blur > 0.01) filters.push('blur(' + result.blur.toFixed(2) + 'px)');
  if (result.brightness !== undefined && Math.abs(result.brightness - 1) > 0.001) filters.push('brightness(' + result.brightness.toFixed(3) + ')');
  if (result.saturate !== undefined && Math.abs(result.saturate - 1) > 0.001) filters.push('saturate(' + result.saturate.toFixed(3) + ')');
  if (result.hue !== undefined && result.hue > 0.01) filters.push('hue-rotate(' + result.hue.toFixed(2) + 'deg)');
  if (filters.length) merged.filter = filters.join(' ');
  if (result.clip !== undefined) merged.clipPath = result.clip;
  return <div style={merged}>{children}</div>;
}

export function AyphicKeyframes({ keyframes, property, style, children }) {
  const frame = useCurrentFrame();
  const list = Array.isArray(keyframes) ? keyframes : [];
  const prop = property || 'opacity';
  if (!list.length) {
    return <div style={style}>{children}</div>;
  }
  const frames = list.map((item) => Number(item.frame) || 0);
  const values = list.map((item) => item.value);
  const value = interpolate(frame, frames, values, {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const inlineStyle = { ...(style || {}) };
  if (prop === 'translateX') {
    inlineStyle.transform = (inlineStyle.transform || '') + ' translateX(' + value + 'px)';
  } else if (prop === 'translateY') {
    inlineStyle.transform = (inlineStyle.transform || '') + ' translateY(' + value + 'px)';
  } else {
    inlineStyle[prop] = value;
  }
  return <div style={inlineStyle}>{children}</div>;
}

export function FadeIn({ duration, style, children }) {
  return <AyphicAnimate kind="fadein" direction="in" duration={duration} style={style}>{children}</AyphicAnimate>;
}

export function ScaleIn({ duration, style, children }) {
  return <AyphicAnimate kind="scalein" direction="in" duration={duration} style={style}>{children}</AyphicAnimate>;
}

export function BlurIn({ duration, style, children }) {
  return <AyphicAnimate kind="blurin" direction="in" duration={duration} style={style}>{children}</AyphicAnimate>;
}

export function SlideUpIn({ duration, style, children }) {
  return <AyphicAnimate kind="slideup" direction="in" duration={duration} style={style}>{children}</AyphicAnimate>;
}

export function SlideDownIn({ duration, style, children }) {
  return <AyphicAnimate kind="slidedown" direction="in" duration={duration} style={style}>{children}</AyphicAnimate>;
}

export function SlideLeftIn({ duration, style, children }) {
  return <AyphicAnimate kind="slideleft" direction="in" duration={duration} style={style}>{children}</AyphicAnimate>;
}

export function SlideRightIn({ duration, style, children }) {
  return <AyphicAnimate kind="slideright" direction="in" duration={duration} style={style}>{children}</AyphicAnimate>;
}

export function PopIn({ duration, style, children }) {
  return <AyphicAnimate kind="popin" direction="in" duration={duration} style={style}>{children}</AyphicAnimate>;
}

export function BounceIn({ duration, style, children }) {
  return <AyphicAnimate kind="bouncein" direction="in" duration={duration} style={style}>{children}</AyphicAnimate>;
}

export function RotateIn({ duration, style, children }) {
  return <AyphicAnimate kind="rotatein" direction="in" duration={duration} style={style}>{children}</AyphicAnimate>;
}

export function Rotate3DIn({ duration, style, children }) {
  return <AyphicAnimate kind="rotate3din" direction="in" duration={duration} style={style}>{children}</AyphicAnimate>;
}

export function GlitchIn({ duration, style, children }) {
  return <AyphicAnimate kind="glitchin" direction="in" duration={duration} style={style}>{children}</AyphicAnimate>;
}

export function NeonPulseIn({ duration, style, children }) {
  return <AyphicAnimate kind="neonpulse" direction="in" duration={duration} style={style}>{children}</AyphicAnimate>;
}

export function RevealIn({ duration, style, children }) {
  return <AyphicAnimate kind="revealin" direction="in" duration={duration} style={style}>{children}</AyphicAnimate>;
}

export function TrackingInZoomOut({ duration, style, children }) {
  return <AyphicAnimate kind="trackinginzoomout" direction="in" duration={duration} style={style}>{children}</AyphicAnimate>;
}

export function SlideBlurIn({ duration, style, children }) {
  return <AyphicAnimate kind="slideblur" direction="in" duration={duration} style={style}>{children}</AyphicAnimate>;
}

export function BubblePopTextIn({ duration, style, children }) {
  return <AyphicAnimate kind="bubblepoptext" direction="in" duration={duration} style={style}>{children}</AyphicAnimate>;
}

export function AnimatedTextIn({ duration, style, children }) {
  return <AyphicAnimate kind="animatedtext" direction="in" duration={duration} style={style}>{children}</AyphicAnimate>;
}

export function TypewriterSubtitleIn({ duration, style, children }) {
  return <AyphicAnimate kind="typewritersubtitle" direction="in" duration={duration} style={style}>{children}</AyphicAnimate>;
}

export function WavyIn({ duration, style, children }) {
  return <AyphicAnimate kind="wavyin" direction="in" duration={duration} style={style}>{children}</AyphicAnimate>;
}

export function WordSlideBlurIn({ duration, style, children }) {
  return <AyphicAnimate kind="wordslideblur" direction="in" duration={duration} style={style}>{children}</AyphicAnimate>;
}

export function WordSaasLaunchIn({ duration, style, children }) {
  return <AyphicAnimate kind="wordsaaslaunch" direction="in" duration={duration} style={style}>{children}</AyphicAnimate>;
}

export function BounceZoomIn({ duration, style, children }) {
  return <AyphicAnimate kind="bouncezoomin" direction="in" duration={duration} style={style}>{children}</AyphicAnimate>;
}

export function SmoothZoomIn({ duration, style, children }) {
  return <AyphicAnimate kind="smoothzoomin" direction="in" duration={duration} style={style}>{children}</AyphicAnimate>;
}

export function BeatFlashShakeIn({ duration, style, children }) {
  return <AyphicAnimate kind="beatflashshake" direction="in" duration={duration} style={style}>{children}</AyphicAnimate>;
}

export function ShakeZoomIn({ duration, style, children }) {
  return <AyphicAnimate kind="shakezoomin" direction="in" duration={duration} style={style}>{children}</AyphicAnimate>;
}

export function ShakeZoomOut({ duration, style, children }) {
  return <AyphicAnimate kind="shakezoomout" direction="in" duration={duration} style={style}>{children}</AyphicAnimate>;
}

export function CurveZoomOut({ duration, style, children }) {
  return <AyphicAnimate kind="curvezoomout" direction="in" duration={duration} style={style}>{children}</AyphicAnimate>;
}

export function GhostTrailIn({ duration, style, children }) {
  return <AyphicAnimate kind="ghosttrail" direction="in" duration={duration} style={style}>{children}</AyphicAnimate>;
}

export function FadeOut({ duration, total, style, children }) {
  return <AyphicAnimate kind="fadeout" direction="out" duration={duration} total={total} style={style}>{children}</AyphicAnimate>;
}

export function TrackingOutZoomIn({ duration, total, style, children }) {
  return <AyphicAnimate kind="trackingoutzoomin" direction="out" duration={duration} total={total} style={style}>{children}</AyphicAnimate>;
}

export function ScaleOut({ duration, total, style, children }) {
  return <AyphicAnimate kind="scaleout" direction="out" duration={duration} total={total} style={style}>{children}</AyphicAnimate>;
}

export function BlurOut({ duration, total, style, children }) {
  return <AyphicAnimate kind="blurout" direction="out" duration={duration} total={total} style={style}>{children}</AyphicAnimate>;
}

export function SlideUpOut({ duration, total, style, children }) {
  return <AyphicAnimate kind="slideup" direction="out" duration={duration} total={total} style={style}>{children}</AyphicAnimate>;
}

export function SlideDownOut({ duration, total, style, children }) {
  return <AyphicAnimate kind="slidedown" direction="out" duration={duration} total={total} style={style}>{children}</AyphicAnimate>;
}

export function PopOut({ duration, total, style, children }) {
  return <AyphicAnimate kind="popout" direction="out" duration={duration} total={total} style={style}>{children}</AyphicAnimate>;
}

export function BounceOut({ duration, total, style, children }) {
  return <AyphicAnimate kind="bounceout" direction="out" duration={duration} total={total} style={style}>{children}</AyphicAnimate>;
}

export function RotateOut({ duration, total, style, children }) {
  return <AyphicAnimate kind="rotateout" direction="out" duration={duration} total={total} style={style}>{children}</AyphicAnimate>;
}

export function SmoothZoomOut({ duration, total, style, children }) {
  return <AyphicAnimate kind="smoothzoomout" direction="out" duration={duration} total={total} style={style}>{children}</AyphicAnimate>;
}

export function GhostTrailOut({ duration, total, style, children }) {
  return <AyphicAnimate kind="ghosttrail" direction="out" duration={duration} total={total} style={style}>{children}</AyphicAnimate>;
}

export function FloatLoop({ duration, style, children }) {
  return <AyphicAnimate kind="float" direction="loop" duration={duration} style={style}>{children}</AyphicAnimate>;
}

export function PulseLoop({ duration, style, children }) {
  return <AyphicAnimate kind="pulse" direction="loop" duration={duration} style={style}>{children}</AyphicAnimate>;
}

export function ShakeLoop({ duration, style, children }) {
  return <AyphicAnimate kind="shake" direction="loop" duration={duration} style={style}>{children}</AyphicAnimate>;
}

export function SpinLoop({ duration, style, children }) {
  return <AyphicAnimate kind="spin" direction="loop" duration={duration} style={style}>{children}</AyphicAnimate>;
}

export function BreatheLoop({ duration, style, children }) {
  return <AyphicAnimate kind="breathe" direction="loop" duration={duration} style={style}>{children}</AyphicAnimate>;
}

export function GlowLoop({ duration, style, children }) {
  return <AyphicAnimate kind="glow" direction="loop" duration={duration} style={style}>{children}</AyphicAnimate>;
}

export function PulsingTextLoop({ duration, style, children }) {
  return <AyphicAnimate kind="pulsingtext" direction="loop" duration={duration} style={style}>{children}</AyphicAnimate>;
}

export function RainbowLoop({ duration, style, children }) {
  return <AyphicAnimate kind="rainbow" direction="loop" duration={duration} style={style}>{children}</AyphicAnimate>;
}

export function WiggleLoop({ duration, style, children }) {
  return <AyphicAnimate kind="wiggle" direction="loop" duration={duration} style={style}>{children}</AyphicAnimate>;
}

export function GhostTrailLoop({ duration, style, children }) {
  return <AyphicAnimate kind="ghosttrail" direction="loop" duration={duration} style={style}>{children}</AyphicAnimate>;
}
