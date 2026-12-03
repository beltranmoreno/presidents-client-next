import React from "react";

const Player = ({ player, currentPlayer, iAmPlayer, skipped = false, gameStarted = false }) => {
  const finished = player.finished;

  return (
    <div
      className={`relative flex w-full min-w-20 justify-between items-start border px-4 py-4 rounded-lg space-x-4 transition ${
        currentPlayer
          ? "bg-blue-200 outline-blue-500 border-none outline outline-2"
          : skipped
          ? "bg-yellow-100 border-yellow-400"
          : finished
          ? "bg-gray-50 border-gray-200 text-gray-500"
          : "bg-white border-gray-300"
      }`}
    >
      <div>
        <p className="font-medium">
          {player.name}
          {player.isBot && <span className="ml-1 text-xs text-gray-500">(bot)</span>}
        </p>
        {gameStarted && !finished && <p className="text-sm">Cards: {player.cardCount}</p>}
        {finished && <p className="text-sm font-semibold">{finished.title}</p>}
        {gameStarted && !finished && player.passed && (
          <p className="text-xs text-gray-500">Passed</p>
        )}
        {skipped && <p className="text-xs text-yellow-700">Skipped</p>}
        {!player.connected && <p className="text-xs text-red-600">Disconnected</p>}
        {player.previousTitle && !finished && (
          <p className="text-xs text-gray-400">Last round: {player.previousTitle}</p>
        )}
      </div>
      {iAmPlayer && (
        <div className="absolute top-1 right-1 text-blue-500" title="You">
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
