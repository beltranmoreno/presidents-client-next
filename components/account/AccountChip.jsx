"use client";

import Link from "next/link";
import React from "react";
import { motion } from "motion/react";
import { useAccount } from "./AccountProvider";
import LevelBadge from "./LevelBadge";

// Top-right shortcut to the profile (and friends, once signed up).
const AccountChip = () => {
  const { user, status, progress } = useAccount();
  if (status !== "ready" || !user) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center gap-2"
    >
      <Link
        href="/leaderboard"
        className="rounded-full px-3 py-1.5 text-sm font-medium text-fg-muted transition hover:bg-surface hover:text-fg"
      >
        Leaderboard
      </Link>
      {!user.isGuest && (
        <Link
          href="/friends"
          className="rounded-full px-3 py-1.5 text-sm font-medium text-fg-muted transition hover:bg-surface hover:text-fg"
        >
          Friends
        </Link>
      )}
      <Link
        href="/profile"
        className="flex items-center gap-2 rounded-full border border-border bg-surface/80 py-1 pl-1 pr-3 text-sm font-medium shadow-sm backdrop-blur transition hover:border-primary"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-fg">
          {(user.username || user.name || "?")[0].toUpperCase()}
        </span>
        {user.isGuest ? (
          <span>
            Guest · <span className="text-primary-text">Sign up</span>
          </span>
        ) : (
          <span>{user.username ? `@${user.username}` : user.name}</span>
        )}
        {progress && <LevelBadge level={progress.level} size="sm" className="-mr-1" />}
      </Link>
    </motion.div>
  );
};

export default AccountChip;
