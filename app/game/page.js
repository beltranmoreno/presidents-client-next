"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import socket from "@/utils/socket";
import { cardKey, isTwoOfHearts, rankValue } from "@/utils/rules";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import Card from "@/components/cards/Card";
import Table from "@/components/table/Table";
import Hand from "@/components/hand/Hand";
import GameOverScreen from "@/components/GameOverScreen";
import GameToast, { TOAST_MS } from "@/components/GameToast";
import EmotePicker from "@/components/account/EmotePicker";
import { matchLabel } from "@/utils/rules";
import { Trophy } from "lucide-react";
import NavBar from "@/components/nav/NavBar";
import Lobby from "@/components/game/Lobby";
import StartTransition from "@/components/game/StartTransition";
import GameGoneModal from "@/components/game/GameGoneModal";
import LeaveGameModal from "@/components/game/LeaveGameModal";
import { useAccount } from "@/components/account/AccountProvider";

const RANK_LABEL = { Ace: "A", King: "K", Queen: "Q", Jack: "J" };

function describeRequirement(state) {
  if (state.isLeading) return "You're leading: play any single, pair, triple or four of a kind.";
  const last = state.lastPlayedCards[0];
  const n = state.cardsToPlay;
  const what = n === 1 ? "a card" : `${n} cards`;
  const rank = RANK_LABEL[last.rank] || last.rank;
  const cmp = state.options.matchSkips ? `${rank} or higher (matching ${rank} skips the next player)` : `higher than ${rank}`;
  const wild = state.options.twoOfHeartsClears ? " The 2♥ alone beats anything." : "";
  return `Play ${what} ranked ${cmp}, or pass.${wild}`;
}

// Mirrors the server's validation so obviously illegal plays are caught early.
function localCheck(state, cards) {
  if (cards.length === 0) return "Select at least one card to play.";
  if (state.options.twoOfHeartsClears && cards.length === 1 && isTwoOfHearts(cards[0])) return null;
  if (!cards.every((c) => c.rank === cards[0].rank)) return "All cards played must have the same rank.";
  if (state.isLeading) return null;
  if (cards.length !== state.cardsToPlay) {
    return `You must play ${state.cardsToPlay} card${state.cardsToPlay > 1 ? "s" : ""}.`;
  }
  const diff = rankValue(cards[0].rank) - rankValue(state.lastPlayedCards[0].rank);
  if (state.options.matchSkips ? diff < 0 : diff <= 0) {
    return state.options.matchSkips ? "You must play the same or a higher rank." : "You must play a higher rank.";
  }
  return null;
}

