import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

const MIN_AGE_MS = 2_000;
const MAX_AGE_MS = 20 * 60 * 1000;

function signingKey() {
  const secret = process.env.CONTACT_TOKEN_SECRET?.trim();
  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error("CONTACT_TOKEN_SECRET must contain at least 32 bytes");
  }
  return createHash("sha256").update(`ksl-contact-v1:${secret}`).digest();
}

function sign(payload: string) {
  return createHmac("sha256", signingKey()).update(payload).digest("base64url");
}

/** Short-lived proof that the browser loaded the form before posting. */
export function issueContactToken() {
  const payload = Buffer.from(
    JSON.stringify({
      iat: Date.now(),
      exp: Date.now() + MAX_AGE_MS,
      n: randomBytes(16).toString("base64url"),
    })
  ).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function verifyContactToken(token: unknown): "ok" | "invalid" | "too_fast" {
  if (typeof token !== "string" || token.length > 500) return "invalid";
  const dot = token.indexOf(".");
  if (dot <= 0) return "invalid";
  const payload = token.slice(0, dot);
  const signature = token.slice(dot + 1);
  const expected = sign(payload);
  const left = Buffer.from(signature);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) return "invalid";

  try {
    const body = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { iat?: unknown; exp?: unknown };
    if (typeof body.iat !== "number" || typeof body.exp !== "number") return "invalid";
    const now = Date.now();
    if (body.exp < now || body.iat > now + 30_000) return "invalid";
    if (now - body.iat < MIN_AGE_MS) return "too_fast";
    return "ok";
  } catch {
    return "invalid";
  }
}

/** Turnstile is not used. Contact stays limited by the form challenge, field whitelist, and hourly cap. */
export async function verifyTurnstile(_token: unknown, _ip: string) {
  return true;
}
