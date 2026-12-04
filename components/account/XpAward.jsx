"use client";

import Link from "next/link";
import React from "react";
import { motion } from "motion/react";
import XpBar from "./XpBar";
import { useAccount } from "./AccountProvider";

/*
  On the results screen: "+67 XP", how it was earned, and the level bar filling up.
  When the bar crosses into a new level, the level-up celebration plays.
*/
const XpAward = ({ award, delay = 0 }) => {
  const { user, celebrateLevelUp } = useAccount();
  if (!award) return null;
  const levelled = award.after.level > award.before.level;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="mt-5 w-full rounded-xl border border-border bg-surface-muted/50 p-4"
    >
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <motion.span
          className="text-2xl font-extrabold text-gold"
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 400, damping: 14, delay: delay + 0.1 }}
        >
          +{award.xp} XP
        </motion.span>
        <ul className="flex flex-wrap justify-end gap-1.5 text-xs">
          {award.breakdown.map((b, i) => (
            <motion.li
              key={b.label}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: delay + 0.25 + i * 0.08 }}
              className="rounded-full bg-surface px-2 py-0.5 text-fg-muted"
            >
              {b.label} <b className="text-fg">+{b.xp}</b>
            </motion.li>
          ))}
        </ul>
      </div>
      <XpBar
        progress={award.after}
        from={award.before}
        delay={delay + 0.4}
        onFilled={() => levelled && celebrateLevelUp(award)}
      />
      {user?.isGuest && (
        <p className="mt-2 text-xs text-fg-subtle">
          <Link href="/profile" className="font-medium text-primary-text hover:underline">
            Create an account
          </Link>{" "}
          to keep your XP and join the leaderboard.
        </p>
      )}
    </motion.div>
  );
};

export default XpAward;
