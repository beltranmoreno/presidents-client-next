"use client";

import React from "react";
import { motion } from "motion/react";
import { Medal as MedalSvg } from "lucide-react";
import { MEDALS, cardBackFor, emoteFor, frameFor } from "@/utils/cosmetics";

// A card back: the badge at the table, or a bigger preview.
export const CardBack = ({ id, className = "", style, children, ...rest }) => {
  const back = cardBackFor(id);
  return (
    <span
      {...rest}
      className={`relative inline-flex items-center justify-center overflow-hidden ${className}`}
      style={{ background: back.bg, boxShadow: `inset 0 0 0 2px ${back.edge}`, ...style }}
    >
      {children}
    </span>
  );
};

// A ring behind an avatar (the avatar sits on top). inset: how far it sticks out.
export const FrameRing = ({ id, inset = 4 }) => {
  const frame = frameFor(id);
  if (!frame.bg) return null;
  return (
    <>
      {frame.glow && (
        <motion.span
          aria-hidden
          className="absolute rounded-full bg-gold/50 blur-md"
          style={{ inset: -inset - 4 }}
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        />
      )}
      <motion.span
        aria-hidden
        className="absolute rounded-full"
        style={{ inset: -inset, background: frame.bg }}
        animate={frame.spin ? { rotate: 360 } : undefined}
        transition={frame.spin ? { duration: 6, repeat: Infinity, ease: "linear" } : undefined}
      />
    </>
  );
};

// A medal icon for a weekly podium place (1, 2 or 3).
export const MedalIcon = ({ rank, size = 14, className = "" }) => {
  const m = MEDALS[rank];
  if (!m) return null;
  return (
    <MedalSvg
      size={size}
      strokeWidth={2.25}
      color={m.color}
      className={className}
      aria-label={`${m.name} medal`}
      role="img"
    />
  );
};

// Last week's podium place, on a little disc (for seats).
export const Medal = ({ rank, className = "" }) =>
  MEDALS[rank] ? (
    <span
      className={`flex h-5 w-5 items-center justify-center rounded-full border border-border bg-surface shadow ${className}`}
      title={`#${rank} last week`}
    >
      <MedalIcon rank={rank} size={12} />
    </span>
  ) : null;

// Medal counts: gold ×2, silver ×1 …
export const MedalCounts = ({ badges, className = "" }) => {
  if (!badges) return null;
  const items = [
    [1, badges.gold],
    [2, badges.silver],
    [3, badges.bronze],
  ].filter(([, n]) => n > 0);
  if (!items.length) return null;
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs ${className}`} title="Weekly medals">
      {items.map(([rank, n]) => (
        <span key={rank} className="inline-flex items-center">
          <MedalIcon rank={rank} />
          {n > 1 && <span className="ml-0.5 font-semibold tabular-nums text-fg-muted">{n}</span>}
        </span>
      ))}
    </span>
  );
};

// An emote by id, as its icon.
export const EmoteIcon = ({ id, size = 20, className = "" }) => {
  const e = emoteFor(id);
  if (!e) return null;
  const { Icon } = e;
  return <Icon size={size} strokeWidth={2.25} className={`${e.tone} ${className}`} aria-label={e.name} role="img" />;
};
