"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useCurbyRandomness } from "../hooks/useCurbyRandomness";
import { useWakeLock } from "../hooks/useWakeLock";
import type { CurbyPulseData } from "../lib/curby";
import {
  bytesToHexPalette,
  getPaletteSignature,
  getContrastTextColor,
} from "../lib/colorUtils";
import { useThemeColor } from "../hooks/useThemeColor";

interface RandomColorSwatchesProps {
  initialPulse: CurbyPulseData | null;
}

export function RandomColorSwatches({
  initialPulse,
}: RandomColorSwatchesProps) {
  const [copiedValue, setCopiedValue] = useState<string | null>(null);

  const initialSignature = initialPulse
    ? getPaletteSignature(bytesToHexPalette(initialPulse.bytes))
    : null;

  const { pulse, loading, error } = useCurbyRandomness({
    skipInitialFetch: initialPulse !== null,
    initialSignature,
  });

  useWakeLock(true);

  const { activePulse, palette, grayscale } = useMemo(() => {
    const current = pulse ?? initialPulse;
    const derivedPalette = current ? bytesToHexPalette(current.bytes) : null;
    return {
      activePulse: current,
      palette: derivedPalette,
      grayscale: derivedPalette?.grayscale ?? "#171717",
    };
  }, [pulse, initialPulse]);

  useWakeLock(true);
  useThemeColor(grayscale);

  const handleCopy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedValue(value);
      setTimeout(() => {
        setCopiedValue((prev) => (prev === value ? null : prev));
      }, 1_500);
    } catch (err) {
      console.error("Failed to copy value:", err);
    }
  };

  if (!palette && loading) {
    return (
      <main className="flex min-h-screen w-full items-center justify-center bg-neutral-900 text-neutral-200">
        <p className="font-mono text-base">
          Fetching initial CURBy-RNG pulse...
        </p>
      </main>
    );
  }

  if (!palette && error) {
    return (
      <main className="flex min-h-screen w-full items-center justify-center bg-neutral-900 text-red-400">
        <p className="font-mono text-base">Error: {error.message}</p>
      </main>
    );
  }

  if (!activePulse || !palette) {
    return (
      <main className="flex min-h-screen w-full items-center justify-center bg-neutral-900 text-neutral-200">
        <p className="font-mono text-base">No randomness data available.</p>
      </main>
    );
  }

  const { colors } = palette;
  const { pulseCid, timestamp } = activePulse;
  const bgTextColor = getContrastTextColor(grayscale);
  const isLightBg = bgTextColor === "#111111";

  const pillStyle: React.CSSProperties = {
    color: bgTextColor,
    borderColor: isLightBg ? "rgba(17,17,17,0.2)" : "rgba(245,245,245,0.25)",
    backgroundColor: isLightBg ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.25)",
  };

  const formattedTimestamp = timestamp
    ? new Date(timestamp).toLocaleString([], {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      })
    : null;

  return (
    <main
      style={{ backgroundColor: grayscale, color: bgTextColor }}
      className="flex min-h-screen w-full flex-col items-center justify-center p-6 transition-colors duration-500 sm:p-10"
    >
      <div className="w-full max-w-7xl">
        {/* Top Row: Combined Pulse CID & Full Release Timestamp Pill */}
        {(pulseCid || formattedTimestamp) && (
          <div className="mb-6 flex items-center justify-start">
            {pulseCid ? (
              <button
                type="button"
                onClick={() => void handleCopy(pulseCid)}
                title={`Click to copy Pulse CID: ${pulseCid}`}
                style={pillStyle}
                className="flex max-w-full cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border px-4 py-2 text-left font-mono text-xs backdrop-blur-sm transition hover:opacity-85 active:scale-95 sm:text-sm"
              >
                <span className="truncate">
                  {copiedValue === pulseCid
                    ? "Copied Pulse CID!"
                    : `Pulse CID: ${pulseCid}`}
                </span>
                {formattedTimestamp && (
                  <>
                    <span className="opacity-40" aria-hidden="true">
                      •
                    </span>
                    <span
                      suppressHydrationWarning
                      className="shrink-0 opacity-85"
                    >
                      {formattedTimestamp}
                    </span>
                  </>
                )}
              </button>
            ) : (
              formattedTimestamp && (
                <span
                  suppressHydrationWarning
                  title={timestamp ?? undefined}
                  style={pillStyle}
                  className="rounded-xl border px-4 py-2 font-mono text-xs backdrop-blur-sm sm:text-sm"
                >
                  Released: {formattedTimestamp}
                </span>
              )
            )}
          </div>
        )}

        {/* Responsive Grid: caps at 7 columns wide (7x3) on desktop */}
        <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-4 sm:gap-5">
          {colors.map((hex, index) => {
            const isCopied = copiedValue === hex;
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

        {/* Bottom Row: Full-Width Contrast-Aware Background Hex Pill */}
        <div className="mt-6">
          <button
            type="button"
            onClick={() => void handleCopy(grayscale)}
            title="Click to copy background hex"
            style={pillStyle}
            className="w-full cursor-pointer rounded-xl border px-5 py-3.5 text-center font-mono text-sm backdrop-blur-sm transition hover:opacity-85 active:scale-[0.99] sm:py-4 sm:text-base"
          >
            {copiedValue === grayscale
              ? `Copied ${grayscale}!`
              : `Background: ${grayscale}`}
          </button>
        </div>
      </div>
    </main>
  );
}
