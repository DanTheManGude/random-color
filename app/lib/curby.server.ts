import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createCurbyClient } from "./curby";

async function fetchCachedPulseBytes(): Promise<number[] | null> {
  "use cache";
  cacheTag("curby-rng");
  cacheLife({
    stale: 60,
    revalidate: 60,
    expire: 300,
  });

  try {
    const client = createCurbyClient();
    const randomness = await client.randomness();
    return randomness ? Array.from(randomness.bytes()) : null;
  } catch (error) {
    console.error("Failed to fetch cached CURBy-RNG pulse on server:", error);
    return null;
  }
}

/**
 * Returns the latest cached CURBy-RNG pulse as a Uint8Array (Server Components only).
 */
export async function getCachedCurbyBytes(): Promise<Uint8Array | null> {
  const rawBytes = await fetchCachedPulseBytes();
  return rawBytes ? new Uint8Array(rawBytes) : null;
}
