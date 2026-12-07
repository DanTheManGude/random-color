import { NextResponse, connection } from "next/server";
import { getCachedCurbyPulse } from "@/app/lib/curby.server";

export async function GET() {
  // Opt out of Next.js 16 build-time prerendering so this route only runs on live requests
  await connection();

  try {
    const pulse = await getCachedCurbyPulse();
    if (!pulse) {
      return NextResponse.json(
        { error: "No pulse data available" },
        { status: 502 },
      );
    }

    return NextResponse.json(pulse, {
      headers: {
        // Collapses local Edge PoP bursts across the :09.5–:13.0 jitter window
        // while expiring before any 5-second retry fires
        "Cache-Control":
          "public, max-age=0, s-maxage=4, stale-while-revalidate=2",
      },
    });
  } catch (error) {
    console.error("Error in /api/pulse:", error);
    return NextResponse.json(
      { error: "Failed to fetch CURBy-RNG pulse" },
      { status: 500 },
    );
  }
}
