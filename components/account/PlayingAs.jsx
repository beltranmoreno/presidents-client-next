"use client";

import React, { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeftRight, LogOut } from "lucide-react";
import { useAccount } from "./AccountProvider";

/*
  "Playing as @username" on the create and join pages, with a way to play as
  someone else: switch account (sign in to another one, then come back here)
  or sign out (and play as a guest with a nickname).
*/
const PlayingAs = ({ user }) => {
  const { signOut } = useAccount();
  const router = useRouter();
  const pathname = usePathname();
  const [busy, setBusy] = useState(false);

  const leave = async (switching) => {
    setBusy(true);
    // Keep ?gameCode=… so an invite link still works after switching.
    const here = pathname + window.location.search;
    try {
      await signOut();
    } finally {
      setBusy(false);
    }
    if (switching) router.push(`/profile?mode=signin&next=${encodeURIComponent(here)}`);
  };

  const linkClass =
    "flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium text-fg-muted transition hover:bg-surface-muted hover:text-fg disabled:opacity-50";

  return (
    <div className="flex items-center gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-fg">
        {user.username[0].toUpperCase()}
      </span>
      <div className="min-w-0">
        <p className="truncate text-sm text-fg-muted">
          Playing as <b className="text-fg">@{user.username}</b>
        </p>
        <div className="-ml-1.5 mt-0.5 flex items-center gap-1">
          <button type="button" disabled={busy} onClick={() => leave(true)} className={linkClass}>
            <ArrowLeftRight size={13} /> Switch account
          </button>
          <span aria-hidden className="text-fg-subtle">·</span>
          <button type="button" disabled={busy} onClick={() => leave(false)} className={linkClass}>
            <LogOut size={13} /> Sign out
          </button>
        </div>
      </div>
    </div>
  );
};

export default PlayingAs;
