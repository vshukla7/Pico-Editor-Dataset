import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

export const Karaoke = ({
  data,
  primaryColor = '#ffffff',
  secondaryColor = '#22c55e',
  fontSize = 82,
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
        fontFamily: '"Montserrat", sans-serif',
        fontWeight: '900',
        fontSize: `${fontSize}px`,
        textTransform: 'uppercase',
        maxWidth: '90%',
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

        const isSpoken = currentTime >= wordStart;
        const isActive = isSpoken && currentTime < wordEnd;
        const color = isSpoken ? secondaryColor : primaryColor;
        const strokeWidth = Math.max(3, Math.round(fontSize * 0.08));

        return (
          <span
            key={idx}
            style={{
              color: color,
              WebkitTextStroke: `${strokeWidth}px #000000`,
              paintOrder: 'stroke fill',
              transform: isActive ? 'scale(1.15)' : 'scale(1.0)',
              display: 'inline-block',
              transition: 'all 0.06s ease-in-out',
              textShadow: isActive
                ? `0 0 20px ${secondaryColor}88, 0 6px 12px rgba(0,0,0,0.8)`
                : '0 4px 10px rgba(0,0,0,0.6)',
            }}
          >
            {wordText}
          </span>
        );
      })}
    </div>
  );
};

export default Karaoke;
