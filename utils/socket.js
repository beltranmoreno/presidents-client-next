import { io } from "socket.io-client";
import { getToken } from "./auth";
import { backendUrl } from "./config";

const socket = io(backendUrl, {
  autoConnect: false, // Pages connect when they need it.
  transports: ["websocket", "polling"],
  // Sent on every (re)connect so the server knows who this is.
  auth: (cb) => cb({ token: getToken() }),
});

// Reconnect so the server picks up a new session (after sign in / sign out).
export function reconnectSocket() {
  if (socket.connected || socket.active) {
    socket.disconnect();
    socket.connect();
  }
}

export default socket;
