/**
 * Minimal Razorpay helpers (no SDK needed).
 * Docs: https://razorpay.com/docs/payments/server-integration/nodejs/
 */
import crypto from "node:crypto";

const KEY_ID = process.env.RAZORPAY_KEY_ID || "";
const KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || "";
const WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET || "";

export const razorpayKeyId = KEY_ID;
export const isRazorpayConfigured = () => Boolean(KEY_ID && KEY_SECRET);
export const isWebhookConfigured = () => Boolean(WEBHOOK_SECRET);

/** Creates an order. `amountInr` is in rupees; Razorpay expects paise. */
export async function createOrder({ amountInr, receipt, notes }) {
  const amount = Math.round(amountInr * 100);
  if (!Number.isInteger(amount) || amount < 100) throw new Error("Order amount must be at least ₹1 (100 paise).");
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Basic " + Buffer.from(`${KEY_ID}:${KEY_SECRET}`).toString("base64"),
    },
    body: JSON.stringify({ amount, currency: "INR", receipt, notes }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = res.status === 401
      ? "Razorpay rejected the API keys: check RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET (and that test/live keys aren't mixed)."
      : data?.error?.description || `Razorpay order failed (${res.status})`;
    throw Object.assign(new Error(msg), { status: 502 });
  }
  return data; // { id, amount, currency, ... }
}

function safeEqualHex(a, b) {
  const ab = Buffer.from(String(a), "utf8");
  const bb = Buffer.from(String(b), "utf8");
  return ab.length === bb.length && crypto.timingSafeEqual(ab, bb);
}

/** Verifies the signature Razorpay Checkout returns after a successful payment. */
export function verifyPaymentSignature({ orderId, paymentId, signature }, secret = KEY_SECRET) {
  if (!secret || !orderId || !paymentId || !signature) return false;
  const expected = crypto.createHmac("sha256", secret).update(`${orderId}|${paymentId}`).digest("hex");
  return safeEqualHex(expected, signature);
}

/** Verifies a webhook call (raw request body + X-Razorpay-Signature header). */
export function verifyWebhookSignature(rawBody, signature, secret = WEBHOOK_SECRET) {
  if (!secret || !signature) return false;
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  return safeEqualHex(expected, signature);
}
