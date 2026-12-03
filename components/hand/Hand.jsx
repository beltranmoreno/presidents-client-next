"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Card from "@/components/cards/Card";
import { cardKey } from "@/utils/rules";

// Card widths for the "hand" size in Card.jsx (w-16 / sm:w-20).
const CARD_W = { sm: 64, lg: 80 };

// The player's cards in one row, overlapping just enough to fit the space.
const Hand = ({ cards, selected, onToggle, round }) => {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const cardW = width >= 640 ? CARD_W.lg : CARD_W.sm;
  const n = cards.length;
  // Distance between card left edges: spread out when there's room, never wider than a gap of 6px.
  const step = n > 1 ? Math.min(cardW + 6, (width - cardW) / (n - 1)) : 0;
  const overlap = step - cardW; // negative = overlapping

  return (
    <div ref={ref} className="w-full">
      <div className="flex justify-center pt-5">
        <AnimatePresence>
          {width > 0 &&
            cards.map((card, index) => {
              const key = cardKey(card);
              const isSelected = selected.includes(key);
              return (
                <motion.div
                  key={`${round}-${key}`}
                  layout
                  className="relative shrink-0"
                  style={{ zIndex: index, marginLeft: index ? overlap : 0 }}
                  initial={{ opacity: 0, y: -160, rotate: -20, scale: 0.6 }}
                  animate={{ opacity: 1, y: isSelected ? -18 : 0, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -140, scale: 0.7, transition: { duration: 0.3 } }}
                  whileHover={{ y: isSelected ? -22 : -8 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{
                    type: "spring",
                    stiffness: 400,
                    damping: 26,
                    opacity: { duration: 0.2, delay: index * 0.035 },
                    rotate: { delay: index * 0.035 },
                    scale: { delay: index * 0.035 },
                    layout: { type: "spring", stiffness: 400, damping: 32 },
                  }}
                >
                  <Card rank={card.rank} suit={card.suit} size="hand" selected={isSelected} onClick={() => onToggle(key)} />
                </motion.div>
              );
            })}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Hand;
