"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Lock, SmilePlus } from "lucide-react";
import { EMOTES } from "@/utils/cosmetics";
import { EmoteIcon } from "./CosmeticParts";

/*
  A button that opens the emotes you can send at the table. Locked ones show the
  level that unlocks them. onSend(id) sends one; the server checks the unlock too.
*/
const EmotePicker = ({ level = 1, onSend, className = "" }) => {
  const [open, setOpen] = useState(false);
  const [cooling, setCooling] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const close = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const send = (id) => {
    if (cooling) return;
    onSend(id);
    setOpen(false);
    setCooling(true);
    setTimeout(() => setCooling(false), 1500);
  };

  return (
    // className positions it (absolute); otherwise it's relative so the menu anchors to it.
    <div ref={ref} className={className || "relative"}>
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            aria-label="Emotes"
            initial={{ opacity: 0, scale: 0.85, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 6 }}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
            className="absolute bottom-12 right-0 grid w-56 origin-bottom-right grid-cols-5 gap-1 rounded-2xl border border-border bg-surface p-2 shadow-2xl"
          >
            {EMOTES.map((e) => {
              const locked = level < e.level;
              return (
                <button
                  key={e.id}
                  role="menuitem"
                  disabled={locked}
                  onClick={() => send(e.id)}
                  title={locked ? `${e.name} · unlocks at level ${e.level}` : e.name}
                  aria-label={locked ? `${e.name}, unlocks at level ${e.level}` : e.name}
                  className="relative flex h-9 items-center justify-center rounded-lg transition hover:bg-surface-muted disabled:cursor-not-allowed disabled:hover:bg-transparent"
                >
                  <span className={locked ? "opacity-25 grayscale" : ""}>
                    <EmoteIcon id={e.id} size={20} />
                  </span>
                  {locked && (
                    <span className="absolute inset-0 flex flex-col items-center justify-center text-[9px] font-bold text-fg-muted">
                      <Lock size={11} />
                      {e.level}
                    </span>
                  )}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label="Send an emote"
        title="Send an emote"
        disabled={cooling}
        className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-fg-muted shadow-lg transition hover:text-fg disabled:opacity-50"
      >
        <SmilePlus size={20} />
      </button>
    </div>
  );
};

export default EmotePicker;
