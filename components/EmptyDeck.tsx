"use client";

import { motion } from "framer-motion";
import { CheckCheck, RotateCcw, Users } from "lucide-react";

interface EmptyDeckProps {
  onViewMatches: () => void;
  onReset: () => void;
}

export default function EmptyDeck({ onViewMatches, onReset }: EmptyDeckProps) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 px-8 text-center">
      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 18 }}
        className="flex h-20 w-20 items-center justify-center rounded-full bg-mint-500/10"
      >
        <CheckCheck className="h-10 w-10 text-mint-600" strokeWidth={2.5} />
      </motion.div>

      <div className="space-y-2">
        <h2 className="text-xl font-bold text-neutral-900">
          You&apos;re all caught up!
        </h2>
        <p className="max-w-[260px] text-sm leading-relaxed text-neutral-500">
          You&apos;ve seen everyone nearby. Check back later — new faces land
          all the time.
        </p>
      </div>

      <div className="flex flex-col gap-2.5">
        <button
          type="button"
          onClick={onViewMatches}
          className="flex items-center justify-center gap-2 rounded-full bg-coy-500 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-coy-500/25 transition-transform active:scale-95"
        >
          <Users className="h-4 w-4" />
          View Your Matches
        </button>
        <button
          type="button"
          onClick={onReset}
          className="flex items-center justify-center gap-2 rounded-full border border-neutral-200 bg-white px-6 py-3 text-sm font-semibold text-neutral-600 transition-transform active:scale-95"
        >
          <RotateCcw className="h-4 w-4" />
          Reset Demo Deck
        </button>
      </div>
    </div>
  );
}
