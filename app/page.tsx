"use client";

import { RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import DiscoverView from "@/components/DiscoverView";
import HomeView, { type UserStats } from "@/components/HomeView";
import TabBar, { type Tab } from "@/components/TabBar";
import type { CurrentUser } from "@/lib/types";

export default function Page() {
  const [tab, setTab] = useState<Tab>("discover");
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [stats, setStats] = useState<UserStats>({ likes: 0, passes: 0, matches: 0 });
  const [loadFailed, setLoadFailed] = useState(false);
  const [matchCount, setMatchCount] = useState(0);

  const loadUser = useCallback(() => {
    setLoadFailed(false);
    fetch("/api/me", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data: { currentUser: CurrentUser; stats?: UserStats } = await res.json();
        setCurrentUser(data.currentUser);
        if (data.stats) setStats(data.stats);
      })
      .catch(() => setLoadFailed(true));
  }, []);

  useEffect(() => {
    loadUser();

    fetch("/api/matches", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { matches: unknown[] } | null) => {
        if (data) setMatchCount(data.matches.length);
      })
      .catch(() => undefined);
  }, [loadUser]);

  const handleMatchCountChanged = useCallback((count: number) => {
    setMatchCount(count);
  }, []);

  // Refresh profile stats whenever the user visits the Home tab so the
  // likes/passes/matches numbers stay current.
  const handleTabChange = useCallback(
    (next: Tab) => {
      setTab(next);
      if (next === "home") {
        fetch("/api/me", { cache: "no-store" })
          .then((res) => (res.ok ? res.json() : null))
          .then((data: { stats?: UserStats } | null) => {
            if (data?.stats) setStats(data.stats);
          })
          .catch(() => undefined);
      }
    },
    []
  );

  if (loadFailed) {
    return (
      <main className="flex h-[100dvh] items-center justify-center bg-neutral-950">
        <div className="flex flex-col items-center gap-4 text-center">
          <p className="text-sm text-neutral-400">
            Something went wrong loading your profile.
          </p>
          <button
            type="button"
            onClick={loadUser}
            className="flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-neutral-900 transition-transform active:scale-95"
          >
            <RefreshCw className="h-4 w-4" />
            Try Again
          </button>
        </div>
      </main>
    );
  }

  if (!currentUser) {
    return (
      <main className="flex h-[100dvh] items-center justify-center bg-neutral-950">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-700 border-t-neutral-400" />
      </main>
    );
  }

  return (
    <main className="relative flex min-h-[100dvh] items-stretch justify-center overflow-hidden bg-neutral-950">
      {/* Subtle ambient glow behind the phone shell on desktop */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-coy-600/15 blur-[120px]"
      />
      {/* Mobile-first viewport: full-bleed on phones, framed phone shell on desktop */}
      <div className="relative flex h-[100dvh] w-full max-w-[430px] flex-col overflow-hidden bg-white shadow-[0_0_80px_-20px_rgba(0,0,0,0.8)] sm:my-auto sm:h-[min(100dvh-48px,900px)] sm:rounded-[2.5rem] sm:ring-8 sm:ring-neutral-900">
        <div className="min-h-0 flex-1">
          {tab === "home" ? (
            <HomeView currentUser={currentUser} stats={stats} onGoDiscover={() => handleTabChange("discover")} />
          ) : (
            <DiscoverView
              currentUser={currentUser}
              matchCount={matchCount}
              onMatchCountChanged={handleMatchCountChanged}
            />
          )}
        </div>
        <TabBar active={tab} onChange={handleTabChange} matchCount={matchCount} />
      </div>
    </main>
  );
}
