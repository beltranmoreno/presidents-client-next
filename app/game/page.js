"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import socket from "@/utils/socket";
import { cardKey, isTwoOfHearts, rankValue } from "@/utils/rules";
import Card from "@/components/cards/Card";
import Player from "@/components/players/Player";
import CopyButton from "@/components/buttons/CopyButton";
import GameOverScreen from "@/components/GameOverScreen";
import NavBar from "@/components/nav/NavBar";
import SetSize from "@/components/cards/SetSize";
import ShareGame from "@/components/share/ShareGame";
import TurnTimer from "@/components/timer/TurnTimer";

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
  const [copied, setCopied] = useState(false);
  const [connection, setConnection] = useState({ conStatus: "connecting", message: "Connecting..." });
  const toastId = useRef(0);

  const pushToast = useCallback((message) => {
    const id = ++toastId.current;
    setToasts((t) => [...t.slice(-3), { id, message }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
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
          alert(res.error);
          router.push("/");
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
      setGameState(state);
      // Drop selections for cards no longer in hand.
      const inHand = new Set(state.myHand.map(cardKey));
      setSelected((sel) => sel.filter((k) => inHand.has(k)));
    };
    const onEvent = (event) => {
      if (event.message) pushToast(event.message);
      if (event.type === "skip") {
        setSkippedId(event.playerId);
        setTimeout(() => setSkippedId((id) => (id === event.playerId ? null : id)), 2500);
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

    if (socket.connected) onConnect();
    else socket.connect();

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("connect_error", onConnectError);
      socket.off("gameState", onState);
      socket.off("gameEvent", onEvent);
    };
  }, [router, pushToast]);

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

  if (!gameState) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
        <p>{connection.conStatus === "error" ? connection.message : "Loading game..."}</p>
      </div>
    );
  }

  const { myPlayerId } = gameState;

  if (!gameState.gameStarted) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 space-y-4 px-6">
        <div className="max-w-4xl w-full flex flex-col justify-start items-center my-2 mx-2">
          <h2 className="text-2xl font-semibold text-center mb-6">Waiting for players to join...</h2>
          <CopyButton copied={copied} onClick={handleCopyGameCode} text={gameCode} />
          <div className="w-full bg-gray-300 h-0.5 my-4"></div>
          <p>
            Players Connected: {gameState.numPlayersConnected} / {gameState.numPlayersExpected}
          </p>
          <div className="mt-4 grid grid-cols-2 w-full gap-4">
            {gameState.players.map((p) => (
              <Player key={p.id} player={p} iAmPlayer={p.id === myPlayerId} />
            ))}
          </div>
          <ShareGame link={shareLink} />
        </div>
      </div>
    );
  }

  if (gameState.phase === "round_over") {
    return (
      <div className="my-8 mx-4">
        <GameOverScreen
          finishedPlayers={gameState.finishedPlayers}
          leaderboard={gameState.leaderboard}
          players={gameState.players}
          playAgainVotes={gameState.playAgainVotes}
          myPlayerId={myPlayerId}
          round={gameState.round}
          onPlayAgain={playAgain}
        />
      </div>
    );
  }

  const myTurn = gameState.currentPlayerId === myPlayerId;
  const exchanging = gameState.phase === "exchange";
  const pending = gameState.pendingExchange;
  const me = gameState.players.find((p) => p.id === myPlayerId);
  const myExchange = gameState.exchanges.find(
    (e) => e.from.id === myPlayerId || e.to.id === myPlayerId
  );
  const label = (cards) =>
    Array.isArray(cards) ? cards.map((c) => `${RANK_LABEL[c.rank] || c.rank}${{ Hearts: "♥", Diamonds: "♦", Clubs: "♣", Spades: "♠" }[c.suit]}`).join(" ") : "";

  return (
    <>
      <NavBar
        copyButton={{ copied, onClick: handleCopyGameCode, text: gameCode }}
        connectionStatus={connection}
      />
      <div className="flex items-start justify-center min-h-screen bg-gray-100">
        <div className="max-w-4xl w-full flex flex-col justify-start items-center my-2 mx-2">
          <div className="mb-4 w-full">
            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-nowrap sm:space-x-4">
              {gameState.players.map((p) => (
                <Player
                  key={p.id}
                  player={p}
                  currentPlayer={gameState.currentPlayerId === p.id}
                  iAmPlayer={myPlayerId === p.id}
                  skipped={skippedId === p.id}
                  gameStarted
                />
              ))}
            </div>
          </div>

          {myExchange && (
            <div className="w-full mb-2 px-4 py-2 bg-blue-50 text-blue-900 rounded text-sm">
              {myExchange.to.id === myPlayerId
                ? `${myExchange.from.name} (${myExchange.from.title}) gave you ${label(myExchange.given)}` +
                  (myExchange.returned ? `; you gave back ${label(myExchange.returned)}.` : ".")
                : `You gave ${label(myExchange.given)} to ${myExchange.to.name} (${myExchange.to.title})` +
                  (myExchange.returned
                    ? ` and received ${label(myExchange.returned)}.`
                    : `. Waiting for them to choose ${myExchange.count} card${myExchange.count > 1 ? "s" : ""} for you.`)}
            </div>
          )}

          <div className="w-full sm:grid sm:grid-cols-2 sm:gap-4 my-4 mx-4 border rounded-lg">
            <div className="my-8 flex flex-col items-center">
              {gameState.lastPlayedCards.length > 0 ? (
                <>
                  <div className="flex flex-wrap justify-center">
                    {gameState.lastPlayedCards.map((card) => (
                      <Card key={cardKey(card)} rank={card.rank} suit={card.suit} selected={false} onClick={() => {}} />
                    ))}
                  </div>
                  <p className="text-sm text-gray-600">played by {gameState.lastPlayedBy?.name}</p>
                </>
              ) : (
                <div className="flex justify-center items-center h-28 border rounded-lg m-1 bg-white px-4">
                  <p>
                    {exchanging
                      ? "Card exchange in progress..."
                      : `New trick: ${gameState.currentPlayer?.name} leads.`}
                  </p>
                </div>
              )}
            </div>
            <div className="my-8 flex justify-center space-x-2">
              <SetSize setSize={gameState.cardsToPlay || "–"} />
              <TurnTimer deadline={gameState.turnDeadline} isPlayerTurn={myTurn} />
            </div>
          </div>

          {/* Player's hand */}
          <div className="my-4 flex justify-center w-full md:justify-start">
            {gameState.myHand.length > 0 ? (
              <div className="flex flex-wrap md:-space-x-10 justify-center md:justify-start">
                {gameState.myHand.map((card, index) => {
                  const key = cardKey(card);
                  return (
                    <div key={key} className={`relative ${index % 6 === 0 ? "" : "-ml-8"} md:m-0`}>
                      <Card
                        rank={card.rank}
                        suit={card.suit}
                        selected={selected.includes(key)}
                        onClick={() => toggleCard(key)}
                      />
                    </div>
                  );
                })}
              </div>
            ) : (
              <h3 className="text-lg font-semibold">
                You&apos;re out{me?.finished ? `: ${me.finished.title}` : ""}! Waiting for the round to finish.
              </h3>
            )}
          </div>

          {/* Event toasts */}
          <div className="fixed top-2 right-2 space-y-2 z-10">
            {toasts.map((t) => (
              <div key={t.id} className="px-4 py-2 bg-yellow-200 text-yellow-800 rounded shadow">
                {t.message}
              </div>
            ))}
          </div>

          {playError ? (
            <div className="mb-4 px-4 sm:h-12 flex items-center bg-red-200 text-red-800 rounded">
              <p>{playError}</p>
            </div>
          ) : (
            <div className="mb-4 sm:h-12"></div>
          )}

          {exchanging ? (
            pending ? (
              <div className="flex flex-col items-center mb-4">
                <p className="mb-3 text-sm text-gray-600 text-center px-4">
                  Choose {pending.count} card{pending.count > 1 ? "s" : ""} to give to {pending.to.name} ({pending.to.title}).
                </p>
                <button
                  onClick={giveExchangeCards}
                  disabled={selected.length !== pending.count}
                  className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition disabled:opacity-50"
                >
                  Give {pending.count === 1 ? "Card" : "Cards"}
                </button>
              </div>
            ) : (
              <p className="mb-4 text-lg px-6 py-3 text-center">
                Waiting for{" "}
                <span className="font-semibold">
                  {gameState.exchanges.filter((e) => e.returned === null).map((e) => e.to.name).join(" and ")}
                </span>{" "}
                to choose cards for the exchange.
              </p>
            )
          ) : myTurn ? (
            <div className="flex flex-col items-center mb-4">
              <p className="mb-3 text-sm text-gray-600 text-center px-4">{describeRequirement(gameState)}</p>
              <div className="flex space-x-4">
                <button
                  onClick={playSelectedCards}
                  disabled={selected.length === 0}
                  className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition disabled:opacity-50"
                >
                  {selected.length > 1 ? "Play Cards" : "Play Card"}
                </button>
                <button
                  onClick={passTurn}
                  disabled={gameState.isLeading}
                  title={gameState.isLeading ? "The leader must play" : undefined}
                  className="px-6 py-3 text-blue-600 rounded-lg hover:bg-blue-100 transition outline outline-blue-600 outline-2 disabled:opacity-40"
                >
                  Pass
                </button>
              </div>
            </div>
          ) : (
            <p className="mb-4 text-lg px-6 py-3">
              Waiting for <span className="font-semibold">{gameState.currentPlayer?.name}</span> to make a move.
            </p>
          )}

          {connection.conStatus === "error" && <p className="text-red-600">{connection.message}</p>}
        </div>
      </div>
    </>
  );
};

export default Game;
