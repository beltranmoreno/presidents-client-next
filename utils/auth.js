// Accounts live on the game server. It's on another domain, so instead of cookies
// we keep the session token from the "set-auth-token" header in localStorage and
// send it as a bearer token (to the API and to the socket).
import { createAuthClient } from "better-auth/client";
import { anonymousClient, usernameClient } from "better-auth/client/plugins";
import { backendUrl } from "./config";

const TOKEN_KEY = "presidents.token";

export const getToken = () => (typeof window === "undefined" ? "" : localStorage.getItem(TOKEN_KEY) || "");
export const setToken = (t) => (t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY));

export const authClient = createAuthClient({
  baseURL: backendUrl,
  plugins: [anonymousClient(), usernameClient()],
  fetchOptions: {
    // Token auth only: no cookies, so cross-origin requests stay simple.
    credentials: "omit",
    auth: { type: "Bearer", token: () => getToken() },
    onSuccess: (ctx) => {
      const token = ctx.response.headers.get("set-auth-token");
      if (token) setToken(token);
    },
  },
});

// Call the accounts API. Resolves to the JSON body; throws Error(message) on failure.
export async function api(path, { method = "GET", body } = {}) {
  const res = await fetch(`${backendUrl}/api${path}`, {
    method,
    headers: {
      authorization: `Bearer ${getToken()}`,
      ...(body ? { "content-type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

// Which sign-in options the server has turned on.
export async function fetchAuthFeatures() {
  try {
    const d = await fetch(`${backendUrl}/health`).then((r) => r.json());
    return { google: !!d.google, passwordReset: !!d.passwordReset };
  } catch {
    return { google: false, passwordReset: false };
  }
}

/*
  Google sign-in in a popup. The popup runs the whole OAuth flow on the server's
  domain and posts the new session token back here, so no cookies cross domains.
  Call it straight from a click handler, before any await, or browsers block the popup.
  Resolves to the token. Rejects with Error(message); err.cancelled when the popup was closed.
*/
export function googlePopup() {
  const serverOrigin = new URL(backendUrl).origin;
  const nonce = crypto.randomUUID();
  const url = new URL(`${backendUrl}/api/auth/oauth-popup/start`);
  url.search = new URLSearchParams({ provider: "google", popupOrigin: window.location.origin, popupNonce: nonce });
  const w = 480;
  const h = 640;
  const left = Math.round(window.screenX + (window.outerWidth - w) / 2);
  const top = Math.round(window.screenY + (window.outerHeight - h) / 2);
  const popup = window.open(url, "presidents-google", `width=${w},height=${h},left=${left},top=${top}`);
  if (!popup) return Promise.reject(new Error("Allow pop-ups for this site to sign in with Google."));

  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = (fn, value) => {
      if (settled) return;
      settled = true;
      window.removeEventListener("message", onMessage);
      clearInterval(poll);
      fn(value);
    };
    const onMessage = (e) => {
      if (e.origin !== serverOrigin || e.data?.type !== "better-auth:oauth-popup" || e.data.nonce !== nonce) return;
      if (typeof e.data.token === "string" && e.data.token) finish(resolve, e.data.token);
      else finish(reject, new Error(e.data.error?.description || "Google sign-in didn't work. Try again."));
    };
    // Closed without an answer: cancelled. A short grace period lets a message
    // posted just before the popup closed itself arrive first.
    const poll = setInterval(() => {
      if (!popup.closed) return;
      clearInterval(poll);
      setTimeout(() => {
        const err = new Error("Sign-in cancelled.");
        err.cancelled = true;
        finish(reject, err);
      }, 1000);
    }, 400);
    window.addEventListener("message", onMessage);
  });
}
