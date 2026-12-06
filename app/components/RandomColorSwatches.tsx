"use client";

import React, { useState } from "react";
import { useCurbyRandomness } from "../hooks/useCurbyRandomness";
import { useWakeLock } from "../hooks/useWakeLock";
import {
  randomnessToHexPalette,
  getPaletteSignature,
  getContrastTextColor,
  type CurbyHexPalette,
} from "../lib/colorUtils";

interface RandomColorSwatchesProps {
  initialPalette: CurbyHexPalette | null;
}

export function RandomColorSwatches({
  initialPalette,
}: RandomColorSwatchesProps) {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const initialSignature = initialPalette
    ? getPaletteSignature(initialPalette)
    : null;

  const { randomness, loading, error } = useCurbyRandomness({
    skipInitialFetch: initialPalette !== null,
    initialSignature,
  });

  useWakeLock(true);

  const handleCopy = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedHex(hex);
      setTimeout(() => {
        setCopiedHex((prev) => (prev === hex ? null : prev));
      }, 1_500);
    } catch (err) {
      console.error("Failed to copy hex color:", err);
    }
  };

  const activePalette = randomness
    ? randomnessToHexPalette(randomness)
    : initialPalette;

  if (!activePalette && loading) {
    return (
      <main className="flex min-h-screen w-full items-center justify-center bg-neutral-900 text-neutral-200">
        <p className="font-mono text-base">
          Fetching initial CURBy-RNG pulse...
        </p>
      </main>
    );
  }

  if (!activePalette && error) {
    return (
      <main className="flex min-h-screen w-full items-center justify-center bg-neutral-900 text-red-400">
        <p className="font-mono text-base">Error: {error.message}</p>
      </main>
    );
  }

  if (!activePalette) {
    return (
      <main className="flex min-h-screen w-full items-center justify-center bg-neutral-900 text-neutral-200">
        <p className="font-mono text-base">No randomness data available.</p>
      </main>
    );
  }

  const { grayscale, colors } = activePalette;
  const bgTextColor = getContrastTextColor(grayscale);
  const isLightBg = bgTextColor === "#111111";

  return (
    <main
      style={{ backgroundColor: grayscale, color: bgTextColor }}
      className="flex min-h-screen w-full flex-col items-center justify-center p-6 transition-colors duration-500 sm:p-10"
    >
      <div className="w-full max-w-7xl">
        {/* Contrast-Aware Background Hex Button */}
        <div className="mb-6 flex items-center justify-between">
          <button
            type="button"
            onClick={() => void handleCopy(grayscale)}
            title="Click to copy background hex"
            style={{
              color: bgTextColor,
              borderColor: isLightBg
                ? "rgba(17,17,17,0.2)"
                : "rgba(245,245,245,0.25)",
              backgroundColor: isLightBg
                ? "rgba(255,255,255,0.35)"
                : "rgba(0,0,0,0.25)",
            }}
            className="cursor-pointer rounded-xl border px-4 py-2 font-mono text-sm backdrop-blur-sm transition hover:opacity-85 active:scale-95 sm:text-base"
          >
            {copiedHex === grayscale
              ? `Copied ${grayscale}!`
              : `Background: ${grayscale}`}
          </button>
        </div>

        {/* Responsive Grid: caps at 7 columns wide (7x3) on desktop, wraps into more rows on smaller screens */}
        <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-4 sm:gap-5">
          {colors.map((hex, index) => {
            const isCopied = copiedHex === hex;
            const swatchTextColor = getContrastTextColor(hex);

            return (
              <button
                key={`${hex}-${index}`}
                type="button"
                onClick={() => void handleCopy(hex)}
                title={`Click to copy ${hex}`}
                style={{ backgroundColor: hex, color: swatchTextColor }}
                className="group flex h-32 cursor-pointer flex-col justify-end rounded-2xl p-4 text-left shadow-md transition duration-200 hover:-translate-y-1 hover:shadow-lg active:scale-95 sm:h-40"
              >
                <code className="font-mono text-sm font-semibold tracking-wide sm:text-base">
                  {isCopied ? "Copied!" : hex}
                </code>
              </button>
            );
          })}
        </div>
      </div>
    </main>
  );
}
