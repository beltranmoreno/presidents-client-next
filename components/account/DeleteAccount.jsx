"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ErrorNote, inputClass } from "@/components/ui/controls";
import { useAccount } from "./AccountProvider";
import { TriangleAlert } from "lucide-react";

// The confirmation: what goes, and the password (or typed username) to prove it's you.
const ConfirmDialog = ({ user, hasPassword, onClose, onDeleted }) => {
  const { deleteAccount } = useAccount();
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const inputRef = useRef(null);
  const handle = user.username ? `@${user.username}` : user.name;

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && !busy && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [busy, onClose]);

  const typedOk = hasPassword
    ? value.length > 0
    : value.trim().replace(/^@/, "").toLowerCase() === (user.username || user.name || "").toLowerCase();

  const submit = async (e) => {
    e.preventDefault();
    if (!typedOk) return;
    setBusy(true);
    setError("");
    try {
      await deleteAccount(hasPassword ? { password: value } : { confirm: value });
      onDeleted();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <motion.div
      className="fixed inset-0 z-[55] flex items-end justify-center bg-black/50 p-4 backdrop-blur-sm sm:items-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={() => !busy && onClose()}
    >
      <motion.form
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-title"
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-2xl"
        initial={{ y: 40, scale: 0.96, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        exit={{ y: 30, scale: 0.97, opacity: 0 }}
        transition={{ type: "spring", stiffness: 380, damping: 30 }}
      >
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-danger-soft text-danger-soft-fg" aria-hidden>
          <TriangleAlert size={22} />
        </div>
        <h2 id="delete-title" className="text-xl font-bold">
          Delete {handle}?
        </h2>
        <p className="mt-2 text-sm text-fg-muted">This can&apos;t be undone. We&apos;ll permanently delete:</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-fg-muted">
          <li>your stats and every round you&apos;ve played</li>
          <li>your friends and friend requests</li>
          <li>your sign-in methods and email address</li>
        </ul>
        <p className="mt-2 text-sm text-fg-muted">Your username becomes free for anyone to take.</p>

        <label className="mt-5 block">
          <span className="mb-1.5 block text-sm font-medium">
            {hasPassword ? "Enter your password to confirm" : <>Type <b>{handle}</b> to confirm</>}
          </span>
          <input
            ref={inputRef}
            className={inputClass}
            type={hasPassword ? "password" : "text"}
            autoComplete={hasPassword ? "current-password" : "off"}
            autoCapitalize="none"
            spellCheck={false}
            placeholder={hasPassword ? "" : handle}
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
        </label>

        <div className="mt-3">
          <ErrorNote message={error} />
        </div>

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="rounded-xl px-4 py-2.5 font-semibold text-fg-muted transition hover:bg-surface-muted hover:text-fg"
          >
            Keep my account
          </button>
          <button
            type="submit"
            disabled={!typedOk || busy}
            className="rounded-xl bg-danger px-4 py-2.5 font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {busy ? "Deleting…" : "Delete forever"}
          </button>
        </div>
      </motion.form>
    </motion.div>
  );
};

// A small "delete account" row at the bottom of the profile.
const DeleteAccount = ({ user, hasPassword, onDeleted }) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="flex items-center justify-between gap-3 rounded-xl border border-border px-4 py-2.5">
        <p className="min-w-0 text-sm text-fg-muted">Permanently delete your account, stats and friends.</p>
        <button
          onClick={() => setOpen(true)}
          className="shrink-0 rounded-lg border border-danger/60 px-2.5 py-1 text-xs font-semibold text-danger transition hover:bg-danger hover:text-white"
        >
          Delete account
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <ConfirmDialog
            user={user}
            hasPassword={hasPassword}
            onClose={() => setOpen(false)}
            onDeleted={() => {
              setOpen(false);
              onDeleted();
            }}
          />
        )}
      </AnimatePresence>
    </>
  );
};

export default DeleteAccount;
