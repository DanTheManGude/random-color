import { Suspense } from "react";
import { getCachedCurbyBytes } from "./lib/curby.server";
import { randomnessToHexPalette } from "./lib/colorUtils";
import { RandomColorSwatches } from "./components/RandomColorSwatches";

async function InitialPaletteLoader() {
  const bytes = await getCachedCurbyBytes();
  const initialPalette = bytes ? randomnessToHexPalette(bytes) : null;

  return <RandomColorSwatches initialPalette={initialPalette} />;
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen w-full items-center justify-center bg-neutral-900 text-neutral-200">
          <p className="font-mono text-sm">Loading CURBy-RNG swatches...</p>
        </div>
      }
    >
      <InitialPaletteLoader />
    </Suspense>
  );
}
