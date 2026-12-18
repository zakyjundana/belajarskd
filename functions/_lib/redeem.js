export function redeemEnabled(env) {
  return env?.REDEEM_ENABLED === "true" &&
    typeof env.REDEEM_ADMIN_USER_IDS === "string" &&
    env.REDEEM_ADMIN_USER_IDS.split(",").some(id => id.trim().length > 0);
}

const TOKEN_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function normalizeRedeemToken(value) {
  if (typeof value !== "string") return null;
  const normalized = value.trim().toUpperCase();
  return /^BSKD-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/.test(normalized)
    ? normalized
    : null;
}

export async function hashRedeemToken(token) {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(token)
  );
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0")
  ).join("");
}

export function generateRedeemToken() {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  const groups = [];

  for (let offset = 0; offset < bytes.length; offset += 4) {
    let group = "";
    for (let index = offset; index < offset + 4; index += 1) {
      group += TOKEN_ALPHABET[bytes[index] % TOKEN_ALPHABET.length];
    }
    groups.push(group);
  }

  return "BSKD-" + groups.join("-");
}

export function addUtcDays(isoTimestamp, days) {
  const timestamp = Date.parse(isoTimestamp);
  if (!Number.isFinite(timestamp) || !Number.isSafeInteger(days) || days < 1) {
    return null;
  }
  return new Date(timestamp + days * 24 * 60 * 60 * 1000).toISOString();
}

export function isRedeemAdmin(userId, env) {
  if (typeof userId !== "string" || !userId || typeof env?.REDEEM_ADMIN_USER_IDS !== "string") {
    return false;
  }
  const allowed = env.REDEEM_ADMIN_USER_IDS.split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  return allowed.includes(userId);
}
