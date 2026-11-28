"use client";

import { Flame, RotateCcw, Users } from "lucide-react";
import { useCallback, useState } from "react";
import ChatDrawer from "./ChatDrawer";
import MatchModal from "./MatchModal";
import MatchesList from "./MatchesList";
import SwipeDeck from "./SwipeDeck";
import type { CurrentUser, SanitizedProfile } from "@/lib/types";

type DiscoverTab = "deck" | "matches";

interface DiscoverViewProps {
  currentUser: CurrentUser;
  matchCount: number;
  onMatchCountChanged: (count: number) => void;
}

export default function DiscoverView({
  currentUser,
  matchCount,
  onMatchCountChanged,
}: DiscoverViewProps) {
  const [subTab, setSubTab] = useState<DiscoverTab>("deck");
  const [matchedProfile, setMatchedProfile] = useState<SanitizedProfile | null>(null);
  const [chatProfile, setChatProfile] = useState<SanitizedProfile | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  /** Remounts SwipeDeck (e.g. after reset) so it refetches the fresh feed. */
  const [deckKey, setDeckKey] = useState(0);

  const refreshMatchCount = useCallback(async () => {
    try {
      const res = await fetch("/api/matches", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      onMatchCountChanged(data.matches.length);
    } catch {
      /* badge refresh is best-effort */
    }
  }, [onMatchCountChanged]);

  const handleMatch = useCallback(
    (profile: SanitizedProfile) => {
      setMatchedProfile(profile);
      refreshMatchCount();
    },
    [refreshMatchCount]
  );

  return (
    <div className="relative flex h-full flex-col bg-neutral-50">
      {/* Sub-navigation */}
      <header className="shrink-0 bg-white/95 px-5 pb-3 pt-5 shadow-[0_1px_0_0_rgb(0_0_0/0.05)] backdrop-blur">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-coy-500 to-coy-700 shadow-sm">
            <Flame className="h-5 w-5 text-white" strokeWidth={2.5} />
          </span>
          <h1 className="text-xl font-bold tracking-tight text-neutral-900">coy</h1>
          <span className="ml-auto">
            <button
              type="button"
              aria-label="Reset demo data"
              title="Reset demo data"
              onClick={async () => {
                await fetch("/api/reset", { method: "POST" });
                setRefreshKey((k) => k + 1);
                onMatchCountChanged(0);
                setSubTab("deck");
                // Remount the deck so it refetches the fresh feed.
                setDeckKey((k) => k + 1);
              }}
              className="flex items-center gap-1 rounded-full bg-neutral-100 px-2.5 py-1.5 text-[11px] font-semibold text-neutral-400 transition hover:bg-neutral-200 hover:text-neutral-600"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          </span>
        </div>

        <div className="mt-3 flex rounded-full bg-neutral-100 p-1">
          <SubTabButton
            active={subTab === "deck"}
            onClick={() => setSubTab("deck")}
            icon={<Flame className="h-4 w-4" />}
            label="Swipe Deck"
          />
          <SubTabButton
            active={subTab === "matches"}
            onClick={() => setSubTab("matches")}
            icon={<Users className="h-4 w-4" />}
            label="Matches"
            badge={matchCount}
          />
        </div>
      </header>

      {/* Content */}
      <div className="relative min-h-0 flex-1">
        {subTab === "deck" ? (
          <SwipeDeck
            key={deckKey}
            onMatch={handleMatch}
            onLikesChanged={refreshMatchCount}
            onViewMatches={() => setSubTab("matches")}
          />
        ) : (
          <MatchesList refreshKey={refreshKey} />
        )}
      </div>

      {/* Overlays */}
      <MatchModal
        matchedProfile={matchedProfile}
        currentUser={currentUser}
        onClose={() => setMatchedProfile(null)}
        onSendMessage={(profile) => {
          setMatchedProfile(null);
          setChatProfile(profile);
        }}
      />
      <ChatDrawer
        profile={chatProfile}
        currentUser={currentUser}
        onClose={() => setChatProfile(null)}
      />
    </div>
  );
}

function SubTabButton({
  active,
  onClick,
  icon,
  label,
  badge,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  badge?: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative flex flex-1 items-center justify-center gap-1.5 rounded-full py-2.5 text-[13px] font-semibold transition-all ${
        active
          ? "bg-white text-neutral-900 shadow-sm"
          : "text-neutral-500 hover:text-neutral-700"
      }`}
    >
      {icon}
      {label}
      {badge !== undefined && badge > 0 && (
        <span className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-coy-500 px-1 text-[10px] font-bold text-white">
          {badge > 9 ? "9+" : badge}
        </span>
      )}
    </button>
  );
}
