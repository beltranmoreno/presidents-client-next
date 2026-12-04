// Server-safe (no React): imported by app/layout.js.
export const THEME_KEY = "presidents.theme";

// Runs in <head> before the page paints, so there's no flash of the wrong theme.
// Keep it in step with applyTheme in utils/theme.js.
export const themeScript = `(function(){try{var t=localStorage.getItem("${THEME_KEY}");var d=t==="dark"||(t!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches);var r=document.documentElement;r.classList.toggle("dark",d);r.style.colorScheme=d?"dark":"light";}catch(e){}})();`;
