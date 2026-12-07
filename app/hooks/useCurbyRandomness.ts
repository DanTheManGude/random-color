"use client";

import { useState, useEffect } from "react";
import { fetchCurbyPulseClient, type CurbyPulseData } from "../lib/curby";
import { bytesToHexPalette, getPaletteSignature } from "../lib/colorUtils";

const MINUTE_MS = 60_000;
const PUBLISH_BUFFER_MS = 9_500; // Earliest client hits at :09.5
const JITTER_MAX_MS = 3_500; // Spreads global clients across :09.5 – :13.0
const RETRY_DELAY_MS = 5_000; // Retry every 5s (safely longer than s-maxage=4)
const MAX_RETRIES = 4;

interface UseCurbyRandomnessOptions {
  skipInitialFetch?: boolean;
  initialSignature?: string | null;
}

interface UseCurbyRandomnessResult {
  pulse: CurbyPulseData | null;
  loading: boolean;
  error: Error | null;
}

export function useCurbyRandomness({
  skipInitialFetch = false,
  initialSignature = null,
}: UseCurbyRandomnessOptions = {}): UseCurbyRandomnessResult {
  const [pulse, setPulse] = useState<CurbyPulseData | null>(null);
  const [loading, setLoading] = useState<boolean>(!skipInitialFetch);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let ignore = false;
    let minuteTimeoutId: ReturnType<typeof setTimeout> | undefined;
    let retryTimeoutId: ReturnType<typeof setTimeout> | undefined;
    let lastSignature: string | null = initialSignature;

    // Pick a per-tab random jitter once inside the effect so render stays pure
    const clientJitterMs = Math.floor(Math.random() * JITTER_MAX_MS);
    const targetOffsetMs = PUBLISH_BUFFER_MS + clientJitterMs;

    const scheduleNextMinuteFetch = () => {
      const now = Date.now();
      const msPastCurrentMinute = now % MINUTE_MS;
      const msUntilNextTarget =
        msPastCurrentMinute < targetOffsetMs
          ? targetOffsetMs - msPastCurrentMinute
          : MINUTE_MS - msPastCurrentMinute + targetOffsetMs;

      minuteTimeoutId = setTimeout(() => {
        void fetchPulse(true, 0);
      }, msUntilNextTarget);
    };

    const fetchPulse = async (expectNewPulse: boolean, attempt: number) => {
      try {
        const latestPulse = await fetchCurbyPulseClient();
        if (ignore) return;

        const nextSignature = getPaletteSignature(
          bytesToHexPalette(latestPulse.bytes),
        );

        if (
          expectNewPulse &&
          lastSignature !== null &&
          nextSignature === lastSignature &&
          attempt < MAX_RETRIES
        ) {
          retryTimeoutId = setTimeout(() => {
            void fetchPulse(true, attempt + 1);
          }, RETRY_DELAY_MS);
          return;
        }

        lastSignature = nextSignature;
        setPulse(latestPulse);
        setError(null);
        setLoading(false);

        if (expectNewPulse) {
          scheduleNextMinuteFetch();
        }
      } catch (err: unknown) {
        if (ignore) return;
        setError(
          err instanceof Error
            ? err
            : new Error("Failed to fetch CURBy-RNG randomness"),
        );
        setLoading(false);

        if (expectNewPulse) {
          scheduleNextMinuteFetch();
        }
      }
    };

    if (!skipInitialFetch) {
      void fetchPulse(false, 0);
    }

    scheduleNextMinuteFetch();

    return () => {
      ignore = true;
      if (minuteTimeoutId) clearTimeout(minuteTimeoutId);
      if (retryTimeoutId) clearTimeout(retryTimeoutId);
    };
  }, [skipInitialFetch, initialSignature]);

  return { pulse, loading, error };
}
