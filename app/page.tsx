import { Suspense } from "react";
import { cacheLife, cacheTag } from "next/cache";
import { Client } from "@buff-beacon-project/curby-client";
import { randomnessToHexPalette, type CurbyHexPalette } from "./lib/colorUtils";
import { RandomColorSwatches } from "./components/RandomColorSwatches";

async function getCachedPalette(): Promise<CurbyHexPalette | null> {
  "use cache";
  cacheTag("curby-rng");
  cacheLife({
    stale: 60,
    revalidate: 60,
    expire: 300,
  });

  try {
    const client = Client.create();
    const randomness = await client.randomness();
    return randomness ? randomnessToHexPalette(randomness, 6) : null;
  } catch (error) {
    console.error("Failed to fetch cached CURBy-RNG pulse on server:", error);
    return null;
  }
}

async function InitialPaletteLoader() {
  const initialPalette = await getCachedPalette();
  return <RandomColorSwatches initialPalette={initialPalette} />;
}

export default function HomePage() {
  return (
    <main style={{ padding: "2rem", maxWidth: "800px", margin: "0 auto" }}>
      <Suspense fallback={<p>Loading CURBy-RNG swatches...</p>}>
        <InitialPaletteLoader />
      </Suspense>
    </main>
  );
}
