/**
 * Density IT Solutions — API server.
 *
 *  • Internship applications with Razorpay payment (application is only
 *    marked "paid"/submitted after the payment signature is verified)
 *  • Admin API: sign in, see applications & counts, change the fee, export CSV
 *  • Campus ambassadors: sign up for a personal code; students who use it get a
 *    discount and the ambassador earns a reward per successful registration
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
const MAX_PERCENT = 50; // cap for the student discount and the ambassador reward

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
const PHONE_RE = /^(\+?91)?[6-9]\d{9}$/;
const UPI_RE = /^[a-z0-9._-]{2,64}@[a-z][a-z0-9]{1,63}$/i;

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
  if (!PHONE_RE.test(f.phone)) errors.phone = "Please enter a valid 10-digit mobile number.";
  if (f.city.length < 2 || f.city.length > 60) errors.city = "Please enter your city.";
  if (f.college.length < 2 || f.college.length > 120) errors.college = "Please enter your college or organisation.";
  if (f.course.length < 2 || f.course.length > 80) errors.course = "Please enter your course and year.";
  if (!DOMAINS.includes(f.domain)) errors.domain = "Please choose an internship domain.";
  if (f.portfolio && (!URL_RE.test(f.portfolio) || f.portfolio.length > 200)) errors.portfolio = "Please enter a full link starting with https://";
  if (body.consent !== true) errors.consent = "Please confirm you have read and agree to the terms above.";
  return { form: f, errors };
}

function validateAmbassador(body) {
  const f = {
    fullName: str(body.fullName),
    email: str(body.email).toLowerCase(),
    phone: str(body.phone).replace(/[\s-]/g, ""),
    college: str(body.college),
    course: str(body.course),
    city: str(body.city),
    upiId: str(body.upiId).toLowerCase(),
  };
  const errors = {};
  if (f.fullName.length < 2 || f.fullName.length > 80) errors.fullName = "Please enter your full name.";
  if (!EMAIL_RE.test(f.email) || f.email.length > 120) errors.email = "Please enter a valid email address.";
  if (!PHONE_RE.test(f.phone)) errors.phone = "Please enter a valid 10-digit mobile number.";
  if (f.college.length < 2 || f.college.length > 120) errors.college = "Please enter your college name.";
  if (f.course.length < 2 || f.course.length > 80) errors.course = "Please enter your course and year.";
  if (f.city.length < 2 || f.city.length > 60) errors.city = "Please enter your city.";
  if (!UPI_RE.test(f.upiId)) errors.upiId = "Please enter a valid UPI ID, e.g. name@okaxis";
  if (body.consent !== true) errors.consent = "Please confirm you agree to the programme terms.";
  return { form: f, errors };
}

const ENQUIRY_LIMITS = { name: 80, email: 120, company: 120, service: 80, budget: 60, message: 3000 };

function validateEnquiry(body) {
  const f = Object.fromEntries(Object.keys(ENQUIRY_LIMITS).map((k) => [k, str(body?.[k])]));
  f.email = f.email.toLowerCase();
  const errors = {};
  if (f.name.length < 2) errors.name = "Please enter your name.";
  if (!EMAIL_RE.test(f.email)) errors.email = "Please enter a valid email address.";
  if (!f.service) errors.service = "Please choose a service.";
  if (f.message.length < 10) errors.message = "Please tell us a little about your project (10+ characters).";
  for (const [k, max] of Object.entries(ENQUIRY_LIMITS)) {
    if (f[k].length > max && !errors[k]) errors[k] = `Please keep this under ${max} characters.`;
  }
  return { form: f, errors };
}

/** Public view of the discount/reward rules, worked out for the current fee. */
function couponTerms(settings) {
  const p = store.priceFor(settings, true);
  return {
    discountPercent: settings.studentDiscountPercent,
    rewardPercent: settings.ambassadorRewardPercent,
    discountInr: p.discountInr,
    payableWithCodeInr: p.payableInr,
    rewardInr: p.rewardInr,
  };
}

const maskUpi = (upi) => upi.replace(/^(.{2}).*(@.*)$/, (_, a, b) => `${a}•••${b}`);

