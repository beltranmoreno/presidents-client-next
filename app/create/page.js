"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import socket from "@/utils/socket";
import { DEFAULT_OPTIONS, OPTION_LABELS } from "@/utils/rules";

const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

const CreateGame = () => {
  const [name, setName] = useState("");
  const [numPlayers, setNumPlayers] = useState(4);
  const [numBots, setNumBots] = useState(0);
  const [botDifficulty, setBotDifficulty] = useState("medium");
  const [options, setOptions] = useState(DEFAULT_OPTIONS);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  const setPlayers = (value) => {
    const n = clamp(parseInt(value, 10) || 2, 2, 8);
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
      { name: name.trim(), numPlayers, numBots, botDifficulty, options },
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
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 py-8 px-4">
      <h2 className="text-2xl font-semibold mb-6">Create Game</h2>
      <form onSubmit={handleCreateGame} className="w-full max-w-sm">
        <div className="mb-4">
          <label className="block text-gray-700">Nickname:</label>
          <input
            type="text"
            placeholder="eg. Jimmy"
            required
            maxLength={20}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 p-2 w-full border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700">Number of Players:</label>
          <input
            type="number"
            min="2"
            max="8"
            value={numPlayers}
            onChange={(e) => setPlayers(e.target.value)}
            className="mt-1 p-2 w-full border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="mb-4 grid grid-cols-2 gap-4">
          <div>
            <label className="block text-gray-700">Bots:</label>
            <input
              type="number"
              min="0"
              max={numPlayers - 1}
              value={numBots}
              onChange={(e) =>
                setNumBots(clamp(parseInt(e.target.value, 10) || 0, 0, numPlayers - 1))
              }
              className="mt-1 p-2 w-full border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-gray-700">Bot level:</label>
            <select
              value={botDifficulty}
              onChange={(e) => setBotDifficulty(e.target.value)}
              disabled={numBots === 0}
              className="mt-1 p-2 w-full border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
        </div>

        <fieldset className="mb-6 border rounded-lg p-4 bg-white">
          <legend className="px-1 font-semibold text-gray-700">
            House rules{" "}
            <Link href="/rules" target="_blank" className="text-blue-600 text-sm font-normal underline">
              (see rules)
            </Link>
          </legend>
          {Object.entries(OPTION_LABELS).map(([key, { label, help, requires }]) => (
            <label
              key={key}
              className={`flex items-start space-x-3 mb-3 cursor-pointer ${
                requires ? "ml-6" : ""
              } ${requires && !options[requires] ? "opacity-50" : ""}`}
            >
              <input
                type="checkbox"
                disabled={requires && !options[requires]}
                checked={options[key]}
                onChange={(e) => setOptions({ ...options, [key]: e.target.checked })}
                className="mt-1 rounded"
              />
              <span>
                <span className="block">{label}</span>
                <span className="block text-xs text-gray-500">{help}</span>
              </span>
            </label>
          ))}
          <label className="block">
            <span className="block">Turn timer</span>
            <select
              value={options.turnSeconds}
              onChange={(e) => setOptions({ ...options, turnSeconds: Number(e.target.value) })}
              className="mt-1 p-2 w-full border rounded-lg"
            >
              <option value={15}>15 seconds</option>
              <option value={30}>30 seconds</option>
              <option value={60}>60 seconds</option>
              <option value={0}>No timer</option>
            </select>
          </label>
        </fieldset>

        {error && (
          <div className="mb-4 px-4 py-2 bg-red-200 text-red-800 rounded">
            <p>{error}</p>
          </div>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="w-full px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition disabled:opacity-50"
        >
          {submitting ? "Creating..." : "Create Game"}
        </button>
      </form>
    </div>
  );
};

export default CreateGame;
