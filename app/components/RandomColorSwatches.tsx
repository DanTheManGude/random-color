"use client";

import React from "react";
import { useCurbyRandomness } from "../hooks/useCurbyRandomness";
import { useWakeLock } from "../hooks/useWakeLock";
import {
  randomnessToHexPalette,
  getPaletteSignature,
  type CurbyHexPalette,
} from "../lib/colorUtils";

interface RandomColorSwatchesProps {
  initialPalette: CurbyHexPalette | null;
}

const COLOR_COUNT = 6;

export function RandomColorSwatches({
  initialPalette,
}: RandomColorSwatchesProps) {
  const initialSignature = initialPalette
    ? getPaletteSignature(initialPalette)
    : null;

  const { randomness, loading, error } = useCurbyRandomness({
    skipInitialFetch: initialPalette !== null,
    initialSignature,
    colorCount: COLOR_COUNT,
  });

  const { isLocked } = useWakeLock(true);

  const activePalette = randomness
    ? randomnessToHexPalette(randomness, COLOR_COUNT)
    : initialPalette;

  if (!activePalette && loading) {
    return <p>Fetching initial CURBy-RNG pulse...</p>;
  }
  if (!activePalette && error) {
    return <p>Error: {error.message}</p>;
  }
  if (!activePalette) {
    return <p>No randomness data available.</p>;
  }

  const { grayscale, colors } = activePalette;

  return (
    <div
      style={{
        backgroundColor: grayscale,
        padding: "2rem",
        borderRadius: "12px",
        transition: "background-color 0.4s ease",
      }}
    >
      <div
        style={{
          display: "flex",
          gap: "0.75rem",
          alignItems: "center",
          marginBottom: "1.25rem",
        }}
      >
        <span
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.85)",
            color: "#111",
            padding: "0.25rem 0.6rem",
            borderRadius: "6px",
            fontSize: "0.85rem",
            fontFamily: "monospace",
          }}
        >
          Background: {grayscale}
        </span>

        <span
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.85)",
            color: "#111",
            padding: "0.25rem 0.6rem",
            borderRadius: "6px",
            fontSize: "0.8rem",
          }}
        >
          {isLocked ? "Screen Awake" : "Wake Lock Inactive"}
        </span>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(110px, 1fr))",
          gap: "1rem",
        }}
      >
        {colors.map((hex, index) => (
          <div
            key={`${hex}-${index}`}
            style={{
              backgroundColor: "rgba(255, 255, 255, 0.9)",
              padding: "0.5rem",
              borderRadius: "8px",
              boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
              textAlign: "center",
            }}
          >
            <div
              style={{
                backgroundColor: hex,
                height: "80px",
                borderRadius: "6px",
                marginBottom: "0.5rem",
              }}
            />
            <code style={{ fontSize: "0.85rem", color: "#111" }}>{hex}</code>
          </div>
        ))}
      </div>
    </div>
  );
}