const Game = () => {
  const router = useRouter();
  const [gameCode, setGameCode] = useState(null);
  const [gameState, setGameState] = useState(null);
  const [selected, setSelected] = useState([]); // card keys
  const [playError, setPlayError] = useState("");
  const [toasts, setToasts] = useState([]);
  const [skippedId, setSkippedId] = useState(null);
  const [clearBurst, setClearBurst] = useState(null);
  const [emotes, setEmotes] = useState({}); // playerId -> { id, key } while showing
  // End of round: "landed" (final play on the table) → "thrown" (leftover cards
  // thrown in) → "results" (rankings overlay). "none" while playing.
  const [endStage, setEndStage] = useState("none");
  const prevPhase = useRef(null);
  const phaseRef = useRef(null);
  const [copied, setCopied] = useState(false);
  const [connection, setConnection] = useState({ conStatus: "connecting", message: "Connecting..." });
  const [lostGame, setLostGame] = useState(null); // why we couldn't rejoin, if we couldn't
  const toastId = useRef(0);

  const pushToast = useCallback((message, type) => {
    const id = ++toastId.current;
    setToasts((t) => [...t.slice(-3), { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), TOAST_MS);
  }, []);

  useEffect(() => {
    const code = sessionStorage.getItem("gameCode");
    const playerId = sessionStorage.getItem("playerId");
    if (!code || !playerId) {
      router.push("/");
      return;
    }
    setGameCode(code);

    const rejoin = () => {
      socket.emit("rejoinGame", { gameCode: code, playerId }, (res) => {
        if (res?.error) {
          sessionStorage.removeItem("gameCode");
          sessionStorage.removeItem("playerId");
          setLostGame(res.error);
        }
      });
    };

    const onConnect = () => {
      setConnection({ conStatus: "connected", message: "Connected" });
      rejoin();
    };
    const onDisconnect = () => setConnection({ conStatus: "error", message: "Disconnected, reconnecting..." });
    const onConnectError = (err) => setConnection({ conStatus: "error", message: err.message });
    const onState = (state) => {
      phaseRef.current = state.phase;
      setGameState(state);
      // Drop selections for cards no longer in hand.
      const inHand = new Set(state.myHand.map(cardKey));
      setSelected((sel) => sel.filter((k) => inHand.has(k)));
    };
    const onEvent = (event) => {
      // "The round is over!" is already obvious on screen.
      if (event.message && event.type !== "round_end") pushToast(event.message, event.type);
      if (event.type === "skip") {
        setSkippedId(event.playerId);
        setTimeout(() => setSkippedId((id) => (id === event.playerId ? null : id)), 2500);
      }
      // A 2♥ that ends the round already sits on the pile; no extra burst.
      if (event.type === "clear" && phaseRef.current !== "round_over") {
        setClearBurst({ id: Date.now(), playerId: event.playerId, cards: event.cards });
      }
      if (event.type === "round_start") {
        setSelected([]);
        setPlayError("");
      }
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("connect_error", onConnectError);
    socket.on("gameState", onState);
    socket.on("gameEvent", onEvent);
    const onEmote = ({ playerId, id }) => {
      const key = `${playerId}-${Date.now()}`;
      setEmotes((m) => ({ ...m, [playerId]: { id, key } }));
      setTimeout(() => setEmotes((m) => (m[playerId]?.key === key ? { ...m, [playerId]: undefined } : m)), 2600);
    };
    socket.on("emote", onEmote);

    if (socket.connected) onConnect();
    else socket.connect();

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("connect_error", onConnectError);
      socket.off("gameState", onState);
      socket.off("gameEvent", onEvent);
      socket.off("emote", onEmote);
    };
  }, [router, pushToast]);

  // Nudge the player when their turn comes up: tab title + a short buzz on phones.
  const meNow = gameState?.players.find((p) => p.id === gameState.myPlayerId);
  // Back after leaving: a bot plays my hand until the next round.
  const botPlaysForMe = !!meNow?.standIn;
  const isMyTurn =
    !!gameState && !botPlaysForMe && gameState.currentPlayerId === gameState.myPlayerId && gameState.phase !== "exchange";

  // What leaving would cost right now (the confirm dialog and the tab-close warning).
  const midRound = !!gameState && ["playing", "exchange"].includes(gameState.phase) && !meNow?.finished && !botPlaysForMe;
  const matchOpen = !!gameState?.match && !gameState.match.over && gameState.phase !== "waiting" && !botPlaysForMe;
  const [leaveOpen, setLeaveOpen] = useState(false);
  useEffect(() => {
    if (!midRound && !matchOpen) return;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = ""; // the browser shows its own "Leave site?" message
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [midRound, matchOpen]);

  // Leave for good: free the seat (before the game starts) or hand it to a bot.
  const leaveGame = useCallback(() => {
    const done = () => {
      sessionStorage.removeItem("gameCode");
      sessionStorage.removeItem("playerId");
      router.push("/");
    };
    if (!socket.connected) return done();
    socket.timeout(3000).emit("leaveGame", {}, done);
  }, [router]);
  useEffect(() => {
    if (!isMyTurn) return;
    navigator.vibrate?.(40);
    const prev = document.title;
    document.title = "Your turn · Presidents";
    return () => {
      document.title = prev;
    };
  }, [isMyTurn]);

  const phase = gameState?.phase;
  // XP from this round (arrives just after it ends); forgotten when the next round starts.
  const { award, clearAward, cosmetics, progress } = useAccount() || {};
  useEffect(() => {
    if (phase && phase !== "round_over") clearAward?.();
  }, [phase, clearAward]);
  // "Everyone's here": from when the table fills until just after the first deal.
  const startsIn = gameState?.startsIn ?? null;
  const started = !!gameState?.gameStarted;
  const [startDeadline, setStartDeadline] = useState(null);
  const [startShown, setStartShown] = useState(false);
  useEffect(() => {
    if (startsIn == null) return;
    setStartDeadline((d) => d ?? Date.now() + startsIn);
    setStartShown(true);
  }, [startsIn]);
  useEffect(() => {
    if (!started || !startShown) return;
    const t = setTimeout(() => setStartShown(false), 500);
    return () => clearTimeout(t);
  }, [started, startShown]);

  const hasLeftovers = (gameState?.revealedHands?.length ?? 0) > 0;
  useEffect(() => {
    const was = prevPhase.current;
    prevPhase.current = phase;
    if (phase !== "round_over") {
      setEndStage("none");
      return;
    }
    // Joined (or reloaded) after the round ended: go straight to the results.
    if (was !== "playing") {
      setEndStage("results");
      return;
    }
    setEndStage("landed");
    const timers = [];
    if (hasLeftovers) timers.push(setTimeout(() => setEndStage("thrown"), 1100));
    timers.push(setTimeout(() => setEndStage("results"), hasLeftovers ? 2900 : 1800));
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const toggleCard = (key) => {
    setPlayError("");
    setSelected((sel) => (sel.includes(key) ? sel.filter((k) => k !== key) : [...sel, key]));
  };

  const playSelectedCards = () => {
    const cards = gameState.myHand.filter((c) => selected.includes(cardKey(c)));
    const problem = localCheck(gameState, cards);
    if (problem) {
      setPlayError(problem);
      return;
    }
    socket.emit("playCard", { cards }, (res) => {
      if (res?.error) setPlayError(res.error);
      else {
        setPlayError("");
        setSelected([]);
      }
    });
  };

  const giveExchangeCards = () => {
    const cards = gameState.myHand.filter((c) => selected.includes(cardKey(c)));
    const need = gameState.pendingExchange.count;
    if (cards.length !== need) {
      setPlayError(`Choose exactly ${need} card${need > 1 ? "s" : ""} to give.`);
      return;
    }
    socket.emit("exchangeCards", { cards }, (res) => {
      if (res?.error) setPlayError(res.error);
      else {
        setPlayError("");
        setSelected([]);
      }
    });
  };

  const passTurn = () => {
    socket.emit("passTurn", {}, (res) => {
      if (res?.error) setPlayError(res.error);
      else {
        setPlayError("");
        setSelected([]);
      }
    });
  };

  const playAgain = () => {
    socket.emit("playAgain", {}, (res) => {
      if (res?.error) setPlayError(res.error);
    });
  };

  const handleCopyGameCode = () => {
    navigator.clipboard?.writeText(gameCode).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const shareLink = gameCode && typeof window !== "undefined"
    ? `${window.location.origin}/join?gameCode=${encodeURIComponent(gameCode)}`
    : "";

  if (!gameState || lostGame) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-bg text-fg-muted">
        {!lostGame && <p>{connection.conStatus === "error" ? connection.message : "Loading game..."}</p>}
        {lostGame && <GameGoneModal message={lostGame} />}
      </div>
    );
  }

  const { myPlayerId } = gameState;

  // Kept at the same place in both screens below, so it carries on over the switch.
  const startOverlay = (
    <AnimatePresence>
      {startShown && startDeadline && (
        <StartTransition
          key="start"
          players={gameState.players}
          myPlayerId={gameState.myPlayerId}
          deadline={startDeadline}
          felt={cosmetics?.felt}
          cardBack={cosmetics?.cardBack}
        />
      )}
    </AnimatePresence>
  );

  if (!gameState.gameStarted) {
    return (
      <>
        <Lobby
          gameState={gameState}
          gameCode={gameCode}
          copied={copied}
          onCopyCode={handleCopyGameCode}
          shareLink={shareLink}
          onLeave={leaveGame}
        />
        {startOverlay}
      </>
    );
  }

  const myTurn = gameState.currentPlayerId === myPlayerId && !botPlaysForMe;
  const exchanging = gameState.phase === "exchange";
  const pending = gameState.pendingExchange;
  const me = gameState.players.find((p) => p.id === myPlayerId);
  const myExchange = gameState.exchanges.find(
    (e) => e.from.id === myPlayerId || e.to.id === myPlayerId
  );
  const label = (cards) =>
    Array.isArray(cards) ? cards.map((c) => `${RANK_LABEL[c.rank] || c.rank}${{ Hearts: "♥", Diamonds: "♦", Clubs: "♣", Spades: "♠" }[c.suit]}`).join(" ") : "";
  const roundOver = gameState.phase === "round_over";
  const handActive = !roundOver && !botPlaysForMe && ((myTurn && !exchanging) || (exchanging && pending));
  // My leftover cards leave my hand when they're thrown onto the table.
  const handCards = roundOver && endStage !== "landed" ? [] : gameState.myHand;

  const waitingText = botPlaysForMe && !roundOver ? (
    <>
      <span className="font-semibold text-fg">A bot is playing your hand this round.</span> You take your seat back
      next round.
    </>
  ) : roundOver ? (
    <>
      <span className="font-semibold text-fg">Round over!</span>{" "}
      {endStage === "results" ? "" : (
        <button onClick={() => setEndStage("results")} className="ml-1 text-primary-text underline-offset-2 hover:underline">
          Show results
        </button>
      )}
    </>
  ) : exchanging ? (
    <>
      Waiting for{" "}
      <span className="font-semibold text-fg">
        {gameState.exchanges.filter((e) => e.returned === null).map((e) => e.to.name).join(" and ")}
      </span>{" "}
      to choose cards.
    </>
  ) : me?.finished ? (
    <>
      You&apos;re out: <span className="font-semibold text-fg">{me.finished.title}</span>! Waiting for the round to finish.
    </>
  ) : (
    <>
      Waiting for <span className="font-semibold text-fg">{gameState.currentPlayer?.name}</span>…
    </>
  );

  return (
    <>
    <MotionConfig reducedMotion="user">
      {/* One screen tall: bar, table (fills what's left), then the hand dock. */}
      <div className="flex h-[100dvh] flex-col overflow-hidden bg-bg">
        <NavBar
          copyButton={{ copied, onClick: handleCopyGameCode, text: gameCode }}
          connectionStatus={connection}
          onLeave={() => setLeaveOpen(true)}
        />
        <LeaveGameModal
          open={leaveOpen}
          midRound={midRound}
          matchOpen={matchOpen}
          onStay={() => setLeaveOpen(false)}
          onLeave={leaveGame}
        />

        <div className="relative mx-auto w-full max-w-4xl min-h-0 flex-1">
          <AnimatePresence>
            {myExchange && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute inset-x-3 top-2 z-20 rounded-lg bg-primary-soft px-3 py-2 text-center text-xs text-primary-soft-fg shadow sm:text-sm"
              >
                {myExchange.to.id === myPlayerId
                  ? `${myExchange.from.name} (${myExchange.from.title}) gave you ${label(myExchange.given)}` +
                    (myExchange.returned ? `; you gave back ${label(myExchange.returned)}.` : ".")
                  : `You gave ${label(myExchange.given)} to ${myExchange.to.name} (${myExchange.to.title})` +
                    (myExchange.returned
                      ? ` and received ${label(myExchange.returned)}.`
                      : `. Waiting for them to choose ${myExchange.count} card${myExchange.count > 1 ? "s" : ""} for you.`)}
              </motion.div>
            )}
          </AnimatePresence>

          <Table
            gameState={gameState}
            myPlayerId={myPlayerId}
            skippedId={skippedId}
            clearBurst={clearBurst}
            myTurn={myTurn}
            thrown={endStage === "thrown" || endStage === "results"}
            felt={cosmetics?.felt}
            emotes={emotes}
          />

          {/* Match progress */}
          {gameState.match && (
            <div className="pointer-events-none absolute left-2 top-2 z-10 flex items-center gap-1.5 rounded-full border border-border bg-surface/90 px-2.5 py-1 text-xs font-medium text-fg-muted shadow-sm backdrop-blur">
              <Trophy size={13} className="text-gold" />
              {gameState.match.type === "rounds"
                ? `Round ${Math.min(gameState.round, gameState.match.target)} of ${gameState.match.target}`
                : matchLabel(gameState.match)}
              {gameState.match.standings[0] && gameState.match.standings[0].points > 0 && (
                <span className="text-fg-subtle">
                  · {gameState.match.standings[0].name} {gameState.match.standings[0].points}
                </span>
              )}
            </div>
          )}

          {/* Emotes */}
          <EmotePicker
            level={progress?.level || 1}
            onSend={(id) => socket.emit("emote", { id }, (res) => res?.error && setPlayError(res.error))}
            className="absolute bottom-2 right-2 z-20"
          />

          {/* Errors float over the bottom of the table so nothing shifts. */}
          <div className="pointer-events-none absolute inset-x-0 bottom-1 z-20 flex justify-center px-4">
            <AnimatePresence>
              {playError && (
                <motion.div
                  key={playError}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0, x: [0, -8, 8, -5, 5, 0] }}
                  exit={{ opacity: 0, y: 10 }}
                  transition={{ duration: 0.4 }}
                  className="rounded-lg bg-danger-soft px-4 py-2 text-sm text-danger-soft-fg shadow-lg"
                >
                  {playError}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Hand dock */}
        <div className="relative mx-auto w-full max-w-4xl shrink-0 px-2 pb-[max(env(safe-area-inset-bottom),0.75rem)] sm:px-4">
          <AnimatePresence>
            {handActive && (
              <motion.div
                key="glow"
                className="pointer-events-none absolute inset-x-1 inset-y-0 rounded-t-3xl border-2 border-b-0 border-primary/60 bg-primary/5 sm:inset-x-2"
                initial={{ opacity: 0 }}
                animate={{ opacity: [0.5, 1, 0.5] }}
                exit={{ opacity: 0 }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              />
            )}
          </AnimatePresence>

          {/* Status */}
          <div className="relative flex min-h-9 flex-col items-center justify-center gap-0.5 pt-2 text-center">
            <AnimatePresence mode="wait" initial={false}>
              {handActive ? (
                <motion.div
                  key="mine"
                  initial={{ opacity: 0, y: 12, scale: 0.8 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.9 }}
                  transition={{ type: "spring", stiffness: 500, damping: 24 }}
                  className="flex flex-col items-center gap-0.5"
                >
                  <span className="rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-fg shadow-lg shadow-primary/30 sm:text-sm">
                    {exchanging ? "Choose cards to give" : "Your turn"}
                  </span>
                  <span className="px-2 text-xs text-fg-muted">
                    {exchanging
                      ? `Pick ${pending.count} card${pending.count > 1 ? "s" : ""} for ${pending.to.name} (${pending.to.title}).`
                      : describeRequirement(gameState)}
                  </span>
                </motion.div>
              ) : (
                <motion.p
                  key={`wait-${gameState.currentPlayerId}-${exchanging}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="text-sm text-fg-muted"
                >
                  {waitingText}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          {/* Cards */}
          <div className="relative">
            {gameState.myHand.length > 0 ? (
              <Hand cards={handCards} selected={selected} onToggle={toggleCard} round={gameState.round} />
            ) : (
              <div className="flex h-24 items-center justify-center text-fg-muted sm:h-28">No cards left.</div>
            )}
          </div>

          {/* Actions (height reserved so the hand doesn't jump) */}
          <div className="relative flex h-14 items-center justify-center gap-3">
            <AnimatePresence mode="wait" initial={false}>
              {exchanging && pending ? (
                <motion.button
                  key="give"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 16 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={giveExchangeCards}
                  disabled={selected.length !== pending.count}
                  className="rounded-xl bg-primary px-6 py-2.5 font-semibold text-primary-fg transition-colors hover:bg-primary-hover disabled:opacity-50"
                >
                  Give {pending.count === 1 ? "card" : "cards"}
                </motion.button>
              ) : !exchanging && myTurn ? (
                <motion.div
                  key="turn"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 16 }}
                  transition={{ type: "spring", stiffness: 400, damping: 28 }}
                  className="flex gap-3"
                >
                  <motion.button
                    whileTap={{ scale: 0.94 }}
                    onClick={playSelectedCards}
                    disabled={selected.length === 0}
                    className="min-w-32 rounded-xl bg-primary px-6 py-2.5 font-semibold text-primary-fg shadow-lg shadow-primary/25 transition-colors hover:bg-primary-hover disabled:opacity-50 disabled:shadow-none"
                  >
                    {selected.length > 1 ? `Play ${selected.length} cards` : "Play card"}
                  </motion.button>
                  <motion.button
                    whileTap={{ scale: 0.94 }}
                    onClick={passTurn}
                    disabled={gameState.isLeading}
                    title={gameState.isLeading ? "The leader must play" : undefined}
                    className="rounded-xl px-6 py-2.5 font-semibold text-primary-text outline outline-2 outline-primary-text transition-colors hover:bg-primary-soft disabled:opacity-40"
                  >
                    Pass
                  </motion.button>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </div>

        {/* Event toasts */}
        <div className="pointer-events-none fixed right-2 top-14 z-30 w-80 max-w-[calc(100vw-1rem)] space-y-2">
          <AnimatePresence initial={false}>
            {toasts.map((t) => (
              <GameToast key={t.id} toast={t} />
            ))}
          </AnimatePresence>
        </div>

        {/* Results slide up over the table */}
        <AnimatePresence>
          {roundOver && endStage === "results" && (
            <motion.div
              key="results"
              className="fixed inset-0 z-40 flex items-center justify-center overflow-y-auto bg-bg/60 p-4 backdrop-blur-md"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.3 } }}
            >
              <motion.div
                className="my-auto w-full max-w-md rounded-3xl border border-border bg-surface p-6 shadow-2xl"
                initial={{ y: 80, scale: 0.9, opacity: 0 }}
                animate={{ y: 0, scale: 1, opacity: 1 }}
                exit={{ y: 40, scale: 0.95, opacity: 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 24 }}
              >
                <GameOverScreen
                  finishedPlayers={gameState.finishedPlayers}
                  leaderboard={gameState.leaderboard}
                  players={gameState.players}
                  playAgainVotes={gameState.playAgainVotes}
                  myPlayerId={myPlayerId}
                  round={gameState.round}
                  onPlayAgain={playAgain}
                  award={award}
                  match={gameState.match}
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {connection.conStatus === "error" && (
          <p className="fixed inset-x-0 top-12 z-30 bg-danger-soft py-1 text-center text-xs text-danger-soft-fg">
            {connection.message}
          </p>
        )}
      </div>
    </MotionConfig>
    {startOverlay}
    </>
  );
};

export default Game;
