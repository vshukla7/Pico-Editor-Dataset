import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate, Easing } from 'remotion';

export const ViralStacked = ({
  data,
  primaryColor = '#ffffff',
  secondaryColor = '#4ade80',
  fontSize = 76,
  style = {},
  absoluteFrameOffset = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps = 30 } = useVideoConfig();
  const currentTime = (frame + absoluteFrameOffset) / fps;

  const lines = data?.lines || [];
  if (lines.length === 0) return null;

  // 1. Find active line segment
  let activeLine = lines.find(l => {
    const words = l.words || [];
    if (words.length === 0) return false;
    const start = l.start ?? words[0].start;
    const end = l.end ?? words[words.length - 1].end;
    return currentTime >= start && currentTime <= end + 0.2;
  });

  if (!activeLine && lines.length > 0) {
    activeLine = lines.reduce((prev, curr) => {
      const pStart = prev.start ?? prev.words?.[0]?.start ?? 0;
      const cStart = curr.start ?? curr.words?.[0]?.start ?? 0;
      return Math.abs(cStart - currentTime) < Math.abs(pStart - currentTime) ? curr : prev;
    }, lines[0]);
    const start = activeLine.start ?? activeLine.words?.[0]?.start ?? 0;
    const end = activeLine.end ?? activeLine.words?.[activeLine.words?.length - 1]?.end ?? 0;
    if (currentTime < start - 0.2 || currentTime > end + 0.5) {
      return null;
    }
  }

  const allWords = activeLine?.words || [];
  if (allWords.length === 0) return null;

  // 2. Identify the hero/emphasis word (longest word or second word in short phrase)
  let heroIndex = 0;
  let maxLen = 0;
  allWords.forEach((w, idx) => {
    const cleanWord = (w.text || w.word || '').replace(/[^a-zA-Z0-9]/g, '');
    if (cleanWord.length > maxLen) {
      maxLen = cleanWord.length;
      heroIndex = idx;
    }
  });

  // If hero is first word of 3+ words, prefer the 2nd word if it has good length
  if (heroIndex === 0 && allWords.length >= 3 && allWords[1]?.text?.length >= 4) {
    heroIndex = 1;
  }

  // 3. Partition words into stacked rows (e.g. Top helper row, Middle giant hero row, Bottom row)
  const rows = [];
  if (allWords.length === 1) {
    rows.push({ words: [allWords[0]], isHeroRow: true });
  } else if (allWords.length === 2) {
    rows.push({ words: [allWords[0]], isHeroRow: heroIndex === 0 });
    rows.push({ words: [allWords[1]], isHeroRow: heroIndex === 1 });
  } else if (allWords.length === 3) {
    if (heroIndex === 1) {
      rows.push({ words: [allWords[0]], isHeroRow: false });
      rows.push({ words: [allWords[1]], isHeroRow: true });
      rows.push({ words: [allWords[2]], isHeroRow: false });
    } else if (heroIndex === 0) {
      rows.push({ words: [allWords[0]], isHeroRow: true });
      rows.push({ words: [allWords[1], allWords[2]], isHeroRow: false });
    } else {
      rows.push({ words: [allWords[0], allWords[1]], isHeroRow: false });
      rows.push({ words: [allWords[2]], isHeroRow: true });
    }
  } else {
    // 4+ words: Split around hero word
    const before = allWords.slice(0, heroIndex);
    const hero = [allWords[heroIndex]];
    const after = allWords.slice(heroIndex + 1);

    if (before.length > 0) rows.push({ words: before, isHeroRow: false });
    rows.push({ words: hero, isHeroRow: true });
    if (after.length > 0) rows.push({ words: after, isHeroRow: false });
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        lineHeight: 0.88,
        fontFamily: '"Montserrat", "Inter", "Helvetica Neue", "Arial Black", sans-serif',
        fontWeight: '900',
        letterSpacing: '-0.04em',
        userSelect: 'none',
        width: '100%',
        maxWidth: '92%',
        margin: '0 auto',
        padding: '10px',
        ...style,
      }}
    >
      {rows.map((row, rowIdx) => {
        const rowFontSize = row.isHeroRow
          ? Math.round(fontSize * 1.65)
          : Math.round(fontSize * 0.95);

        return (
          <div
            key={rowIdx}
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              alignItems: 'baseline',
              gap: `${Math.round(rowFontSize * 0.16)}px`,
              fontSize: `${rowFontSize}px`,
              fontWeight: row.isHeroRow ? '900' : '800',
              margin: '-2px 0',
              overflow: 'visible',
            }}
          >
            {row.words.map((w, wIdx) => {
              const wordStart = Number(w.start) || 0;
              const wordEnd = Number(w.end) || (wordStart + 0.35);
              const isStarted = currentTime >= wordStart;
              const isActive = isStarted && currentTime < wordEnd;
              const isWordHero = row.isHeroRow || (w.text && w.text.length >= 6);

              if (!isStarted) {
                return (
                  <span
                    key={wIdx}
                    style={{
                      opacity: 0,
                      visibility: 'hidden',
                      display: 'inline-block',
                    }}
                  >
                    {w.text || w.word}
                  </span>
                );
              }

              // Frame progression for this word
              const wordElapsedSec = currentTime - wordStart;
              const wordFrame = wordElapsedSec * fps;

              let translateY = 0;
              let opacity = 1;

              // Slide-up with ease fast-to-slow for hero words / major words
              if (isWordHero) {
                translateY = interpolate(
                  wordFrame,
                  [0, 5],
                  [42, 0],
                  {
                    extrapolateRight: 'clamp',
                    easing: Easing.out(Easing.cubic),
                  }
                );
                opacity = interpolate(
                  wordFrame,
                  [0, 3],
                  [0, 1],
                  { extrapolateRight: 'clamp' }
                );
              } else {
                // Instant entry without slide animation
                translateY = 0;
                opacity = 1;
              }

              const wordColor = isActive ? secondaryColor : (row.isHeroRow ? '#FFD700' : primaryColor);
              const scale = isActive ? 1.08 : 1.0;

              return (
                <span
                  key={wIdx}
                  style={{
                    color: wordColor,
                    display: 'inline-block',
                    transform: `translateY(${translateY}px) scale(${scale})`,
                    opacity: opacity,
                    textShadow: isActive
                      ? `0 0 20px ${secondaryColor}88, 0 12px 30px rgba(0, 0, 0, 0.9), 0 3px 6px rgba(0, 0, 0, 0.95)`
                      : '0 12px 30px rgba(0, 0, 0, 0.9), 0 3px 6px rgba(0, 0, 0, 0.95)',
                    transition: 'transform 0.05s ease-out, color 0.05s ease-out',
                    willChange: 'transform, opacity',
                  }}
                >
                  {w.text || w.word}
                </span>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

export default ViralStacked;
