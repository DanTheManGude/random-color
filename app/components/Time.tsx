"use client";

import { useLiveTimestamp } from "../hooks/useLiveTimestamp";
import { useWakeLock } from "../hooks/useWakeLock";

export default function Time() {
  const timestamp = useLiveTimestamp();

  useWakeLock(true);

  if (timestamp === 0) {
    return (
      <main className="min-h-dvh w-full flex items-center justify-center bg-slate-900 text-slate-100 font-mono">
        <div className="text-xl">Loading...</div>
      </main>
    );
  }

  return (
    <main
      className={`min-h-dvh w-full flex flex-col items-center px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-6 font-mono text-center transition-colors duration-500`}
    >
      <p>{timestamp}</p>
    </main>
  );
}
