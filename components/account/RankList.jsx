"use client";

import React, { useId, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import LevelBadge from "./LevelBadge";
import { TIERS, formatXp, tierFor, xpForLevel } from "@/utils/levels";

/*
  "See all ranks": a toggle that expands to every rank, its levels and the XP
  it takes. level: the player's level, to highlight their rank (optional).
*/
const RankList = ({ level, defaultOpen = false }) => {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  const current = level ? tierFor(level) : null;

  return (
    <div className="mt-4 rounded-xl border border-border">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition hover:bg-surface-muted"
      >
        <span>
          {open ? "Hide ranks" : "See all ranks"}
          {current && <span className="ml-2 text-fg-subtle">You&apos;re a {current.name}</span>}
        </span>
        <motion.span aria-hidden animate={{ rotate: open ? 180 : 0 }} className="text-fg-subtle">
          ▾
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={id}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <ol className="space-y-1 border-t border-border p-2">
              {TIERS.map((t, i) => {
                const next = TIERS[i + 1];
                const range = next ? `Levels ${t.from}–${next.from - 1}` : `Level ${t.from}+`;
                const mine = current?.name === t.name;
                const reached = level ? level >= t.from : true;
                return (
                  <motion.li
                    key={t.name}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: reached ? 1 : 0.55, x: 0 }}
                    transition={{ delay: 0.03 * i }}
                    className={`flex items-center gap-3 rounded-lg px-2 py-1.5 ${
                      mine ? "bg-primary-soft ring-1 ring-primary/40" : ""
                    }`}
                  >
                    <LevelBadge level={t.from} size="sm" className="w-12" />
                    <div className="min-w-0 flex-1">
                      <p className={`text-sm font-semibold ${mine ? "text-primary-soft-fg" : ""}`}>
                        {t.name}
                        {mine && <span className="ml-2 text-xs font-medium">· you</span>}
                      </p>
                      <p className="text-xs text-fg-subtle">{range}</p>
                    </div>
                    <span className="shrink-0 text-xs tabular-nums text-fg-muted">
                      {t.from === 1 ? "Start" : `${formatXp(xpForLevel(t.from))} XP`}
                    </span>
                  </motion.li>
                );
              })}
            </ol>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default RankList;
