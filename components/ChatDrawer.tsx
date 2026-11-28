"use client";

import { AnimatePresence, motion } from "framer-motion";
import { SendHorizontal, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Avatar from "./Avatar";
import type { CurrentUser, SanitizedProfile } from "@/lib/types";

interface ChatMessage {
  from: "me" | "them";
  text: string;
}

interface ChatDrawerProps {
  profile: SanitizedProfile | null;
  currentUser: CurrentUser;
  onClose: () => void;
}

const CANNED_REPLIES = [
  "haha okay you pass the vibe check 😄",
  "omg same!! we should hang out sometime",
  "wait that's actually such a good take",
  "you're funny. dangerous combination with cute",
  "so what's your go-to spot around campus?",
];

/** Simple mock chat drawer opened from the match celebration. */
export default function ChatDrawer({ profile, currentUser, onClose }: ChatDrawerProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [replying, setReplying] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  /** Holds the simulated reply timeout so it can be cancelled on close. */
  const replyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (profile) {
      setMessages([
        {
          from: "them",
          text: `hey ${currentUser.name}! 👋 good luck on your finals`,
        },
      ]);
      setDraft("");
      setReplying(false);
    }
    // Cancel any in-flight simulated reply from a previous session so a stale
    // message can never land in a fresh conversation.
    return () => {
      if (replyTimerRef.current) {
        clearTimeout(replyTimerRef.current);
        replyTimerRef.current = null;
      }
    };
  }, [profile, currentUser.name]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, replying]);

  function send() {
    const text = draft.trim();
    if (!text || !profile || replying) return;
    setMessages((prev) => [...prev, { from: "me", text }]);
    setDraft("");
    setReplying(true);

    // Simulated reply for demo purposes.
    replyTimerRef.current = setTimeout(() => {
      replyTimerRef.current = null;
      setMessages((prev) => [
        ...prev,
        {
          from: "them",
          text: CANNED_REPLIES[Math.floor(Math.random() * CANNED_REPLIES.length)],
        },
      ]);
      setReplying(false);
    }, 1200);
  }

  return (
    <AnimatePresence>
      {profile && (
        <motion.div
          key="chat-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 z-50 flex flex-col justify-end bg-neutral-950/50 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            key="chat-sheet"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[80%] flex-col rounded-t-3xl bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center gap-3 border-b border-neutral-100 px-5 py-3.5">
              <Avatar
                src={profile.photo}
                alt={profile.name}
                seed={profile.id}
                className="h-10 w-10 rounded-full object-cover"
              />
              <div className="flex-1">
                <p className="text-sm font-bold text-neutral-900">
                  {profile.name}, {profile.age}
                </p>
                <p className="text-[11px] text-neutral-400">{profile.affiliation}</p>
              </div>
              <button
                type="button"
                aria-label="Close chat"
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-100 text-neutral-500 transition hover:bg-neutral-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-2.5 overflow-y-auto px-5 py-4">
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: "spring", stiffness: 400, damping: 28 }}
                  className={`flex ${msg.from === "me" ? "justify-end" : "justify-start"}`}
                >
                  <span
                    className={`max-w-[75%] rounded-2xl px-3.5 py-2 text-[13px] leading-snug ${
                      msg.from === "me"
                        ? "rounded-br-md bg-coy-500 text-white"
                        : "rounded-bl-md bg-neutral-100 text-neutral-800"
                    }`}
                  >
                    {msg.text}
                  </span>
                </motion.div>
              ))}
              {replying && (
                <div className="flex justify-start">
                  <span className="flex items-center gap-1 rounded-2xl rounded-bl-md bg-neutral-100 px-3.5 py-2.5">
                    {[0, 1, 2].map((dot) => (
                      <motion.span
                        key={dot}
                        className="h-1.5 w-1.5 rounded-full bg-neutral-400"
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{ duration: 1, repeat: Infinity, delay: dot * 0.2 }}
                      />
                    ))}
                  </span>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div className="flex items-center gap-2 border-t border-neutral-100 px-4 py-3">
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && send()}
                placeholder={`Message ${profile.name}…`}
                className="flex-1 rounded-full bg-neutral-100 px-4 py-2.5 text-sm text-neutral-800 outline-none placeholder:text-neutral-400 focus:ring-2 focus:ring-coy-300"
              />
              <button
                type="button"
                aria-label="Send message"
                onClick={send}
                disabled={!draft.trim()}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-coy-500 text-white transition-all active:scale-90 disabled:opacity-40"
              >
                <SendHorizontal className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
