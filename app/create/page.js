"use client";
import React, { useState } from "react";
import { useAccount } from "@/components/account/AccountProvider";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import socket from "@/utils/socket";
import { Bot } from "lucide-react";
import { DEFAULT_OPTIONS, MATCH_TYPES, OPTION_LABELS } from "@/utils/rules";
import PageShell, { fadeUp } from "@/components/ui/PageShell";
import {
  ErrorNote,
  Field,
  Panel,
  Segmented,
  Stepper,
  Toggle,
  inputClass,
  primaryButtonClass,
} from "@/components/ui/controls";

const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

const BOT_LEVELS = {
  easy: "Plays loose and makes mistakes. Good for learning.",
  medium: "Solid: sheds low cards first and saves its 2s.",
  hard: "Thinks ahead and counts cards. Hard to beat.",
};

const TIMER_OPTIONS = [
  { value: 15, label: "15s" },
  { value: 30, label: "30s" },
  { value: 60, label: "60s" },
  { value: 0, label: "Off" },
];

// Seats around the table: you, friends still to join, and bots.
const SeatPreview = ({ numPlayers, numBots, name }) => {
  const seats = Array.from({ length: numPlayers }, (_, i) =>
    i === 0 ? "you" : i >= numPlayers - numBots ? "bot" : "open"
  );
  const friends = numPlayers - numBots - 1;
  return (
    <div>
      <div className="flex flex-wrap justify-center gap-2">
        <AnimatePresence initial={false} mode="popLayout">
          {seats.map((kind, i) => (
            <motion.div
              key={`${i}-${kind}`}
              layout
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.4, opacity: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 28 }}
              title={kind === "you" ? "You" : kind === "bot" ? "Bot" : "Open seat for a friend"}
              className={`flex h-11 w-11 items-center justify-center rounded-full border-2 text-sm font-bold ${
                kind === "you"
                  ? "border-primary bg-primary text-primary-fg"
                  : kind === "bot"
                  ? "border-border bg-surface-muted"
                  : "border-dashed border-border text-fg-subtle"
              }`}
            >
              {kind === "you" ? (name.trim()[0] || "You").toUpperCase().slice(0, 3) : kind === "bot" ? <Bot size={20} aria-label="Bot" /> : "+"}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <p className="mt-3 text-center text-xs text-fg-subtle">
        {friends === 0
          ? "Just you and the bots: the game starts right away."
          : `The game starts when ${friends} friend${friends > 1 ? "s join" : " joins"} with your code.`}
      </p>
    </div>
  );
};

const CreateGame = () => {
  const [name, setName] = useState("");
  // Signed-in players play under their username; guests pick a nickname.
  const { user, status } = useAccount() || {};
  const member = !!(user && !user.isGuest && user.username);
  const nickname = member ? user.username : name;
  const [numPlayers, setNumPlayers] = useState(4);
  const [numBots, setNumBots] = useState(0);
  const [botDifficulty, setBotDifficulty] = useState("medium");
  const [options, setOptions] = useState(DEFAULT_OPTIONS);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  const setPlayers = (value) => {
    const n = clamp(value, 2, 8);
    setNumPlayers(n);
    setNumBots((b) => clamp(b, 0, n - 1));
  };

  const handleCreateGame = (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    if (!socket.connected) socket.connect();

    socket.emit(
      "createGame",
      { name: nickname.trim(), numPlayers, numBots, botDifficulty, options },
      (response) => {
        setSubmitting(false);
        if (!response || response.error) {
          setError(response?.error || "Could not create the game.");
          return;
        }
        sessionStorage.setItem("gameCode", response.gameCode);
        sessionStorage.setItem("playerId", response.playerId);
        router.push("/game");
      }
    );
  };

  return (
    <PageShell title="Create a game" subtitle="Set up the table, then share the code with your friends.">
      <form onSubmit={handleCreateGame} className="space-y-4">
        {status !== "loading" && (
          <motion.div {...fadeUp(0.1)}>
            <Panel>
              {member ? (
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
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={inputClass}
                  />
                </Field>
              )}
            </Panel>
          </motion.div>
        )}

        <motion.div {...fadeUp(0.15)}>
          <Panel title="Table">
            <SeatPreview numPlayers={numPlayers} numBots={numBots} name={nickname} />
            <div className="mt-5 space-y-4">
              <Stepper label="Players" hint="2 to 8, including you" value={numPlayers} min={2} max={8} onChange={setPlayers} />
              <Stepper
                label="Bots"
                hint="Fill seats with computer players"
                value={numBots}
                min={0}
                max={numPlayers - 1}
                onChange={(n) => setNumBots(clamp(n, 0, numPlayers - 1))}
              />
              <AnimatePresence initial={false}>
                {numBots > 0 && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <p className="mb-1.5 text-sm font-medium">Bot level</p>
                    <Segmented
                      name="bot-level"
                      value={botDifficulty}
                      onChange={setBotDifficulty}
                      options={[
                        { value: "easy", label: "Easy" },
                        { value: "medium", label: "Medium" },
                        { value: "hard", label: "Hard" },
                      ]}
                    />
                    <p className="mt-1.5 text-xs text-fg-subtle">{BOT_LEVELS[botDifficulty]}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </Panel>
        </motion.div>

        <motion.div {...fadeUp(0.18)}>
          <Panel title="Match length">
            <Segmented
              name="match-type"
              value={options.matchType}
              onChange={(type) =>
                setOptions({ ...options, matchType: type, matchTarget: MATCH_TYPES[type].targets?.[0] ?? 0 })
              }
              options={Object.entries(MATCH_TYPES).map(([value, t]) => ({ value, label: t.label }))}
            />
            <AnimatePresence initial={false}>
              {MATCH_TYPES[options.matchType].targets && (
                <motion.div
                  key={options.matchType}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="pt-3">
                    <Segmented
                      name="match-target"
                      value={options.matchTarget}
                      onChange={(target) => setOptions({ ...options, matchTarget: target })}
                      options={[...MATCH_TYPES[options.matchType].targets]
                        .sort((a, b) => a - b)
                        .map((t) => ({ value: t, label: options.matchType === "rounds" ? `${t} rounds` : `${t} points` }))}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <p className="mt-2 text-xs text-fg-subtle">
              {MATCH_TYPES[options.matchType].help}
              {options.matchType !== "endless" &&
                " Titles score President +2, Vice President +1, Neutral 0, Vice Scum −1, Scum −2. The winner earns bonus XP."}
            </p>
          </Panel>
        </motion.div>

        <motion.div {...fadeUp(0.2)}>
          <Panel
            title="House rules"
            aside={
              <Link href="/rules" target="_blank" className="text-xs font-medium text-primary-text hover:underline">
                See the rules ↗
              </Link>
            }
          >
            <div className="divide-y divide-border">
              {Object.entries(OPTION_LABELS).map(([key, { label, help, requires }]) => (
                <Toggle
                  key={key}
                  label={label}
                  help={help}
                  indent={!!requires}
                  disabled={!!requires && !options[requires]}
                  checked={options[key]}
                  onChange={(checked) => setOptions({ ...options, [key]: checked })}
                />
              ))}
            </div>
            <div className="mt-3 border-t border-border pt-4">
              <p className="mb-1.5 text-sm font-medium">Turn timer</p>
              <Segmented
                name="turn-timer"
                value={options.turnSeconds}
                onChange={(v) => setOptions({ ...options, turnSeconds: v })}
                options={TIMER_OPTIONS}
              />
              <p className="mt-1.5 text-xs text-fg-subtle">
                When time runs out you pass automatically (or play your lowest card if leading).
              </p>
            </div>
          </Panel>
        </motion.div>

        <ErrorNote message={error} />

        <motion.div {...fadeUp(0.25)} className="pt-2">
          <button type="submit" disabled={submitting} className={primaryButtonClass}>
            {submitting ? "Creating…" : "Create game"}
            {!submitting && <span className="transition-transform group-hover:translate-x-1">→</span>}
          </button>
        </motion.div>
      </form>
    </PageShell>
  );
};

export default CreateGame;
