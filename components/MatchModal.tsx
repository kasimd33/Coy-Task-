"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Flame, MessageCircle, X } from "lucide-react";
import Avatar from "./Avatar";
import type { CurrentUser, SanitizedProfile } from "@/lib/types";

interface MatchModalProps {
  matchedProfile: SanitizedProfile | null;
  currentUser: CurrentUser;
  onClose: () => void;
  onSendMessage: (profile: SanitizedProfile) => void;
}

/** Confetti burst pieces, deterministically positioned per index. */
const CONFETTI = Array.from({ length: 18 }, (_, i) => {
  const angle = (i / 18) * Math.PI * 2;
  return {
    id: i,
    x: Math.cos(angle) * (120 + (i % 4) * 30),
    y: Math.sin(angle) * (120 + (i % 4) * 30),
    color: ["#ff3554", "#12d494", "#ffb020", "#7c5cff"][i % 4],
    delay: (i % 6) * 0.06,
  };
});

export default function MatchModal({
  matchedProfile,
  currentUser,
  onClose,
  onSendMessage,
}: MatchModalProps) {
  return (
    <AnimatePresence>
      {matchedProfile && (
        <motion.div
          key="match-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 z-40 flex items-center justify-center overflow-hidden bg-neutral-950/80 px-6 backdrop-blur-md"
          onClick={onClose}
        >
          {/* Confetti burst */}
          {CONFETTI.map((c) => (
            <motion.span
              key={c.id}
              className="pointer-events-none absolute left-1/2 top-[30%] h-2 w-2 rounded-full"
              style={{ backgroundColor: c.color }}
              initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
              animate={{
                x: c.x,
                y: c.y + 90,
                scale: [0, 1.2, 0.8],
                opacity: [1, 1, 0],
                rotate: 180,
              }}
              transition={{ duration: 1.4, delay: c.delay, ease: "easeOut" }}
            />
          ))}

          <motion.div
            key="match-card"
            initial={{ scale: 0.75, opacity: 0, y: 40 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: "spring", stiffness: 220, damping: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm rounded-3xl bg-white p-8 text-center shadow-2xl"
          >
            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-neutral-100 text-neutral-500 transition hover:bg-neutral-200"
            >
              <X className="h-4 w-4" />
            </button>

            <motion.div
              initial={{ rotate: -8, scale: 0 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ delay: 0.15, type: "spring", stiffness: 200, damping: 12 }}
              className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-coy-500 to-coy-700 shadow-lg shadow-coy-500/30"
            >
              <Flame className="h-6 w-6 text-white" strokeWidth={2.5} />
            </motion.div>

            <h2 className="mt-3 bg-gradient-to-r from-coy-600 to-coy-400 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent">
              It&apos;s a Match!
            </h2>
            <p className="mt-1.5 text-sm text-neutral-500">
              You and {matchedProfile.name} liked each other.
            </p>

            {/* Side-by-side avatars */}
            <div className="mt-6 flex items-center justify-center">
              <motion.div
                initial={{ x: -40, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.25, type: "spring", stiffness: 200, damping: 16 }}
              >
                <Avatar
                  src={currentUser.photo}
                  alt={currentUser.name}
                  seed={currentUser.id}
                  className="h-24 w-24 rounded-full border-4 border-coy-200 object-cover shadow-md"
                />
              </motion.div>
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.4, type: "spring", stiffness: 300, damping: 12 }}
                className="z-10 -mx-3 flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-md"
              >
                <Flame className="h-5 w-5 text-coy-500" strokeWidth={3} />
              </motion.span>
              <motion.div
                initial={{ x: 40, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.25, type: "spring", stiffness: 200, damping: 16 }}
              >
                <Avatar
                  src={matchedProfile.photo}
                  alt={matchedProfile.name}
                  seed={matchedProfile.id}
                  className="h-24 w-24 rounded-full border-4 border-coy-200 object-cover shadow-md"
                />
              </motion.div>
            </div>

            <div className="mt-7 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => onSendMessage(matchedProfile)}
                className="flex items-center justify-center gap-2 rounded-full bg-coy-500 px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-coy-500/30 transition-transform active:scale-95"
              >
                <MessageCircle className="h-4 w-4" />
                Send a Message
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-neutral-200 px-6 py-3.5 text-sm font-semibold text-neutral-600 transition-transform active:scale-95"
              >
                Keep Swiping
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
