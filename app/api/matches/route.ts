import { NextResponse } from "next/server";
import { readDb } from "@/lib/db";
import { sanitizeProfile } from "@/lib/types";

export const dynamic = "force-dynamic";

/**
 * GET /api/matches
 * Returns all mutual matches, newest first, joined with sanitized profiles.
 */
export async function GET() {
  try {
    const db = readDb();

    const matches = [...db.matches]
      .sort((a, b) => b.matchedAt.localeCompare(a.matchedAt))
      .flatMap((match) => {
        const profile = db.profiles.find((p) => p.id === match.profileId);
        if (!profile) return [];
        return [{ ...sanitizeProfile(profile), matchedAt: match.matchedAt }];
      });

    return NextResponse.json({ matches });
  } catch (err) {
    console.error("GET /api/matches failed:", err);
    return NextResponse.json(
      { error: "Failed to load matches" },
      { status: 500 }
    );
  }
}
