import { NextResponse } from "next/server";
import { fetchCurbyPulseDataServer } from "@/app/lib/curby.server";

export async function GET() {
  try {
    const pulse = await fetchCurbyPulseDataServer();
    if (!pulse) {
      return NextResponse.json(
        { error: "No pulse data available" },
        { status: 502 },
      );
    }

    return NextResponse.json(pulse, {
      headers: {
        "Cache-Control": "no-store",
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
