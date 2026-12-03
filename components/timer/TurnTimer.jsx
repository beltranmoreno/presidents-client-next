import React, { useEffect, useState } from "react";

// Counts down to the server's turn deadline. The server acts when time runs out,
// so this is display only.
const TurnTimer = ({ deadline, isPlayerTurn }) => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!deadline) return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [deadline]);

  if (!deadline) return null;
  const secondsLeft = Math.max(0, Math.ceil((deadline - now) / 1000));
  const urgent = isPlayerTurn && secondsLeft <= 5;

  return (
    <div className="flex flex-col items-center justify-center w-20 h-28 m-1">
      <p className={`text-4xl font-bold ${urgent ? "text-red-600 animate-pulse" : ""}`}>
        {secondsLeft}
      </p>
      <p className="text-xs text-gray-500">seconds</p>
    </div>
  );
};

export default TurnTimer;
