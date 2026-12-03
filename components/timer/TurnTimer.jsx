import React, { useEffect, useState } from "react";
import { motion } from "motion/react";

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
    <motion.span
      key={urgent ? secondsLeft : "calm"}
      initial={urgent ? { scale: 1.4 } : false}
      animate={{ scale: 1 }}
      className={`rounded-full px-2.5 py-1 font-semibold tabular-nums ${
        urgent ? "bg-danger text-bg" : "bg-black/25 text-felt-fg"
      }`}
    >
      {secondsLeft}s
    </motion.span>
  );
};

export default TurnTimer;
