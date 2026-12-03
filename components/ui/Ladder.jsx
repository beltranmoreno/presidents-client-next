"use client";

import React from "react";
import { motion } from "motion/react";

export const TITLES = [
  { title: "President", icon: "👑", tone: "bg-gold/30 text-fg border-gold/60" },
  { title: "Vice President", icon: "🎖️", tone: "bg-silver/50 text-fg border-border" },
  { title: "Neutral", icon: "😐", tone: "bg-surface text-fg-muted border-border" },
  { title: "Vice Scum", icon: "😬", tone: "bg-surface text-fg-muted border-border" },
  { title: "Scum", icon: "🧹", tone: "bg-danger-soft text-danger-soft-fg border-danger/30" },
];

// The row of titles, best to worst.
const Ladder = ({ delay = 0 }) => (
  <div className="flex flex-wrap justify-center gap-2">
    {TITLES.map((t, i) => (
      <motion.span
        key={t.title}
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 400, damping: 22, delay: delay + i * 0.07 }}
        className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium ${t.tone}`}
      >
        <span aria-hidden>{t.icon}</span>
        {t.title}
      </motion.span>
    ))}
  </div>
);

export default Ladder;
