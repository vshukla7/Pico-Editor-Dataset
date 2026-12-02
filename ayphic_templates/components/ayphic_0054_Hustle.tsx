import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

export const Hustle = ({
  data,
  primaryColor = '#ffffff',
  secondaryColor = '#4ade80',
  fontSize = 72,
  style = {},
  absoluteFrameOffset = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps = 30 } = useVideoConfig();
  const currentTime = (frame + absoluteFrameOffset) / fps;

  const lines = data?.lines || [];
  if (lines.length === 0) return null;

  // Find active line matching current playback time
  const activeLine = lines.find((l) => {
    const words = l.words || [];
    const start = l.start ?? words[0]?.start ?? 0;
    const end = l.end ?? (words.length > 0 ? (words[words.length - 1]?.end ?? words[words.length - 1]?.start + 0.4) : start + 2);
    return currentTime >= start - 0.05 && currentTime <= end + 0.15;
  });

  if (!activeLine || !activeLine.words || activeLine.words.length === 0) return null;

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'center',
        gap: `${Math.round(fontSize * 0.22)}px`,
        textAlign: 'center',
        fontFamily: '"Montserrat", "Arial Black", sans-serif',
        fontWeight: '900',
        fontStyle: 'italic',
        fontSize: `${fontSize}px`,
        textTransform: 'uppercase',
        letterSpacing: '-1px',
        maxWidth: '92%',
        margin: '0 auto',
        userSelect: 'none',
        ...style,
      }}
    >
      {activeLine.words.map((w, idx) => {
        const wordText = w.text || w.word || '';
        const wordStart = Number(w.start) || 0;
        const nextWord = activeLine.words[idx + 1];
        const nextStart = nextWord ? (Number(nextWord.start) || wordStart + 0.35) : null;
        const wordEnd = nextStart !== null
          ? Math.min(nextStart, (Number(w.end) || wordStart + 0.35) + 0.15)
          : (Number(w.end) || wordStart + 0.4);

        const isStarted = currentTime >= wordStart;
        const isActive = isStarted && currentTime < wordEnd;

        // Word reveal: maintain word in layout with visibility: hidden to preserve stable centering,
        // revealing it the exact moment speech begins
        if (!isStarted) {
          return (
            <span
              key={idx}
              style={{
                opacity: 0,
                visibility: 'hidden',
                display: 'inline-block',
                pointerEvents: 'none',
              }}
            >
              {wordText}
            </span>
          );
        }

        const color = isActive ? secondaryColor : primaryColor;
        const scale = isActive ? 1.15 : 1.0;
        const strokeWidth = Math.max(3, Math.round(fontSize * 0.1));

        return (
          <span
            key={idx}
            style={{
              color: color,
              WebkitTextStroke: `${strokeWidth}px #000000`,
              paintOrder: 'stroke fill',
              transform: `scale(${scale})`,
              display: 'inline-block',
              transition: 'transform 0.05s ease-out, color 0.05s ease-out',
              textShadow: isActive
                ? `0 0 20px ${secondaryColor}aa, 0 8px 16px rgba(0,0,0,0.8)`
                : '0 8px 16px rgba(0,0,0,0.6)',
            }}
          >
            {wordText}
          </span>
        );
      })}
    </div>
  );
};

export default Hustle;
