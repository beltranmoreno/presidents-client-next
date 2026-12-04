import React from "react";
import { tierFor } from "@/utils/levels";

const SIZES = {
  sm: "h-5 min-w-5 px-1.5 text-[10px]",
  md: "h-7 min-w-7 px-2 text-xs",
  lg: "h-14 min-w-14 px-3 text-2xl",
};

// "Lv 7", colored by rank.
const LevelBadge = ({ level = 1, size = "md", className = "" }) => {
  const tier = tierFor(level);
  return (
    <span
      title={`Level ${level} · ${tier.name}`}
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-extrabold tabular-nums ring-2 ${tier.badge} ${SIZES[size]} ${className}`}
    >
      {size === "lg" ? level : <>Lv&nbsp;{level}</>}
    </span>
  );
};

export default LevelBadge;
