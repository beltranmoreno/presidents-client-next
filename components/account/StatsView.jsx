"use client";

import React from "react";
import { motion } from "motion/react";
import { TITLES } from "@/components/ui/Ladder";

const fmtPoints = (n) => (n > 0 ? `+${n}` : `${n}`);

const Tile = ({ label, value, hint }) => (
  <div className="rounded-xl border border-border bg-surface-muted px-3 py-3">
    <p className="text-[11px] font-semibold uppercase tracking-wider text-fg-subtle">{label}</p>
    <p className="mt-1 text-2xl font-extrabold tabular-nums">{value}</p>
    {hint && <p className="text-xs text-fg-subtle">{hint}</p>}
  </div>
);

// Lifetime stats: headline tiles, how often each title was won, last rounds.
const StatsView = ({ stats }) => {
  if (!stats || stats.rounds === 0) {
    return (
      <p className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-fg-muted">
        No rounds yet. Finish a round and your stats show up here.
      </p>
    );
  }
  const max = Math.max(...Object.values(stats.titles), 1);
  const streak = stats.streak && stats.streak.count > 1 ? `${stats.streak.count}× ${stats.streak.title}` : "–";

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Tile
          label="Rounds"
          value={stats.rounds}
          hint={
            `${stats.games} game${stats.games === 1 ? "" : "s"}` +
            (stats.matchesWon ? ` · ${stats.matchesWon} match${stats.matchesWon === 1 ? "" : "es"} won` : "")
          }
        />
        <Tile label="Avg points" value={fmtPoints(stats.avgPoints)} hint="per round, +2 to −2" />
        <Tile label="President" value={`${stats.presidentRate}%`} hint={`${stats.titles.President} time${stats.titles.President === 1 ? "" : "s"}`} />
        <Tile label="Streak" value={streak} hint="current" />
      </div>
      {stats.completion && (
        <div
          className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 text-sm ${
            stats.completion.rate < 80 ? "border-warning/50 bg-warning-soft text-warning-soft-fg" : "border-border bg-surface-muted"
          }`}
        >
          <span className="text-2xl font-extrabold tabular-nums">{stats.completion.rate}%</span>
          <span className="text-xs leading-snug">
            <b>Completion rate.</b> You stayed to the end of {stats.completion.games - stats.completion.left} of{" "}
            {stats.completion.games} games.{" "}
            {stats.completion.rate < 80 ? "Other players see a warning next to your name." : "Shown to others at the table."}
          </span>
        </div>
      )}

      <div>
        <h3 className="mb-2 text-sm font-semibold">Titles</h3>
        <div className="space-y-1.5">
          {TITLES.map(({ title, icon: Icon }, i) => {
            const n = stats.titles[title] || 0;
            return (
              <div
                key={title}
                className="grid grid-cols-[8.5rem_1fr_2.5rem] items-center gap-2 text-sm"
                title={`${title}: ${n} of ${stats.rounds} rounds`}
              >
                <span className="flex min-w-0 items-center gap-1.5 text-fg-muted">
                  <Icon aria-hidden size={14} className="shrink-0" />
                  <span className="truncate">{title}</span>
                </span>
                <div className="h-3 rounded-full bg-surface-muted">
                  <motion.div
                    className="h-full rounded-full bg-primary"
                    initial={{ width: 0 }}
                    animate={{ width: `${(n / max) * 100}%` }}
                    transition={{ duration: 0.6, ease: "easeOut", delay: 0.1 + i * 0.06 }}
                  />
                </div>
                <span className="text-right tabular-nums text-fg">{n}</span>
              </div>
            );
          })}
        </div>
      </div>

      {stats.recent?.length > 0 && (
        <div>
          <h3 className="mb-2 text-sm font-semibold">
            {stats.recent.length === 1 ? "Last round" : `Last ${stats.recent.length} rounds`}
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {stats.recent.map((r, i) => {
              const t = TITLES.find((x) => x.title === r.title);
              return (
                <span
                  key={i}
                  title={`${r.title} · ${new Date(r.at).toLocaleDateString()}`}
                  className={`flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium ${t?.tone || ""}`}
                >
                  {t && <t.icon aria-hidden size={12} />}
                  {r.title}
                </span>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default StatsView;
