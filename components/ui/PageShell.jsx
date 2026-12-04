"use client";

import Image from "next/image";
import Link from "next/link";
import React from "react";
import { MotionConfig, motion } from "motion/react";
import SiteFooter from "./SiteFooter";

export const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, ease: "easeOut", delay },
});

// Shared frame for the secondary pages: table glow, logo home link, title block.
const PageShell = ({ title, subtitle, children, width = "max-w-md" }) => (
  <MotionConfig reducedMotion="user">
    <main className="relative min-h-screen overflow-hidden bg-bg">
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[-22rem] h-[40rem] w-[60rem] -translate-x-1/2 rounded-[50%] opacity-25 blur-3xl"
        style={{ background: "radial-gradient(ellipse, rgb(var(--felt)) 0%, transparent 70%)" }}
      />

      <div className={`relative mx-auto flex ${width} flex-col px-5 pt-6 pb-16`}>
        <motion.nav {...fadeUp(0)} className="flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-1 text-sm font-medium text-fg-muted transition hover:text-fg"
          >
            <span aria-hidden>←</span> Home
          </Link>
          <Link href="/" aria-label="Presidents home">
            <Image src="./Presidents.svg" alt="Presidents" className="logo" width={112} height={28} />
          </Link>
        </motion.nav>

        <motion.header {...fadeUp(0.05)} className="mt-10 mb-8 text-center">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">{title}</h1>
          {subtitle && <p className="mt-2 text-fg-muted text-balance">{subtitle}</p>}
        </motion.header>

        {children}

        <SiteFooter className="mt-16" />
      </div>
    </main>
  </MotionConfig>
);

export default PageShell;
