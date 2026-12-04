"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import PageShell, { fadeUp } from "@/components/ui/PageShell";
import { ErrorNote, Field, Panel, Segmented, inputClass, primaryButtonClass } from "@/components/ui/controls";
import StatsView from "@/components/account/StatsView";
import DeleteAccount from "@/components/account/DeleteAccount";
import LevelBadge from "@/components/account/LevelBadge";
import XpBar from "@/components/account/XpBar";
import RankList from "@/components/account/RankList";
import Customize from "@/components/account/Customize";
import { MedalCounts } from "@/components/account/CosmeticParts";
import TermsCheckbox from "@/components/account/TermsCheckbox";
import UsernameField, { useUsernameCheck, usernameBlocked } from "@/components/account/UsernameField";
import { useAccount } from "@/components/account/AccountProvider";
import { api } from "@/utils/auth";
import { X } from "lucide-react";

const GoogleIcon = () => (
  <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
    <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
    <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
    <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
  </svg>
);

const linkButtonClass = "font-medium text-primary-text hover:underline";

// "Forgot password?": email a reset link.
const ForgotPassword = ({ onBack }) => {
  const { requestPasswordReset } = useAccount();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await requestPasswordReset(email);
      setSent(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <h2 className="text-lg font-semibold">Reset your password</h2>
      {sent ? (
        <p className="text-sm text-fg-muted">
          If there&apos;s an account for <b className="text-fg">{email}</b>, a reset link is on its way. It works for one hour.
        </p>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <p className="text-sm text-fg-muted">Enter the email you signed up with and we&apos;ll send you a link to choose a new password.</p>
          <Field label="Email">
            <input className={inputClass} type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <ErrorNote message={error} />
          <button type="submit" disabled={busy} className={primaryButtonClass}>
            {busy ? "Sending…" : "Send reset link"}
          </button>
        </form>
      )}
      <p className="text-center text-sm">
        <button type="button" onClick={onBack} className={linkButtonClass}>
          ← Back to sign in
        </button>
      </p>
    </motion.div>
  );
};

