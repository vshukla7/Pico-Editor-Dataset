import React from "react";
import { AbsoluteFill } from "remotion";
import { OnlyPriceSticker } from "./SaleStickerComposition";
import { ShineSticker } from "./ShineSticker";

const W = 1280;
const H = 720;

const STICKER_SIZE = 260;
const STICKER_CENTER_X = W / 2;
const STICKER_CENTER_Y = H / 2;
const STICKER_ROTATION_DEG = -6;

export const ShineStickerComposition: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        // Moody product-shot backdrop. The dark warm radial puts a soft
        // pool of light behind the sticker so the shine sweep reads
        // dramatically against the surrounding shadow.
        background:
          "radial-gradient(circle at 50% 48%, #2e2823 0%, #14110d 100%)",
      }}
    >
      {/* Drop shadow on the canvas output so the sticker sits "on" the
          backdrop instead of floating in flat space. */}
      <AbsoluteFill
        style={{
          filter:
            "drop-shadow(0 12px 24px rgba(0, 0, 0, 0.45)) drop-shadow(0 3px 6px rgba(0, 0, 0, 0.3))",
        }}
      >
        {/* Positioning + rotation are done by an outer wrapper now that
            ShineSticker is a fill-parent component. The WebGL canvas
            inside ShineSticker is sized to the sticker's bounding box,
            not the full Remotion canvas. */}
        <div
          style={{
            position: "absolute",
            left: STICKER_CENTER_X - STICKER_SIZE / 2,
            top: STICKER_CENTER_Y - STICKER_SIZE / 2,
            width: STICKER_SIZE,
            height: STICKER_SIZE,
            transform: `rotate(${STICKER_ROTATION_DEG}deg)`,
          }}
        >
          <ShineSticker
            width={STICKER_SIZE}
            height={STICKER_SIZE}
            shineStartFrame={18}
            shineDurationFrames={36}
            shineAngleDeg={28}
          >
            <OnlyPriceSticker />
          </ShineSticker>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
