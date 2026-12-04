"use client";

// Light / dark / auto ("system": follow the device). The choice is kept in
// localStorage; the resolved theme is the "dark" class on <html>.
import { useCallback, useEffect, useSyncExternalStore } from "react";
import { THEME_KEY } from "./themeScript";

export const THEMES = ["light", "system", "dark"];
const EVENT = "presidents:theme";

const readTheme = () => {
  try {
    const t = localStorage.getItem(THEME_KEY);
    return THEMES.includes(t) ? t : "system";
  } catch {
    return "system";
  }
};

const systemDark = () => window.matchMedia("(prefers-color-scheme: dark)").matches;

function applyTheme(theme) {
  const dark = theme === "dark" || (theme === "system" && systemDark());
  const root = document.documentElement;
  root.classList.toggle("dark", dark);
  root.style.colorScheme = dark ? "dark" : "light";
}

const subscribe = (cb) => {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb); // other tabs
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
};

// [theme, setTheme]. theme is "system" on the server and until hydrated.
export function useTheme() {
  const theme = useSyncExternalStore(subscribe, readTheme, () => "system");

  useEffect(() => {
    applyTheme(theme);
    if (theme !== "system") return;
    // Auto: follow the device when it switches.
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyTheme("system");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [theme]);

  const setTheme = useCallback((t) => {
    try {
      if (t === "system") localStorage.removeItem(THEME_KEY);
      else localStorage.setItem(THEME_KEY, t);
    } catch {}
    applyTheme(t);
    window.dispatchEvent(new Event(EVENT));
  }, []);

  return [theme, setTheme];
}
