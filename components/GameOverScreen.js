import React from "react";
import Link from "next/link";
import { motion } from "motion/react";
import XpAward from "@/components/account/XpAward";

const ICONS = {
  President: { viewBox: "0 0 576 512", d: "M309 106c11.4-7 19-19.7 19-34c0-22.1-17.9-40-40-40s-40 17.9-40 40c0 14.4 7.6 27 19 34L209.7 220.6c-9.1 18.2-32.7 23.4-48.6 10.7L72 160c5-6.7 8-15 8-24c0-22.1-17.9-40-40-40S0 113.9 0 136s17.9 40 40 40c.2 0 .5 0 .7 0L86.4 427.4c5.5 30.4 32 52.6 63 52.6l277.2 0c30.9 0 57.4-22.1 63-52.6L535.3 176c.2 0 .5 0 .7 0c22.1 0 40-17.9 40-40s-17.9-40-40-40s-40 17.9-40 40c0 9 3 17.3 8 24l-89.1 71.3c-15.9 12.7-39.5 7.5-48.6-10.7L309 106z", className: "animate-bounce text-gold" },
  "Vice President": { viewBox: "0 0 512 512", d: "M4.1 38.2C1.4 34.2 0 29.4 0 24.6C0 11 11 0 24.6 0L133.9 0c11.2 0 21.7 5.9 27.4 15.5l68.5 114.1c-48.2 6.1-91.3 28.6-123.4 61.9L4.1 38.2zm503.7 0L405.6 191.5c-32.1-33.3-75.2-55.8-123.4-61.9L350.7 15.5C356.5 5.9 366.9 0 378.1 0L487.4 0C501 0 512 11 512 24.6c0 4.8-1.4 9.6-4.1 13.6zM80 336a176 176 0 1 1 352 0A176 176 0 1 1 80 336zm184.4-94.9c-3.4-7-13.3-7-16.8 0l-22.4 45.4c-1.4 2.8-4 4.7-7 5.1L168 298.9c-7.7 1.1-10.7 10.5-5.2 16l36.3 35.4c2.2 2.2 3.2 5.2 2.7 8.3l-8.6 49.9c-1.3 7.6 6.7 13.5 13.6 9.9l44.8-23.6c2.7-1.4 6-1.4 8.7 0l44.8 23.6c6.9 3.6 14.9-2.2 13.6-9.9l-8.6-49.9c-.5-3 .5-6.1 2.7-8.3l36.3-35.4c5.6-5.4 2.5-14.8-5.2-16l-50.1-7.3c-3-.4-5.7-2.4-7-5.1l-22.4-45.4z" },
  "Vice Scum": { viewBox: "0 0 512 512", d: "M256 512A256 256 0 1 0 256 0a256 256 0 1 0 0 512zM159.3 388.7c-2.6 8.4-11.6 13.2-20 10.5s-13.2-11.6-10.5-20C145.2 326.1 196.3 288 256 288s110.8 38.1 127.3 91.3c2.6 8.4-2.1 17.4-10.5 20s-17.4-2.1-20-10.5C340.5 349.4 302.1 320 256 320s-84.5 29.4-96.7 68.7zM144.4 208a32 32 0 1 1 64 0 32 32 0 1 1 -64 0zm192-32a32 32 0 1 1 0 64 32 32 0 1 1 0-64z" },
  Scum: { viewBox: "0 0 512 512", d: "M416 398.9c58.5-41.1 96-104.1 96-174.9C512 100.3 397.4 0 256 0S0 100.3 0 224c0 70.7 37.5 133.8 96 174.9c0 .4 0 .7 0 1.1l0 64c0 26.5 21.5 48 48 48l48 0 0-48c0-8.8 7.2-16 16-16s16 7.2 16 16l0 48 64 0 0-48c0-8.8 7.2-16 16-16s16 7.2 16 16l0 48 48 0c26.5 0 48-21.5 48-48l0-64c0-.4 0-.7 0-1.1zM96 256a64 64 0 1 1 128 0A64 64 0 1 1 96 256zm256-64a64 64 0 1 1 0 128 64 64 0 1 1 0-128z" },
};

const ROW_STYLE = {
  President: "bg-gold/40 py-4 px-3 rounded-xl shadow-xl",
  "Vice President": "bg-silver p-3 rounded-xl",
};

const TitleIcon = ({ title }) => {
  const icon = ICONS[title];
  if (!icon) return <div className="w-10 h-10" />;
  return (
    <svg
      className={`w-10 h-10 ${icon.className || ""}`}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={icon.viewBox}
      fill="currentColor"
      aria-label={title}
    >
      <path d={icon.d} />
    </svg>
  );
};

const POINTS = { President: 2, "Vice President": 1, Neutral: 0, "Vice Scum": -1, Scum: -2 };

