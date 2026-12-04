"use client";

import React, { forwardRef, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import LevelBadge from "@/components/account/LevelBadge";

const initials = (name = "?") =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

// Ring that drains as the turn deadline approaches.
const TimerRing = ({ deadline, totalSeconds }) => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!deadline) return;
    const id = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(id);
  }, [deadline]);
  if (!deadline || !totalSeconds) return null;
  const left = Math.max(0, deadline - now) / (totalSeconds * 1000);
  const urgent = left < 0.25;
  return (
    <div
      className="absolute -inset-1.5 rounded-full transition-[background] duration-100"
      style={{
        background: `conic-gradient(rgb(var(${urgent ? "--danger" : "--gold"})) ${left * 360}deg, transparent 0)`,
        WebkitMask: "radial-gradient(closest-side, transparent 80%, #000 82%)",
        mask: "radial-gradient(closest-side, transparent 80%, #000 82%)",
      }}
    />
  );
};

const Chip = ({ className, children }) => (
  <motion.span
    initial={{ scale: 0.4, opacity: 0, y: 6 }}
    animate={{ scale: 1, opacity: 1, y: 0 }}
    exit={{ scale: 0.6, opacity: 0 }}
    transition={{ type: "spring", stiffness: 500, damping: 22 }}
    className={`absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide shadow ${className}`}
  >
    {children}
  </motion.span>
);

// Bots wait ~1–2s server-side before moving; show that they're "thinking".
const ThinkingDots = () => (
  <span className="flex items-center gap-0.5 py-0.5" aria-label="Thinking">
    {[0, 1, 2].map((i) => (
      <motion.span
        key={i}
        className="block w-1 h-1 rounded-full bg-current"
        animate={{ y: [0, -3, 0], opacity: [0.4, 1, 0.4] }}
        transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15, ease: "easeInOut" }}
      />
    ))}
  </span>
);

// A player sitting at the table. The forwarded ref marks where their played cards fly from.
const Seat = forwardRef(function Seat(
  { player, isCurrent, isMe, skipped, deadline, totalSeconds, style },
  ref
) {
  const finished = player.finished;
  const dim = finished || !player.connected;

  return (
    <div style={style} className="absolute -translate-x-1/2 -translate-y-1/2 w-16 sm:w-24">
    <motion.div
      className="flex flex-col items-center"
      animate={skipped ? { x: [0, -8, 8, -6, 6, 0] } : { x: 0 }}
      transition={{ duration: 0.45 }}
    >
      <motion.div
        ref={ref}
        animate={{ scale: isCurrent ? 1.12 : 1, opacity: dim ? 0.55 : 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className="relative"
      >
        {isCurrent && (
          <motion.div
            layoutId="turn-glow"
            transition={{ type: "spring", stiffness: 260, damping: 28 }}
            className="absolute -inset-2 rounded-full bg-primary/30 blur-md"
          />
        )}
        {isCurrent && <TimerRing deadline={deadline} totalSeconds={totalSeconds} />}
        <div
          className={`relative flex items-center justify-center w-11 h-11 sm:w-14 sm:h-14 rounded-full border-2 font-bold text-sm sm:text-base ${
            isCurrent
              ? "bg-primary text-primary-fg border-primary"
              : isMe
              ? "bg-primary-soft text-primary-soft-fg border-primary"
              : "bg-surface text-fg border-border"
          }`}
        >
          {player.isBot ? "🤖" : initials(player.name)}
        </div>

        {/* Level (players with an account); pops when it goes up */}
        {player.level && (
          <motion.span
            key={player.level}
            initial={{ scale: 0, rotate: -30 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 500, damping: 14 }}
            className="absolute -bottom-1 -left-2"
          >
            <LevelBadge level={player.level} size="sm" className="shadow" />
          </motion.span>
        )}

        {/* Card count badge */}
        {!finished && (
          <motion.span
            key={player.cardCount}
            initial={{ scale: 1.6 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 500, damping: 15 }}
            className="absolute -bottom-1 -right-2 flex items-center gap-0.5 rounded-md bg-card-back text-white text-[11px] font-bold px-1.5 py-0.5 shadow"
            title={`${player.cardCount} cards`}
          >
            {player.cardCount}
          </motion.span>
        )}

        <AnimatePresence>
          {skipped ? (
            <Chip key="skip" className="bg-warning text-black">Skipped</Chip>
          ) : finished ? (
            <Chip key="out" className="bg-gold text-black">{finished.title}</Chip>
          ) : player.passed ? (
            <Chip key="pass" className="bg-surface-muted text-fg-muted border border-border">Pass</Chip>
          ) : isCurrent && player.isBot ? (
            <Chip key="thinking" className="bg-surface text-fg border border-border">
              <ThinkingDots />
            </Chip>
          ) : null}
        </AnimatePresence>
      </motion.div>

      <p
        className={`mt-1.5 max-w-full truncate text-[11px] sm:text-xs font-semibold px-2 py-0.5 rounded-full shadow-sm transition-colors ${
          isCurrent ? "bg-primary text-primary-fg" : "bg-surface/90 text-fg"
        }`}
      >
        {isMe ? "You" : player.name}
      </p>
      {!player.connected && <p className="text-[10px] text-danger-soft-fg bg-danger-soft rounded px-1">offline</p>}
    </motion.div>
    </div>
  );
});

export default Seat;
