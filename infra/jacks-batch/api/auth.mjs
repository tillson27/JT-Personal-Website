import { createHmac, timingSafeEqual } from "node:crypto";

const mac = (secret, value) => createHmac("sha256", secret).update(value).digest("base64url");

export function safeEqual(a, b) {
  const x = Buffer.from(mac("cmp", String(a)));
  const y = Buffer.from(mac("cmp", String(b)));
  return timingSafeEqual(x, y);
}

export const normalise = (v) => (typeof v === "string" ? v.trim().toLowerCase().slice(0, 100) : "");

export function sign(secret, payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${mac(secret, body)}`;
}

export function verify(secret, token, now = Date.now()) {
  const [body, sig] = String(token ?? "").split(".");
  if (!body || !sig || !safeEqual(mac(secret, body), sig)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString());
    return payload.exp > now ? payload : null;
  } catch {
    return null;
  }
}
