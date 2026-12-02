import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

export const Beast = ({
  data,
  primaryColor = '#ffffff',
  secondaryColor = '#ffff00',
  fontSize = 92,
  style = {},
  absoluteFrameOffset = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps = 30 } = useVideoConfig();
  const currentTime = (frame + absoluteFrameOffset) / fps;

  const lines = data?.lines || [];
  if (lines.length === 0) return null;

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
        gap: `${Math.round(fontSize * 0.2)}px`,
        textAlign: 'center',
        fontFamily: '"Komika Axis", "Montserrat", "Arial Black", sans-serif',
        fontWeight: '900',
        fontStyle: 'italic',
        fontSize: `${fontSize}px`,
        textTransform: 'uppercase',
        letterSpacing: '-2px',
        maxWidth: '95%',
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
        const scale = isActive ? 1.2 : 1.0;
        const strokeWidth = Math.max(4, Math.round(fontSize * 0.11));

        return (
          <span
            key={idx}
            style={{
              color: color,
              WebkitTextStroke: `${strokeWidth}px #000000`,
              paintOrder: 'stroke fill',
              transform: `scale(${scale})`,
              display: 'inline-block',
              transition: 'transform 0.04s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
              textShadow: isActive
                ? `0 0 24px ${secondaryColor}bb, 0 10px 24px rgba(0,0,0,0.85)`
                : '0 10px 24px rgba(0,0,0,0.7)',
            }}
          >
            {wordText}
          </span>
        );
      })}
    </div>
  );
};

export default Beast;