const GameOverScreen = ({
  finishedPlayers,
  leaderboard,
  players,
  playAgainVotes,
  myPlayerId,
  round,
  onPlayAgain,
  award,
}) => {
  const iVoted = playAgainVotes.includes(myPlayerId);
  const waitingOn = players.filter(
    (p) => !p.isBot && p.connected && !playAgainVotes.includes(p.id)
  );

  const standings = Object.entries(leaderboard || {})
    .map(([id, entry]) => ({
      id,
      name: entry.name,
      results: entry.results,
      points: entry.results.reduce((n, t) => n + (POINTS[t] || 0), 0),
    }))
    .sort((a, b) => b.points - a.points);

  // Rows reveal from last place up, so the President lands last.
  const n = finishedPlayers.length;
  const rowDelay = (i) => 0.35 + (n - 1 - i) * 0.3;
  const presidentAt = rowDelay(0);
  const after = presidentAt + 0.5;

  return (
    <div className="relative flex flex-col items-center">
      <Confetti delay={presidentAt + 0.15} />

      <motion.p
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="text-xs font-semibold uppercase tracking-widest text-fg-subtle"
      >
        Round {round}
      </motion.p>
      <motion.h2
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 16, delay: 0.15 }}
        className="mb-1 text-3xl font-extrabold"
      >
        Results
      </motion.h2>
      <p className="mb-6 text-sm text-fg-muted">Titles carry into the next round.</p>

      <div className="w-full space-y-2.5">
        {finishedPlayers.map((player, i) => (
          <motion.div
            key={player.id}
            initial={{ opacity: 0, y: 40, scale: 0.85, rotateX: -40 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
            transition={{
              type: "spring",
              stiffness: player.title === "President" ? 260 : 380,
              damping: player.title === "President" ? 11 : 24,
              delay: rowDelay(i),
            }}
            style={{ transformPerspective: 600 }}
            className={`relative flex items-center gap-3 overflow-hidden text-fg ${
              ROW_STYLE[player.title] || "bg-surface-muted p-3 rounded-xl"
            } ${player.id === myPlayerId ? "ring-2 ring-primary" : ""}`}
          >
            {player.title === "President" && (
              <motion.span
                aria-hidden
                className="pointer-events-none absolute inset-y-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                initial={{ x: "-150%" }}
                animate={{ x: "400%" }}
                transition={{ duration: 1.1, delay: presidentAt + 0.3, repeat: Infinity, repeatDelay: 2.5 }}
              />
            )}
            <div className="flex-shrink-0">
              <TitleIcon title={player.title} />
            </div>
            <div className="min-w-0">
              <h3 className="truncate text-lg font-bold">
                {player.name}
                {player.id === myPlayerId && <span className="ml-1.5 text-xs font-medium text-primary-text">(you)</span>}
              </h3>
              <p className="text-sm text-fg-muted">{player.title}</p>
            </div>
            <span className="absolute right-3 top-0 text-6xl font-black opacity-15">{player.position}</span>
          </motion.div>
        ))}
      </div>

      <XpAward award={award} delay={after} />

      {round > 1 && standings.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: after }}
          className="mt-5 w-full rounded-xl border border-border p-4"
        >
          <h3 className="mb-2 text-sm font-semibold">Leaderboard · {round} rounds</h3>
          {standings.map((s) => (
            <div key={s.id} className="flex justify-between border-b py-1 text-sm last:border-none">
              <span>{s.name}</span>
              <span className="text-fg-subtle">
                {s.results.filter((t) => t === "President").length}× President · {s.points} pts
              </span>
            </div>
          ))}
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: after + 0.1 }}
        className="mt-6 flex w-full gap-3"
      >
        <button
          onClick={onPlayAgain}
          disabled={iVoted}
          className="flex-1 rounded-xl bg-primary px-6 py-3 font-semibold text-primary-fg shadow-lg shadow-primary/25 transition hover:bg-primary-hover disabled:opacity-60 disabled:shadow-none"
        >
          {iVoted ? "Ready!" : "Play again"}
        </button>
        <Link
          href="/"
          className="flex-1 rounded-xl px-6 py-3 text-center font-semibold text-primary-text outline outline-2 outline-primary-text transition hover:bg-primary-soft"
        >
          Exit
        </Link>
      </motion.div>
      {iVoted && waitingOn.length > 0 && (
        <p className="mt-4 text-sm text-fg-muted">Waiting for {waitingOn.map((p) => p.name).join(", ")}…</p>
      )}
    </div>
  );
};

const CONFETTI_COLORS = ["--gold", "--primary", "--card-red", "--success"];

// A one-off burst from the top of the panel when the President is revealed.
const Confetti = ({ delay }) => {
  const [pieces] = React.useState(() =>
    Array.from({ length: 36 }, (_, i) => ({
      x: (Math.random() - 0.5) * 420,
      y: 180 + Math.random() * 320,
      rotate: (Math.random() - 0.5) * 720,
      size: 5 + Math.random() * 6,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      round: Math.random() > 0.5,
      d: 1.4 + Math.random() * 0.8,
    }))
  );
  return (
    <div aria-hidden className="pointer-events-none absolute left-1/2 top-16 z-10">
      {pieces.map((p, i) => (
        <motion.span
          key={i}
          className={`absolute block ${p.round ? "rounded-full" : "rounded-sm"}`}
          style={{ width: p.size, height: p.size * (p.round ? 1 : 1.6), background: `rgb(var(${p.color}))` }}
          initial={{ x: 0, y: 0, opacity: 0, rotate: 0 }}
          animate={{ x: p.x, y: [0, -80 - Math.random() * 60, p.y], opacity: [0, 1, 1, 0], rotate: p.rotate }}
          transition={{ duration: p.d, delay, ease: "easeOut", times: [0, 0.3, 1] }}
        />
      ))}
    </div>
  );
};

export default GameOverScreen;
