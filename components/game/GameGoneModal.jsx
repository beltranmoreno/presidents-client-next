"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { MotionConfig, motion } from "motion/react";
import { DoorOpen, Home, LogIn, Plus } from "lucide-react";

/*
  When the game page can't get back into its game (the server restarted, the
  table emptied out, or this seat isn't ours), say so and offer a way on.
  message: the server's reason.
*/
const GameGoneModal = ({ message }) => {
  const primary = useRef(null);
  useEffect(() => primary.current?.focus(), []);

  const gone = /no longer exists/i.test(message || "");
  const title = gone ? "This game has ended" : "Can't rejoin this game";
  const body = gone
    ? "The table was closed, so there's nothing to rejoin. Start a new game or join a friend's."
    : message || "Something went wrong getting you back to your seat.";

  const button =
    "flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition";

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-5 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <motion.div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="game-gone-title"
          aria-describedby="game-gone-body"
          className="w-full max-w-sm rounded-2xl border border-border bg-surface p-6 text-center text-fg shadow-2xl"
          initial={{ opacity: 0, scale: 0.9, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 380, damping: 26 }}
        >
          <motion.span
            className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-warning-soft text-warning-soft-fg"
            initial={{ rotate: -20, scale: 0.6 }}
            animate={{ rotate: 0, scale: 1 }}
            transition={{ delay: 0.1, type: "spring", stiffness: 300, damping: 14 }}
          >
            <DoorOpen size={26} />
          </motion.span>
          <h2 id="game-gone-title" className="mt-4 text-xl font-bold tracking-tight">
            {title}
          </h2>
          <p id="game-gone-body" className="mt-2 text-sm text-fg-muted">
            {body}
          </p>

          <div className="mt-6 space-y-2">
            <Link
              ref={primary}
              href="/create"
              className={`${button} bg-primary text-primary-fg shadow-lg shadow-primary/25 hover:bg-primary-hover`}
            >
              <Plus size={16} /> Create a new game
            </Link>
            <Link href="/join" className={`${button} border border-border bg-surface text-fg hover:bg-surface-muted`}>
              <LogIn size={16} /> Join with a code
            </Link>
            <Link href="/" className={`${button} text-fg-muted hover:text-fg`}>
              <Home size={16} /> Home
            </Link>
          </div>
        </motion.div>
      </motion.div>
    </MotionConfig>
  );
};

export default GameGoneModal;
