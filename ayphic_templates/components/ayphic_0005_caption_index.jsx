import React from 'react';
import Hustle from './Hustle.jsx';
import Beast from './Beast.jsx';
import Karaoke from './Karaoke.jsx';
import Pop from './Pop.jsx';
import Grape from './Grape.jsx';
import Poppin from './Poppin.jsx';
import SoftAi from './SoftAi.jsx';
import GamingStream from './GamingStream.jsx';
import Kinetic from './Kinetic.jsx';
import Podcast from './Podcast.jsx';
import Simple from './Simple.jsx';
import ViralStacked from './ViralStacked.jsx';

export {
  Hustle,
  Beast,
  Karaoke,
  Pop,
  Grape,
  Poppin,
  SoftAi,
  GamingStream,
  Kinetic,
  Podcast,
  Simple,
  ViralStacked,
};

export const SimpleOneWord = (props) => <Simple {...props} singleWord={true} />;

export const TEMPLATE_COMPONENTS = {
  'hustle': Hustle,
  'beast': Beast,
  'karaoke': Karaoke,
  'pop': Pop,
  'grape': Grape,
  'poppin': Poppin,
  'soft-ai': SoftAi,
  'gaming-stream': GamingStream,
  'kinetic-01': Kinetic,
  'kinetic-02': Kinetic,
  'podcast': Podcast,
  'simple-one-word': SimpleOneWord,
  'viral-stack': ViralStacked,
  'viral-stacked': ViralStacked,
  'stacked': ViralStacked,
  'aarit': Simple,
  'default': Hustle,
};

export const Captions = ({
  template = 'hustle',
  captions,
  data,
  primaryColor = '#ffffff',
  secondaryColor = '#4ade80',
  fontSize = 64,
  style = {},
  absoluteFrameOffset = 0,
}) => {
  const normTemplate = String(template || 'hustle').toLowerCase();
  const Component = TEMPLATE_COMPONENTS[normTemplate] || TEMPLATE_COMPONENTS['default'] || Hustle;
  if (!Component) return null;

  let resolvedData = data;
  if (!resolvedData && Array.isArray(captions)) {
    resolvedData = {
      lines: captions.map((cap) => {
        if (cap.words && Array.isArray(cap.words)) {
          return {
            words: cap.words.map((w) => ({
              text: String(w.text || w.word || ''),
              word: String(w.word || w.text || ''),
              start: Number(w.start) || 0,
              end: Number(w.end) || ((Number(w.start) || 0) + 0.35),
            })),
            start: Number(cap.start) || (Number(cap.words[0]?.start) || 0),
            end: Number(cap.end) || (Number(cap.words[cap.words.length - 1]?.end) || 0),
          };
        }
        const words = String(cap.text || '').split(' ').filter(Boolean);
        const start = Number(cap.start) || 0;
        const end = Number(cap.end) || (start + 2);
        const step = words.length > 0 ? (end - start) / words.length : 0.4;
        return {
          words: words.map((w, idx) => ({
            text: w,
            word: w,
            start: Number((start + idx * step).toFixed(3)),
            end: Number((start + (idx + 1) * step).toFixed(3)),
          })),
          start,
          end,
        };
      }),
    };
  }

  return (
    <Component
      data={resolvedData || { lines: [] }}
      primaryColor={primaryColor}
      secondaryColor={secondaryColor}
      fontSize={fontSize}
      style={{
        width: '100%',
        height: '100%',
        maxWidth: '100%',
        overflowWrap: 'break-word',
        wordBreak: 'break-word',
        boxSizing: 'border-box',
        ...style,
      }}
      absoluteFrameOffset={absoluteFrameOffset}
    />
  );
};

export const AyphicCaptions = Captions;

export default Captions;
