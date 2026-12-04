"use client";

import React from "react";
import { motion } from "motion/react";
import { THEMES, useTheme } from "@/utils/theme";

const SunIcon = () => (
  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
);
const MoonIcon = () => (
  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
  </svg>
);
const AutoIcon = () => (
  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="12" rx="2" />
    <path d="M8 20h8M12 16v4" />
  </svg>
);

const OPTIONS = {
  light: { label: "Light", Icon: SunIcon },
  system: { label: "Auto", Icon: AutoIcon },
  dark: { label: "Dark", Icon: MoonIcon },
};

/*
  Light / Auto / Dark.
  compact: one icon button that cycles through them (for the game bar).
*/
const ThemeSwitcher = ({ compact = false, className = "" }) => {
  const [theme, setTheme] = useTheme();

  if (compact) {
    const next = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];
    const { Icon, label } = OPTIONS[theme];
    return (
      <button
        type="button"
        onClick={() => setTheme(next)}
        aria-label={`Theme: ${label}. Switch to ${OPTIONS[next].label}`}
        title={`Theme: ${label}`}
        className={`flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-surface text-fg-muted transition hover:text-fg ${className}`}
      >
        <motion.span key={theme} initial={{ rotate: -90, scale: 0.5 }} animate={{ rotate: 0, scale: 1 }}>
          <Icon />
        </motion.span>
      </button>
    );
  }

  return (
    <div
      role="radiogroup"
      aria-label="Theme"
      className={`inline-flex items-center gap-0.5 rounded-full border border-border bg-surface p-0.5 ${className}`}
    >
      {THEMES.map((t) => {
        const { label, Icon } = OPTIONS[t];
        const active = theme === t;
        return (
          <button
            key={t}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => setTheme(t)}
            className={`relative flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition ${
              active ? "text-fg" : "text-fg-subtle hover:text-fg"
            }`}
          >
            {active && (
              <motion.span
                layoutId="theme-pill"
                className="absolute inset-0 rounded-full bg-surface-muted ring-1 ring-border"
                transition={{ type: "spring", stiffness: 500, damping: 35 }}
              />
            )}
            <span className="relative">
              <Icon />
            </span>
            <span className="relative">{label}</span>
          </button>
        );
      })}
    </div>
  );
};

export default ThemeSwitcher;
