"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Heart, RefreshCw, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import EmptyDeck from "./EmptyDeck";
import Avatar from "./Avatar";
import MatchModal from "./MatchModal";
import SwipeCard from "./SwipeCard";
import type { SanitizedProfile } from "@/lib/types";

interface SwipeDeckProps {
  onMatch: (profile: SanitizedProfile) => void;
  /** Called whenever a like is recorded (matched or not) so badge counts stay fresh. */
  onLikesChanged: () => void;
  /** Switches the Discover sub-view to the Matches list (used by the empty state). */
  onViewMatches: () => void;
}

export default function SwipeDeck({
  onMatch,
  onLikesChanged,
  onViewMatches,
}: SwipeDeckProps) {
  const [profiles, setProfiles] = useState<SanitizedProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  /** Direction the top card is being flung, or null when idle. */
  const [forceExit, setForceExit] = useState<"left" | "right" | null>(null);
  /** Guards against double-swipes while the top card is mid-flight. */
  const busyRef = useRef(false);
  const pendingActionRef = useRef<"like" | "pass" | null>(null);

  const loadFeed = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch("/api/feed", { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setProfiles(data.feed);
    } catch {
      setError("Couldn't load the deck. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFeed();
  }, [loadFeed]);

  const commitSwipe = useCallback(() => {
    // Called once the exit animation finishes: remove the top card, release
    // the lock, and clear the forced exit so the next card is interactive.
    setProfiles((prev) => prev.slice(1));
    setForceExit(null);
    pendingActionRef.current = null;
    busyRef.current = false;
  }, []);

  const handleSwipe = useCallback(
    (action: "like" | "pass") => {
      if (busyRef.current || profiles.length === 0) return;
      busyRef.current = true;
      pendingActionRef.current = action;
      setForceExit(action === "like" ? "right" : "left");

      const targetId = profiles[0].id;
      // Fire-and-forget persistence: the swipe is already visually committed,
      // but a failure surfaces a toast so the user can reset/retry.
      fetch("/api/swipe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetId, action }),
      })
        .then(async (res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const data = await res.json();
          if (data.matched) {
            onMatch(data.profile);
          }
          onLikesChanged();
        })
        .catch(() => {
          setError("That swipe didn't save — try resetting the deck.");
        });
    },
    [profiles, onMatch, onLikesChanged]
  );

  // Keyboard shortcuts: arrow keys swipe the top card (desktop accessibility).
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "ArrowLeft") handleSwipe("pass");
      else if (e.key === "ArrowRight") handleSwipe("like");
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleSwipe]);

  const handleReset = useCallback(async () => {
    busyRef.current = false;
    setForceExit(null);
    pendingActionRef.current = null;
    setLoading(true);
    try {
      await fetch("/api/reset", { method: "POST" });
      await loadFeed();
      onLikesChanged();
    } catch {
      setError("Reset failed. Try again.");
      setLoading(false);
    }
  }, [loadFeed, onLikesChanged]);

  const top = profiles[0];
  const rest = profiles.slice(1, 3);

  if (loading) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3">
        <div className="flex h-14 w-14 animate-pulse items-center justify-center rounded-2xl bg-gradient-to-br from-coy-500 to-coy-700 shadow-lg shadow-coy-500/30">
          <Heart className="h-7 w-7 text-white" fill="currentColor" />
        </div>
        <p className="text-xs font-medium text-neutral-400">Finding people nearby…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 px-8 text-center">
        <p className="text-sm text-neutral-500">{error}</p>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            loadFeed();
          }}
          className="rounded-full bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!top) {
    return <EmptyDeck onViewMatches={onViewMatches} onReset={handleReset} />;
  }

  return (
    <div className="relative flex h-full flex-col">
      {/* Ambient color glow: the top card's photo, heavily blurred + saturated,
          crossfading as the deck advances. */}
      <div className="absolute inset-0 overflow-hidden" aria-hidden>
        <AnimatePresence>
          <motion.div
            key={top.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="absolute inset-0"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={top.photo}
              alt=""
              draggable={false}
              onError={(e) => (e.currentTarget.style.display = "none")}
              className="h-full w-full scale-150 object-cover opacity-50 blur-3xl saturate-[1.8]"
            />
          </motion.div>
        </AnimatePresence>
        {/* Soft veil so the glow stays subtle and text/buttons stay readable */}
        <div className="absolute inset-0 bg-neutral-50/50" />
      </div>

      {/* Card stack */}
      <div className="relative flex-1 overflow-hidden px-4 pb-2 pt-1">
        {/* Cards behind the top one: real photos, dimmed + desaturated for depth */}
        {rest.map((profile, i) => (
          <motion.div
            key={profile.id}
            className="absolute inset-x-4"
            style={{ top: "0.25rem", bottom: "0.5rem" }}
            initial={false}
            animate={{
              scale: 0.95 - i * 0.025,
              y: 10 + i * 6,
              opacity: 1 - i * 0.2,
            }}
            transition={{ type: "spring", stiffness: 300, damping: 28 }}
          >
            <div className="pointer-events-none relative h-full w-full overflow-hidden rounded-3xl bg-neutral-800 shadow-lg">
              <Avatar
                src={profile.photo}
                alt={profile.name}
                seed={profile.id}
                className={`h-full w-full object-cover ${
                  i === 0
                    ? "brightness-[0.8] saturate-[0.7]"
                    : "brightness-[0.6] saturate-[0.5] blur-[1px] scale-105"
                }`}
              />
              {/* Name plate so the depth cards read as profiles, not photos */}
              <div className="absolute inset-x-0 bottom-0 rounded-b-3xl bg-gradient-to-t from-black/70 to-transparent px-5 pb-4 pt-10">
                <p className="text-base font-bold text-white/90">
                  {profile.name}
                  <span className="ml-1.5 text-sm font-medium text-white/70">
                    {profile.age}
                  </span>
                </p>
              </div>
            </div>
          </motion.div>
        ))}

        <AnimatePresence>
          <SwipeCard
            key={top.id}
            profile={top}
            forceExit={forceExit ?? undefined}
            onSwipe={(direction) =>
              handleSwipe(direction === "right" ? "like" : "pass")
            }
            onExitComplete={commitSwipe}
            interactive={!forceExit}
          />
        </AnimatePresence>
      </div>

      {/* Action buttons (desktop + accessible path for touch users).
          Positioned + z-raised so they paint above the ambient glow overlay. */}
      <div className="relative z-10 flex items-center justify-center gap-10 py-4">
        <ActionButton
          label="Pass"
          onClick={() => handleSwipe("pass")}
          disabled={!!forceExit}
          className="border-2 border-neutral-200 bg-white text-rose-500 shadow-sm ring-1 ring-black/5 hover:border-rose-200 hover:bg-rose-50"
        >
          <X className="h-8 w-8" strokeWidth={3} />
        </ActionButton>
        <ActionButton
          label="Like"
          onClick={() => handleSwipe("like")}
          disabled={!!forceExit}
          className="bg-gradient-to-br from-coy-500 to-coy-600 text-white shadow-lg shadow-coy-500/40 ring-1 ring-coy-600/40 hover:brightness-110"
          size="lg"
        >
          <Heart className="h-9 w-9" strokeWidth={2.5} fill="currentColor" />
        </ActionButton>
      </div>
    </div>
  );
}

function ActionButton({
  label,
  onClick,
  disabled,
  className,
  children,
  size = "md",
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
  children: React.ReactNode;
  size?: "md" | "lg";
}) {
  const dims = size === "lg" ? "h-16 w-16" : "h-14 w-14";
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={`${dims} flex items-center justify-center rounded-full transition-all duration-150 active:scale-90 disabled:cursor-not-allowed disabled:opacity-40 ${className}`}
    >
      {children}
    </button>
  );
}
