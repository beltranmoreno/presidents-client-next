"use client";

import React, { useEffect, useState } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { formatXp, tierFor } from "@/utils/levels";

const pct = (p) => (p && p.needed ? Math.min(100, (p.into / p.needed) * 100) : 0);

// A number that counts from `from` to `to`.
const CountUp = ({ from, to, duration = 1.2, delay = 0 }) => {
  const value = useMotionValue(from);
  const text = useTransform(value, (v) => formatXp(Math.round(v)));
  useEffect(() => {
    const controls = animate(value, to, { duration, delay, ease: "easeOut" });
    return () => controls.stop();
  }, [value, to, duration, delay]);
  return <motion.span>{text}</motion.span>;
};

/*
  Progress through the current level. With `from` (the progress before a round),
  it fills up from there; when a level was gained it fills to the end, empties and
  fills the new level. onFilled runs when it's done.
*/
const XpBar = ({ progress, from, delay = 0, onFilled, compact = false }) => {
  const levelled = from && progress.level > from.level;
  const [stage, setStage] = useState(levelled ? "finish-old" : "fill");
  const shown = stage === "finish-old" ? from : progress;
  const tier = tierFor(shown.level);

  const start = from ? (stage === "finish-old" ? pct(from) : levelled ? 0 : pct(from)) : pct(progress);
  const end = stage === "finish-old" ? 100 : pct(progress);

  return (
    <div className="w-full">
      {!compact && (
        <div className="mb-1.5 flex items-baseline justify-between text-sm">
          <span className="font-semibold">
            Level {shown.level} <span className="font-normal text-fg-muted">· {tier.name}</span>
          </span>
          <span className="tabular-nums text-fg-muted">
            {from && stage === "fill" && !levelled ? (
              <CountUp from={from.into} to={progress.into} delay={delay} />
            ) : (
              formatXp(stage === "finish-old" ? from.needed : progress.into)
            )}{" "}
            / {formatXp(shown.needed)} XP
          </span>
        </div>
      )}
      <div
        className="relative h-3 overflow-hidden rounded-full bg-surface-muted"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={shown.needed}
        aria-valuenow={stage === "finish-old" ? shown.needed : shown.into}
        aria-label={`Level ${shown.level} progress`}
      >
        <motion.div
          key={stage}
          className="relative h-full rounded-full bg-gradient-to-r from-primary to-gold"
          initial={{ width: `${start}%` }}
          animate={{ width: `${end}%` }}
          transition={{ duration: from ? (stage === "finish-old" ? 0.8 : 1.1) : 0.8, delay: stage === "fill" && levelled ? 0.15 : delay, ease: "easeOut" }}
          onAnimationComplete={() => {
            if (stage === "finish-old") setStage("fill");
            else onFilled?.();
          }}
        >
          <span className="absolute inset-y-0 right-0 w-6 bg-white/40 blur-sm" aria-hidden />
        </motion.div>
      </div>
    </div>
  );
};

export default XpBar;