/* ── Public API ── */
app.get("/api/health", (req, res) => res.json({ ok: true }));

app.get("/api/internship/config", wrap(async (req, res) => {
  const s = await store.getSettings();
  res.json({
    feeInr: s.feeInr,
    applicationsOpen: s.applicationsOpen,
    paymentsEnabled: isRazorpayConfigured(),
    domains: DOMAINS,
    coupon: couponTerms(s),
  });
}));

/* ── Coupon codes & campus ambassadors ── */
const ambassadorLimiter = rateLimit({ windowMs: 10 * 60 * 1000, max: 20 });

app.get("/api/coupon/:code", rateLimit({ windowMs: 10 * 60 * 1000, max: 40 }), wrap(async (req, res) => {
  const amb = await store.findActiveCode(req.params.code);
  if (!amb) return res.status(404).json({ error: "This code isn't valid. Please check it and try again." });
  const settings = await store.getSettings();
  const p = store.priceFor(settings, true);
  res.json({ code: amb.code, discountPercent: settings.studentDiscountPercent, feeInr: p.feeInr, discountInr: p.discountInr, payableInr: p.payableInr });
}));

app.post("/api/ambassador/register", ambassadorLimiter, wrap(async (req, res) => {
  const { form, errors } = validateAmbassador(req.body || {});
  if (Object.keys(errors).length) return res.status(400).json({ error: "Please fix the highlighted fields.", fields: errors });
  const result = await store.createAmbassador(form);
  if (result.duplicate) {
    const field = result.duplicate;
    return res.status(409).json({
      error: "You're already registered as an ambassador. Use “Find my code” with your email and mobile number.",
      fields: { [field]: `This ${field === "email" ? "email" : "mobile number"} is already registered.` },
    });
  }
  const settings = await store.getSettings();
  res.status(201).json({ code: result.ambassador.code, name: result.ambassador.fullName, ...couponTerms(settings) });
}));

app.post("/api/ambassador/me", ambassadorLimiter, wrap(async (req, res) => {
  const email = str(req.body?.email).toLowerCase();
  const phone = str(req.body?.phone).replace(/[\s-]/g, "");
  if (!EMAIL_RE.test(email) || !PHONE_RE.test(phone)) return res.status(400).json({ error: "Enter the email and mobile number you registered with." });
  const found = await store.findAmbassadorByLogin(email, phone);
  if (!found) return res.status(404).json({ error: "No ambassador found with this email and mobile number." });
  const { ambassador: a, stats, referrals } = found;
  res.json({
    code: a.code,
    name: a.fullName,
    active: a.status === "active",
    upiId: maskUpi(a.upiId),
    stats,
    referrals,
    ...couponTerms(await store.getSettings()),
  });
}));

// Contact-page enquiry: saved for the admin panel.
app.post("/api/contact", rateLimit({ windowMs: 10 * 60 * 1000, max: 5 }), wrap(async (req, res) => {
  if (str(req.body?.website)) return res.status(201).json({ ok: true }); // honeypot: pretend it worked
  const { form, errors } = validateEnquiry(req.body);
  if (Object.keys(errors).length) return res.status(400).json({ error: "Please check the highlighted fields.", fields: errors });
  await store.createEnquiry(form);
  res.status(201).json({ ok: true });
}));

