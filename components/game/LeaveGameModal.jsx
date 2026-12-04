"use client";

import React, { useEffect, useRef } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { Bot, Flag, LogOut, TrendingDown } from "lucide-react";

/*
  "Leave the game?" Lists what leaving now costs:
    midRound: a round I'm still playing (counts as Scum, no XP, streak ends)
    matchOpen: a match not yet decided (forfeit)
*/
const LeaveGameModal = ({ open, midRound, matchOpen, onStay, onLeave }) => {
  const stay = useRef(null);
  useEffect(() => {
    if (!open) return;
    stay.current?.focus();
    const onKey = (e) => e.key === "Escape" && onStay();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onStay]);

  const costs = [];
  if (midRound) {
    costs.push({ Icon: TrendingDown, text: "This round counts as Scum, earns no XP and ends your President streak." });
  }
  if (matchOpen) costs.push({ Icon: Flag, text: "You forfeit the match, so you can't win it." });
  costs.push({ Icon: Bot, text: "A bot takes your seat. You can come back from the next round with the game link." });
  const penalized = midRound || matchOpen;

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 p-4 backdrop-blur-sm sm:items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => e.target === e.currentTarget && onStay()}
          >
            <motion.div
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="leave-title"
              className="w-full max-w-sm rounded-2xl border border-border bg-surface p-6 text-fg shadow-2xl"
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.97 }}
              transition={{ type: "spring", stiffness: 420, damping: 30 }}
            >
              <h2 id="leave-title" className="text-xl font-bold tracking-tight">
                Leave the game?
              </h2>
              <p className="mt-1 text-sm text-fg-muted">
                {penalized ? "The others are still playing. If you leave now:" : "If you leave now:"}
              </p>
              <ul className="mt-4 space-y-3">
                {costs.map(({ Icon, text }) => (
                  <li key={text} className="flex gap-3 text-sm">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                        Icon === Bot ? "bg-surface-muted text-fg-muted" : "bg-danger-soft text-danger-soft-fg"
                      }`}
                    >
                      <Icon size={15} />
                    </span>
                    <span className="pt-1">{text}</span>
                  </li>
                ))}
              </ul>
              {penalized && (
                <p className="mt-4 text-xs text-fg-subtle">Games you leave also lower your completion rate on your profile.</p>
              )}
              <div className="mt-6 grid grid-cols-2 gap-2">
                <button
                  ref={stay}
                  type="button"
                  onClick={onStay}
                  className="rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-fg shadow-lg shadow-primary/25 transition hover:bg-primary-hover"
                >
                  Keep playing
                </button>
                <button
                  type="button"
                  onClick={onLeave}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-danger-soft-fg transition hover:bg-danger-soft"
                >
                  <LogOut size={15} /> Leave
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
};

export default LeaveGameModal;