// Sign up / sign in for a guest. Their guest stats carry over either way.
const AccountForm = () => {
  const { signUp, signIn, signInGoogle, features } = useAccount();
  // /profile?mode=signin opens the sign-in tab (e.g. after resetting a password).
  const params = useSearchParams();
  const [mode, setMode] = useState(params.get("mode") === "signin" ? "signin" : "signup");
  // ?next=/join?gameCode=… goes back there once signed in (from "Switch account").
  const router = useRouter();
  const nextPath = params.get("next");
  const goNext = () => nextPath?.startsWith("/") && !nextPath.startsWith("//") && router.push(nextPath);
  const [form, setForm] = useState({ username: "", email: "", password: "", identifier: "" });
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const usernameCheck = useUsernameCheck(mode === "signup" ? form.username : "");

  const submit = async (e) => {
    e.preventDefault();
    if (mode === "signup" && usernameBlocked(usernameCheck)) return;
    setBusy(true);
    setError("");
    try {
      if (mode === "signup") await signUp({ ...form, acceptTerms: agree });
      else await signIn(form);
      goNext();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const google = () => {
    if (mode === "signup" && !agree) {
      setError("Tick the box below to accept the Terms and Privacy Policy first.");
      return;
    }
    setError("");
    setBusy(true);
    signInGoogle({ acceptTerms: mode === "signup" && agree })
      .then((u) => u?.username && goNext())
      .catch((err) => !err.cancelled && setError(err.message))
      .finally(() => setBusy(false));
  };

  if (mode === "forgot") {
    return (
      <Panel>
        <ForgotPassword onBack={() => setMode("signin")} />
      </Panel>
    );
  }

  return (
    <Panel>
      <Segmented
        name="account-mode"
        value={mode}
        onChange={(m) => {
          setMode(m);
          setError("");
        }}
        options={[
          { value: "signup", label: "Create account" },
          { value: "signin", label: "Sign in" },
        ]}
      />

      {features.google && (
        <>
          <button
            type="button"
            onClick={google}
            disabled={busy}
            className="mt-5 flex w-full items-center justify-center gap-3 rounded-xl border border-border bg-surface px-4 py-3 font-semibold transition hover:border-primary hover:bg-surface-muted disabled:opacity-60"
          >
            <GoogleIcon />
            Continue with Google
          </button>
          <div className="mt-5 flex items-center gap-3 text-xs uppercase tracking-wider text-fg-subtle">
            <span className="h-px flex-1 bg-border" />
            or
            <span className="h-px flex-1 bg-border" />
          </div>
        </>
      )}

      <form onSubmit={submit} className="mt-5 space-y-4">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={mode}
            initial={{ opacity: 0, x: mode === "signup" ? -12 : 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
          >
            {mode === "signup" ? (
              <>
                <UsernameField
                  value={form.username}
                  onChange={(username) => setForm((f) => ({ ...f, username }))}
                  check={usernameCheck}
                />
                <Field label="Email">
                  <input className={inputClass} type="email" required autoComplete="email" value={form.email} onChange={set("email")} />
                </Field>
              </>
            ) : (
              <Field label="Username or email">
                <input className={inputClass} required autoComplete="username" value={form.identifier} onChange={set("identifier")} />
              </Field>
            )}
            <Field label="Password" hint={mode === "signup" ? "At least 8 characters." : undefined}>
              <input
                className={inputClass}
                type="password"
                required
                minLength={8}
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                value={form.password}
                onChange={set("password")}
              />
            </Field>
            {mode === "signin" && features.passwordReset && (
              <p className="-mt-2 text-right text-sm">
                <button
                  type="button"
                  onClick={() => {
                    setMode("forgot");
                    setError("");
                  }}
                  className={linkButtonClass}
                >
                  Forgot password?
                </button>
              </p>
            )}
          </motion.div>
        </AnimatePresence>
        {mode === "signup" && <TermsCheckbox checked={agree} onChange={setAgree} />}
        <ErrorNote message={error} />
        <button
          type="submit"
          disabled={busy || (mode === "signup" && usernameBlocked(usernameCheck))}
          className={primaryButtonClass}
        >
          {busy ? "One moment…" : mode === "signup" ? "Create account" : "Sign in"}
        </button>
        <p className="text-center text-xs text-fg-subtle">
          {mode === "signup"
            ? "The rounds you've played as a guest move to your new account."
            : "The rounds you've played as a guest are added to your account."}
        </p>
      </form>
    </Panel>
  );
};

// Accounts made with Google start without a username and haven't accepted the terms yet.
const FinishSetup = ({ user }) => {
  const { setUsername, acceptTerms } = useAccount();
  const needsUsername = !user.username;
  const needsTerms = !user.termsAccepted;
  const [value, setValue] = useState("");
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const check = useUsernameCheck(needsUsername ? value : "");

  const submit = async (e) => {
    e.preventDefault();
    if (needsUsername && usernameBlocked(check)) return;
    setBusy(true);
    setError("");
    try {
      if (needsUsername) await setUsername(value);
      if (needsTerms) await acceptTerms();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Panel title="Finish setting up">
      <form onSubmit={submit} className="space-y-4">
        {needsUsername && (
          <>
            <p className="text-sm text-fg-muted">
              Friends find you by your username, and it&apos;s your default nickname at the table.
            </p>
            <UsernameField value={value} onChange={setValue} check={check} autoFocus />
          </>
        )}
        {needsTerms && <TermsCheckbox checked={agree} onChange={setAgree} />}
        <ErrorNote message={error} />
        <button type="submit" disabled={busy || (needsUsername && usernameBlocked(check))} className={primaryButtonClass}>
          {busy ? "Saving…" : "Let's play"}
        </button>
      </form>
    </Panel>
  );
};

export default function Profile() {
  const { user, status, signOut, progress, badges } = useAccount();
  const [stats, setStats] = useState(null);
  const [hasPassword, setHasPassword] = useState(false);
  const [error, setError] = useState("");
  const [deleted, setDeleted] = useState(false);

  useEffect(() => {
    if (status !== "ready") return;
    setError("");
    api("/me")
      .then((d) => {
        setStats(d.stats);
        setHasPassword(!!d.user.hasPassword);
      })
      .catch((e) => setError(e.message));
  }, [status, user?.id]);

  if (status === "unavailable") {
    return (
      <PageShell title="Profile" subtitle="Accounts aren't available right now.">
        <p className="text-center text-sm text-fg-muted">
          The game server isn&apos;t reachable or doesn&apos;t have accounts turned on. You can still{" "}
          <Link href="/create" className="text-primary-text hover:underline">play a game</Link>.
        </p>
      </PageShell>
    );
  }

  const guest = !user || user.isGuest;
  const display = user?.username || user?.name || "…";

  return (
    <PageShell
      width="max-w-xl"
      title={guest ? "Your stats" : user.username ? `@${display}` : display}
      subtitle={guest ? "You're playing as a guest. Your rounds still count." : "Your record across every game."}
    >
      <div className="space-y-4">
        <AnimatePresence>
          {deleted && guest && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              role="status"
              className="flex items-center justify-between gap-3 rounded-2xl bg-surface-muted px-5 py-4 text-sm"
            >
              <span>Your account and everything in it was deleted. You&apos;re playing as a new guest.</span>
              <button onClick={() => setDeleted(false)} aria-label="Dismiss" className="text-fg-subtle hover:text-fg">
                <X size={16} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
        {!guest && (!user.username || !user.termsAccepted) && (
          <motion.div {...fadeUp(0.05)}>
            <FinishSetup user={user} />
          </motion.div>
        )}

        {progress && (
          <motion.div {...fadeUp(0.08)}>
            <Panel
              title="Level"
              aside={
                <Link href="/leaderboard" className="text-xs font-medium text-primary-text hover:underline">
                  Leaderboard →
                </Link>
              }
            >
              <div className="flex items-center gap-4">
                <LevelBadge level={progress.level} size="lg" />
                <div className="min-w-0 flex-1">
                  <XpBar progress={progress} />
                  <p className="mt-1.5 flex flex-wrap items-center gap-x-2 text-xs text-fg-subtle">
                    {progress.xp.toLocaleString("en-US")} XP in total
                    {badges && badges.best && (
                      <>
                        <span aria-hidden>·</span>
                        <span className="inline-flex items-center gap-1">
                          Weekly medals <MedalCounts badges={badges} />
                        </span>
                      </>
                    )}
                  </p>
                </div>
              </div>
              <RankList level={progress.level} />
            </Panel>
          </motion.div>
        )}

        {progress && (
          <motion.div {...fadeUp(0.09)}>
            <Panel title="Customize">
              <Customize user={user} />
            </Panel>
          </motion.div>
        )}

        <motion.div {...fadeUp(0.1)}>
          <Panel
            title="Stats"
            aside={
              !guest && (
                <Link href="/friends" className="text-xs font-medium text-primary-text hover:underline">
                  Friends →
                </Link>
              )
            }
          >
            {error ? <ErrorNote message={error} /> : stats ? <StatsView stats={stats} /> : <p className="text-sm text-fg-subtle">Loading…</p>}
          </Panel>
        </motion.div>

        {status === "ready" && guest && (
          <motion.div {...fadeUp(0.15)} className="space-y-3">
            <div className="rounded-2xl bg-primary-soft px-5 py-4 text-sm text-primary-soft-fg">
              <b>Keep your stats and add friends.</b> As a guest, your record lives in this browser only.
              Create an account to keep it on any device, add friends and invite them to games.
            </div>
            <Suspense>
              <AccountForm />
            </Suspense>
          </motion.div>
        )}

        {!guest && (
          <motion.div {...fadeUp(0.15)} className="flex items-center justify-between pt-2 text-sm">
            <span className="text-fg-muted">
              Signed in as <b className="text-fg">{user.username ? `@${display}` : display}</b>
            </span>
            <button onClick={signOut} className="font-medium text-primary-text hover:underline">
              Sign out
            </button>
          </motion.div>
        )}

        {!guest && (
          <motion.div {...fadeUp(0.2)} className="pt-6">
            <DeleteAccount user={user} hasPassword={hasPassword} onDeleted={() => setDeleted(true)} />
          </motion.div>
        )}
      </div>
    </PageShell>
  );
}
