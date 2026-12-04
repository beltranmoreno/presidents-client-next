"use client";

import React, { forwardRef, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import LevelBadge from "@/components/account/LevelBadge";
import { AlertTriangle, Bot } from "lucide-react";
import { CardBack, EmoteIcon, FrameRing, Medal } from "@/components/account/CosmeticParts";

const initials = (name = "?") =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

// "Reconnecting 0:52": time left before a bot takes the seat of a player who dropped.
const GraceCountdown = ({ msLeft }) => {
  const [deadline] = useState(() => Date.now() + msLeft);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const s = Math.max(0, Math.ceil((deadline - now) / 1000));
  return (
    <p className="mt-0.5 whitespace-nowrap rounded bg-warning-soft px-1 text-[10px] font-medium tabular-nums text-warning-soft-fg">
      Reconnecting {Math.floor(s / 60)}:{String(s % 60).padStart(2, "0")}
    </p>
  );
};

// Players who often leave games: shown below this share of games finished.
export const LOW_COMPLETION = 80;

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
  { player, isCurrent, isMe, skipped, deadline, totalSeconds, style, emote },
  ref
) {
  const finished = player.finished;
  // A bot playing for someone who left: shown as a bot, not as offline.
  const botSeat = player.isBot || player.standIn;
  const dim = finished || (!player.connected && !player.standIn);
  const lowCompletion = player.completion && player.completion.rate < LOW_COMPLETION;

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
        <FrameRing id={player.frame} inset={3} />
        <div
          className={`relative flex items-center justify-center w-11 h-11 sm:w-14 sm:h-14 rounded-full border-2 font-bold text-sm sm:text-base ${
            isCurrent
              ? "bg-primary text-primary-fg border-primary"
              : isMe
              ? "bg-primary-soft text-primary-soft-fg border-primary"
              : "bg-surface text-fg border-border"
          }`}
        >
          {botSeat ? <Bot className="h-5 w-5 sm:h-6 sm:w-6" aria-label="Bot" /> : initials(player.name)}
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

        {/* Card count, on the player's own card back */}
        {!finished && (
          <motion.span
            key={player.cardCount}
            initial={{ scale: 1.6 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 500, damping: 15 }}
            className="absolute -bottom-1 -right-2"
            title={`${player.cardCount} cards`}
          >
            <CardBack
              id={player.cardBack}
              className="h-6 min-w-[1.15rem] rounded-[4px] px-1 text-[11px] font-bold text-white shadow [text-shadow:0_1px_2px_rgb(0_0_0/0.8)]"
            >
              {player.cardCount}
            </CardBack>
          </motion.span>
        )}

        {/* On last week's podium */}
        {player.lastWeekRank && <Medal rank={player.lastWeekRank} className="absolute -right-2 -top-2" />}

        {/* Emote bubble */}
        <AnimatePresence>
          {emote && (
            <motion.span
              key={emote.key}
              aria-live="polite"
              className="absolute -top-11 left-1/2 z-20 -ml-5 flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface shadow-lg"
              initial={{ scale: 0, y: 10, rotate: -20 }}
              animate={{ scale: 1, y: 0, rotate: 0 }}
              exit={{ scale: 0, y: -10, opacity: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 16 }}
            >
              <EmoteIcon id={emote.id} size={22} />
            </motion.span>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {skipped ? (
            <Chip key="skip" className="bg-warning text-black">Skipped</Chip>
          ) : finished ? (
            <Chip key="out" className="bg-gold text-black">{finished.title}</Chip>
          ) : player.passed ? (
            <Chip key="pass" className="bg-surface-muted text-fg-muted border border-border">Pass</Chip>
          ) : isCurrent && botSeat ? (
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
        {lowCompletion && (
          <AlertTriangle
            size={11}
            className="-mt-0.5 mr-0.5 inline text-warning"
            aria-label={`Finishes ${player.completion.rate}% of games`}
          >
            <title>{`Finishes ${player.completion.rate}% of games`}</title>
          </AlertTriangle>
        )}
        {isMe ? "You" : player.name}
      </p>
      {player.standIn ? (
        <p className="mt-0.5 whitespace-nowrap rounded bg-surface-muted px-1 text-[10px] font-medium text-fg-muted">
          Bot playing
        </p>
      ) : player.graceLeft != null ? (
        <GraceCountdown key={`${player.id}-grace`} msLeft={player.graceLeft} />
      ) : (
        !player.connected && <p className="text-[10px] text-danger-soft-fg bg-danger-soft rounded px-1">offline</p>
      )}
    </motion.div>
    </div>
  );
});

export default Seat;
