import { NextResponse } from "next/server";
import { resetDb } from "@/lib/db";
import { sanitizeProfile } from "@/lib/types";

export const dynamic = "force-dynamic";

/**
 * POST /api/reset
 * Demo/testing utility: restores the database to its initial seed state.
 */
export async function POST() {
  try {
    const db = resetDb();
    return NextResponse.json({
      ok: true,
      profiles: db.profiles.length,
      swipes: db.swipes.length,
      matches: db.matches.length,
    });
  } catch (err) {
    console.error("POST /api/reset failed:", err);
    return NextResponse.json(
      { error: "Failed to reset database" },
      { status: 500 }
    );
  }
}
