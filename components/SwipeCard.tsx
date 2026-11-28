"use client";

import {
  motion,
  useMotionValue,
  useTransform,
  type PanInfo,
} from "framer-motion";
import { GraduationCap, MapPin } from "lucide-react";
import Avatar from "./Avatar";
import type { SanitizedProfile } from "@/lib/types";

const SWIPE_THRESHOLD = 100;
const EXIT_DISTANCE = 600;

interface SwipeCardProps {
  profile: SanitizedProfile;
  /** When set, the card is programmatically flung in this direction (button tap). */
  forceExit?: "left" | "right";
  onSwipe: (direction: "left" | "right") => void;
  onExitComplete: () => void;
  /** Set false to block dragging while a previous swipe is still animating. */
  interactive: boolean;
}

export default function SwipeCard({
  profile,
  forceExit,
  onSwipe,
  onExitComplete,
  interactive,
}: SwipeCardProps) {
  const x = useMotionValue(0);
  const rotate = useTransform(
    x,
    [-EXIT_DISTANCE, -SWIPE_THRESHOLD, 0, SWIPE_THRESHOLD, EXIT_DISTANCE],
    [-18, -8, 0, 8, 18]
  );
  const likeOpacity = useTransform(x, [0, SWIPE_THRESHOLD], [0, 1]);
  const nopeOpacity = useTransform(x, [-SWIPE_THRESHOLD, 0], [1, 0]);

  function handleDragEnd(_: unknown, info: PanInfo) {
    if (!interactive) return;
    if (info.offset.x > SWIPE_THRESHOLD) onSwipe("right");
    else if (info.offset.x < -SWIPE_THRESHOLD) onSwipe("left");
  }

  return (
    <motion.div
      className="absolute inset-0 no-select touch-pan-y"
      style={{ x, rotate }}
      drag={interactive ? "x" : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.9}
      onDragEnd={handleDragEnd}
      animate={
        forceExit
          ? { x: forceExit === "right" ? EXIT_DISTANCE : -EXIT_DISTANCE, rotate: 0, opacity: 0 }
          : { x: 0, opacity: 1 }
      }
      transition={forceExit ? { type: "spring", stiffness: 300, damping: 30 } : { type: "spring", stiffness: 260, damping: 26 }}
      onAnimationComplete={(definition) => {
        // Only react to the programmatic fling, not the spring snap-back.
        if (
          forceExit &&
          typeof definition === "object" &&
          definition !== null &&
          "x" in definition &&
          (definition.x === EXIT_DISTANCE || definition.x === -EXIT_DISTANCE)
        ) {
          onExitComplete();
        }
      }}
      initial={false}
    >
      {/* Card body */}
      <div className="relative h-full w-full overflow-hidden rounded-3xl bg-neutral-800 shadow-[0_18px_50px_-12px_rgba(0,0,0,0.5)]">
        <Avatar
          src={profile.photo}
          alt={profile.name}
          seed={profile.id}
          className="h-full w-full object-cover"
        />

        {/* Bottom gradient + info */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent pb-5 pt-24">
          <div className="space-y-2 px-5">
            <div className="flex items-baseline gap-2">
              <h2 className="text-[28px] font-bold leading-tight text-white drop-shadow">
                {profile.name}
              </h2>
              <span className="text-xl font-medium text-white/85">{profile.age}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
                <GraduationCap className="h-3.5 w-3.5" />
                {profile.affiliation}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
                <MapPin className="h-3.5 w-3.5" />
                2 mi
              </span>
            </div>

            <p className="text-[13px] leading-snug text-white/90">{profile.bio}</p>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {profile.interests.map((interest) => (
                <span
                  key={interest}
                  className="rounded-full border border-white/25 bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white/90"
                >
                  {interest}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Drag feedback stamps */}
      <motion.div
        style={{ opacity: likeOpacity }}
        className="pointer-events-none absolute left-5 top-6 -rotate-12 rounded-xl border-[5px] border-mint-500 px-3 py-1"
      >
        <span className="text-3xl font-extrabold tracking-widest text-mint-500">
          LIKE
        </span>
      </motion.div>
      <motion.div
        style={{ opacity: nopeOpacity }}
        className="pointer-events-none absolute right-5 top-6 rotate-12 rounded-xl border-[5px] border-rose-500 px-3 py-1"
      >
        <span className="text-3xl font-extrabold tracking-widest text-rose-500">
          NOPE
        </span>
      </motion.div>
    </motion.div>
  );
}
