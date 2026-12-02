import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";

export const schema = z.object({
  highlightStartFrame: z.number().default(30).describe("Frame when yellow highlight sweeps across"),
});

export default function GmailEmailCard({ highlightStartFrame = 30 }) {
  const frame = useCurrentFrame();

  const scale = interpolate(frame, [0, 90], [1.0, 1.14], {
    extrapolateRight: "clamp",
  });
  const translateX = interpolate(frame, [0, 90], [0, -28], {
    extrapolateRight: "clamp",
  });
  const highlightWidth = interpolate(
    frame,
    [highlightStartFrame, highlightStartFrame + 28],
    [0, 100],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#F6F8FC",
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          width: 1020,
          backgroundColor: "#FFFFFF",
          borderRadius: 20,
          boxShadow: "0 20px 60px rgba(0,0,0,0.12)",
          padding: "36px 44px",
          transform: `scale(${scale}) translateX(${translateX}px)`,
          fontFamily: "'Inter', Arial, sans-serif",
          color: "#202124",
        }}
      >
        {/* Top Gmail Search Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            backgroundColor: "#EAF1FB",
            borderRadius: 28,
            padding: "14px 24px",
            marginBottom: 28,
            fontSize: 22,
            color: "#5F6368",
          }}
        >
          <span>Search mail</span>
          <span style={{ fontSize: 18, color: "#1A73E8", fontWeight: 600 }}>Active</span>
        </div>

        {/* Sender Row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            marginBottom: 24,
            borderBottom: "1px solid #ECEFF1",
            paddingBottom: 18,
          }}
        >
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: "50%",
              backgroundColor: "#D2E3FC",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#1967D2",
              fontWeight: 700,
              fontSize: 20,
            }}
          >
            S
          </div>
          <div>
            <div style={{ fontSize: 22, fontWeight: 700 }}>Sam Altman</div>
            <div style={{ fontSize: 16, color: "#5F6368" }}>to Elon Musk • 2015</div>
          </div>
        </div>

        {/* Email Body */}
        <div style={{ fontSize: 25, lineHeight: 1.55, color: "#202124" }}>
          <p style={{ margin: "0 0 18px 0" }}>
            Been thinking a lot about{" "}
            <span style={{ position: "relative", display: "inline-block" }}>
              <span
                style={{
                  position: "absolute",
                  left: 0,
                  top: 2,
                  bottom: 2,
                  width: `${highlightWidth}%`,
                  backgroundColor: "#FFF176",
                  zIndex: 0,
                }}
              />
              <span style={{ position: "relative", zIndex: 1, fontWeight: 600 }}>
                humanity can&apos;t be stopped from building AI.
              </span>
            </span>
          </p>
          <p style={{ margin: "0 0 18px 0" }}>
            I think the answer is almost definitely not.
          </p>
          <p style={{ margin: "0 0 18px 0" }}>
            If it&apos;s going to happen anyway, it seems like it would be good for someone other than Google to do it first.
          </p>
          <p style={{ margin: "0 0 18px 0" }}>
            Any thoughts on whether it would be good for YC to start a Manhattan Project for AI? My sense is we could get many of the top ~50 to work on it...
          </p>
          <p style={{ margin: "18px 0 0 0", color: "#5F6368" }}>Sam</p>
        </div>
      </div>
    </AbsoluteFill>
  );
}
