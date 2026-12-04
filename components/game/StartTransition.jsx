"use client";

import React, { useEffect, useState } from "react";
import { MotionConfig, motion } from "motion/react";
import { Bot } from "lucide-react";
import { CardBack, FrameRing } from "@/components/account/CosmeticParts";
import { feltStyle } from "@/utils/cosmetics";

const initials = (name = "?") =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

/*
  Between the lobby and the first round: the felt spreads over the screen,
  everyone at the table pops in, a deck shuffles, then 3 · 2 · 1 · Deal.
  deadline: when the server deals (local clock). The parent removes it (with a
  fade) once the round has started.
*/
const StartTransition = ({ players, myPlayerId, deadline, felt, cardBack }) => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(id);
  }, []);

  const left = Math.max(0, deadline - now);
  const count = left > 3000 ? null : Math.ceil(left / 1000);

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        role="status"
        aria-live="polite"
        className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden px-6 text-felt-fg"
        style={{
          ...feltStyle(felt),
          background: "radial-gradient(ellipse at 50% 45%, rgb(var(--felt)) 0%, rgb(var(--felt-edge)) 100%)",
        }}
        initial={{ clipPath: "circle(0% at 50% 50%)" }}
        animate={{ clipPath: "circle(150% at 50% 50%)" }}
        exit={{ opacity: 0, scale: 1.04 }}
        transition={{ duration: 0.7, ease: [0.65, 0, 0.35, 1] }}
      >
        <motion.h2
          className="text-center text-3xl font-extrabold tracking-tight sm:text-5xl"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
        >
          Everyone&apos;s here!
        </motion.h2>

        <ul className="mt-6 flex max-w-xl flex-wrap justify-center gap-3">
          {players.map((p, i) => (
            <motion.li
              key={p.id}
              className="flex flex-col items-center gap-1.5"
              initial={{ opacity: 0, scale: 0.4, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ delay: 0.5 + i * 0.08, type: "spring", stiffness: 400, damping: 18 }}
            >
              <span className="relative flex h-12 w-12 items-center justify-center">
                <FrameRing id={p.frame} inset={3} />
                <span
                  className={`relative flex h-12 w-12 items-center justify-center rounded-full border-2 font-bold ${
                    p.id === myPlayerId ? "border-white bg-white text-felt-edge" : "border-white/60 bg-white/15"
                  }`}
                >
                  {p.isBot ? <Bot size={22} aria-label="Bot" /> : initials(p.name)}
                </span>
              </span>
              <span className="max-w-[5.5rem] truncate text-xs font-semibold opacity-90">
                {p.id === myPlayerId ? "You" : p.name}
              </span>
            </motion.li>
          ))}
        </ul>

        {/* The deck: cards riffle back and forth while we count down. */}
        <div className="relative mt-10 h-28 w-20">
          {[0, 1, 2, 3, 4].map((i) => (
            <motion.span
              key={i}
              className="absolute inset-0"
              initial={{ opacity: 0, y: 30 }}
              animate={{
                opacity: 1,
                y: [0, -6, 0],
                x: i % 2 ? [0, 34, 0] : [0, -34, 0],
                rotate: i % 2 ? [0, 10, 0] : [0, -10, 0],
              }}
              transition={{
                opacity: { delay: 0.8 },
                default: { delay: 0.9 + i * 0.12, duration: 0.6, repeat: Infinity, repeatDelay: 0.5 },
              }}
              style={{ zIndex: 5 - i }}
            >
              <CardBack id={cardBack} className="block h-28 w-20 rounded-lg shadow-xl ring-1 ring-black/10" />
            </motion.span>
          ))}
        </div>

        <div className="mt-8 flex h-20 items-center justify-center">
          {count !== null && (
            <motion.span
              key={count}
              className="text-6xl font-black tabular-nums sm:text-7xl"
              initial={{ scale: 2.2, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 18 }}
            >
              {count > 0 ? count : "Deal!"}
            </motion.span>
          )}
        </div>
      </motion.div>
    </MotionConfig>
  );
};

export default StartTransition;
