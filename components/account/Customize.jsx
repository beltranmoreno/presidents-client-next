"use client";

import React, { useState } from "react";
import { motion } from "motion/react";
import { Check, Lock } from "lucide-react";
import { ErrorNote, Segmented } from "@/components/ui/controls";
import { useAccount } from "./AccountProvider";
import { CardBack, EmoteIcon, FrameRing } from "./CosmeticParts";
import { DEFAULT_COSMETICS, EMOTES, SLOTS, isUnlocked, requirement } from "@/utils/cosmetics";

const TABS = [
  { value: "cardBack", label: "Cards" },
  { value: "felt", label: "Table" },
  { value: "frame", label: "Frame" },
  { value: "emote", label: "Emotes" },
];

// How an item looks in the picker.
const Preview = ({ slot, item, initial }) => {
  if (slot === "cardBack") return <CardBack id={item.id} className="h-14 w-10 rounded-md shadow" />;
  if (slot === "felt") {
    return (
      <span
        className="h-10 w-14 rounded-[50%] shadow-inner"
        style={{ background: `radial-gradient(ellipse at 50% 40%, ${item.swatch}, color-mix(in srgb, ${item.swatch} 60%, black))` }}
      />
    );
  }
  return (
    <span className="relative flex h-11 w-11 items-center justify-center">
      <FrameRing id={item.id} inset={3} />
      <span className="relative flex h-11 w-11 items-center justify-center rounded-full border-2 border-primary bg-primary-soft text-sm font-bold text-primary-soft-fg">
        {initial}
      </span>
    </span>
  );
};

// Small lock in the corner of an item you haven't unlocked yet.
const LockBadge = () => (
  <span
    aria-hidden
    className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-fg/80 text-bg shadow"
  >
    <Lock size={11} strokeWidth={2.5} />
  </span>
);

/*
  Pick your card back, table and frame from what you've unlocked; see which
  emotes you have. Locked items say how to get them.
*/
const Customize = ({ user }) => {
  const { cosmetics, saveCosmetics, progress, badges } = useAccount();
  const [tab, setTab] = useState("cardBack");
  const [error, setError] = useState("");
  const ctx = { level: progress?.level || 1, bestWeekly: badges?.best ?? null };
  const current = { ...DEFAULT_COSMETICS, ...(cosmetics || {}) };
  const initial = (user?.username || user?.name || "?")[0].toUpperCase();

  const equip = async (slot, id) => {
    setError("");
    try {
      await saveCosmetics({ [slot]: id });
    } catch (err) {
      setError(err.message);
    }
  };

  const items = tab === "emote" ? EMOTES : SLOTS[tab].items;
  const unlockedCount = items.filter((i) => isUnlocked(i, ctx)).length;

  return (
    <div>
      <Segmented name="customize-tab" value={tab} onChange={setTab} options={TABS} />
      <p className="mt-2 text-xs text-fg-subtle">
        {tab === "emote" ? "Send them at the table with the smiley button." : SLOTS[tab].help} {unlockedCount} of{" "}
        {items.length} unlocked.
      </p>

      <motion.ul
        key={tab}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        className={`mt-3 grid gap-2 ${tab === "emote" ? "grid-cols-5" : "grid-cols-3 sm:grid-cols-4"}`}
      >
        {items.map((item) => {
          const unlocked = isUnlocked(item, ctx);
          if (tab === "emote") {
            return (
              <li
                key={item.id}
                title={unlocked ? item.name : `${item.name} · ${requirement(item)}`}
                className={`relative flex flex-col items-center gap-1 rounded-xl border py-2.5 ${
                  unlocked ? "border-border" : "border-dashed border-border"
                }`}
              >
                {!unlocked && <LockBadge />}
                <EmoteIcon id={item.id} size={22} />
                <span className="flex items-center gap-0.5 text-[10px] text-fg-subtle">
                  {unlocked ? item.name : `Level ${item.level}`}
                </span>
              </li>
            );
          }
          const active = current[tab] === item.id;
          return (
            <li key={item.id}>
              <button
                type="button"
                disabled={!unlocked || active}
                onClick={() => equip(tab, item.id)}
                aria-pressed={active}
                className={`relative flex w-full flex-col items-center gap-2 rounded-xl border px-2 py-3 text-center transition ${
                  active
                    ? "border-primary bg-primary-soft ring-1 ring-primary"
                    : unlocked
                    ? "border-border hover:border-primary/60 hover:bg-surface-muted"
                    : "cursor-not-allowed border-dashed border-border"
                }`}
              >
                {!unlocked && <LockBadge />}
                <Preview slot={tab} item={item} initial={initial} />
                <span className="text-xs font-semibold">{item.name}</span>
                <span className="flex items-center gap-1 text-[10px] text-fg-subtle">
                  {active ? (
                    <>
                      <Check size={11} /> Equipped
                    </>
                  ) : unlocked ? (
                    "Tap to use"
                  ) : (
                    <>
                      <Lock size={10} /> {requirement(item)}
                    </>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </motion.ul>
      {error && (
        <div className="mt-3">
          <ErrorNote message={error} />
        </div>
      )}
    </div>
  );
};

export default Customize;
