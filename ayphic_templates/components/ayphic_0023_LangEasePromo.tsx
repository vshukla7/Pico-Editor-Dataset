import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring, interpolate } from 'remotion';

export default function LangEasePromo() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Scene transitions based on frames (300 frames total @ 30fps = 10s)
  // Scene 1: 0 - 90f (Turn Books -> Audio -> Any language instantly)
  // Scene 2: 90 - 190f (Books. Audio. Video - All in One Platform)
  // Scene 3: 190 - 250f (Distribute to YouTube)
  // Scene 4: 250 - 300f (LangEase Branding)

  const s1Progress = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: 'clamp' });
  
  // Dynamic text based on frame ranges
  let mainText = "Turn Books";
  let subText = "into Audio";
  let showFolder = false;
  let showPhones = false;
  let showButton = false;
  let showBrand = false;

  if (frame >= 30 && frame < 60) {
    mainText = "Any language";
    subText = "Instantly";
    showFolder = true;
  } else if (frame >= 60 && frame < 150) {
    mainText = "Books. Audio. Video";
    subText = "All In One Platform";
    showPhones = true;
  } else if (frame >= 150 && frame < 220) {
    mainText = "Distribute To YouTube";
    subText = "Seamlessly";
    showButton = true;
  } else if (frame >= 220) {
    mainText = "Translate. Dub. Distribute";
    subText = "LangEase";
    showBrand = true;
  }

  const textSpring = spring({
    frame: frame % 90,
    fps,
    config: { damping: 14, stiffness: 120 }
  });

  const scale = interpolate(textSpring, [0, 1], [0.9, 1]);
  const opacity = interpolate(textSpring, [0, 1], [0, 1]);

  return (
    <AbsoluteFill style={{
      backgroundColor: '#FAFAFA',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      overflow: 'hidden',
    }}>
      {/* Subtle radial aura */}
      <div style={{
        position: 'absolute',
        width: '800px',
        height: '800px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(37,99,235,0.08) 0%, rgba(250,250,250,0) 70%)',
        pointerEvents: 'none',
      }} />

      {/* Floating folder card for scene 1 */}
      {showFolder && (
        <div style={{
          position: 'absolute',
          width: 220,
          height: 160,
          backgroundColor: '#3B82F6',
          borderRadius: 24,
          boxShadow: '0 25px 50px -12px rgba(37, 99, 235, 0.3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#FFFFFF',
          fontWeight: 600,
          fontSize: 18,
          transform: `scale(${interpolate(frame % 90, [0, 30], [0.8, 1])})`,
          marginBottom: 120,
        }}>
          📁 Folder (AI Audio)
        </div>
      )}

      {/* Phones mockup grid for scene 2 */}
      {showPhones && (
        <div style={{
          position: 'absolute',
          display: 'flex',
          gap: 20,
          transform: 'translateY(-40px)',
        }}>
          {[1, 2, 3].map((i) => (
            <div key={i} style={{
              width: 180,
              height: 320,
              backgroundColor: '#1E293B',
              borderRadius: 32,
              border: '4px solid #0F172A',
              boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#94A3B8',
              fontSize: 14,
            }}>
              📱 View {i}
            </div>
          ))}
        </div>
      )}

      {/* Action button for scene 3 */}
      {showButton && (
        <div style={{
          padding: '16px 36px',
          backgroundColor: '#0F172A',
          color: '#FFFFFF',
          borderRadius: 9999,
          fontWeight: 600,
          fontSize: 22,
          boxShadow: '0 20px 40px -10px rgba(15, 23, 42, 0.4)',
          marginBottom: 20,
          transform: `scale(${scale})`,
        }}>
          🚀 Distribute To YouTube
        </div>
      )}

      {/* Main kinetic typography */}
      <div style={{
        transform: `scale(${scale})`,
        opacity: opacity,
        textAlign: 'center',
        zIndex: 10,
      }}>
        <h1 style={{
          fontSize: showBrand ? 64 : 52,
          fontWeight: 800,
          color: '#1E293B',
          letterSpacing: '-0.03em',
          margin: '0 0 12px 0',
        }}>
          <span style={{ color: '#2563EB' }}>{mainText.split(' ')[0]}</span> {mainText.split(' ').slice(1).join(' ')}
        </h1>
        <p style={{
          fontSize: 24,
          color: '#64748B',
          fontWeight: 500,
          margin: 0,
        }}>
          {subText}
        </p>
      </div>

      {/* Footer Branding */}
      <div style={{
        position: 'absolute',
        bottom: 40,
        fontSize: 14,
        color: '#94A3B8',
        letterSpacing: '0.05em',
        fontWeight: 600,
      }}>
        langease.ai
      </div>
    </AbsoluteFill>
  );
}
