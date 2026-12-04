// The public address of the site, for absolute links in previews (Open Graph).
// Set NEXT_PUBLIC_SITE_URL in production; Vercel's own URL is the fallback.
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
  "http://localhost:3000";

// A game code as it may appear in a link, or null.
export const cleanCode = (code) => {
  const c = String(code || "").trim().toUpperCase();
  return /^[A-Z0-9]{4,8}$/.test(c) ? c : null;
};
