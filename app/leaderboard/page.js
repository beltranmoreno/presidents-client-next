"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import PageShell, { fadeUp } from "@/components/ui/PageShell";
import { ErrorNote, Panel, Segmented } from "@/components/ui/controls";
import LevelBadge from "@/components/account/LevelBadge";
import XpBar from "@/components/account/XpBar";
import { useAccount } from "@/components/account/AccountProvider";
import { api } from "@/utils/auth";
import { XP_RULES, formatXp } from "@/utils/levels";
import RankList from "@/components/account/RankList";

import { MedalCounts, MedalIcon } from "@/components/account/CosmeticParts";

const Row = ({ e, me, i }) => (
  <motion.li
    layout
    initial={{ opacity: 0, x: -16 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0 }}
    transition={{ delay: Math.min(i, 12) * 0.035, type: "spring", stiffness: 400, damping: 32 }}
    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 ${
      me ? "bg-primary-soft ring-2 ring-primary" : e.rank <= 3 ? "bg-surface-muted" : ""
    }`}
  >
    <span className="flex w-8 shrink-0 justify-center text-lg font-bold tabular-nums text-fg-muted">
      {e.rank <= 3 ? <MedalIcon rank={e.rank} size={22} /> : e.rank}
    </span>
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-fg">
      {e.username[0].toUpperCase()}
    </span>
    <span className="min-w-0 flex-1">
      <span className="block truncate font-semibold">
        @{e.username}
        {me && <span className="ml-1.5 text-xs font-medium text-primary-text">(you)</span>}
        <MedalCounts badges={e.badges} className="ml-2 align-middle" />
      </span>
      <span className="text-xs text-fg-subtle">
        {e.rounds} {e.rounds === 1 ? "round" : "rounds"}
      </span>
    </span>
    <LevelBadge level={e.level} size="sm" />
    <span className="w-20 shrink-0 text-right font-bold tabular-nums">
      {formatXp(e.xp)} <span className="text-xs font-medium text-fg-subtle">XP</span>
    </span>
  </motion.li>
);

export default function Leaderboard() {
  const { user, status, progress } = useAccount();
  const [scope, setScope] = useState("global");
  const [period, setPeriod] = useState("week");
  const [board, setBoard] = useState(null);
  const [error, setError] = useState("");
  const member = status === "ready" && user && !user.isGuest;

  useEffect(() => {
    if (status !== "ready") return;
    setError("");
    setBoard(null);
    api(`/leaderboard?period=${period}&scope=${scope}`)
      .then(setBoard)
      .catch((e) => setError(e.message));
  }, [status, scope, period]);

  if (status === "unavailable") {
    return (
      <PageShell title="Leaderboard" subtitle="Accounts aren't available right now.">
        <p className="text-center text-sm text-fg-muted">The game server isn&apos;t reachable or doesn&apos;t have accounts turned on.</p>
      </PageShell>
    );
  }

  const meOutside = board?.me && !board.entries.some((e) => e.id === board.me.id);

  return (
    <PageShell width="max-w-xl" title="Leaderboard" subtitle="Earn XP every round. Beat tougher opponents to climb faster.">
      <div className="space-y-4">
        {progress && (
          <motion.div {...fadeUp(0.08)}>
            <Panel>
              <div className="flex items-center gap-4">
                <LevelBadge level={progress.level} size="lg" />
                <div className="min-w-0 flex-1">
                  <XpBar progress={progress} />
                </div>
              </div>
              {!member && (
                <p className="mt-3 text-sm text-fg-muted">
                  You&apos;re playing as a guest, so you&apos;re not on the leaderboard yet.{" "}
                  <Link href="/profile" className="font-medium text-primary-text hover:underline">
                    Create an account
                  </Link>{" "}
                  to join it. Your XP comes with you.
                </p>
              )}
            </Panel>
          </motion.div>
        )}

        {board?.lastWeek?.length > 0 && (
          <motion.div {...fadeUp(0.1)}>
            <Panel title="Last week's podium">
              <ol className="grid grid-cols-3 items-end gap-2 text-center">
                {[2, 1, 3].map((rank) => {
                  const w = board.lastWeek.find((x) => x.rank === rank);
                  return (
                    <li
                      key={rank}
                      className={`flex flex-col items-center gap-1 rounded-xl bg-surface-muted px-2 ${
                        rank === 1 ? "pb-4 pt-5" : rank === 2 ? "pb-3 pt-3" : "pb-2 pt-2"
                      }`}
                    >
                      <MedalIcon rank={rank} size={rank === 1 ? 30 : 24} />
                      <span className="max-w-full truncate text-sm font-semibold">{w ? `@${w.username}` : "—"}</span>
                      {w && <span className="text-xs tabular-nums text-fg-subtle">{formatXp(w.xp)} XP</span>}
                    </li>
                  );
                })}
              </ol>
              <p className="mt-3 text-center text-xs text-fg-subtle">
                The top 3 each week earn a medal, shown at the table all next week. Medals also unlock the Podium and
                Champion items.
              </p>
            </Panel>
          </motion.div>
        )}

        <motion.div {...fadeUp(0.12)} className="grid gap-2 sm:grid-cols-2">
          <Segmented
            name="board-scope"
            value={scope}
            onChange={setScope}
            options={[
              { value: "global", label: "Everyone" },
              { value: "friends", label: "Friends" },
            ]}
            disabled={!member}
          />
          <Segmented
            name="board-period"
            value={period}
            onChange={setPeriod}
            options={[
              { value: "week", label: "This week" },
              { value: "all", label: "All time" },
            ]}
          />
        </motion.div>

        <motion.div {...fadeUp(0.16)}>
          <Panel
            title={`${scope === "friends" ? "You and your friends" : "Top players"} · ${period === "week" ? "this week" : "all time"}`}
          >
            {error ? (
              <ErrorNote message={error} />
            ) : !board ? (
              <p className="py-6 text-center text-sm text-fg-subtle">Loading…</p>
            ) : board.entries.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-fg-muted">
                {period === "week" ? "Nobody has earned XP this week yet. " : "No one's on the board yet. "}
                <Link href="/create" className="font-medium text-primary-text hover:underline">
                  Play a round
                </Link>{" "}
                to be first.
              </p>
            ) : (
              <ol className="space-y-1">
                <AnimatePresence initial={false}>
                  {board.entries.map((e, i) => (
                    <Row key={`${scope}-${period}-${e.id}`} e={e} i={i} me={e.id === user?.id} />
                  ))}
                  {meOutside && (
                    <React.Fragment key="me-outside">
                      <li className="py-1 text-center text-fg-subtle" aria-hidden>
                        ⋯
                      </li>
                      <Row e={board.me} i={board.entries.length} me />
                    </React.Fragment>
                  )}
                </AnimatePresence>
              </ol>
            )}
            {period === "week" && (
              <p className="mt-3 text-center text-xs text-fg-subtle">The weekly board starts fresh every Monday (UTC).</p>
            )}
          </Panel>
        </motion.div>

        <motion.div {...fadeUp(0.2)}>
          <Panel title="How to earn XP">
            <ul className="divide-y divide-border text-sm">
              {XP_RULES.map((r) => (
                <li key={r.label} className="flex items-center justify-between gap-3 py-2">
                  <span className="text-fg-muted">{r.label}</span>
                  <span className="shrink-0 font-semibold text-fg">{r.xp}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-fg-subtle">
              Each level takes 50 XP more than the last: 100 XP for level 2, 150 more for level 3, and so on. Levels come
              with ranks, from Peasant to Head of State.
            </p>
            <RankList level={progress?.level} />
          </Panel>
        </motion.div>
      </div>
    </PageShell>
  );
}
