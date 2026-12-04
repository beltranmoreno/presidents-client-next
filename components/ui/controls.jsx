"use client";

import React from "react";
import { motion } from "motion/react";

export const inputClass =
  "w-full rounded-xl border border-border bg-surface px-4 py-3 text-base text-fg placeholder:text-fg-subtle focus:outline-none focus:ring-2 focus:ring-primary";

export const primaryButtonClass =
  "group flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-4 text-lg font-semibold text-primary-fg shadow-lg shadow-primary/25 transition hover:bg-primary-hover active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100";

// A titled group of fields.
export const Panel = ({ title, aside, children, className = "" }) => (
  <section className={`rounded-2xl border border-border bg-surface p-5 ${className}`}>
    {title && (
      <div className="mb-4 flex items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-fg-subtle">{title}</h2>
        {aside}
      </div>
    )}
    {children}
  </section>
);

export const Field = ({ label, hint, children }) => (
  <label className="block">
    <span className="mb-1.5 block text-sm font-medium">{label}</span>
    {children}
    {hint && <span className="mt-1 block text-xs text-fg-subtle">{hint}</span>}
  </label>
);

// − value + control.
export const Stepper = ({ label, hint, value, min, max, onChange }) => (
  <div className="flex items-center justify-between gap-4">
    <div>
      <p className="text-sm font-medium">{label}</p>
      {hint && <p className="text-xs text-fg-subtle">{hint}</p>}
    </div>
    <div className="flex items-center gap-1 rounded-xl border border-border bg-surface-muted p-1">
      <StepButton onClick={() => onChange(value - 1)} disabled={value <= min} label={`Fewer ${label}`}>
        −
      </StepButton>
      <motion.span
        key={value}
        initial={{ scale: 1.35, opacity: 0.5 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-8 text-center text-lg font-bold tabular-nums"
        aria-live="polite"
      >
        {value}
      </motion.span>
      <StepButton onClick={() => onChange(value + 1)} disabled={value >= max} label={`More ${label}`}>
        +
      </StepButton>
    </div>
  </div>
);

const StepButton = ({ children, label, ...props }) => (
  <button
    type="button"
    aria-label={label}
    className="h-9 w-9 rounded-lg text-xl font-semibold text-fg-muted transition hover:bg-surface hover:text-fg active:scale-90 disabled:opacity-30 disabled:hover:bg-transparent"
    {...props}
  >
    {children}
  </button>
);

// Pill-style single choice with a sliding highlight.
export const Segmented = ({ name, options, value, onChange, disabled = false }) => (
  <div
    role="radiogroup"
    aria-label={name}
    className={`relative grid rounded-xl border border-border bg-surface-muted p-1 ${disabled ? "opacity-50" : ""}`}
    style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
  >
    {options.map((o) => {
      const active = o.value === value;
      return (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={active}
          disabled={disabled}
          onClick={() => onChange(o.value)}
          className={`relative rounded-lg px-2 py-2 text-sm font-medium transition-colors ${
            active ? "text-primary-fg" : "text-fg-muted hover:text-fg"
          }`}
        >
          {active && (
            <motion.span
              layoutId={`seg-${name}`}
              className="absolute inset-0 rounded-lg bg-primary shadow"
              transition={{ type: "spring", stiffness: 500, damping: 35 }}
            />
          )}
          <span className="relative">{o.label}</span>
        </button>
      );
    })}
  </div>
);

// On/off switch row.
export const Toggle = ({ label, help, checked, onChange, disabled = false, indent = false }) => (
  <label
    className={`flex cursor-pointer items-start justify-between gap-4 py-3 ${indent ? "pl-5 border-l-2 border-border ml-1" : ""} ${
      disabled ? "cursor-not-allowed opacity-50" : ""
    }`}
  >
    <span>
      <span className="block text-sm font-medium">{label}</span>
      {help && <span className="mt-0.5 block text-xs text-fg-subtle">{help}</span>}
    </span>
    <span className="relative mt-0.5 shrink-0">
      <input
        type="checkbox"
        className="peer sr-only"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span
        className={`block h-6 w-11 rounded-full transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-primary ${
          checked ? "bg-primary" : "bg-border"
        }`}
      />
      <motion.span
        className="absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-surface shadow"
        animate={{ x: checked ? 20 : 0 }}
        transition={{ type: "spring", stiffness: 600, damping: 35 }}
      />
    </span>
  </label>
);

export const ErrorNote = ({ message }) =>
  message ? (
    <motion.p
      key={message}
      role="alert"
      initial={{ opacity: 0, x: 0 }}
      animate={{ opacity: 1, x: [0, -8, 8, -5, 5, 0] }}
      transition={{ duration: 0.4 }}
      className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger-soft-fg"
    >
      {message}
    </motion.p>
  ) : null;
