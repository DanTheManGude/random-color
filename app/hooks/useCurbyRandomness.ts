"use client";

import { useState, useEffect } from "react";
import { Client } from "@buff-beacon-project/curby-client";
import {
  randomnessToHexPalette,
  getPaletteSignature,
  type CurbyRandomness,
} from "../lib/colorUtils";

const MINUTE_MS = 60_000;
const PUBLISH_BUFFER_MS = 5_000; // Fetch at :05 of every minute
const RETRY_DELAY_MS = 5_000; // Retry every 5s if pulse hasn't updated yet
const MAX_RETRIES = 3;

interface UseCurbyRandomnessOptions {
  skipInitialFetch?: boolean;
  initialSignature?: string | null;
  colorCount?: number;
}

interface UseCurbyRandomnessResult {
  randomness: CurbyRandomness | null;
  loading: boolean;
  error: Error | null;
}

export function useCurbyRandomness({
  skipInitialFetch = false,
  initialSignature = null,
  colorCount = 6,
}: UseCurbyRandomnessOptions = {}): UseCurbyRandomnessResult {
  const [randomness, setRandomness] = useState<CurbyRandomness | null>(null);
  const [loading, setLoading] = useState<boolean>(!skipInitialFetch);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let ignore = false;
    let minuteTimeoutId: ReturnType<typeof setTimeout> | undefined;
    let retryTimeoutId: ReturnType<typeof setTimeout> | undefined;
    let lastSignature: string | null = initialSignature;
    const client = Client.create();

    const scheduleNextMinuteFetch = () => {
      const now = Date.now();
      const msPastCurrentMinute = now % MINUTE_MS;
      const msUntilNextTarget =
        msPastCurrentMinute < PUBLISH_BUFFER_MS
          ? PUBLISH_BUFFER_MS - msPastCurrentMinute
          : MINUTE_MS - msPastCurrentMinute + PUBLISH_BUFFER_MS;

      minuteTimeoutId = setTimeout(() => {
        void fetchPulse(true, 0);
      }, msUntilNextTarget);
    };

    const fetchPulse = async (expectNewPulse: boolean, attempt: number) => {
      try {
        const latestRandomness = await client.randomness();
        if (ignore) return;

        const nextSignature = latestRandomness
          ? getPaletteSignature(
              randomnessToHexPalette(latestRandomness, colorCount),
            )
          : null;

        // Retry in 5s if we expected a new minute's pulse but got the same palette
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
        setRandomness(latestRandomness);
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
  }, [skipInitialFetch, initialSignature, colorCount]);

  return { randomness, loading, error };
}
