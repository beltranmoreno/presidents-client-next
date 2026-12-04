"use client";

import React, { useEffect, useMemo } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { Crown } from "lucide-react";

const SUITS = ["♠", "♥", "♦", "♣"];
const RANKS = ["A", "K", "Q", "J", "2", "10"];
const DURATION = 3600; // ms before it closes by itself

// Playing cards bursting out from behind the avatar.
function useBurst(count = 16) {
  return useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        // Up and out to the sides (from about 8 to 4 o'clock), clear of the text below.
        const angle = Math.PI * 0.85 + (i / (count - 1)) * Math.PI * 1.3 + (Math.random() - 0.5) * 0.25;
        const distance = 170 + Math.random() * 170;
        const suit = SUITS[i % 4];
        return {
          id: i,
          x: Math.cos(angle) * distance,
          y: Math.sin(angle) * distance * 0.8,
          rotate: (Math.random() - 0.5) * 540,
          delay: 0.1 + Math.random() * 0.15,
          suit,
          rank: RANKS[i % RANKS.length],
          red: suit === "♥" || suit === "♦",
        };
      }),
    [count]
  );
}

const Burst = () => {
  const cards = useBurst();
  return cards.map((c) => (
    <motion.div
      key={c.id}
      aria-hidden
      className="absolute left-1/2 top-1/2 -ml-5 -mt-7 flex h-14 w-10 flex-col items-center justify-center rounded-md border border-card-border bg-card text-sm font-bold leading-none shadow-lg"
      initial={{ x: 0, y: 0, scale: 0.2, rotate: 0, opacity: 0 }}
      animate={{ x: c.x, y: c.y, scale: 1, rotate: c.rotate, opacity: [0, 1, 1, 0] }}
      transition={{
        duration: 1.8,
        delay: c.delay,
        ease: [0.16, 1, 0.3, 1],
        opacity: { duration: 2, delay: c.delay, times: [0, 0.08, 0.65, 1] },
      }}
    >
      <span className={c.red ? "text-card-red" : "text-card-ink"}>{c.rank}</span>
      <span className={c.red ? "text-card-red" : "text-card-ink"}>{c.suit}</span>
    </motion.div>
  ));
};

const words = (text, startDelay) =>
  text.split(" ").map((w, i) => (
    <motion.span
      key={`${w}-${i}`}
      className="inline-block"
      initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ delay: startDelay + i * 0.08, duration: 0.4, ease: "easeOut" }}
    >
      {w}&nbsp;
    </motion.span>
  ));

/*
  Full-screen welcome after signing up ("new") or signing in ("back").
  welcome: { kind: "new" | "back", user } or null. Closes after a few seconds or on tap.
*/
const WelcomeOverlay = ({ welcome, onDone }) => {
  useEffect(() => {
    if (!welcome) return;
    const t = setTimeout(onDone, DURATION);
    const onKey = (e) => e.key === "Escape" && onDone();
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [welcome, onDone]);

  const user = welcome?.user;
  const name = user?.username ? `@${user.username}` : user?.name || "";
  const isNew = welcome?.kind === "new";

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {welcome && (
          <motion.div
            key="welcome"
            role="dialog"
            aria-modal="true"
            aria-label={isNew ? `Welcome, ${name}` : `Welcome back, ${name}`}
            onClick={onDone}
            className="fixed inset-0 z-[60] flex cursor-pointer items-center justify-center overflow-hidden bg-bg/80 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.35 } }}
          >
            {/* Felt glow */}
            <motion.div
              aria-hidden
              className="pointer-events-none absolute h-[36rem] w-[36rem] rounded-full blur-3xl"
              style={{ background: "radial-gradient(circle, rgb(var(--felt) / 0.55) 0%, transparent 65%)" }}
              initial={{ scale: 0.3, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.9, ease: "easeOut" }}
            />

            <motion.div
              className="relative flex flex-col items-center px-6 text-center"
              exit={{ scale: 0.92, y: -10 }}
            >
              <div className="relative mb-8 h-28 w-28">
                <Burst />

                {/* Pulse rings */}
                {[0, 0.35].map((d) => (
                  <motion.span
                    key={d}
                    aria-hidden
                    className="absolute inset-0 rounded-full border-2 border-gold"
                    initial={{ scale: 1, opacity: 0.7 }}
                    animate={{ scale: 2.4, opacity: 0 }}
                    transition={{ duration: 1.4, delay: 0.25 + d, ease: "easeOut" }}
                  />
                ))}

                {/* Avatar */}
                <motion.div
                  className="relative flex h-28 w-28 items-center justify-center rounded-full bg-primary text-5xl font-extrabold text-primary-fg shadow-2xl ring-4 ring-gold/70"
                  initial={{ scale: 0, rotate: -40 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 260, damping: 14, delay: 0.05 }}
                >
                  {(user?.username || user?.name || "?")[0].toUpperCase()}
                </motion.div>

                {/* New players get crowned */}
                {isNew && (
                  <motion.span
                    aria-hidden
                    className="absolute -top-11 left-1/2 -ml-6 text-gold drop-shadow-lg"
                    initial={{ y: -80, opacity: 0, rotate: -25 }}
                    animate={{ y: 0, opacity: 1, rotate: [-25, 10, -5, 0] }}
                    transition={{
                      y: { type: "spring", stiffness: 300, damping: 12, delay: 0.55 },
                      opacity: { duration: 0.2, delay: 0.55 },
                      rotate: { duration: 0.8, delay: 0.55, ease: "easeOut" },
                    }}
                  >
                    <Crown size={48} fill="currentColor" strokeWidth={1.5} />
                  </motion.span>
                )}
              </div>

              <h2 className="text-2xl font-semibold text-fg-muted sm:text-3xl">
                {words(isNew ? "Welcome to the table," : "Welcome back,", 0.35)}
              </h2>
              <motion.p
                className="mt-1 bg-gradient-to-r from-gold via-primary-text to-gold bg-clip-text px-1 pb-2 text-4xl font-extrabold leading-tight tracking-tight text-transparent sm:text-5xl sm:leading-tight"
                style={{ backgroundSize: "200% 100%" }}
                initial={{ opacity: 0, scale: 0.6, backgroundPosition: "100% 0%" }}
                animate={{ opacity: 1, scale: 1, backgroundPosition: "0% 0%" }}
                transition={{
                  opacity: { delay: 0.6, duration: 0.3 },
                  scale: { delay: 0.6, type: "spring", stiffness: 300, damping: 15 },
                  backgroundPosition: { delay: 0.6, duration: 1.6, ease: "easeInOut" },
                }}
              >
                {name}
              </motion.p>
              <motion.p
                className="mt-4 max-w-xs text-fg-muted"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.95 }}
              >
                {isNew
                  ? "Your account is ready. Every round you play counts from now on."
                  : "Your stats and friends are right where you left them."}
              </motion.p>

              {/* Time left before it closes */}
              <div className="mt-8 h-1 w-40 overflow-hidden rounded-full bg-surface-muted">
                <motion.div
                  className="h-full bg-primary"
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: DURATION / 1000, ease: "linear" }}
                />
              </div>
              <p className="mt-2 text-xs text-fg-subtle">Tap anywhere to continue</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
};

export default WelcomeOverlay;
