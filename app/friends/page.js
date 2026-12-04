"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import PageShell, { fadeUp } from "@/components/ui/PageShell";
import { ErrorNote, Panel, inputClass } from "@/components/ui/controls";
import { useAccount } from "@/components/account/AccountProvider";
import { api } from "@/utils/auth";
import LevelBadge from "@/components/account/LevelBadge";
import { Crown } from "lucide-react";

const fmtPoints = (n) => (n > 0 ? `+${n}` : `${n}`);

const Avatar = ({ name, online }) => (
  <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-soft font-bold text-primary-soft-fg">
    {(name || "?")[0].toUpperCase()}
    {online !== undefined && (
      <span
        className={`absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-surface ${online ? "bg-success" : "bg-border"}`}
        title={online ? "Online" : "Offline"}
      />
    )}
  </span>
);

const Row = ({ children }) => (
  <motion.li
    layout
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, x: -20 }}
    className="flex items-center gap-3 py-3"
  >
    {children}
  </motion.li>
);

const SmallButton = ({ primary, ...props }) => (
  <button
    {...props}
    className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition disabled:opacity-50 ${
      primary ? "bg-primary text-primary-fg hover:bg-primary-hover" : "text-fg-muted hover:bg-surface-muted hover:text-fg"
    }`}
  />
);

export default function Friends() {
  const { user, status, friendsVersion, online } = useAccount();
  const [data, setData] = useState(null);
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const member = status === "ready" && user && !user.isGuest && !!user.username && user.termsAccepted;
  const needsUsername = status === "ready" && user && !user.isGuest && !member;

  const load = useCallback(() => {
    api("/friends")
      .then(setData)
      .catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    if (member) load();
  }, [member, load, friendsVersion]);

  const act = async (fn) => {
    setBusy(true);
    setError("");
    try {
      await fn();
      load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const add = (e) => {
    e.preventDefault();
    const name = username.trim().replace(/^@/, "");
    if (!name) return;
    act(async () => {
      const r = await api("/friends/requests", { method: "POST", body: { username: name } });
      setUsername("");
      setNotice(r.status === "accepted" ? `You and @${r.friend.username} are now friends.` : `Request sent to @${r.friend.username}.`);
    });
  };

  if (status === "loading") return <PageShell title="Friends" />;
  if (!member) {
    return (
      <PageShell title="Friends" subtitle="Play with the same people, see who's online and invite them to your table.">
        <Panel className="text-center">
          <p className="text-sm text-fg-muted">
            {status === "unavailable"
              ? "Accounts aren't available right now."
              : needsUsername
              ? "Finish setting up your account first: pick a username and accept the terms."
              : "Friends need an account. Your guest stats come with you."}
          </p>
          {status !== "unavailable" && (
            <Link href="/profile" className="mt-4 inline-block rounded-xl bg-primary px-5 py-2.5 font-semibold text-primary-fg hover:bg-primary-hover">
              {needsUsername ? "Finish setting up" : "Create an account"}
            </Link>
          )}
        </Panel>
      </PageShell>
    );
  }

  const isOnline = (f) => (f.id in online ? online[f.id] : f.online);
  const friends = data ? [...data.friends].sort((a, b) => Number(isOnline(b)) - Number(isOnline(a))) : [];

  return (
    <PageShell width="max-w-xl" title="Friends" subtitle="See who's online, compare records and invite friends from your game lobby.">
      <div className="space-y-4">
        <motion.form {...fadeUp(0.1)} onSubmit={add} className="flex gap-2">
          <input
            className={`${inputClass} min-w-0 flex-1`}
            placeholder="Add by username"
            aria-label="Friend's username"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              setNotice("");
            }}
          />
          <button
            type="submit"
            disabled={busy || !username.trim()}
            className="rounded-xl bg-primary px-5 font-semibold text-primary-fg transition hover:bg-primary-hover disabled:opacity-50"
          >
            Add
          </button>
        </motion.form>
        <AnimatePresence>
          {notice && (
            <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-center text-sm text-fg-muted">
              {notice}
            </motion.p>
          )}
        </AnimatePresence>
        <ErrorNote message={error} />

        {data && data.incoming.length > 0 && (
          <motion.div {...fadeUp(0.12)}>
            <Panel title={`Requests · ${data.incoming.length}`}>
              <ul className="-my-3 divide-y divide-border">
                <AnimatePresence initial={false}>
                  {data.incoming.map((p) => (
                    <Row key={p.id}>
                      <Avatar name={p.username || p.name} />
                      <span className="min-w-0 flex-1 truncate font-medium">@{p.username}</span>
                      <SmallButton primary disabled={busy} onClick={() => act(() => api(`/friends/${p.id}/accept`, { method: "POST" }))}>
                        Accept
                      </SmallButton>
                      <SmallButton disabled={busy} onClick={() => act(() => api(`/friends/${p.id}`, { method: "DELETE" }))}>
                        Decline
                      </SmallButton>
                    </Row>
                  ))}
                </AnimatePresence>
              </ul>
            </Panel>
          </motion.div>
        )}

        <motion.div {...fadeUp(0.15)}>
          <Panel title={`Friends${data ? ` · ${data.friends.length}` : ""}`}>
            {!data ? (
              <p className="text-sm text-fg-subtle">Loading…</p>
            ) : friends.length === 0 ? (
              <p className="text-sm text-fg-muted">No friends yet. Add someone by their username above.</p>
            ) : (
              <ul className="-my-3 divide-y divide-border">
                <AnimatePresence initial={false}>
                  {friends.map((f) => (
                    <Row key={f.id}>
                      <Avatar name={f.username || f.name} online={isOnline(f)} />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-1.5">
                          <span className="truncate font-medium">@{f.username}</span>
                          {f.level && <LevelBadge level={f.level} size="sm" />}
                        </span>
                        <span className="block text-xs text-fg-subtle">
                          {f.stats.rounds
                            ? `${f.stats.rounds} rounds · ${fmtPoints(f.stats.avgPoints)} avg · President ${f.stats.presidentRate}%`
                            : "No rounds yet"}
                        </span>
                      </span>
                      <SmallButton
                        disabled={busy}
                        onClick={() => {
                          if (window.confirm(`Remove @${f.username} from your friends?`)) act(() => api(`/friends/${f.id}`, { method: "DELETE" }));
                        }}
                      >
                        Remove
                      </SmallButton>
                    </Row>
                  ))}
                </AnimatePresence>
              </ul>
            )}
            {data?.outgoing.length > 0 && (
              <div className="mt-4 border-t border-border pt-3">
                <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-fg-subtle">Waiting for them to accept</p>
                {data.outgoing.map((p) => (
                  <div key={p.id} className="flex items-center justify-between py-1 text-sm">
                    <span className="text-fg-muted">@{p.username}</span>
                    <SmallButton disabled={busy} onClick={() => act(() => api(`/friends/${p.id}`, { method: "DELETE" }))}>
                      Cancel
                    </SmallButton>
                  </div>
                ))}
              </div>
            )}
          </Panel>
        </motion.div>

        {data?.leaderboard.length > 1 && (
          <motion.div {...fadeUp(0.2)}>
            <Panel title="Leaderboard" aside={<span className="text-xs text-fg-subtle">by average points per round</span>}>
              <ol className="space-y-1">
                {data.leaderboard.map((p, i) => (
                  <li
                    key={p.id}
                    className={`grid grid-cols-[1.5rem_1fr_auto_auto] items-center gap-3 rounded-lg px-2 py-2 text-sm ${p.me ? "bg-primary-soft text-primary-soft-fg" : ""}`}
                  >
                    <span className="font-bold tabular-nums text-fg-subtle">{i === 0 ? <Crown size={16} className="text-gold" aria-label="First" /> : i + 1}</span>
                    <span className="truncate font-medium">
                      @{p.username}
                      {p.me && " (you)"}
                    </span>
                    <span className="text-xs text-fg-subtle tabular-nums">{p.stats.rounds} rounds</span>
                    <span className="w-12 text-right font-semibold tabular-nums">{fmtPoints(p.stats.avgPoints)}</span>
                  </li>
                ))}
              </ol>
            </Panel>
          </motion.div>
        )}
      </div>
    </PageShell>
  );
}
