"use client";

import React, {
  useState,
  useMemo,
  useCallback,
  useRef,
  useEffect,
} from "react";
import { useCurbyRandomness } from "../hooks/useCurbyRandomness";
import { useWakeLock } from "../hooks/useWakeLock";
import { useThemeColor } from "../hooks/useThemeColor";
import { LocalTimestamp } from "./LocalTimestamp";
import type { CurbyPulseData } from "../lib/curby";
import {
  bytesToHexPalette,
  getPaletteSignature,
  getContrastTextColor,
} from "../lib/colorUtils";

interface RandomColorSwatchesProps {
  initialPulse: CurbyPulseData | null;
}

export function RandomColorSwatches({
  initialPulse,
}: RandomColorSwatchesProps) {
  const [copiedValue, setCopiedValue] = useState<string | null>(null);
  const copyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const initialSignature = useMemo(
    () =>
      initialPulse
        ? getPaletteSignature(bytesToHexPalette(initialPulse.bytes))
        : null,
    [initialPulse],
  );

  const { pulse, loading, error } = useCurbyRandomness({
    skipInitialFetch: initialPulse !== null,
    initialSignature,
  });

  const activePulse = useMemo(
    () => pulse ?? initialPulse,
    [pulse, initialPulse],
  );

  const { palette, grayscale, bgTextColor, pillStyle } = useMemo(() => {
    const derivedPalette = activePulse
      ? bytesToHexPalette(activePulse.bytes)
      : null;
    const bg = derivedPalette?.grayscale ?? "#171717";
    const textColor = getContrastTextColor(bg);
    const isLightBg = textColor === "#111111";

    return {
      palette: derivedPalette,
      grayscale: bg,
      bgTextColor: textColor,
      pillStyle: {
        color: textColor,
        borderColor: isLightBg
          ? "rgba(17,17,17,0.2)"
          : "rgba(245,245,245,0.25)",
        backgroundColor: isLightBg
          ? "rgba(255,255,255,0.35)"
          : "rgba(0,0,0,0.25)",
      } satisfies React.CSSProperties,
    };
  }, [activePulse]);

  useWakeLock(true);
  useThemeColor(grayscale);

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

  const handleCopy = useCallback(async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedValue(value);

      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
      }
      copyTimeoutRef.current = setTimeout(() => {
        setCopiedValue(null);
      }, 1_500);
    } catch (err) {
      console.error("Failed to copy value:", err);
    }
  }, []);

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

  return (
    <main
      style={{ backgroundColor: grayscale, color: bgTextColor }}
      className="flex min-h-screen w-full flex-col items-center justify-center p-6 transition-colors duration-500 sm:p-10"
    >
      <div className="w-full max-w-7xl">
        {/* Top Row: Stacked Pulse CID & Release Timestamp Pill */}
        {(pulseCid || timestamp) && (
          <div className="mb-6 flex items-center justify-start">
            {pulseCid ? (
              <button
                type="button"
                onClick={() => void handleCopy(pulseCid)}
                title={`Click to copy Pulse CID: ${pulseCid}`}
                style={pillStyle}
                className="flex max-w-full cursor-pointer flex-col items-start gap-1 rounded-xl border px-4 py-2.5 text-left font-mono text-xs backdrop-blur-sm transition hover:opacity-85 active:scale-95 sm:text-sm"
              >
                <span className="max-w-full truncate">
                  {copiedValue === pulseCid
                    ? "Copied Pulse CID!"
                    : `Pulse CID: ${pulseCid}`}
                </span>
                {timestamp && <LocalTimestamp timestamp={timestamp} />}
              </button>
            ) : (
              timestamp && (
                <div
                  title={timestamp}
                  style={pillStyle}
                  className="rounded-xl border px-4 py-2 font-mono text-xs backdrop-blur-sm sm:text-sm"
                >
                  <LocalTimestamp timestamp={timestamp} />
                </div>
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

        {/* Bottom Row: Full-Width Taller Contrast-Aware Background Hex Pill */}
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
