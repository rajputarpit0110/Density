/**
 * Density IT Solutions — API server.
 *
 *  • Internship applications with Razorpay payment (application is only
 *    marked "paid"/submitted after the payment signature is verified)
 *  • Admin API: sign in, see applications & counts, change the fee, export CSV
 *  • Runs separately from the website (../client); allowed website origins are
 *    set with CLIENT_ORIGIN
 *
 * Configure with environment variables — see .env.example.
 */
import "./env.js";
import express from "express";
import { internshipDomains } from "./internships.js";
import * as store from "./store.js";
import {
  createOrder, verifyPaymentSignature, verifyWebhookSignature,
  isRazorpayConfigured, isWebhookConfigured, razorpayKeyId,
} from "./razorpay.js";
import { checkPassword, issueToken, requireAdmin, isAdminConfigured } from "./auth.js";

const PORT = Number(process.env.PORT || 8787);
const DOMAINS = internshipDomains.map((d) => d.title);
const MIN_FEE = 1;
const MAX_FEE = 100000;

const app = express();
app.disable("x-powered-by");
// Number of proxies in front of the app (Render/most hosts: 1). Used to read the
// real client IP for rate limiting — see TRUST_PROXY in .env.example.
app.set("trust proxy", Number(process.env.TRUST_PROXY ?? 1));

app.use((req, res, next) => {
  res.set({
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "X-Frame-Options": "DENY",
    // The API only returns JSON/CSV — nothing in it may run scripts or be framed.
    "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
    "Cross-Origin-Opener-Policy": "same-origin",
  });
  if (req.secure) res.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  next();
});

/* ── CORS + origin check ──
 * Browsers send an Origin header on cross-site requests. When CLIENT_ORIGIN is set,
 * requests coming from any other website are refused (403), so another site can't
 * use a visitor's browser to call this API. Requests without an Origin header
 * (Razorpay webhooks, server-to-server, curl) are not browser cross-site calls and
 * are handled by the checks on each route (signatures, admin token, validation). */
const ALLOWED_ORIGINS = (process.env.CLIENT_ORIGIN || "")
  .split(",")
  .map((o) => o.trim().replace(/\/+$/, ""))
  .filter(Boolean);
const ENFORCE_ORIGIN = ALLOWED_ORIGINS.length > 0;

function isAllowedOrigin(req, origin) {
  if (!ENFORCE_ORIGIN) return true; // local development: CLIENT_ORIGIN not set
  if (ALLOWED_ORIGINS.includes(origin)) return true;
  // Same-origin calls (website and API on one host) are always fine.
  return origin === `${req.protocol}://${req.get("host")}`;
}

