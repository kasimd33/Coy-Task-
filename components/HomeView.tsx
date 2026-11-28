"use client";

import { motion } from "framer-motion";
import { Compass, Flame, Heart, Sparkles, X } from "lucide-react";
import Avatar from "./Avatar";
import type { CurrentUser } from "@/lib/types";

export interface UserStats {
  likes: number;
  passes: number;
  matches: number;
}

interface HomeViewProps {
  currentUser: CurrentUser;
  stats: UserStats;
  onGoDiscover: () => void;
}

/** Profile page: the user's own card, activity stats, and a Discover CTA. */
export default function HomeView({ currentUser, stats, onGoDiscover }: HomeViewProps) {
  return (
    <div className="no-scrollbar h-full overflow-y-auto bg-neutral-50">
      {/* Branding header */}
      <header className="flex items-center gap-2 px-5 pb-2 pt-5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-coy-500 to-coy-700 shadow-sm">
          <Flame className="h-5 w-5 text-white" strokeWidth={2.5} />
        </span>
        <h1 className="text-2xl font-bold tracking-tight text-neutral-900">coy</h1>
      </header>

      <div className="space-y-4 px-5 pb-8 pt-3">
        {/* Profile card */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 26 }}
          className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-neutral-200/70"
        >
          <div className="flex items-center gap-4 px-5 pb-4 pt-5">
            <div className="animate-float shrink-0">
              <Avatar
                src={currentUser.photo}
                alt={currentUser.name}
                seed={currentUser.id}
                className="h-20 w-20 rounded-2xl border-[3px] border-white object-cover shadow-md ring-2 ring-coy-100"
              />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-xl font-bold text-neutral-900">
                {currentUser.name}, {currentUser.age}
              </h2>
              <p className="mt-0.5 text-xs font-medium text-neutral-400">
                {currentUser.affiliation}
              </p>
              <p className="mt-2 text-[13px] leading-snug text-neutral-600">
                {currentUser.bio}
              </p>
            </div>
          </div>

          {/* Interests */}
          <div className="flex flex-wrap gap-1.5 px-5 pb-5">
            {currentUser.interests.map((interest) => (
              <span
                key={interest}
                className="rounded-full bg-coy-50 px-3 py-1.5 text-xs font-medium text-coy-700"
              >
                {interest}
              </span>
            ))}
          </div>
        </motion.section>

        {/* Activity stats */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08, type: "spring", stiffness: 260, damping: 26 }}
          className="grid grid-cols-3 gap-3"
        >
          <StatCard
            icon={<Heart className="h-4 w-4" />}
            value={stats.likes}
            label="Likes sent"
            tone="coy"
          />
          <StatCard
            icon={<X className="h-4 w-4" />}
            value={stats.passes}
            label="Passed"
            tone="neutral"
          />
          <StatCard
            icon={<Sparkles className="h-4 w-4" />}
            value={stats.matches}
            label="Matches"
            tone="mint"
          />
        </motion.section>

        {/* Discover CTA */}
        <motion.button
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.16, type: "spring", stiffness: 260, damping: 26 }}
          type="button"
          onClick={onGoDiscover}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-coy-500 to-coy-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-coy-500/30 transition-transform active:scale-[0.97]"
        >
          <Compass className="h-4 w-4" />
          Start Discovering
        </motion.button>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  value,
  label,
  tone,
}: {
  icon: React.ReactNode;
  value: number;
  label: string;
  tone: "coy" | "neutral" | "mint";
}) {
  const tones = {
    coy: "bg-coy-50 text-coy-600",
    neutral: "bg-neutral-100 text-neutral-500",
    mint: "bg-mint-500/10 text-mint-600",
  } as const;

  return (
    <div className="flex flex-col items-center gap-1 rounded-2xl bg-white px-2 py-4 shadow-sm ring-1 ring-neutral-200/70">
      <span className={`flex h-7 w-7 items-center justify-center rounded-full ${tones[tone]}`}>
        {icon}
      </span>
      <span className="text-lg font-bold leading-none text-neutral-900">{value}</span>
      <span className="text-[10px] font-medium uppercase tracking-wide text-neutral-400">
        {label}
      </span>
    </div>
  );
}
