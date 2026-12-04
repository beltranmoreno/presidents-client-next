"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { api, authClient, fetchAuthFeatures, getToken, googlePopup, setToken } from "@/utils/auth";
import socket, { reconnectSocket } from "@/utils/socket";
import WelcomeOverlay from "./WelcomeOverlay";
import LevelUpOverlay from "./LevelUpOverlay";
import { Spade, UserPlus, X } from "lucide-react";

const AccountContext = createContext(null);

const toUser = (u) => ({
  id: u.id,
  name: u.name,
  username: u.displayUsername || u.username || null,
  isGuest: !!u.isAnonymous,
  termsAccepted: !!u.termsAcceptedAt,
});

// The current session, signing in as a new guest if there's none. Calls made
// while one is in flight share it, so a page never creates two guests.
let inFlight = null;
function fetchOrCreateSession() {
  if (!inFlight) {
    inFlight = (async () => {
      try {
        let { data, error } = await authClient.getSession();
        if (error) throw error;
        if (!data) {
          const res = await authClient.signIn.anonymous();
          if (res.error) throw res.error;
          ({ data } = await authClient.getSession());
        }
        return data || null;
      } catch {
        return null;
      } finally {
        inFlight = null;
      }
    })();
  }
  return inFlight;
}

const errorMessage = (error, fallback) => error?.message || fallback;

