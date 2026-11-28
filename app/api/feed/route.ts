import { NextResponse } from "next/server";
import { readDb } from "@/lib/db";
import { sanitizeProfile } from "@/lib/types";

export const dynamic = "force-dynamic";

/**
 * GET /api/feed
 * Returns unseen profiles only (everything the current user has not swiped
 * on yet). `hasLikedCurrentUser` is stripped server-side — the client must
 * never learn who has liked them until a mutual like occurs.
 */
export async function GET() {
  try {
    const db = readDb();
    const swipedIds = new Set(db.swipes.map((s) => s.targetId));

    const feed = db.profiles
      .filter((p) => !swipedIds.has(p.id))
      .map(sanitizeProfile);

    return NextResponse.json({ feed });
  } catch (err) {
    console.error("GET /api/feed failed:", err);
    return NextResponse.json(
      { error: "Failed to load feed" },
      { status: 500 }
    );
  }
}
