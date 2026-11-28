import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";
import { sanitizeProfile } from "@/lib/types";
import type { SwipeDirection } from "@/lib/types";

export const dynamic = "force-dynamic";

/**
 * POST /api/swipe
 * Body: { targetId: string, action: 'like' | 'pass' }
 *
 * Persists the swipe immediately, then checks for a mutual match. Whether the
 * target has already liked the current user is only revealed here — as a
 * `matched: true` response — never via the feed.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const targetId = typeof body?.targetId === "string" ? body.targetId : null;
    const action = body?.action;

    if (!targetId) {
      return NextResponse.json(
        { error: "Missing required field: targetId" },
        { status: 400 }
      );
    }
    if (action !== "like" && action !== "pass") {
      return NextResponse.json(
        { error: "Invalid action: must be 'like' or 'pass'" },
        { status: 400 }
      );
    }

    const db = readDb();
    const target = db.profiles.find((p) => p.id === targetId);
    if (!target) {
      return NextResponse.json(
        { error: `Unknown profile: ${targetId}` },
        { status: 404 }
      );
    }

    // Idempotency guard: a double-swipe on the same target is a no-op.
    if (db.swipes.some((s) => s.targetId === targetId)) {
      return NextResponse.json(
        { matched: false, duplicate: true },
        { status: 200 }
      );
    }

    const direction: SwipeDirection = action === "like" ? "right" : "left";
    db.swipes.push({ targetId, direction, timestamp: new Date().toISOString() });

    const isMatch = action === "like" && target.hasLikedCurrentUser === true;
    if (isMatch) {
      db.matches.push({ profileId: targetId, matchedAt: new Date().toISOString() });
    }

    writeDb(db);

    if (isMatch) {
      return NextResponse.json({ matched: true, profile: sanitizeProfile(target) });
    }
    return NextResponse.json({ matched: false });
  } catch (err) {
    console.error("POST /api/swipe failed:", err);
    return NextResponse.json(
      { error: "Failed to record swipe" },
      { status: 500 }
    );
  }
}
