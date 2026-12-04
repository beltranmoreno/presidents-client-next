"use client";

import React, { useState } from "react";
import Image from "next/image";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { AlertTriangle, ArrowLeft, Bot, Check, CheckCheck, Copy, Link2, Share2, Timer, Trophy, UserRound } from "lucide-react";
import { LOW_COMPLETION } from "@/components/players/Seat";
import LevelBadge from "@/components/account/LevelBadge";
import { FrameRing } from "@/components/account/CosmeticParts";
import InviteFriends from "@/components/account/InviteFriends";
import ThemeSwitcher from "@/components/ui/ThemeSwitcher";
import { OPTION_LABELS, matchLabel } from "@/utils/rules";

const initials = (name = "?") =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

// "Waiting" with dots that bounce one after another.
const Dots = () => (
  <span aria-hidden className="ml-1 inline-flex gap-1 align-middle">
    {[0, 1, 2].map((i) => (
      <motion.span
        key={i}
        className="block h-1.5 w-1.5 rounded-full bg-current"
        animate={{ y: [0, -5, 0], opacity: [0.4, 1, 0.4] }}
        transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
      />
    ))}
  </span>
);

// The game code, one tile per character. Tap to copy.
const CodeTiles = ({ code, copied, onCopy }) => (
  <button
    type="button"
    onClick={onCopy}
    aria-label={`Game code ${code.split("").join(" ")}. Copy`}
    className="group flex flex-col items-center gap-2"
  >
    <span className="flex gap-1.5 sm:gap-2">
      {code.split("").map((ch, i) => (
        <motion.span
          key={i}
          initial={{ rotateX: -90, opacity: 0 }}
          animate={{ rotateX: 0, opacity: 1 }}
          transition={{ delay: 0.15 + i * 0.06, type: "spring", stiffness: 300, damping: 20 }}
          style={{ transformPerspective: 400 }}
          className="flex h-14 w-11 items-center justify-center rounded-xl border border-border bg-surface font-mono text-3xl font-bold text-fg shadow-sm transition group-hover:border-primary/60 sm:h-16 sm:w-12 sm:text-4xl"
        >
          {ch}
        </motion.span>
      ))}
    </span>
    <span className={`flex items-center gap-1.5 text-xs font-medium ${copied ? "text-success" : "text-fg-subtle group-hover:text-fg"}`}>
      {copied ? <Check size={13} /> : <Copy size={13} />}
      {copied ? "Code copied" : "Tap to copy the code"}
    </span>
  </button>
);

// A filled seat or an open one.
const SeatCard = ({ player, isMe, index }) => {
  if (!player) {
    return (
      <motion.li
        layout
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-border px-3 py-4 text-fg-subtle"
      >
        <motion.span
          className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-dashed border-border"
          animate={{ scale: [1, 1.06, 1], opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 2, repeat: Infinity, delay: index * 0.25 }}
        >
          <UserRound size={20} />
        </motion.span>
        <span className="text-sm font-medium">Open seat</span>
      </motion.li>
    );
  }
  return (
    <motion.li
      layout
      initial={{ opacity: 0, scale: 0.7, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 400, damping: 22 }}
      className={`relative flex flex-col items-center gap-2 rounded-2xl border px-3 py-4 ${
        isMe ? "border-primary bg-primary-soft" : "border-border bg-surface"
      }`}
    >
      <span className="relative flex h-12 w-12 items-center justify-center">
        <FrameRing id={player.frame} inset={3} />
        <span
          className={`relative flex h-12 w-12 items-center justify-center rounded-full border-2 font-bold ${
            player.isBot ? "border-border bg-surface-muted text-fg-muted" : "border-primary bg-primary text-primary-fg"
          }`}
        >
          {player.isBot ? <Bot size={22} aria-label="Bot" /> : initials(player.name)}
        </span>
        {player.level && (
          <span className="absolute -bottom-1.5 -right-2">
            <LevelBadge level={player.level} size="sm" className="shadow" />
          </span>
        )}
      </span>
      <span className="max-w-full truncate text-sm font-semibold">{player.name}</span>
      <span className="text-[11px] font-medium uppercase tracking-wide text-fg-subtle">
        {isMe ? "You" : player.isBot ? "Bot" : player.connected ? "Ready" : "Reconnecting…"}
      </span>
      {player.completion && (
        <span
          title={`Stayed to the end of ${player.completion.games - player.completion.left} of ${player.completion.games} games`}
          className={`flex items-center gap-1 text-[11px] font-medium ${
            player.completion.rate < LOW_COMPLETION ? "text-warning" : "text-fg-subtle"
          }`}
        >
          {player.completion.rate < LOW_COMPLETION ? <AlertTriangle size={11} /> : <CheckCheck size={11} />}
          Finishes {player.completion.rate}%
        </span>
      )}
      {!player.isBot && !isMe && (
        <span
          aria-hidden
          className={`absolute right-2.5 top-2.5 h-2 w-2 rounded-full ${player.connected ? "bg-success" : "bg-warning"}`}
        />
      )}
    </motion.li>
  );
};

