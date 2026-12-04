import React from "react";
import LevelBadge from "@/components/account/LevelBadge";

const Player = ({ player, currentPlayer, iAmPlayer, skipped = false, gameStarted = false }) => {
  const finished = player.finished;

  return (
    <div
      className={`relative flex w-full min-w-20 justify-between items-start border px-4 py-4 rounded-lg space-x-4 transition ${
        currentPlayer
          ? "bg-primary-soft outline-primary border-none outline outline-2"
          : skipped
          ? "bg-warning-soft border-warning"
          : finished
          ? "bg-surface-muted border-border text-fg-subtle"
          : "bg-surface border-border"
      }`}
    >
      <div>
        <p className="flex items-center gap-1.5 font-medium">
          {player.name}
          {player.isBot && <span className="text-xs text-fg-subtle">(bot)</span>}
          {player.level && <LevelBadge level={player.level} size="sm" />}
        </p>
        {gameStarted && !finished && <p className="text-sm">Cards: {player.cardCount}</p>}
        {finished && <p className="text-sm font-semibold">{finished.title}</p>}
        {gameStarted && !finished && player.passed && (
          <p className="text-xs text-fg-subtle">Passed</p>
        )}
        {skipped && <p className="text-xs text-warning-soft-fg">Skipped</p>}
        {!player.connected && <p className="text-xs text-danger">Disconnected</p>}
        {player.previousTitle && !finished && (
          <p className="text-xs text-fg-subtle">Last round: {player.previousTitle}</p>
        )}
      </div>
      {iAmPlayer && (
        <div className="absolute top-1 right-1 text-primary-text" title="You">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="size-6">
            <path
              fillRule="evenodd"
              d="M7.5 6a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0ZM3.751 20.105a8.25 8.25 0 0 1 16.498 0 .75.75 0 0 1-.437.695A18.683 18.683 0 0 1 12 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 0 1-.437-.695Z"
              clipRule="evenodd"
            />
          </svg>
        </div>
      )}
    </div>
  );
};

export default Player;
