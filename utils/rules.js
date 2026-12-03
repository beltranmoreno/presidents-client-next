// Client-side mirror of the server's rule constants (presidents-server/models/rules.js).

export const RANK_ORDER = [
  "3", "4", "5", "6", "7", "8", "9", "10",
  "Jack", "Queen", "King", "Ace", "2",
];

export const rankValue = (rank) => RANK_ORDER.indexOf(rank);

export const cardKey = (card) => `${card.rank}|${card.suit}`;

export const isTwoOfHearts = (card) => card.rank === "2" && card.suit === "Hearts";

export const DEFAULT_OPTIONS = {
  allowReentryAfterPass: false,
  matchSkips: true,
  cardExchange: true,
  chooseExchangeCards: false,
  twoOfHeartsClears: true,
  turnSeconds: 30,
};

export const OPTION_LABELS = {
  allowReentryAfterPass: {
    label: "Re-enter after passing",
    help: "Players who pass can play again later in the same trick.",
  },
  matchSkips: {
    label: "Matching skips",
    help: "Playing the same rank as the last play skips the next player. When off, you must play higher.",
  },
  cardExchange: {
    label: "Card exchange",
    help: "Between rounds the Scum gives their 2 best cards to the President (and Vice Scum 1 to Vice President).",
  },
  chooseExchangeCards: {
    label: "President chooses cards to give back",
    help: "In the exchange, the President and Vice President pick which cards to give back. When off, their lowest cards go automatically. The Scum's best cards always go automatically.",
    requires: "cardExchange",
  },
  twoOfHeartsClears: {
    label: "2♥ clears",
    help: "The 2 of Hearts, played alone, beats anything (even pairs or triples) and clears the trick.",
  },
};
