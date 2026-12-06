export interface CurbyPulseData {
  bytes: number[];
  pulseCid: string | null;
  timestamp: string | null;
}

/**
 * Client-side fetcher: requests the latest verified pulse via the Next.js proxy route.
 */
export async function fetchCurbyPulseClient(): Promise<CurbyPulseData> {
  const res = await fetch("/api/pulse", { cache: "no-store" });

  if (!res.ok) {
    throw new Error(`Pulse API responded with ${res.status}`);
  }

  return (await res.json()) as CurbyPulseData;
}
