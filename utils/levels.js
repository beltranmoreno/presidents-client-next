// Level names and how XP is earned. The XP numbers mirror the server's models/xp.js.

// A rank name for every band of levels, climbing the political ladder.
export const TIERS = [
  { from: 1, name: "Peasant", badge: "bg-surface-muted text-fg ring-border" },
  { from: 5, name: "Citizen", badge: "bg-success text-white ring-success/40" },
  { from: 10, name: "Councillor", badge: "bg-primary text-primary-fg ring-primary/40" },
  { from: 15, name: "Mayor", badge: "bg-card-red text-white ring-card-red/40" },
  { from: 20, name: "Governor", badge: "bg-silver text-black ring-silver/60" },
  { from: 30, name: "Senator", badge: "bg-gold text-black ring-gold/50" },
  { from: 40, name: "Chancellor", badge: "bg-gradient-to-br from-gold to-card-red text-white ring-gold/60" },
  { from: 50, name: "Head of State", badge: "bg-gradient-to-br from-primary via-gold to-card-red text-white ring-gold" },
];

export const tierFor = (level = 1) => [...TIERS].reverse().find((t) => level >= t.from) || TIERS[0];

export const formatXp = (n) => (n || 0).toLocaleString("en-US");

// For the "How to earn XP" explainer.
export const XP_RULES = [
  { label: "Finish a round", xp: "+10" },
  { label: "Beat a Hard bot", xp: "+12 each" },
  { label: "Beat another player", xp: "+10 each" },
  { label: "Beat a Medium bot", xp: "+6 each" },
  { label: "Beat an Easy bot", xp: "+3 each" },
  { label: "Become President", xp: "+15" },
  { label: "Become Vice President", xp: "+8" },
  { label: "Finish Neutral", xp: "+4" },
  { label: "President several rounds in a row", xp: "+5 per round, up to +25" },
  { label: "First round of the day", xp: "+25" },
  { label: "Play with a friend at the table", xp: "+5" },
];

// Total XP to reach a level (same curve as the server).
export const xpForLevel = (level) => 100 * (level - 1) + 25 * (level - 1) * (level - 2);