app.post("/api/internship/order", rateLimit({ windowMs: 10 * 60 * 1000, max: 15 }), wrap(async (req, res) => {
  const settings = await store.getSettings();
  if (!settings.applicationsOpen) return res.status(403).json({ error: "Applications are closed right now. Please check back later." });
  if (!isRazorpayConfigured()) return res.status(503).json({ error: "Online payments are being set up. Please try again shortly." });

  const { form, errors } = validateApplication(req.body || {});
  if (Object.keys(errors).length) return res.status(400).json({ error: "Please fix the highlighted fields.", fields: errors });

  // Optional ambassador code: the student pays less and the ambassador is credited once paid.
  let coupon = null;
  if (str(req.body.couponCode)) {
    const amb = await store.findActiveCode(req.body.couponCode);
    if (!amb) return res.status(400).json({ error: "Please fix the highlighted fields.", fields: { couponCode: "This code isn't valid. Remove it or check the spelling." } });
    if (amb.email === form.email || amb.phone.slice(-10) === form.phone.slice(-10)) {
      return res.status(400).json({ error: "Please fix the highlighted fields.", fields: { couponCode: "You can't use your own ambassador code." } });
    }
    const p = store.priceFor(settings, true);
    coupon = { code: amb.code, discountInr: p.discountInr, rewardInr: p.rewardInr };
  }

  const feeInr = settings.feeInr - (coupon?.discountInr || 0);
  const order = await createOrder({
    amountInr: feeInr,
    receipt: `int_${Date.now()}`,
    notes: { purpose: "Internship guide & digital material", email: form.email, domain: form.domain, ...(coupon ? { code: coupon.code } : {}) },
  });
  const application = await store.createPendingApplication({ form, feeInr, orderId: order.id, coupon });

  res.json({
    keyId: razorpayKeyId,
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    feeInr,
    discountInr: coupon?.discountInr || 0,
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

function summarise(apps, settings, ambassadors, enquiries) {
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
    ambassadors: {
      total: ambassadors.length,
      registrations: ambassadors.reduce((s, a) => s + a.stats.registrations, 0),
      earnedInr: ambassadors.reduce((s, a) => s + a.stats.earnedInr, 0),
      dueInr: ambassadors.reduce((s, a) => s + Math.max(0, a.stats.balanceInr), 0),
    },
    enquiries: { total: enquiries.length, new: enquiries.filter((e) => e.status === "new").length },
    storage: store.storageKind,
  };
}

app.get("/api/admin/summary", requireAdmin, wrap(async (req, res) => {
  res.json(summarise(await store.listApplications(), await store.getSettings(), await store.listAmbassadors(), await store.listEnquiries()));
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
  for (const key of ["studentDiscountPercent", "ambassadorRewardPercent"]) {
    if (req.body?.[key] === undefined) continue;
    const n = Number(req.body[key]);
    if (!Number.isInteger(n) || n < 0 || n > MAX_PERCENT) return res.status(400).json({ error: `Percentages must be whole numbers from 0 to ${MAX_PERCENT}.` });
    patch[key] = n;
  }
  res.json({ settings: await store.updateSettings(patch) });
}));

// Only unpaid attempts can be deleted — paid applications are payment records.
app.delete("/api/admin/applications/:id", requireAdmin, wrap(async (req, res) => {
  const result = await store.deleteUnpaidApplication(req.params.id);
  if (result === "paid") return res.status(409).json({ error: "Paid applications can't be deleted." });
  res.status(result === "deleted" ? 200 : 404).json({ ok: result === "deleted" });
}));

const CSV_COLS = ["reference", "status", "fullName", "email", "phone", "city", "college", "course", "domain", "portfolio", "feeInr", "couponCode", "discountInr", "paymentId", "orderId", "createdAt", "paidAt"];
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

/* ── Admin: campus ambassadors ── */
const toInr = (v) => (v === undefined || v === null || v === "" ? undefined : Number(v));
const validInr = (n) => Number.isInteger(n) && n >= 0 && n <= MAX_FEE;

app.get("/api/admin/ambassadors", requireAdmin, wrap(async (req, res) => {
  res.json({ ambassadors: await store.listAmbassadors() });
}));

app.put("/api/admin/ambassadors/:id", requireAdmin, wrap(async (req, res) => {
  const status = str(req.body?.status);
  if (!["active", "blocked"].includes(status)) return res.status(400).json({ error: "Status must be active or blocked." });
  const amb = await store.setAmbassadorStatus(req.params.id, status);
  if (!amb) return res.status(404).json({ error: "Ambassador not found." });
  res.json({ ok: true });
}));

// A registration paid outside the website (Google Form + UPI) that used this ambassador's code.
app.post("/api/admin/ambassadors/:id/referrals", requireAdmin, wrap(async (req, res) => {
  const studentName = str(req.body?.studentName);
  const note = str(req.body?.note);
  if (studentName.length < 2 || studentName.length > 80) return res.status(400).json({ error: "Enter the student's name." });
  if (note.length > 120) return res.status(400).json({ error: "Keep the note under 120 characters." });
  const p = store.priceFor(await store.getSettings(), true);
  const amountInr = toInr(req.body?.amountInr) ?? p.payableInr;
  const rewardInr = toInr(req.body?.rewardInr) ?? p.rewardInr;
  if (!validInr(amountInr) || !validInr(rewardInr)) return res.status(400).json({ error: "Amounts must be whole rupees." });
  const ref = await store.addManualReferral(req.params.id, { studentName, note, amountInr, rewardInr });
  if (!ref) return res.status(404).json({ error: "Ambassador not found." });
  res.status(201).json({ referral: ref });
}));

app.delete("/api/admin/referrals/:id", requireAdmin, wrap(async (req, res) => {
  res.status((await store.deleteReferral(req.params.id)) ? 200 : 404).json({ ok: true });
}));

app.post("/api/admin/ambassadors/:id/payouts", requireAdmin, wrap(async (req, res) => {
  const amountInr = toInr(req.body?.amountInr);
  const note = str(req.body?.note);
  if (!validInr(amountInr) || amountInr < 1) return res.status(400).json({ error: "Enter the amount paid in whole rupees." });
  if (note.length > 120) return res.status(400).json({ error: "Keep the note under 120 characters." });
  const payout = await store.addPayout(req.params.id, { amountInr, note });
  if (!payout) return res.status(404).json({ error: "Ambassador not found." });
  res.status(201).json({ payout });
}));

app.delete("/api/admin/payouts/:id", requireAdmin, wrap(async (req, res) => {
  res.status((await store.deletePayout(req.params.id)) ? 200 : 404).json({ ok: true });
}));

const AMB_COLS = ["code", "status", "fullName", "email", "phone", "college", "course", "city", "upiId", "registrations", "earnedInr", "paidOutInr", "balanceInr", "createdAt"];

app.get("/api/admin/ambassadors.csv", requireAdmin, wrap(async (req, res) => {
  const rows = (await store.listAmbassadors()).map((a) => ({ ...a, ...a.stats }));
  const csv = [AMB_COLS.join(","), ...rows.map((a) => AMB_COLS.map((c) => csvCell(a[c])).join(","))].join("\r\n");
  res.set({ "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="campus-ambassadors-${new Date().toISOString().slice(0, 10)}.csv"` });
  res.send("\ufeff" + csv);
}));

/* ── Admin: contact enquiries ── */
app.get("/api/admin/enquiries", requireAdmin, wrap(async (req, res) => {
  res.json({ enquiries: await store.listEnquiries() });
}));

app.put("/api/admin/enquiries/:id", requireAdmin, wrap(async (req, res) => {
  const status = str(req.body?.status);
  if (!store.ENQUIRY_STATUSES.includes(status)) return res.status(400).json({ error: "Unknown status." });
  const enquiry = await store.setEnquiryStatus(req.params.id, status);
  if (!enquiry) return res.status(404).json({ error: "Enquiry not found." });
  res.json({ enquiry });
}));

app.delete("/api/admin/enquiries/:id", requireAdmin, wrap(async (req, res) => {
  res.status((await store.deleteEnquiry(req.params.id)) ? 200 : 404).json({ ok: true });
}));

const ENQ_COLS = ["status", "name", "email", "company", "service", "budget", "message", "createdAt"];

app.get("/api/admin/enquiries.csv", requireAdmin, wrap(async (req, res) => {
  const rows = await store.listEnquiries();
  const csv = [ENQ_COLS.join(","), ...rows.map((e) => ENQ_COLS.map((c) => csvCell(e[c])).join(","))].join("\r\n");
  res.set({ "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="enquiries-${new Date().toISOString().slice(0, 10)}.csv"` });
  res.send("\ufeff" + csv);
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
  store.ready()
    .then(() => console.log(`  Data: ${store.storageKind === "mongodb" ? "MongoDB" : "local file (set MONGODB_URI in production — Render's free disk is wiped on deploy)"}`))
    .catch((err) => console.error("  ✖ Couldn't open the data store:", err.message));
});
