import React from "react";

const suitSymbols = {
  Hearts: "♥",
  Diamonds: "♦",
  Clubs: "♣",
  Spades: "♠",
};

const isRed = (suit) => suit === "Hearts" || suit === "Diamonds";

const rankDisplay = { Ace: "A", King: "K", Queen: "Q", Jack: "J" };

const SIZES = {
  md: { box: "w-20 h-28", corner: "text-xl", center: "text-4xl" },
  sm: { box: "w-14 h-20", corner: "text-sm", center: "text-2xl" },
  hand: { box: "w-16 h-24 sm:w-20 sm:h-28", corner: "text-base sm:text-xl", center: "text-3xl sm:text-4xl" },
  pile: { box: "w-14 h-20 sm:w-20 sm:h-28", corner: "text-sm sm:text-xl", center: "text-2xl sm:text-4xl" },
};

// Purely visual: motion (lift, fly-in, deal) is applied by the parent wrapper.
const Card = ({ rank, suit, selected = false, onClick, size = "md" }) => {
  const s = SIZES[size];
  const ink = isRed(suit) ? "text-card-red" : "text-card-ink";
  const label = rankDisplay[rank] || rank;

  return (
    <div
      onClick={onClick}
      role={onClick ? "button" : undefined}
      aria-pressed={onClick ? selected : undefined}
      aria-label={`${rank} of ${suit}`}
      className={`relative flex flex-col justify-between ${s.box} rounded-lg bg-card border select-none transition-[border-color,box-shadow] duration-200 ${
        onClick ? "cursor-pointer" : ""
      } ${
        selected
          ? "border-primary border-2 shadow-lg shadow-primary/30"
          : "border-card-border shadow-md shadow-black/10"
      }`}
    >
      <div className={`absolute top-1 left-1.5 leading-none flex flex-col items-center ${ink}`}>
        <span className={`${s.corner} font-semibold`}>{label}</span>
        <span className={s.corner}>{suitSymbols[suit]}</span>
      </div>

      <div className={`flex justify-center items-center h-full ${ink}`}>
        <span className={s.center}>{suitSymbols[suit]}</span>
      </div>

      <div className={`absolute bottom-1 right-1.5 leading-none flex flex-col items-center rotate-180 ${ink}`}>
        <span className={`${s.corner} font-semibold`}>{label}</span>
        <span className={s.corner}>{suitSymbols[suit]}</span>
      </div>
    </div>
  );
};

export default Card;
