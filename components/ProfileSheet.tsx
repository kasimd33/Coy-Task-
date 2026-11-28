"use client";

import { AnimatePresence, motion } from "framer-motion";
import { GraduationCap, Heart, X } from "lucide-react";
import Avatar from "./Avatar";
import { timeAgo } from "@/lib/format";
import type { SanitizedProfile } from "@/lib/types";

export interface MatchWithTime extends SanitizedProfile {
  matchedAt: string;
}

interface ProfileSheetProps {
  profile: MatchWithTime | null;
  onClose: () => void;
}

/** Full-screen detail sheet for a matched profile. */
export default function ProfileSheet({ profile, onClose }: ProfileSheetProps) {
  return (
    <AnimatePresence>
      {profile && (
        <motion.div
          key="profile-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 z-40 flex flex-col justify-end bg-neutral-950/60 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            key="profile-sheet"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88%] overflow-y-auto rounded-t-3xl bg-white shadow-2xl"
          >
            {/* Photo header */}
            <div className="relative h-72">
              <Avatar
                src={profile.photo}
                alt={profile.name}
                seed={profile.id}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/70 to-transparent" />
              <button
                type="button"
                aria-label="Close profile"
                onClick={onClose}
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur transition hover:bg-black/60"
              >
                <X className="h-5 w-5" />
              </button>
              <div className="absolute bottom-4 left-5">
                <h2 className="text-2xl font-bold text-white drop-shadow">
                  {profile.name}
                  <span className="ml-2 text-lg font-medium text-white/85">
                    {profile.age}
                  </span>
                </h2>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-white/85">
                  <GraduationCap className="h-3.5 w-3.5" />
                  {profile.affiliation}
                </p>
              </div>
            </div>

            {/* Details */}
            <div className="space-y-5 px-5 py-5">
              <div>
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                  About
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-neutral-700">
                  {profile.bio}
                </p>
              </div>

              <div>
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                  Interests
                </h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {profile.interests.map((interest) => (
                    <span
                      key={interest}
                      className="rounded-full bg-coy-50 px-3 py-1.5 text-xs font-medium text-coy-700"
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2 rounded-2xl bg-coy-50 px-4 py-3">
                <Heart className="h-4 w-4 shrink-0 text-coy-500" fill="currentColor" />
                <p className="text-xs font-medium text-coy-700">
                  You both liked each other · matched {timeAgo(profile.matchedAt)}
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