// Short descriptions of the table's rules.
function ruleChips(options = {}, match) {
  const chips = [];
  chips.push({ Icon: Trophy, text: matchLabel(match) || "Endless" });
  chips.push({ Icon: Timer, text: options.turnSeconds ? `${options.turnSeconds}s turns` : "No timer" });
  for (const [key, { label }] of Object.entries(OPTION_LABELS)) {
    if (options[key]) chips.push({ text: label });
  }
  return chips;
}

/*
  Before the first round: the code to share, who's sitting down, the table's
  rules, and friends to invite. The game starts by itself once every seat is taken.
*/
const Lobby = ({ gameState, gameCode, copied, onCopyCode, shareLink, onLeave }) => {
  const [linkCopied, setLinkCopied] = useState(false);
  const { players, numPlayersExpected: total, myPlayerId } = gameState;
  const filled = players.length;
  const left = total - filled;
  const seats = Array.from({ length: total }, (_, i) => players[i] || null);

  // The phone's share sheet where there is one; copying the link works everywhere.
  const canShare = typeof navigator !== "undefined" && !!navigator.share;

  const copyLink = async () => {
    await navigator.clipboard?.writeText(shareLink);
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2000);
  };

  const share = async () => {
    try {
      await navigator.share({ title: "Presidents", text: `Join my game of Presidents. Code: ${gameCode}`, url: shareLink });
    } catch (err) {
      if (err?.name !== "AbortError") copyLink();
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <main className="relative min-h-[100dvh] overflow-hidden bg-bg">
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-[-22rem] h-[40rem] w-[60rem] -translate-x-1/2 rounded-[50%] opacity-25 blur-3xl"
          style={{ background: "radial-gradient(ellipse, rgb(var(--felt)) 0%, transparent 70%)" }}
        />

        <div className="relative mx-auto flex max-w-2xl flex-col px-5 pb-16 pt-6">
          <nav className="flex items-center justify-between">
            <button
              type="button"
              onClick={onLeave}
              className="flex items-center gap-1 text-sm font-medium text-fg-muted transition hover:text-fg"
            >
              <ArrowLeft size={15} /> Leave
            </button>
            <Image src="./Presidents.svg" alt="Presidents" className="logo" width={112} height={28} />
            <ThemeSwitcher compact />
          </nav>

          <header className="mt-10 text-center">
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              {left > 0 ? (
                <>
                  Waiting for {left} more player{left === 1 ? "" : "s"}
                  <Dots />
                </>
              ) : (
                "Starting…"
              )}
            </h1>
            <p className="mt-2 text-fg-muted">The game starts by itself once every seat is taken.</p>
          </header>

          <section className="mt-8 flex flex-col items-center gap-4">
            <CodeTiles code={gameCode} copied={copied} onCopy={onCopyCode} />
            <div className="flex flex-wrap items-center justify-center gap-2">
              {canShare && (
                <button
                  type="button"
                  onClick={share}
                  className="flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 font-semibold text-primary-fg shadow-lg shadow-primary/25 transition hover:bg-primary-hover"
                >
                  <Share2 size={17} /> Share invite link
                </button>
              )}
              <button
                type="button"
                onClick={copyLink}
                className={
                  canShare
                    ? "flex items-center gap-2 rounded-xl border border-border bg-surface px-5 py-2.5 font-semibold text-fg transition hover:bg-surface-muted"
                    : "flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 font-semibold text-primary-fg shadow-lg shadow-primary/25 transition hover:bg-primary-hover"
                }
              >
                {linkCopied ? <Check size={17} /> : <Link2 size={17} />}
                {linkCopied ? "Invite link copied" : "Copy invite link"}
              </button>
            </div>
          </section>

          <section className="mt-10">
            <div className="mb-3 flex items-center justify-between text-sm">
              <h2 className="font-semibold">Seats</h2>
              <span className="tabular-nums text-fg-muted">
                {filled} / {total} seated
              </span>
            </div>
            <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-surface-muted">
              <motion.div
                className="h-full rounded-full bg-primary"
                initial={false}
                animate={{ width: `${(filled / total) * 100}%` }}
                transition={{ type: "spring", stiffness: 120, damping: 20 }}
              />
            </div>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <AnimatePresence>
                {seats.map((p, i) => (
                  <SeatCard key={p ? p.id : `open-${i}`} player={p} isMe={p?.id === myPlayerId} index={i} />
                ))}
              </AnimatePresence>
            </ul>
          </section>

          <section className="mt-8">
            <h2 className="mb-2 text-sm font-semibold">Table rules</h2>
            <ul className="flex flex-wrap gap-2">
              {ruleChips(gameState.options, gameState.match).map(({ Icon, text }) => (
                <li
                  key={text}
                  className="flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-fg-muted"
                >
                  {Icon && <Icon size={13} />}
                  {text}
                </li>
              ))}
            </ul>
          </section>

          <div className="flex justify-center">
            <InviteFriends />
          </div>
        </div>
      </main>
    </MotionConfig>
  );
};

export default Lobby;
