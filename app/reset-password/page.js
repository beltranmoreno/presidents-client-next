"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import PageShell, { fadeUp } from "@/components/ui/PageShell";
import { ErrorNote, Field, Panel, inputClass, primaryButtonClass } from "@/components/ui/controls";
import { useAccount } from "@/components/account/AccountProvider";

// Opened from the reset email: /reset-password?token=… (or ?error=INVALID_TOKEN).
export default function ResetPassword() {
  const { resetPassword } = useAccount();
  const [token, setToken] = useState(null); // null while reading the URL, "" when missing
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setToken(params.get("error") ? "" : params.get("token") || "");
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (password !== confirm) return setError("The passwords don't match.");
    setBusy(true);
    setError("");
    try {
      await resetPassword({ token, password });
      setDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const expired = token === "";

  return (
    <PageShell
      title={done ? "Password changed" : "Choose a new password"}
      subtitle={
        done
          ? "You're signed out everywhere. Sign in again with your new password."
          : expired
          ? "This reset link has expired or was already used."
          : "Pick something you don't use anywhere else."
      }
    >
      <motion.div {...fadeUp(0.1)}>
        {done ? (
          <Link href="/profile?mode=signin" className={primaryButtonClass}>
            Sign in →
          </Link>
        ) : expired ? (
          <Link href="/profile?mode=signin" className={primaryButtonClass}>
            Ask for a new link →
          </Link>
        ) : (
          token && (
            <form onSubmit={submit} className="space-y-4">
              <Panel className="space-y-5">
                <Field label="New password" hint="At least 8 characters.">
                  <input
                    className={inputClass}
                    type="password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    autoFocus
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </Field>
                <Field label="Repeat it">
                  <input
                    className={inputClass}
                    type="password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                  />
                </Field>
              </Panel>
              <ErrorNote message={error} />
              <button type="submit" disabled={busy} className={primaryButtonClass}>
                {busy ? "Saving…" : "Save new password"}
              </button>
            </form>
          )
        )}
      </motion.div>
    </PageShell>
  );
}
