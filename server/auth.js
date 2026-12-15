/**
 * Admin authentication: one password (ADMIN_PASSWORD) → short-lived signed token.
 * Tokens are HMAC-signed with ADMIN_TOKEN_SECRET (a random secret is generated at
 * start-up if none is set, which simply logs admins out on every restart).
 */
import crypto from "node:crypto";

const PASSWORD = process.env.ADMIN_PASSWORD || "";
const SECRET = process.env.ADMIN_TOKEN_SECRET || crypto.randomBytes(32).toString("hex");
const TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

export const isAdminConfigured = () => PASSWORD.length >= 8;

const sign = (data) => crypto.createHmac("sha256", SECRET).update(data).digest("base64url");

export function checkPassword(input) {
  if (!isAdminConfigured() || typeof input !== "string") return false;
  // Compare fixed-length digests so the check takes the same time for any input.
  const a = crypto.createHash("sha256").update(input).digest();
  const b = crypto.createHash("sha256").update(PASSWORD).digest();
  return crypto.timingSafeEqual(a, b);
}

export function issueToken() {
  const payload = Buffer.from(JSON.stringify({ role: "admin", exp: Date.now() + TTL_MS })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function verifyToken(token) {
  if (typeof token !== "string" || !token.includes(".")) return false;
  const [payload, sig] = token.split(".");
  const expected = sign(payload);
  if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return false;
  try {
    const { role, exp } = JSON.parse(Buffer.from(payload, "base64url").toString());
    return role === "admin" && exp > Date.now();
  } catch {
    return false;
  }
}

/** Express middleware guarding admin routes. */
export function requireAdmin(req, res, next) {
  const header = req.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!verifyToken(token)) return res.status(401).json({ error: "Please sign in again." });
  next();
}
