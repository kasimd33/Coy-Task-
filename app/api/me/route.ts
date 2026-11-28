import { NextResponse } from "next/server";
import { readDb } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * GET /api/me
 * Returns the single hardcoded logged-in user's own profile, plus a summary
 * of their swipe activity for the profile page.
 */
export async function GET() {
  try {
    const db = readDb();
    const likes = db.swipes.filter((s) => s.direction === "right").length;
    const passes = db.swipes.filter((s) => s.direction === "left").length;

    return NextResponse.json({
      currentUser: db.currentUser,
      stats: { likes, passes, matches: db.matches.length },
    });
  } catch (err) {
    console.error("GET /api/me failed:", err);
    return NextResponse.json(
      { error: "Failed to load current user" },
      { status: 500 }
    );
  }
}
