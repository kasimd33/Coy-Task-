"use client";

import { Heart, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";
import { useCallback, useEffect, useState } from "react";
import Avatar from "./Avatar";
import ProfileSheet, { type MatchWithTime } from "./ProfileSheet";
import { timeAgo } from "@/lib/format";

interface MatchesListProps {
  /** Increments whenever a new match happens so the list refreshes. */
  refreshKey: number;
}

export default function MatchesList({ refreshKey }: MatchesListProps) {
  const [matches, setMatches] = useState<MatchWithTime[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<MatchWithTime | null>(null);

  const loadMatches = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch("/api/matches", { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setMatches(data.matches);
    } catch {
      setError("Couldn't load your matches. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMatches();
  }, [loadMatches, refreshKey]);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-neutral-200 border-t-coy-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 px-8 text-center">
        <p className="text-sm text-neutral-500">{error}</p>
        <button
          type="button"
          onClick={loadMatches}
          className="flex items-center gap-2 rounded-full bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white transition-transform active:scale-95"
        >
          <RefreshCw className="h-4 w-4" />
          Try Again
        </button>
      </div>
    );
  }

  if (matches.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 px-8 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-coy-50">
          <Heart className="h-8 w-8 text-coy-300" fill="currentColor" />
        </div>
        <h2 className="text-lg font-bold text-neutral-900">No matches yet</h2>
        <p className="max-w-[240px] text-sm leading-relaxed text-neutral-500">
          Keep swiping — when someone you liked likes you back, they&apos;ll
          show up here.
        </p>
      </div>
    );
  }

  return (
    <div className="no-scrollbar h-full overflow-y-auto px-4 pb-4">
      <div className="grid grid-cols-2 gap-3">
        {matches.map((match, i) => (
          <motion.button
            key={match.id}
            type="button"
            onClick={() => setSelected(match)}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05, type: "spring", stiffness: 300, damping: 26 }}
            className="group overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-neutral-200 transition-transform active:scale-[0.97]"
          >
            <div className="relative aspect-[3/4]">
              <Avatar
                src={match.photo}
                alt={match.name}
                seed={match.id}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent px-3 pb-2.5 pt-10 text-left">
                <p className="truncate text-sm font-bold text-white">
                  {match.name}, {match.age}
                </p>
                <p className="truncate text-[10px] text-white/75">
                  {match.affiliation}
                </p>
                <p className="mt-0.5 text-[10px] font-medium text-mint-400">
                  Matched {timeAgo(match.matchedAt)}
                </p>
              </div>
            </div>
          </motion.button>
        ))}
      </div>

      <ProfileSheet profile={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
