"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Card from "@/components/cards/Card";
import Seat from "@/components/players/Seat";
import TurnTimer from "@/components/timer/TurnTimer";
import { cardKey } from "@/utils/rules";
import { feltStyle } from "@/utils/cosmetics";

const CENTER = { x: 50, y: 50 };
const RADIUS = { x: 46, y: 46 };

// Opponents fan around the top of the table in turn order (left → top → right);
// you sit at the bottom.
function seatPosition(index, count) {
  const spread = count <= 2 ? 140 : 220;
  const deg = 270 - spread / 2 + ((index + 0.5) * spread) / count;
  const rad = (deg * Math.PI) / 180;
  return {
    left: `${CENTER.x + RADIUS.x * Math.cos(rad)}%`,
    top: `${CENTER.y + RADIUS.y * Math.sin(rad)}%`,
  };
}

const MY_POSITION = { left: `${CENTER.x}%`, top: `${CENTER.y + RADIUS.y}%` };

let playSeq = 0;
const jitter = () => Math.round((Math.random() - 0.5) * 16);

// felt: the viewer's table colour; emotes: { playerId: { emoji, key } } showing now.
const Table = ({ gameState, myPlayerId, skippedId, clearBurst, myTurn, thrown = false, felt, emotes = {} }) => {
  const seatRefs = useRef({});
  const pileRef = useRef(null);
  const [pile, setPile] = useState([]); // plays in the current trick, oldest first
  const lastSig = useRef("");

  const { players, lastPlayedCards, lastPlayedBy, currentPlayerId } = gameState;

  // Rotate so seats run in turn order starting after me.
  const myIndex = players.findIndex((p) => p.id === myPlayerId);
  const ordered = myIndex < 0 ? players : [...players.slice(myIndex + 1), ...players.slice(0, myIndex)];
  const opponents = ordered.filter((p) => p.id !== myPlayerId);
  const me = players.find((p) => p.id === myPlayerId);

  // Offset from the center of the pile to a player's seat.
  const originOf = (playerId) => {
    const seat = seatRefs.current[playerId];
    const center = pileRef.current;
    if (!seat || !center) return { x: 0, y: -40 };
    const a = seat.getBoundingClientRect();
    const b = center.getBoundingClientRect();
    return {
      x: a.left + a.width / 2 - (b.left + b.width / 2),
      y: a.top + a.height / 2 - (b.top + b.height / 2),
    };
  };

  const sig = lastPlayedCards.map(cardKey).join(",") + "@" + (lastPlayedBy?.id || "");
  useLayoutEffect(() => {
    if (sig === lastSig.current) return;
    lastSig.current = sig;
    if (lastPlayedCards.length === 0) {
      setPile([]);
      return;
    }
    const play = {
      id: ++playSeq,
      cards: lastPlayedCards,
      byId: lastPlayedBy?.id,
      origin: originOf(lastPlayedBy?.id),
      rotate: jitter(),
      dx: jitter(),
    };
    setPile((p) => [...p.slice(-2), play]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig]);

  // Round over: whoever still holds cards throws them onto the pile, one hand after another.
  const revealed = gameState.revealedHands || [];
  const revealSig = thrown ? revealed.map((r) => r.id).join(",") : "";
  useEffect(() => {
    if (!revealSig) return;
    setPile((p) => [
      ...p.slice(-2),
      ...revealed.map((r, i) => ({
        id: ++playSeq,
        cards: r.cards,
        byId: r.id,
        origin: originOf(r.id),
        rotate: jitter(),
        dx: jitter(),
        delay: i * 0.2,
      })),
    ]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [revealSig]);

  // A clear (2♥, or going out with that house rule) empties the pile before the
  // cards are ever shown: fly them in from whoever played them.
  const [burst, setBurst] = useState(null);
  useEffect(() => {
    if (!clearBurst) return;
    // The cards that cleared it: the 2♥, or a player's last card (going out clears).
    const cards = clearBurst.cards?.length ? clearBurst.cards : [{ rank: "2", suit: "Hearts" }];
    const wild = cards.length === 1 && cards[0].rank === "2" && cards[0].suit === "Hearts";
    setBurst({ ...clearBurst, cards, wild, origin: originOf(clearBurst.playerId) });
    const t = setTimeout(() => setBurst(null), 1400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clearBurst]);

  const exchanging = gameState.phase === "exchange";
  const n = gameState.cardsToPlay;
  const setLabel = !n ? null : ["Single", "Pair", "Triple", "Four"][n - 1] || `${n} cards`;

  return (
    // Fills its parent; seats sit on an ellipse inset far enough to stay on screen.
    <div className="relative h-full w-full">
      <div className="absolute inset-x-9 top-10 bottom-12 sm:inset-x-14">
        {/* Felt */}
        <div className="felt absolute inset-[6%] rounded-[50%] transition-[background] duration-500" style={feltStyle(felt)} />

        {/* Center: the pile */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <div ref={pileRef} className="relative w-36 h-24 sm:w-48 sm:h-36 flex items-center justify-center">
            <AnimatePresence>
              {pile.map((play, i) => {
                const depth = pile.length - 1 - i; // 0 = newest
                return (
                  <motion.div
                    key={play.id}
                    className="absolute flex"
                    style={{ zIndex: i }}
                    initial={{ x: play.origin.x, y: play.origin.y, scale: 0.4, rotate: play.rotate * 6, opacity: 0 }}
                    animate={{
                      x: play.dx - depth * 6,
                      y: -depth * 6,
                      scale: depth ? 0.92 : 1,
                      rotate: play.rotate,
                      opacity: depth ? 0.55 : 1,
                    }}
                    exit={{ scale: 0.7, opacity: 0, y: -30, transition: { duration: 0.35, delay: (pile.length - i) * 0.04 } }}
                    transition={{ type: "spring", stiffness: 220, damping: 22, delay: play.delay || 0 }}
                  >
                    {play.cards.length <= 4
                      ? play.cards.map((c, j) => (
                          <div key={cardKey(c)} className={j ? "-ml-10 sm:-ml-12" : ""} style={{ transform: `rotate(${(j - (play.cards.length - 1) / 2) * 6}deg)` }}>
                            <Card rank={c.rank} suit={c.suit} size="pile" />
                          </div>
                        ))
                      : // A whole leftover hand: a round fan that stays the same size however many cards.
                        play.cards.map((c, j) => {
                          const spread = Math.min(150, play.cards.length * 12);
                          const angle = -spread / 2 + (j * spread) / (play.cards.length - 1);
                          return (
                            <div
                              key={cardKey(c)}
                              className={j ? "absolute left-0 top-0" : "relative"}
                              style={{ transform: `rotate(${angle}deg)`, transformOrigin: "50% 130%" }}
                            >
                              <Card rank={c.rank} suit={c.suit} size="pile" />
                            </div>
                          );
                        })}
                  </motion.div>
                );
              })}
            </AnimatePresence>

            <AnimatePresence>
              {burst && (
                <motion.div
                  key={burst.id}
                  className="absolute"
                  initial={{ x: burst.origin.x, y: burst.origin.y, scale: 0.4, rotate: -90, opacity: 0 }}
                  animate={{ x: 0, y: 0, scale: [0.4, 1.35, 1.15], rotate: 0, opacity: 1 }}
                  exit={{ scale: 2, opacity: 0, transition: { duration: 0.4 } }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                >
                  <motion.div
                    className={`absolute -inset-6 rounded-full blur-xl ${burst.wild ? "bg-card-red/40" : "bg-gold/40"}`}
                    animate={{ scale: [0.5, 1.6], opacity: [1, 0] }}
                    transition={{ duration: 0.9, delay: 0.4 }}
                  />
                  <div className="flex -space-x-8 sm:-space-x-10">
                    {burst.cards.map((c) => (
                      <Card key={cardKey(c)} rank={c.rank} suit={c.suit} size="pile" />
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {pile.length === 0 && !burst && (
                <motion.p
                  key="empty"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-felt-fg/80 text-sm text-center px-2"
                >
                  {exchanging ? "Exchanging cards…" : `${gameState.currentPlayer?.name ?? ""} leads`}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          <div className="mt-3 flex items-center gap-2 text-xs">
            {setLabel && (
              <motion.span
                key={setLabel}
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="rounded-full bg-black/25 text-felt-fg px-2.5 py-1 font-semibold"
              >
                {setLabel}
              </motion.span>
            )}
            <TurnTimer deadline={gameState.turnDeadline} isPlayerTurn={myTurn} />
          </div>
        </div>

        {/* Seats */}
        {opponents.map((p, i) => (
          <Seat
            key={p.id}
            ref={(el) => (seatRefs.current[p.id] = el)}
            style={seatPosition(i, opponents.length)}
            player={p}
            isCurrent={currentPlayerId === p.id}
            skipped={skippedId === p.id}
            deadline={gameState.turnDeadline}
            totalSeconds={gameState.options?.turnSeconds}
            emote={emotes[p.id]}
          />
        ))}
        {me && (
          <Seat
            ref={(el) => (seatRefs.current[me.id] = el)}
            style={MY_POSITION}
            player={me}
            isMe
            isCurrent={currentPlayerId === me.id}
            skipped={skippedId === me.id}
            deadline={gameState.turnDeadline}
            totalSeconds={gameState.options?.turnSeconds}
            emote={emotes[me.id]}
          />
        )}
      </div>
    </div>
  );
};

export default Table;
