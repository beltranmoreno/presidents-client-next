import { BrushCleaning, Crown, Flame, Frown, Handshake, Heart, Laugh, Meh, PartyPopper, ThumbsUp } from "lucide-react";

// Unlockable cosmetics. Ids, levels and weekly requirements mirror the server's
// models/cosmetics.js; this file adds names and how each one looks.

// Card backs: shown to everyone on your card-count badge at the table.
export const CARD_BACKS = [
  { id: "classic", name: "Classic", level: 1, bg: "repeating-linear-gradient(45deg, #2563eb 0 4px, #1d4ed8 4px 8px)", edge: "#1e40af" },
  { id: "crimson", name: "Crimson", level: 3, bg: "repeating-linear-gradient(45deg, #dc2626 0 4px, #b91c1c 4px 8px)", edge: "#7f1d1d" },
  { id: "emerald", name: "Emerald", level: 6, bg: "repeating-linear-gradient(45deg, #059669 0 3px, transparent 3px 7px), repeating-linear-gradient(-45deg, #059669 0 3px, #047857 3px 7px)", edge: "#064e3b" },
  { id: "royal", name: "Royal", level: 12, bg: "radial-gradient(circle at 50% 50%, #fbbf24 0 1.5px, transparent 2px) 0 0 / 7px 7px, linear-gradient(135deg, #6d28d9, #4c1d95)", edge: "#fbbf24" },
  { id: "obsidian", name: "Obsidian", level: 25, bg: "repeating-linear-gradient(135deg, #18181b 0 5px, #27272a 5px 10px)", edge: "#d4a017" },
  { id: "champion", name: "Champion", weekly: 1, bg: "repeating-conic-gradient(from 0deg at 50% 50%, #fde047 0 10deg, #f59e0b 10deg 20deg)", edge: "#b45309" },
];

// Table felt: only you see yours. "rgb" channels for the --felt / --felt-edge tokens.
export const FELTS = [
  { id: "green", name: "Classic green", level: 1, felt: null, edge: null, swatch: "#1e7046" },
  { id: "navy", name: "Navy", level: 4, felt: "28 64 125", edge: "14 36 80", swatch: "#1c407d" },
  { id: "crimson", name: "Casino red", level: 8, felt: "128 28 40", edge: "80 14 24", swatch: "#801c28" },
  { id: "purple", name: "Velvet", level: 15, felt: "84 40 130", edge: "50 20 86", swatch: "#542882" },
  { id: "midnight", name: "Midnight", level: 30, felt: "30 32 42", edge: "12 13 18", swatch: "#1e202a" },
  { id: "gold", name: "Gilded", weekly: 3, felt: "150 112 26", edge: "96 66 10", swatch: "#96701a" },
];

// Avatar frames: shown to everyone around your avatar.
export const FRAMES = [
  { id: "none", name: "None", level: 1, bg: null },
  { id: "bronze", name: "Bronze", level: 5, bg: "linear-gradient(135deg, #f0b27a, #8c5a2b)" },
  { id: "silver", name: "Silver", level: 10, bg: "linear-gradient(135deg, #f8fafc, #94a3b8)" },
  { id: "gold", name: "Gold", level: 20, bg: "linear-gradient(135deg, #fde68a, #d97706)" },
  { id: "royal", name: "Royal", level: 40, bg: "conic-gradient(#7c3aed, #f59e0b, #ef4444, #7c3aed)", spin: true },
  { id: "podium", name: "Podium", weekly: 3, bg: "conic-gradient(#f59e0b, #cbd5e1, #c2783a, #f59e0b)", spin: true },
  { id: "champion", name: "Champion", weekly: 1, bg: "conic-gradient(#fde047, #f59e0b, #fff7cc, #fde047)", spin: true, glow: true },
];

// Quick reactions at the table, drawn as icons.
export const EMOTES = [
  { id: "thumbs", name: "Nice", Icon: ThumbsUp, level: 1, tone: "text-primary-text" },
  { id: "laugh", name: "Ha!", Icon: Laugh, level: 1, tone: "text-gold" },
  { id: "heart", name: "Love it", Icon: Heart, level: 2, tone: "text-card-red" },
  { id: "meh", name: "Meh", Icon: Meh, level: 3, tone: "text-fg-muted" },
  { id: "fire", name: "On fire", Icon: Flame, level: 5, tone: "text-danger" },
  { id: "frown", name: "Ouch", Icon: Frown, level: 7, tone: "text-fg-muted" },
  { id: "crown", name: "Bow down", Icon: Crown, level: 10, tone: "text-gold" },
  { id: "broom", name: "Sweep", Icon: BrushCleaning, level: 12, tone: "text-success" },
  { id: "party", name: "Party", Icon: PartyPopper, level: 15, tone: "text-gold" },
  { id: "handshake", name: "Good game", Icon: Handshake, level: 20, tone: "text-primary-text" },
];
export const emoteFor = (id) => EMOTES.find((e) => e.id === id) || null;

export const DEFAULT_COSMETICS = { cardBack: "classic", felt: "green", frame: "none" };

export const SLOTS = {
  cardBack: { label: "Card backs", items: CARD_BACKS, help: "Everyone sees it on your card count at the table." },
  felt: { label: "Table", items: FELTS, help: "The table colour you play on." },
  frame: { label: "Frames", items: FRAMES, help: "Everyone sees it around your avatar." },
};

const byId = (list, id) => list.find((i) => i.id === id) || list[0];
export const cardBackFor = (id) => byId(CARD_BACKS, id);
export const feltFor = (id) => byId(FELTS, id);
export const frameFor = (id) => byId(FRAMES, id);

// ctx: { level, bestWeekly } (bestWeekly: best weekly rank ever, or null).
export function isUnlocked(item, { level = 1, bestWeekly = null } = {}) {
  if (item.weekly) return bestWeekly != null && bestWeekly <= item.weekly;
  return level >= (item.level || 1);
}

export const requirement = (item) =>
  item.weekly === 1 ? "Win a week" : item.weekly ? `Weekly top ${item.weekly}` : `Level ${item.level}`;

// Everything that unlocks on reaching levels from+1 … to (for the level-up screen).
export function unlocksBetween(from, to) {
  const all = [
    ...CARD_BACKS.map((i) => ({ ...i, kind: "Card back" })),
    ...FELTS.map((i) => ({ ...i, kind: "Table" })),
    ...FRAMES.map((i) => ({ ...i, kind: "Frame" })),
    ...EMOTES.map((i) => ({ ...i, kind: "Emote" })),
  ];
  return all.filter((i) => !i.weekly && i.level > from && i.level <= to);
}

// Inline style for a felt override (none for the default green, which follows the theme).
export const feltStyle = (id) => {
  const f = feltFor(id);
  return f.felt ? { "--felt": f.felt, "--felt-edge": f.edge } : undefined;
};

// Weekly podium medal colours (the Medal icon is tinted with these).
export const MEDALS = {
  1: { name: "Gold", color: "#eab308" },
  2: { name: "Silver", color: "#94a3b8" },
  3: { name: "Bronze", color: "#c2783a" },
};
