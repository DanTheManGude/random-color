import { Suspense } from "react";
import { getCachedCurbyPulse } from "./lib/curby.server";
import { RandomColorSwatches } from "./components/RandomColorSwatches";

async function InitialPaletteLoader() {
  const initialPulse = await getCachedCurbyPulse();
  return <RandomColorSwatches initialPulse={initialPulse} />;
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen w-full items-center justify-center bg-neutral-900 text-neutral-200">
          <p className="font-mono text-base">Loading CURBy-RNG swatches...</p>
        </div>
      }
    >
      <InitialPaletteLoader />
    </Suspense>
  );
}
