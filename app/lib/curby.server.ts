import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { Client } from "@buff-beacon-project/curby-client";
import type { CurbyPulseData } from "./curby";

const CURBY_HOST = "random.colorado.edu";
const CURBY_RNG_CHAIN_ID =
  "bafyriqci6f3st2mg7gq733ho4zvvth32zpy2mtiylixwmhoz6d627eo3jfpmbxepe54u2zdvymonq5sp3armtm4rodxsynsirr5g3xsbd3q4s";

interface LatestPulseResponse {
  cid?: {
    "/"?: string;
  };
  data?: {
    content?: {
      payload?: {
        timestamp?: string;
      };
    };
  };
}

// Deduplicates concurrent upstream requests on the same server instance
let inFlightPromise: Promise<CurbyPulseData | null> | null = null;

async function fetchLatestPulseMetadata(): Promise<{
  pulseCid: string | null;
  timestamp: string | null;
}> {
  try {
    const endpoint = `https://${CURBY_HOST}/api/chains/${CURBY_RNG_CHAIN_ID}/pulses/latest`;
    const res = await fetch(endpoint, {
      cache: "no-store",
      headers: {
        Accept: "application/json",
      },
    });

    if (!res.ok) return { pulseCid: null, timestamp: null };

    const json = (await res.json()) as LatestPulseResponse;
    return {
      pulseCid: json.cid?.["/"] ?? null,
      timestamp: json.data?.content?.payload?.timestamp ?? null,
    };
  } catch {
    return { pulseCid: null, timestamp: null };
  }
}

export async function fetchCurbyPulseDataServer(): Promise<CurbyPulseData | null> {
  if (inFlightPromise) {
    return inFlightPromise;
  }

  inFlightPromise = (async () => {
    try {
      const client = Client.create();
      const [randomness, meta] = await Promise.all([
        client.randomness(),
        fetchLatestPulseMetadata(),
      ]);

      if (!randomness) return null;

      return {
        bytes: Array.from(randomness.bytes()),
        pulseCid: meta.pulseCid,
        timestamp: meta.timestamp,
      };
    } finally {
      inFlightPromise = null;
    }
  })();

  return inFlightPromise;
}

async function fetchCachedPulseData(): Promise<CurbyPulseData | null> {
  "use cache";
  cacheTag("curby-rng");

  try {
    const data = await fetchCurbyPulseDataServer();

    let revalidateSeconds = 10;
    if (data?.timestamp) {
      const releaseMs = Date.parse(data.timestamp);
      if (!Number.isNaN(releaseMs)) {
        // Expire at :09 of the next minute, right before the earliest :09.5 client arrives
        const nextPublishMs = releaseMs + 69_000;
        const remainingSeconds = Math.ceil(
          (nextPublishMs - Date.now()) / 1_000,
        );
        revalidateSeconds = Math.max(5, Math.min(69, remainingSeconds));
      }
    }

    cacheLife({
      stale: revalidateSeconds,
      revalidate: revalidateSeconds,
      expire: 300,
    });

    return data;
  } catch (error) {
    console.error("Failed to fetch cached CURBy-RNG pulse on server:", error);
    cacheLife({
      stale: 5,
      revalidate: 5,
      expire: 60,
    });
    return null;
  }
}

export async function getCachedCurbyPulse(): Promise<CurbyPulseData | null> {
  return fetchCachedPulseData();
}
