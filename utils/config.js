// Game server URL (sockets, accounts API).
export const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:4000";

// Where players reach you about their data and the terms (shown in the legal pages).
export const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "";

// Date of the current Terms of Service and Privacy Policy.
export const legalUpdated = "December 3, 2026";