app.use("/api", (req, res, next) => {
  res.vary("Origin");
  const origin = req.get("origin");
  if (origin) {
    if (!isAllowedOrigin(req, origin)) return res.status(403).json({ error: "Origin not allowed" });
    if (ENFORCE_ORIGIN && ALLOWED_ORIGINS.includes(origin)) {
      res.set({
        "Access-Control-Allow-Origin": origin,
        "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
        "Access-Control-Expose-Headers": "Content-Disposition",
        "Access-Control-Max-Age": "600",
      });
    }
  }
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

// Admin responses contain applicants' personal data: never cache them anywhere.
app.use("/api/admin", (req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

app.get("/", (req, res) => res.json({ service: "Density IT Solutions API", status: "ok" }));

/* ── Webhook needs the raw body, so it's registered before express.json() ── */
app.post("/api/razorpay/webhook", express.raw({ type: "application/json", limit: "200kb" }), async (req, res) => {
  if (!isWebhookConfigured()) return res.status(503).json({ error: "Webhook not configured" });
  if (!verifyWebhookSignature(req.body, req.get("x-razorpay-signature"))) return res.status(400).json({ error: "Invalid signature" });
  try {
    const event = JSON.parse(req.body.toString("utf8"));
    const payment = event?.payload?.payment?.entity;
    if ((event.event === "payment.captured" || event.event === "order.paid") && payment?.order_id) {
      await store.markPaid(payment.order_id, payment.id);
    }
    res.json({ ok: true });
  } catch (err) {
    console.error("[webhook]", err);
    res.status(500).json({ error: "Webhook processing failed" });
  }
});

app.use(express.json({ limit: "20kb" }));

/* ── Small in-memory rate limiter ── */
function rateLimit({ windowMs, max }) {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now();
    const key = req.ip;
    const entry = hits.get(key);
    if (!entry || entry.reset < now) hits.set(key, { count: 1, reset: now + windowMs });
    else if (++entry.count > max) {
      res.set("Retry-After", Math.ceil((entry.reset - now) / 1000));
      return res.status(429).json({ error: "Too many attempts. Please wait a few minutes and try again." });
    }
    if (hits.size > 5000) for (const [k, v] of hits) if (v.reset < now) hits.delete(k);
    next();
  };
}

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

/* ── Validation ── */
const str = (v) => (typeof v === "string" ? v.trim() : "");
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const URL_RE = /^https?:\/\/[^\s]+\.[^\s]+$/i;

function validateApplication(body) {
  const f = {
    fullName: str(body.fullName),
    email: str(body.email).toLowerCase(),
    phone: str(body.phone).replace(/[\s-]/g, ""),
    city: str(body.city),
    college: str(body.college),
    course: str(body.course),
    domain: str(body.domain),
    portfolio: str(body.portfolio),
  };
  const errors = {};
  if (f.fullName.length < 2 || f.fullName.length > 80) errors.fullName = "Please enter your full name.";
  if (!EMAIL_RE.test(f.email) || f.email.length > 120) errors.email = "Please enter a valid email address.";
  if (!/^(\+?91)?[6-9]\d{9}$/.test(f.phone)) errors.phone = "Please enter a valid 10-digit mobile number.";
  if (f.city.length < 2 || f.city.length > 60) errors.city = "Please enter your city.";
  if (f.college.length < 2 || f.college.length > 120) errors.college = "Please enter your college or organisation.";
  if (f.course.length < 2 || f.course.length > 80) errors.course = "Please enter your course and year.";
  if (!DOMAINS.includes(f.domain)) errors.domain = "Please choose an internship domain.";
  if (f.portfolio && (!URL_RE.test(f.portfolio) || f.portfolio.length > 200)) errors.portfolio = "Please enter a full link starting with https://";
  if (body.consent !== true) errors.consent = "Please confirm you have read and agree to the terms above.";
  return { form: f, errors };
}

/* ── Public API ── */
app.get("/api/health", (req, res) => res.json({ ok: true }));

app.get("/api/internship/config", wrap(async (req, res) => {
  const s = await store.getSettings();
  res.json({
    feeInr: s.feeInr,
    applicationsOpen: s.applicationsOpen,
    paymentsEnabled: isRazorpayConfigured(),
    domains: DOMAINS,
  });
}));

app.post("/api/internship/order", rateLimit({ windowMs: 10 * 60 * 1000, max: 15 }), wrap(async (req, res) => {
  const settings = await store.getSettings();
  if (!settings.applicationsOpen) return res.status(403).json({ error: "Applications are closed right now. Please check back later." });
  if (!isRazorpayConfigured()) return res.status(503).json({ error: "Online payments are being set up. Please try again shortly." });

  const { form, errors } = validateApplication(req.body || {});
  if (Object.keys(errors).length) return res.status(400).json({ error: "Please fix the highlighted fields.", fields: errors });

  const feeInr = settings.feeInr;
  const order = await createOrder({
    amountInr: feeInr,
    receipt: `int_${Date.now()}`,
    notes: { purpose: "Internship guide & digital material", email: form.email, domain: form.domain },
  });
  const application = await store.createPendingApplication({ form, feeInr, orderId: order.id });

  res.json({
    keyId: razorpayKeyId,
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    feeInr,
    reference: application.reference,
    prefill: { name: form.fullName, email: form.email, contact: form.phone },
  });
}));

app.post("/api/internship/verify", rateLimit({ windowMs: 10 * 60 * 1000, max: 30 }), wrap(async (req, res) => {
  const orderId = str(req.body?.razorpay_order_id);
  const paymentId = str(req.body?.razorpay_payment_id);
  const signature = str(req.body?.razorpay_signature);
  if (!orderId || !paymentId || !signature) return res.status(400).json({ error: "Missing payment details." });

  const pending = await store.findByOrderId(orderId);
  if (!pending) return res.status(404).json({ error: "We couldn't find this application. Please contact us with your payment ID." });
  if (!verifyPaymentSignature({ orderId, paymentId, signature })) {
    return res.status(400).json({ error: "Payment could not be verified. If money was deducted, please contact us with your payment ID." });
  }
  const app = await store.markPaid(orderId, paymentId);
  res.json({ status: "paid", reference: app.reference, name: app.fullName, domain: app.domain });
}));

/* ── Admin API ── */
app.post("/api/admin/login", rateLimit({ windowMs: 15 * 60 * 1000, max: 10 }), (req, res) => {
  if (!isAdminConfigured()) return res.status(503).json({ error: "Admin access isn't set up. Add ADMIN_PASSWORD (8+ characters) to the server's .env file." });
  if (!checkPassword(req.body?.password)) return res.status(401).json({ error: "Incorrect password." });
  res.json({ token: issueToken() });
});

// Calendar days ("today", "last 7 days") are counted in this time zone.
const TIME_ZONE = process.env.APP_TIMEZONE || "Asia/Kolkata";
const dayKey = (date) => new Date(date).toLocaleDateString("en-CA", { timeZone: TIME_ZONE }); // YYYY-MM-DD

function summarise(apps, settings) {
  const paid = apps.filter((a) => a.status === "paid");
  const todayKey = dayKey(Date.now());
  const byDomain = Object.fromEntries(DOMAINS.map((d) => [d, 0]));
  for (const a of paid) byDomain[a.domain] = (byDomain[a.domain] || 0) + 1;
  const paidDays = paid.map((a) => dayKey(a.paidAt || a.createdAt));
  const last7 = [];
  for (let i = 6; i >= 0; i--) {
    const day = dayKey(Date.now() - i * 86400000);
    last7.push({ day, count: paidDays.filter((d) => d === day).length });
  }
  return {
    settings,
    paymentsEnabled: isRazorpayConfigured(),
    webhookEnabled: isWebhookConfigured(),
    totals: {
      applications: paid.length,
      today: paidDays.filter((d) => d === todayKey).length,
      pending: apps.length - paid.length,
      revenueInr: paid.reduce((sum, a) => sum + (a.feeInr || 0), 0),
    },
    byDomain,
    last7,
  };
}

app.get("/api/admin/summary", requireAdmin, wrap(async (req, res) => {
  res.json(summarise(await store.listApplications(), await store.getSettings()));
}));

app.get("/api/admin/applications", requireAdmin, wrap(async (req, res) => {
  res.json({ applications: await store.listApplications() });
}));

app.put("/api/admin/settings", requireAdmin, wrap(async (req, res) => {
  const patch = {};
  if (req.body?.feeInr !== undefined) {
    const fee = Number(req.body.feeInr);
    if (!Number.isInteger(fee) || fee < MIN_FEE || fee > MAX_FEE) {
      return res.status(400).json({ error: `Fee must be a whole number between ₹${MIN_FEE} and ₹${MAX_FEE}.` });
    }
    patch.feeInr = fee;
  }
  if (req.body?.applicationsOpen !== undefined) patch.applicationsOpen = Boolean(req.body.applicationsOpen);
  res.json({ settings: await store.updateSettings(patch) });
}));

// Only unpaid attempts can be deleted — paid applications are payment records.
app.delete("/api/admin/applications/:id", requireAdmin, wrap(async (req, res) => {
  const result = await store.deleteUnpaidApplication(req.params.id);
  if (result === "paid") return res.status(409).json({ error: "Paid applications can't be deleted." });
  res.status(result === "deleted" ? 200 : 404).json({ ok: result === "deleted" });
}));

const CSV_COLS = ["reference", "status", "fullName", "email", "phone", "city", "college", "course", "domain", "portfolio", "feeInr", "paymentId", "orderId", "createdAt", "paidAt"];
const csvCell = (v) => {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // stop spreadsheet formula injection
  return `"${s.replace(/"/g, '""')}"`;
};

app.get("/api/admin/applications.csv", requireAdmin, wrap(async (req, res) => {
  const rows = (await store.listApplications()).filter((a) => req.query.all === "1" || a.status === "paid");
  const csv = [CSV_COLS.join(","), ...rows.map((a) => CSV_COLS.map((c) => csvCell(a[c])).join(","))].join("\r\n");
  res.set({ "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="internship-applications-${new Date().toISOString().slice(0, 10)}.csv"` });
  res.send("﻿" + csv);
}));

app.use("/api", (req, res) => res.status(404).json({ error: "Not found" }));

app.use((err, req, res, next) => {
  // Malformed or oversized request bodies: a client error, not worth logging in full.
  if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid request." });
  if (err.type === "entity.too.large") return res.status(413).json({ error: "Request is too large." });
  console.error("[api]", err);
  res.status(err.status || 500).json({ error: err.status === 502 ? "Payment service error. Please try again." : "Something went wrong. Please try again." });
});

/* ── Keep-alive: Render's free plan puts a service to sleep after 15 minutes
 * without requests. Pinging our own public URL every 10 minutes counts as a
 * request, so the API stays awake. Render sets RENDER_EXTERNAL_URL itself;
 * KEEP_ALIVE_URL overrides it, and KEEP_ALIVE=off turns this off. */
const KEEP_ALIVE_URL = (process.env.KEEP_ALIVE_URL || process.env.RENDER_EXTERNAL_URL || "").replace(/\/+$/, "");
const KEEP_ALIVE_MS = 10 * 60 * 1000;

function startKeepAlive() {
  if (!KEEP_ALIVE_URL || process.env.KEEP_ALIVE === "off") return;
  const ping = async () => {
    try {
      const res = await fetch(`${KEEP_ALIVE_URL}/api/health`, { signal: AbortSignal.timeout(30_000) });
      if (!res.ok) console.warn(`[keep-alive] ping returned ${res.status}`);
    } catch (err) {
      console.warn("[keep-alive] ping failed:", err.message);
    }
  };
  setInterval(ping, KEEP_ALIVE_MS).unref();
  console.log(`  Keep-alive: pinging ${KEEP_ALIVE_URL}/api/health every 10 minutes`);
}

app.listen(PORT, () => {
  console.log(`API ready on http://localhost:${PORT}`);
  if (!isRazorpayConfigured()) console.warn("  ⚠ Razorpay keys missing — set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env");
  if (!isAdminConfigured()) console.warn("  ⚠ ADMIN_PASSWORD missing — admin panel is disabled");
  if (ENFORCE_ORIGIN) console.log(`  Allowed website origin(s): ${ALLOWED_ORIGINS.join(", ")}`);
  else console.warn("  ⚠ CLIENT_ORIGIN not set — requests from any website are accepted (fine for local development; set it in production)");
  startKeepAlive();
});
