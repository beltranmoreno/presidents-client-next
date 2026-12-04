"use client";

import React from "react";
import { motion } from "motion/react";

export const TOAST_MS = 4000;

// Look of each game event: an icon in a tinted circle, plus an accent stripe.
const STYLES = {
  trick: { icon: "🃏", tint: "bg-primary/15 text-primary-text", bar: "bg-primary" },
  clear: { icon: "🔥", tint: "bg-danger/15 text-danger", bar: "bg-danger" },
  skip: { icon: "⏭", tint: "bg-warning/20 text-warning-soft-fg dark:text-warning", bar: "bg-warning" },
  timeout: { icon: "⏱", tint: "bg-warning/20 text-warning-soft-fg dark:text-warning", bar: "bg-warning" },
  finish: { icon: "🏁", tint: "bg-success/15 text-success", bar: "bg-success" },
  level_up: { icon: "⭐", tint: "bg-gold/20 text-gold", bar: "bg-gold" },
  exchange_start: { icon: "🔄", tint: "bg-primary/15 text-primary-text", bar: "bg-primary" },
  round_start: { icon: "🎴", tint: "bg-primary/15 text-primary-text", bar: "bg-primary" },
};
const FALLBACK = { icon: "ℹ️", tint: "bg-surface-muted text-fg-muted", bar: "bg-fg-subtle" };

// Finishing President or Vice President earns a crown/medal instead of the flag.
function iconFor(type, message) {
  if (type === "finish") {
    if (/: President!/.test(message)) return "👑";
    if (/Vice President/.test(message)) return "🥈";
    if (/Scum/.test(message)) return "🧹";
  }
  return (STYLES[type] || FALLBACK).icon;
}

const GameToast = ({ toast }) => {
  const s = STYLES[toast.type] || FALLBACK;
  const special = toast.type === "level_up";
  return (
    <motion.div
      layout
      role="status"
      initial={{ opacity: 0, x: 60, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 60, transition: { duration: 0.2 } }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
      className={`relative flex items-center gap-3 overflow-hidden rounded-xl border bg-surface/95 py-2.5 pl-3 pr-4 text-sm text-fg shadow-xl backdrop-blur ${
        special ? "border-gold/60 ring-1 ring-gold/30" : "border-border"
      }`}
    >
      <span aria-hidden className={`absolute inset-y-0 left-0 w-1 ${s.bar}`} />
      <span
        aria-hidden
        className={`ml-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-base ${s.tint}`}
      >
        {iconFor(toast.type, toast.message)}
      </span>
      <span className={`min-w-0 flex-1 leading-snug ${special ? "font-semibold" : ""}`}>{toast.message}</span>
      {/* Time left */}
      <motion.span
        aria-hidden
        className={`absolute bottom-0 left-0 h-0.5 opacity-60 ${s.bar}`}
        initial={{ width: "100%" }}
        animate={{ width: "0%" }}
        transition={{ duration: TOAST_MS / 1000, ease: "linear" }}
      />
    </motion.div>
  );
};

export default GameToast;