/*
  Everyone has an account from their first visit: a guest one, created
  automatically. Signing up (or in) turns it into a real one and keeps the stats.
  status: "loading" | "ready" | "unavailable" (server without accounts, or offline).
*/
export function AccountProvider({ children }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading");
  const [notices, setNotices] = useState([]);
  const [friendsVersion, setFriendsVersion] = useState(0); // bumps when friends change
  const [online, setOnline] = useState({}); // userId -> bool, from live presence events
  const [features, setFeatures] = useState({ google: false, passwordReset: false });
  const [welcome, setWelcome] = useState(null); // { kind: "new" | "back", user } while the welcome shows
  const closeWelcome = useCallback(() => setWelcome(null), []);
  const [progress, setProgress] = useState(null); // { xp, level, into, needed }
  const [badges, setBadges] = useState(null); // weekly medals: { gold, silver, bronze, best, lastWeekRank }
  const [cosmetics, setCosmeticsState] = useState(null); // { cardBack, felt, frame }
  const [award, setAward] = useState(null); // XP from the latest round: { xp, breakdown, before, after, id }
  const [levelUp, setLevelUp] = useState(null); // { from, to } while the celebration shows
  const celebrated = useRef(new Set());
  const closeLevelUp = useCallback(() => setLevelUp(null), []);
  const clearAward = useCallback(() => setAward(null), []);
  // Called by the results screen once the XP bar has filled past a level.
  const celebrateLevelUp = useCallback((a) => {
    if (!a || celebrated.current.has(a.id)) return;
    celebrated.current.add(a.id);
    setLevelUp({ from: a.before.level, to: a.after.level });
  }, []);

  useEffect(() => {
    fetchAuthFeatures().then(setFeatures);
  }, []);

  const loadSession = useCallback(async () => {
    const data = await fetchOrCreateSession();
    if (!data) {
      setUser(null);
      setStatus("unavailable");
      return null;
    }
    setUser(toUser(data.user));
    setStatus("ready");
    return toUser(data.user);
  }, []);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  // After signing in, up or out: refresh the user and re-authenticate the socket.
  const sessionChanged = useCallback(async () => {
    const u = await loadSession();
    reconnectSocket();
    setFriendsVersion((v) => v + 1);
    return u;
  }, [loadSession]);

  const signUp = useCallback(
    async ({ username, email, password, acceptTerms }) => {
      const { error } = await authClient.signUp.email({ email, password, name: username, username, acceptTerms });
      if (error) throw new Error(errorMessage(error, "Could not create the account."));
      const u = await sessionChanged();
      if (u) setWelcome({ kind: "new", user: u });
      return u;
    },
    [sessionChanged]
  );

  const signIn = useCallback(
    async ({ identifier, password }) => {
      const id = identifier.trim();
      const { error } = id.includes("@")
        ? await authClient.signIn.email({ email: id, password })
        : await authClient.signIn.username({ username: id, password });
      if (error) throw new Error(errorMessage(error, "Wrong username or password."));
      const u = await sessionChanged();
      if (u) setWelcome({ kind: "back", user: u });
      return u;
    },
    [sessionChanged]
  );

  // Google, in a popup. Must run straight from a click (the popup opens before any await).
  // The guest's rounds move to the Google account. acceptTerms: the player ticked the
  // terms box first (on "Create account"); otherwise new Google accounts accept on the profile.
  const signInGoogle = useCallback(
    async ({ acceptTerms = false } = {}) => {
      const guestToken = user?.isGuest ? getToken() : null;
      const token = await googlePopup();
      setToken(token);
      if (guestToken) await api("/claim-guest", { method: "POST", body: { guestToken } }).catch(() => {});
      if (acceptTerms) await api("/accept-terms", { method: "POST" }).catch(() => {});
      const u = await sessionChanged();
      // A Google account without a username was just made.
      if (u) setWelcome({ kind: u.username ? "back" : "new", user: u });
      return u;
    },
    [user, sessionChanged]
  );

  const acceptTerms = useCallback(async () => {
    await api("/accept-terms", { method: "POST" });
    return loadSession();
  }, [loadSession]);

  // Email a reset link that opens /reset-password.
  const requestPasswordReset = useCallback(async (email) => {
    const { error } = await authClient.requestPasswordReset({
      email: email.trim(),
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) throw new Error(errorMessage(error, "Could not send the email. Try again."));
  }, []);

  const resetPassword = useCallback(async ({ token, password }) => {
    const { error } = await authClient.resetPassword({ token, newPassword: password });
    if (error) throw new Error(errorMessage(error, "That link has expired. Ask for a new one."));
  }, []);

  // Accounts made with Google start without a username.
  const setUsername = useCallback(
    async (username) => {
      const { error } = await authClient.updateUser({ username: username.trim() });
      if (error) throw new Error(errorMessage(error, "Could not save that username."));
      setFriendsVersion((v) => v + 1);
      return loadSession();
    },
    [loadSession]
  );

  // Permanently delete the account ({ password } or { confirm: username }), then
  // carry on as a fresh guest.
  const deleteAccount = useCallback(
    async (confirmation) => {
      await api("/delete-account", { method: "POST", body: confirmation });
      setToken(null);
      return sessionChanged();
    },
    [sessionChanged]
  );

  // Back to a fresh guest.
  const signOut = useCallback(async () => {
    await authClient.signOut().catch(() => {});
    setToken(null);
    return sessionChanged();
  }, [sessionChanged]);

  // Level progress for the signed-in player (guests too).
  useEffect(() => {
    if (status !== "ready" || !user) return;
    api("/me")
      .then((d) => {
        setProgress(d.progress);
        setBadges(d.badges || null);
        setCosmeticsState(d.cosmetics || null);
      })
      .catch(() => {});
  }, [status, user]);

  // Equip unlocked items ({ cardBack?, felt?, frame? }). Shows the change right away.
  const saveCosmetics = useCallback(
    async (change) => {
      const before = cosmetics;
      setCosmeticsState((c) => ({ ...(c || {}), ...change }));
      try {
        const d = await api("/cosmetics", { method: "POST", body: change });
        setCosmeticsState(d.cosmetics);
      } catch (err) {
        setCosmeticsState(before);
        throw err;
      }
    },
    [cosmetics]
  );

  // XP after every round the player finishes.
  useEffect(() => {
    if (status !== "ready") return;
    const onXp = (a) => {
      setAward({ ...a, id: `${Date.now()}-${Math.random()}` });
      setProgress(a.after);
    };
    socket.on("xpAwarded", onXp);
    return () => socket.off("xpAwarded", onXp);
  }, [status]);

  // Signed-in players stay connected so friends see them online and can invite them.
  const isMember = status === "ready" && user && !user.isGuest;
  useEffect(() => {
    if (!isMember) return;
    if (!socket.connected) socket.connect();

    const push = (notice) =>
      setNotices((n) => [...n.filter((x) => x.key !== notice.key).slice(-2), notice]);
    const onInvite = (inv) =>
      push({ key: `invite-${inv.gameCode}`, type: "invite", ...inv, at: Date.now() });
    const onRequest = ({ from }) => {
      setFriendsVersion((v) => v + 1);
      push({ key: `request-${from.id}`, type: "request", from, at: Date.now() });
    };
    const onFriendsChanged = () => setFriendsVersion((v) => v + 1);
    const onPresence = ({ userId, online: isOnline }) => setOnline((o) => ({ ...o, [userId]: isOnline }));

    socket.on("gameInvite", onInvite);
    socket.on("friendRequest", onRequest);
    socket.on("friendsChanged", onFriendsChanged);
    socket.on("presence", onPresence);
    return () => {
      socket.off("gameInvite", onInvite);
      socket.off("friendRequest", onRequest);
      socket.off("friendsChanged", onFriendsChanged);
      socket.off("presence", onPresence);
    };
  }, [isMember]);

  // Invites expire after 30 seconds; requests after 10.
  useEffect(() => {
    if (!notices.length) return;
    const t = setInterval(() => {
      const now = Date.now();
      setNotices((n) => n.filter((x) => now - x.at < (x.type === "invite" ? 30000 : 10000)));
    }, 1000);
    return () => clearInterval(t);
  }, [notices.length]);

  const dismiss = (key) => setNotices((n) => n.filter((x) => x.key !== key));

  const value = {
    user,
    status,
    features,
    signUp,
    signIn,
    signInGoogle,
    signOut,
    requestPasswordReset,
    resetPassword,
    setUsername,
    acceptTerms,
    deleteAccount,
    progress,
    badges,
    cosmetics,
    saveCosmetics,
    award,
    clearAward,
    celebrateLevelUp,
    refresh: loadSession,
    friendsVersion,
    online,
  };

  return (
    <AccountContext.Provider value={value}>
      {children}
      <WelcomeOverlay welcome={welcome} onDone={closeWelcome} />
      <LevelUpOverlay levelUp={levelUp} onDone={closeLevelUp} />
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-3">
        <AnimatePresence>
          {notices.map((n) => (
            <motion.div
              key={n.key}
              layout
              initial={{ opacity: 0, y: 30, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 420, damping: 30 }}
              className="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-2xl border border-border bg-surface p-3 shadow-2xl"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-lg">
                {n.type === "invite" ? <Spade size={18} /> : <UserPlus size={18} />}
              </span>
              <p className="min-w-0 flex-1 text-sm">
                {n.type === "invite" ? (
                  <>
                    <b>{n.from.username || n.from.name}</b> invited you to a game
                    <span className="block text-xs text-fg-subtle">
                      {n.seatsLeft} seat{n.seatsLeft === 1 ? "" : "s"} left
                    </span>
                  </>
                ) : (
                  <>
                    <b>{n.from.username || n.from.name}</b> wants to be friends
                  </>
                )}
              </p>
              <button
                onClick={() => {
                  dismiss(n.key);
                  router.push(n.type === "invite" ? `/join?gameCode=${encodeURIComponent(n.gameCode)}` : "/friends");
                }}
                className="rounded-lg bg-primary px-3 py-1.5 text-sm font-semibold text-primary-fg hover:bg-primary-hover"
              >
                {n.type === "invite" ? "Join" : "View"}
              </button>
              <button
                onClick={() => dismiss(n.key)}
                aria-label="Dismiss"
                className="rounded-lg px-1.5 py-1 text-fg-subtle hover:text-fg"
              >
                <X size={16} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </AccountContext.Provider>
  );
}

export const useAccount = () => useContext(AccountContext);
