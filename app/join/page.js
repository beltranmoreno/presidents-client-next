"use client";

import React, { useState, useEffect } from "react";
import socket from "@/utils/socket";
import { useRouter } from "next/navigation";

const JoinGame = () => {
  const [name, setName] = useState("");
  const [gameCode, setGameCode] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  // Prefill the game code from a shared link (?gameCode=XXXXXX).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const codeFromURL = params.get("gameCode");
    if (codeFromURL) setGameCode(codeFromURL.toUpperCase());
  }, []);

  const handleJoinGame = (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    if (!socket.connected) socket.connect();

    socket.emit(
      "joinGame",
      { name: name.trim(), gameCode: gameCode.trim().toUpperCase() },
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
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
      <div className="w-full max-w-md rounded-lg p-8">
        <h2 className="text-2xl font-semibold text-center mb-6">Join Game</h2>
        <form onSubmit={handleJoinGame} className="space-y-4">
          <div>
            <label className="block text-gray-700">Nickname:</label>
            <input
              type="text"
              placeholder="eg. Jimmy"
              required
              maxLength={20}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-gray-700">Game Code:</label>
            <input
              type="text"
              placeholder="eg. 672ACD"
              required
              value={gameCode}
              onChange={(e) => setGameCode(e.target.value.toUpperCase())}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg uppercase focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          {error && (
            <div className="mb-4 px-4 py-2 bg-red-200 text-red-800 rounded">
              <p>{error}</p>
            </div>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="w-full mt-4 px-4 py-2 bg-blue-500 text-white font-semibold rounded-lg hover:bg-blue-600 transition-colors duration-200 disabled:opacity-50"
          >
            {submitting ? "Joining..." : "Join Game"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default JoinGame;
