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
}

async function fetchLatestPulseCid(): Promise<string | null> {
  try {
    const endpoint = `https://${CURBY_HOST}/api/chains/${CURBY_RNG_CHAIN_ID}/pulses/latest`;
    const res = await fetch(endpoint, {
      cache: "no-store",
      headers: {
        Accept: "application/json",
      },
    });

    if (!res.ok) return null;

    const json = (await res.json()) as LatestPulseResponse;
    return json.cid?.["/"] ?? null;
  } catch {
    return null;
  }
}

export async function fetchCurbyPulseDataServer(): Promise<CurbyPulseData | null> {
  const client = Client.create();
  const [randomness, pulseCid] = await Promise.all([
    client.randomness(),
    fetchLatestPulseCid(),
  ]);

  if (!randomness) return null;

  return {
    bytes: Array.from(randomness.bytes()),
    pulseCid,
  };
}

async function fetchCachedPulseData(): Promise<CurbyPulseData | null> {
  "use cache";
  cacheTag("curby-rng");
  cacheLife({
    stale: 60,
    revalidate: 60,
    expire: 300,
  });

  try {
    return await fetchCurbyPulseDataServer();
  } catch (error) {
    console.error("Failed to fetch cached CURBy-RNG pulse on server:", error);
    return null;
  }
}

export async function getCachedCurbyPulse(): Promise<CurbyPulseData | null> {
  return fetchCachedPulseData();
}
