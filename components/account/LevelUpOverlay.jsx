"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { tierFor } from "@/utils/levels";
import { unlocksBetween } from "@/utils/cosmetics";
import { CardBack } from "./CosmeticParts";

const DURATION = 4200;
const SPARKS = ["--gold", "--primary", "--card-red", "--success"];

// Sparks shooting out when the new level lands.
const Sparks = () => {
  const [sparks] = useState(() =>
    Array.from({ length: 28 }, (_, i) => {
      const a = (i / 28) * Math.PI * 2;
      const d = 120 + Math.random() * 140;
      return { x: Math.cos(a) * d, y: Math.sin(a) * d, s: 6 + Math.random() * 8, c: SPARKS[i % SPARKS.length], delay: 0.85 + Math.random() * 0.1 };
    })
  );
  return sparks.map((p, i) => (
    <motion.span
      key={i}
      aria-hidden
      className="absolute left-1/2 top-1/2 rounded-full"
      style={{ width: p.s, height: p.s, marginLeft: -p.s / 2, marginTop: -p.s / 2, background: `rgb(var(${p.c}))` }}
      initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
      animate={{ x: p.x, y: p.y, scale: [0, 1.2, 0], opacity: [1, 1, 0] }}
      transition={{ duration: 1.1, delay: p.delay, ease: "easeOut" }}
    />
  ));
};

/*
  Full screen "Level up!": the old level number flips over to the new one,
  rays spin, sparks fly, and a new rank name gets its own line.
  levelUp: { from, to } (level numbers) or null.
*/
// What this level-up unlocked: card backs, tables, frames and emotes.
const Unlocks = ({ from, to }) => {
  const items = unlocksBetween(from, to);
  if (!items.length) return null;
  return (
    <motion.div
      className="mt-6 flex flex-col items-center gap-2"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1.6 }}
    >
      <p className="text-xs font-semibold uppercase tracking-widest text-gold">Unlocked</p>
      <div className="flex flex-wrap justify-center gap-2">
        {items.map((i, n) => (
          <motion.span
            key={`${i.kind}-${i.id}`}
            className="flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-sm font-medium shadow"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 1.7 + n * 0.1, type: "spring", stiffness: 500, damping: 18 }}
          >
            {i.kind === "Card back" ? (
              <CardBack id={i.id} className="h-5 w-3.5 rounded-[3px]" />
            ) : i.kind === "Emote" ? (
              <i.Icon size={16} className={i.tone} />
            ) : (
              <span className="h-4 w-4 rounded-full" style={{ background: i.swatch || i.bg }} />
            )}
            <span>
              {i.name} <span className="text-fg-subtle">· {i.kind}</span>
            </span>
          </motion.span>
        ))}
      </div>
    </motion.div>
  );
};

const LevelUpOverlay = ({ levelUp, onDone }) => {
  useEffect(() => {
    if (!levelUp) return;
    const t = setTimeout(onDone, DURATION);
    const onKey = (e) => e.key === "Escape" && onDone();
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [levelUp, onDone]);

  const to = levelUp?.to;
  const tier = tierFor(to);
  const newRank = levelUp && tierFor(levelUp.from).name !== tier.name;

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {levelUp && (
          <motion.div
            key="levelup"
            role="dialog"
            aria-modal="true"
            aria-label={`Level up! You reached level ${to}${newRank ? `, ${tier.name}` : ""}`}
            onClick={onDone}
            className="fixed inset-0 z-[70] flex cursor-pointer items-center justify-center overflow-hidden bg-bg/85 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.35 } }}
          >
            {/* Spinning rays */}
            <motion.div
              aria-hidden
              className="pointer-events-none absolute h-[48rem] w-[48rem] rounded-full opacity-40"
              style={{
                background:
                  "repeating-conic-gradient(from 0deg, rgb(var(--gold) / 0.55) 0deg 8deg, transparent 8deg 24deg)",
                maskImage: "radial-gradient(circle, black 0%, transparent 65%)",
                WebkitMaskImage: "radial-gradient(circle, black 0%, transparent 65%)",
              }}
              initial={{ scale: 0.2, rotate: 0, opacity: 0 }}
              animate={{ scale: 1, rotate: 90, opacity: 0.4 }}
              transition={{ scale: { duration: 0.8, ease: "easeOut" }, opacity: { duration: 0.5 }, rotate: { duration: 8, ease: "linear" } }}
            />

            <div className="relative flex flex-col items-center px-6 text-center">
              <motion.p
                className="mb-6 text-sm font-bold uppercase tracking-[0.4em] text-gold"
                initial={{ opacity: 0, letterSpacing: "1em" }}
                animate={{ opacity: 1, letterSpacing: "0.4em" }}
                transition={{ duration: 0.6, delay: 0.1 }}
              >
                Level up
              </motion.p>

              <div className="relative flex h-40 w-40 items-center justify-center" style={{ perspective: 600 }}>
                <Sparks />
                {/* Glow ring */}
                <motion.span
                  aria-hidden
                  className="absolute inset-0 rounded-full border-4 border-gold"
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: [0.6, 1, 1.6], opacity: [0, 1, 0] }}
                  transition={{ duration: 1, delay: 0.8, times: [0, 0.3, 1] }}
                />
                {/* Old level flips away… */}
                <motion.span
                  aria-hidden
                  className={`absolute flex h-36 w-36 items-center justify-center rounded-full text-6xl font-black ring-4 ${tierFor(levelUp.from).badge}`}
                  style={{ backfaceVisibility: "hidden" }}
                  initial={{ scale: 0, rotateX: 0 }}
                  animate={{ scale: 1, rotateX: [0, 0, 90] }}
                  transition={{ scale: { type: "spring", stiffness: 300, damping: 18 }, rotateX: { duration: 0.8, times: [0, 0.6, 1] } }}
                >
                  {levelUp.from}
                </motion.span>
                {/* …and the new one lands */}
                <motion.span
                  className={`absolute flex h-36 w-36 items-center justify-center rounded-full text-6xl font-black shadow-[0_0_60px_rgb(var(--gold)/0.55)] ring-4 ${tier.badge}`}
                  style={{ backfaceVisibility: "hidden" }}
                  initial={{ rotateX: -90, scale: 1 }}
                  animate={{ rotateX: 0, scale: [1, 1.25, 1] }}
                  transition={{ rotateX: { duration: 0.35, delay: 0.8 }, scale: { duration: 0.5, delay: 1.05 } }}
                >
                  {to}
                </motion.span>
              </div>

              <motion.h2
                className="mt-8 text-4xl font-extrabold tracking-tight sm:text-5xl"
                initial={{ opacity: 0, y: 20, scale: 0.8 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 1.15, type: "spring", stiffness: 260, damping: 16 }}
              >
                Level {to}
              </motion.h2>
              <motion.p
                className="mt-2 text-lg text-fg-muted"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.35 }}
              >
                {newRank ? (
                  <>
                    New rank: <b className="text-gold">{tier.name}</b>
                  </>
                ) : (
                  <>Keep climbing, {tier.name}.</>
                )}
              </motion.p>
              <Unlocks from={levelUp.from} to={to} />
              <p className="mt-8 text-xs text-fg-subtle">Tap anywhere to continue</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
};

export default LevelUpOverlay;
