import type { BatchState, RosterEntry, Survey } from "./types";

const BASE = (
  import.meta.env.VITE_JACKS_BATCH_API ?? (import.meta.env.DEV ? "http://localhost:8787" : "")
).replace(/\/$/, "");
const TOKEN_KEY = "jacks-batch:token:v1";

export class ApiError extends Error {}

export const token = {
  get: () => {
    try {
      return window.localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set: (value: string | null) => {
    try {
      if (value) window.localStorage.setItem(TOKEN_KEY, value);
      else window.localStorage.removeItem(TOKEN_KEY);
    } catch {
      /* private browsing: they sign in again next visit */
    }
  },
};

async function call<T>(method: string, path: string, body?: unknown, auth?: string | null): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers: {
        ...(body ? { "content-type": "application/json" } : {}),
        ...(auth ? { authorization: `Bearer ${auth}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError("offline");
  }
  const data = await res.json().catch(() => ({ error: "server" }));
  if (!res.ok) throw new ApiError(data.error ?? "server");
  return data as T;
}

const MESSAGES: Record<string, string> = {
  "wrong-password": "That's not the password. Hint: whose weekend is it?",
  "slow-down": "Too many tries. Wait 15 minutes and try again.",
  "signed-out": "You've been signed out. Sign in again to continue.",
  "title-taken": "Someone just grabbed that one. Pick another.",
  "photo-too-big": "That photo is too big. Try a different one.",
  "not-a-photo": "That file didn't work as a photo. Try a JPG or a screenshot.",
  offline: "Couldn't connect. Check your signal and try again.",
};

export const messageFor = (err: unknown) =>
  (err instanceof Error && MESSAGES[err.message]) || "Something went wrong on our end. Try again in a minute.";

export const enter = (password: string) => call<{ people: RosterEntry[] }>("POST", "/enter", { password });

export const claim = (input: { password: string; id: string }) =>
  call<{ token: string }>("POST", "/claim", input);

export async function fetchState(auth: string): Promise<BatchState> {
  const state = await call<BatchState>("GET", "/state", undefined, auth);
  if (state.me.photo) state.me.photo = `${BASE}${state.me.photo}`;
  return state;
}

export const saveSurvey = (auth: string, survey: Survey) => call("PUT", "/survey", { survey }, auth);

export const hideChirp = (auth: string, from: string, hidden: boolean) =>
  call("PUT", "/chirp", { from, hidden }, auth);

export const savePhoto = (auth: string, dataUrl: string) =>
  call("PUT", "/photo", { jpeg: dataUrl.split(",")[1] }, auth);
