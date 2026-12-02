import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

export const Simple = ({
  data,
  primaryColor = '#ffffff',
  secondaryColor = '#facc15',
  fontSize = 72,
  style = {},
  singleWord = false,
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

  if (singleWord) {
    const activeWord = activeLine.words.find((w, idx) => {
      const wordStart = Number(w.start) || 0;
      const nextWord = activeLine.words[idx + 1];
      const nextStart = nextWord ? (Number(nextWord.start) || wordStart + 0.35) : null;
      const wordEnd = nextStart !== null
        ? Math.min(nextStart, (Number(w.end) || wordStart + 0.35) + 0.15)
        : (Number(w.end) || wordStart + 0.4);
      return currentTime >= wordStart && currentTime < wordEnd;
    }) || null;

    if (!activeWord) return null;

    const wordText = activeWord.text || activeWord.word || '';

    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          textAlign: 'center',
          fontFamily: '"Outfit", "Inter", sans-serif',
          fontWeight: '900',
          fontSize: `${fontSize}px`,
          textTransform: 'uppercase',
          maxWidth: '90%',
          margin: '0 auto',
          userSelect: 'none',
          color: secondaryColor || primaryColor,
          textShadow: '0 4px 12px rgba(0,0,0,0.5)',
          ...style,
        }}
      >
        <span>{wordText}</span>
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'center',
        gap: `${Math.round(fontSize * 0.2)}px`,
        textAlign: 'center',
        fontFamily: '"Outfit", "Inter", sans-serif',
        fontWeight: '800',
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

        const color = isActive && secondaryColor ? secondaryColor : primaryColor;
        const scale = isActive ? 1.15 : 1.0;

        return (
          <span
            key={idx}
            style={{
              color: color,
              transform: `scale(${scale})`,
              display: 'inline-block',
              transition: 'all 0.05s ease-out',
            }}
          >
            {wordText}
          </span>
        );
      })}
    </div>
  );
};

export default Simple;
