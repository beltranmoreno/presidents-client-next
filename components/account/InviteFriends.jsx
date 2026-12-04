"use client";

import Link from "next/link";
import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import socket from "@/utils/socket";
import { api } from "@/utils/auth";
import { useAccount } from "./AccountProvider";
import { Check } from "lucide-react";

// In the lobby: online friends, one tap to invite them to this table.
const InviteFriends = () => {
  const { user, status, online, friendsVersion } = useAccount();
  const [friends, setFriends] = useState(null);
  const [sent, setSent] = useState({}); // userId -> "sending" | "sent" | error message
  const member = status === "ready" && user && !user.isGuest && !!user.username && user.termsAccepted;

  useEffect(() => {
    if (!member) return;
    api("/friends")
      .then((d) => setFriends(d.friends))
      .catch(() => setFriends([]));
  }, [member, friendsVersion]);

  if (status !== "ready") return null;
  if (!member) {
    if (user && !user.isGuest) return null; // signed in, no username yet
    return (
      <p className="mt-6 text-center text-sm text-fg-muted">
        <Link href="/profile" className="font-medium text-primary-text hover:underline">Create an account</Link> to invite friends straight to your table.
      </p>
    );
  }
  if (!friends) return null;

  const isOnline = (f) => (f.id in online ? online[f.id] : f.online);
  const available = friends.filter(isOnline);

  const invite = (f) => {
    setSent((s) => ({ ...s, [f.id]: "sending" }));
    socket.emit("inviteFriend", { userId: f.id }, (res) =>
      setSent((s) => ({ ...s, [f.id]: res?.error || "sent" }))
    );
  };

  return (
    <div className="mt-6 w-full max-w-md rounded-2xl border border-border bg-surface p-4">
      <h3 className="mb-2 text-sm font-semibold uppercase tracking-wider text-fg-subtle">Invite friends</h3>
      {available.length === 0 ? (
        <p className="text-sm text-fg-muted">
          {friends.length === 0 ? (
            <>
              No friends yet. <Link href="/friends" className="text-primary-text hover:underline">Add some</Link>.
            </>
          ) : (
            "None of your friends are online right now. Share the code instead."
          )}
        </p>
      ) : (
        <ul className="divide-y divide-border">
          <AnimatePresence initial={false}>
            {available.map((f) => {
              const state = sent[f.id];
              return (
                <motion.li
                  key={f.id}
                  layout
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-3 py-2"
                >
                  <span className="h-2.5 w-2.5 rounded-full bg-success" aria-label="Online" />
                  <span className="min-w-0 flex-1 truncate font-medium">@{f.username}</span>
                  {state && state !== "sending" && state !== "sent" && (
                    <span className="text-xs text-danger">{state}</span>
                  )}
                  <button
                    onClick={() => invite(f)}
                    disabled={state === "sending" || state === "sent"}
                    className="rounded-lg bg-primary px-3 py-1.5 text-sm font-semibold text-primary-fg transition hover:bg-primary-hover disabled:bg-surface-muted disabled:text-fg-muted"
                  >
                    {state === "sent" ? <span className="inline-flex items-center gap-1">Invited <Check size={13} /></span> : state === "sending" ? "…" : "Invite"}
                  </button>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
};

export default InviteFriends;
