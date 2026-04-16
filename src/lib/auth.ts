// Lightweight password-gate auth for the hosted demo.
//
// Design
// ------
// - A single shared password lives in `DEMO_PASSWORD`. If the env var is
//   empty/unset, the gate is disabled and every route is public (dev mode
//   and local MVP behaviour stays unchanged).
// - On successful /login, we set an HttpOnly cookie whose value is
//   HMAC-SHA256(DEMO_PASSWORD) using DEMO_PASSWORD as the key. Rotating the
//   password invalidates every outstanding cookie.
// - All crypto goes through the Web Crypto API (`crypto.subtle`) so the same
//   helpers are usable from the Edge middleware and from Node route handlers.
//
// This is a privacy gate, not full authn. It keeps the hosted demo from being
// casually indexed or shared beyond the invitation list.
export const AUTH_COOKIE = "obligationiq_auth";
export const AUTH_COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

const encoder = new TextEncoder();

function getPassword(): string | null {
  const pw = process.env.DEMO_PASSWORD;
  if (!pw || pw.trim() === "") return null;
  return pw;
}

export function isAuthDisabled(): boolean {
  return getPassword() === null;
}

async function hmacSha256Hex(message: string, key: string): Promise<string> {
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    encoder.encode(key),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", cryptoKey, encoder.encode(message));
  const bytes = new Uint8Array(sig);
  let hex = "";
  for (let i = 0; i < bytes.length; i++) {
    hex += bytes[i].toString(16).padStart(2, "0");
  }
  return hex;
}

// Constant-time string equality check that works in the Edge runtime.
function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function buildToken(): Promise<string | null> {
  const pw = getPassword();
  if (!pw) return null;
  return hmacSha256Hex(pw, pw);
}

export async function verifyPassword(candidate: string): Promise<boolean> {
  const pw = getPassword();
  if (!pw) return true; // gate disabled → anything accepted
  return timingSafeEqual(candidate, pw);
}

export async function verifyCookie(cookieValue: string | undefined): Promise<boolean> {
  if (isAuthDisabled()) return true;
  if (!cookieValue) return false;
  const expected = await buildToken();
  if (!expected) return false;
  return timingSafeEqual(cookieValue, expected);
}
