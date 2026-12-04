"use client";

import Image from "next/image";
import Link from "next/link";
import SiteFooter from "@/components/ui/SiteFooter";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { MotionConfig, motion } from "motion/react";
import Card from "@/components/cards/Card";
import Ladder from "@/components/ui/Ladder";
import AccountChip from "@/components/account/AccountChip";

const HERO_CARDS = [
  { rank: "3", suit: "Clubs" },
  { rank: "Jack", suit: "Diamonds" },
  { rank: "2", suit: "Hearts" },
  { rank: "Ace", suit: "Spades" },
  { rank: "King", suit: "Hearts" },
];

const STEPS = [
  { n: "1", title: "Shed your hand", body: "Play singles, pairs or triples. Each play has to match or beat the last one." },
  { n: "2", title: "Out first wins", body: "The order you go out sets your title for the next round." },
  { n: "3", title: "Titles bite back", body: "The Scum hands their best cards to the President. Climb or stay down." },
];

// Fanned hand that deals in, then floats.
const HeroHand = () => {
  const mid = (HERO_CARDS.length - 1) / 2;
  return (
    <div className="relative h-40 sm:h-48 w-72 sm:w-96 flex items-end justify-center">
      {HERO_CARDS.map((c, i) => {
        const offset = i - mid;
        return (
          <motion.div
            key={c.rank + c.suit}
            className="absolute bottom-0 origin-bottom"
            initial={{ y: 220, rotate: 0, opacity: 0 }}
            animate={{ y: Math.abs(offset) * 8, x: offset * 46, rotate: offset * 9, opacity: 1 }}
            transition={{ type: "spring", stiffness: 140, damping: 16, delay: 0.15 + i * 0.08 }}
            whileHover={{ y: Math.abs(offset) * 8 - 18, transition: { type: "spring", stiffness: 400, damping: 20 } }}
            style={{ zIndex: i }}
          >
            <motion.div
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut", delay: 1.2 + i * 0.25 }}
            >
              <Card rank={c.rank} suit={c.suit} />
            </motion.div>
          </motion.div>
        );
      })}
    </div>
  );
};

const fadeUp = (delay) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, ease: "easeOut", delay },
});

const HomePage = () => {
  const router = useRouter();
  const [code, setCode] = useState("");

  const join = (e) => {
    e.preventDefault();
    const c = code.trim().toUpperCase();
    router.push(c ? `/join?gameCode=${encodeURIComponent(c)}` : "/join");
  };

  return (
    <MotionConfig reducedMotion="user">
      <main className="relative min-h-screen overflow-hidden bg-bg">
        {/* Soft table glow behind the hero */}
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-[-20rem] h-[40rem] w-[60rem] -translate-x-1/2 rounded-[50%] opacity-25 blur-3xl"
          style={{ background: "radial-gradient(ellipse, rgb(var(--felt)) 0%, transparent 70%)" }}
        />

        <div className="relative mx-auto flex max-w-3xl justify-end px-4 pt-4">
          <AccountChip />
        </div>

        <div className="relative mx-auto flex max-w-3xl flex-col items-center px-6 pt-6 pb-16 sm:pt-10">
          <HeroHand />

          <motion.div {...fadeUp(0.6)} className="mt-10 px-4">
            <Image src="./Presidents.svg" alt="Presidents" className="logo" width={420} height={105} priority />
          </motion.div>

          <motion.p {...fadeUp(0.7)} className="mt-5 max-w-md text-center text-lg text-fg-muted text-balance">
            The card game where going out first makes you President, and going out last makes you the Scum.
          </motion.p>

          {/* Actions */}
          <motion.div {...fadeUp(0.8)} className="mt-10 w-full max-w-md space-y-3">
            <Link
              href="/create"
              className="group flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-4 text-lg font-semibold text-primary-fg shadow-lg shadow-primary/25 transition hover:bg-primary-hover active:scale-[0.98]"
            >
              Create a game
              <span className="transition-transform group-hover:translate-x-1">→</span>
            </Link>
            <p className="text-center text-xs text-fg-subtle">Invite friends with a code, or fill the table with bots.</p>

            <div className="flex items-center gap-3 py-2 text-xs uppercase tracking-wider text-fg-subtle">
              <span className="h-px flex-1 bg-border" /> or join one <span className="h-px flex-1 bg-border" />
            </div>

            <form onSubmit={join} className="flex gap-2">
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="Game code"
                aria-label="Game code"
                maxLength={8}
                className="min-w-0 flex-1 rounded-xl border border-border px-4 py-3 font-mono text-lg uppercase tracking-widest focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <button
                type="submit"
                className="rounded-xl px-6 py-3 font-semibold text-primary-text outline outline-2 outline-primary-text transition hover:bg-primary-soft active:scale-[0.98]"
              >
                Join
              </button>
            </form>
          </motion.div>

          {/* The ladder */}
          <motion.section {...fadeUp(0.9)} className="mt-16 w-full">
            <h2 className="mb-4 text-center text-sm font-semibold uppercase tracking-wider text-fg-subtle">
              The ladder
            </h2>
            <Ladder delay={1} />
          </motion.section>

          {/* How it works */}
          <section className="mt-12 grid w-full gap-4 sm:grid-cols-3">
            {STEPS.map((s, i) => (
              <motion.div
                key={s.n}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 1.1 + i * 0.1 }}
                className="rounded-2xl border border-border bg-surface p-5"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-soft text-sm font-bold text-primary-soft-fg">
                  {s.n}
                </span>
                <h3 className="mt-3 font-semibold">{s.title}</h3>
                <p className="mt-1 text-sm text-fg-muted">{s.body}</p>
              </motion.div>
            ))}
          </section>

          <Link href="/rules" className="mt-10 text-sm font-medium text-primary-text underline-offset-4 hover:underline">
            Read the full rules →
          </Link>

          <SiteFooter className="mt-12" />
        </div>
      </main>
    </MotionConfig>
  );
};

export default HomePage;
