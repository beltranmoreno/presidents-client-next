"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { authClient } from "@/utils/auth";
import { Field, inputClass } from "@/components/ui/controls";
import { Check, CircleAlert, X } from "lucide-react";

const PATTERN = /^[A-Za-z0-9_.]+$/;

/*
  Checks a username as it's typed: the format right away, then (after a short pause)
  whether it's free. status: idle | invalid | checking | available | taken | error.
*/
export function useUsernameCheck(value) {
  const [check, setCheck] = useState({ status: "idle" });

  useEffect(() => {
    const name = value.trim();
    if (!name) return setCheck({ status: "idle" });
    if (name.length < 3) return setCheck({ status: "invalid", message: "At least 3 characters." });
    if (name.length > 20) return setCheck({ status: "invalid", message: "20 characters at most." });
    if (!PATTERN.test(name)) return setCheck({ status: "invalid", message: "Only letters, numbers, _ and ." });

    setCheck({ status: "checking" });
    let cancelled = false;
    const timer = setTimeout(async () => {
      const { data, error } = await authClient.isUsernameAvailable({ username: name });
      if (cancelled) return;
      if (error) setCheck({ status: "error", message: error.message || "Couldn't check right now." });
      else setCheck({ status: data?.available ? "available" : "taken" });
    }, 350);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [value]);

  return check;
}

// Whether a form can be submitted with this check.
export const usernameBlocked = (check) => check.status === "invalid" || check.status === "taken";

const STATUS = {
  checking: { icon: "…", className: "text-fg-subtle", text: () => "Checking…" },
  available: { icon: <Check size={18} strokeWidth={2.5} />, className: "text-success", text: (v) => `@${v} is available` },
  taken: { icon: <X size={18} strokeWidth={2.5} />, className: "text-danger", text: (v) => `@${v} is taken` },
  invalid: { icon: <CircleAlert size={18} />, className: "text-danger" },
  error: { icon: <CircleAlert size={18} />, className: "text-fg-subtle" },
};

const UsernameField = ({ value, onChange, check, autoFocus = false }) => {
  const s = STATUS[check.status];
  const border =
    check.status === "available" ? "border-success" : check.status === "taken" || check.status === "invalid" ? "border-danger" : "";
  return (
    <Field label="Username">
      <div className="relative">
        <input
          className={`${inputClass} pr-10 ${border}`}
          required
          minLength={3}
          maxLength={20}
          pattern="[A-Za-z0-9_.]+"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          autoFocus={autoFocus}
          aria-invalid={check.status === "taken" || check.status === "invalid"}
          aria-describedby="username-status"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        <AnimatePresence mode="popLayout">
          {s && (
            <motion.span
              key={check.status}
              initial={{ scale: 0, rotate: -45, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 25 }}
              className={`pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-lg font-bold ${s.className} ${
                check.status === "checking" ? "animate-pulse" : ""
              }`}
              aria-hidden
            >
              {s.icon}
            </motion.span>
          )}
        </AnimatePresence>
      </div>
      <span id="username-status" role="status" className={`mt-1 block min-h-[1rem] text-xs ${s ? s.className : "text-fg-subtle"}`}>
        {s ? check.message || s.text(value.trim()) : "3–20 letters, numbers, _ or . — friends find you by this."}
      </span>
    </Field>
  );
};

export default UsernameField;
