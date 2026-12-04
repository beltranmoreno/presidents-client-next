"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import socket from "@/utils/socket";
import { useAccount } from "@/components/account/AccountProvider";
import PageShell, { fadeUp } from "@/components/ui/PageShell";
import { ErrorNote, Field, Panel, inputClass, primaryButtonClass } from "@/components/ui/controls";

const JoinGame = () => {
  const [name, setName] = useState("");
  // Signed-in players play under their username; guests pick a nickname.
  const { user, status } = useAccount() || {};
  const member = !!(user && !user.isGuest && user.username);
  const nickname = member ? user.username : name;
  const [gameCode, setGameCode] = useState("");
  const [fromLink, setFromLink] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();
  const codeRef = useRef(null);
  const nameRef = useRef(null);

  // Prefill the game code from a shared link (?gameCode=XXXXXX).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const codeFromURL = params.get("gameCode");
    if (codeFromURL) {
      setGameCode(codeFromURL.toUpperCase());
      setFromLink(true);
    }
  }, []);

  // Focus whatever is still empty: the nickname when invited by link (once we
  // know whether there is one: signed-in players don't get the field).
  useEffect(() => {
    if (status === "loading") return;
    (fromLink ? nameRef : codeRef).current?.focus();
  }, [status, fromLink]);

  const handleJoinGame = (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    if (!socket.connected) socket.connect();

    socket.emit(
      "joinGame",
      { name: nickname.trim(), gameCode: gameCode.trim().toUpperCase() },
      (response) => {
        setSubmitting(false);
        if (!response || response.error) {
          setError(response?.error || "Could not join the game.");
          return;
        }
        sessionStorage.setItem("gameCode", response.gameCode);
        sessionStorage.setItem("playerId", response.playerId);
        router.push("/game");
      }
    );
  };

  return (
    <PageShell
      title="Join a game"
      subtitle={
        fromLink
          ? member
            ? "You've been invited. Take your seat."
            : "You've been invited. Pick a nickname and take your seat."
          : "Enter the code your host shared with you."
      }
    >
      <form onSubmit={handleJoinGame} className="space-y-4">
        <motion.div {...fadeUp(0.1)}>
          <Panel className="space-y-5">
            <Field label="Game code">
              <input
                type="text"
                placeholder="672ACD"
                required
                maxLength={8}
                ref={codeRef}
                value={gameCode}
                onChange={(e) => setGameCode(e.target.value.toUpperCase())}
                className={`${inputClass} text-center font-mono text-2xl uppercase tracking-[0.3em]`}
              />
            </Field>
            {status === "loading" ? null : member ? (
              <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-fg">
                {user.username[0].toUpperCase()}
              </span>
              <p className="text-sm text-fg-muted">
                Playing as <b className="text-fg">@{user.username}</b>
              </p>
            </div>
            ) : (
              <Field label="Your nickname">
                <input
                  type="text"
                  placeholder="e.g. Jimmy"
                  required
                  maxLength={20}
                  ref={nameRef}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputClass}
                />
              </Field>
            )}
          </Panel>
        </motion.div>

        <ErrorNote message={error} />

        <motion.div {...fadeUp(0.15)} className="pt-2">
          <button type="submit" disabled={submitting} className={primaryButtonClass}>
            {submitting ? "Joining…" : "Take a seat"}
            {!submitting && <span className="transition-transform group-hover:translate-x-1">→</span>}
          </button>
        </motion.div>

        <motion.p {...fadeUp(0.2)} className="pt-4 text-center text-sm text-fg-muted">
          No code?{" "}
          <Link href="/create" className="font-medium text-primary-text hover:underline">
            Create your own game
          </Link>
        </motion.p>
      </form>
    </PageShell>
  );
};

export default JoinGame;
