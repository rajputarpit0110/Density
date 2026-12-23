/**
 * Small data store: internship applications, campus ambassadors, their
 * successful referrals and the rewards paid out to them, and contact-form enquiries.
 *
 * All data is kept in memory as one object and saved after every change:
 *  • MONGODB_URI set (production) → saved as one document in MongoDB
 *    (MongoDB Atlas free tier works). Survives redeploys and restarts.
 *  • MONGODB_URI not set (local development) → saved to DATA_DIR/db.json.
 *    Don't rely on this on Render's free plan: its disk is wiped on every deploy.
 *
 * Writes are serialised through a queue, so saves never overlap. The server runs as
 * a single instance, which is what makes this simple model safe.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

// Relative paths are resolved from the server folder, wherever the process is started.
const SERVER_DIR = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(SERVER_DIR, process.env.DATA_DIR || "./data");
const DB_FILE = path.join(DATA_DIR, "db.json");
const MONGODB_URI = (process.env.MONGODB_URI || "").trim();
const MONGODB_DB = (process.env.MONGODB_DB || "density").trim();

const DEFAULT_FEE = Number(process.env.DEFAULT_FEE_INR || 199);

const empty = () => ({
  settings: {
    feeInr: DEFAULT_FEE,
    applicationsOpen: true,
    studentDiscountPercent: 5, // off the fee for students who use an ambassador's code
    ambassadorRewardPercent: 5, // of the fee, earned by the ambassador per successful registration
    updatedAt: new Date().toISOString(),
  },
  applications: [],
  ambassadors: [],
  referrals: [],
  payouts: [],
  enquiries: [],
});

let db = null;
let loading = null;
let queue = Promise.resolve();
let collection = null; // MongoDB collection when MONGODB_URI is set

export const storageKind = MONGODB_URI ? "mongodb" : "file";

async function readFileDb() {
  try {
    return JSON.parse(await fs.readFile(DB_FILE, "utf8"));
  } catch (err) {
    if (err.code === "ENOENT") return null;
    throw err;
  }
}

async function open() {
  let stored;
  if (MONGODB_URI) {
    const { MongoClient } = await import("mongodb");
    const client = new MongoClient(MONGODB_URI, { serverSelectionTimeoutMS: 15_000 });
    await client.connect();
    collection = client.db(MONGODB_DB).collection("state");
    stored = (await collection.findOne({ _id: "main" }))?.data || null;
    // First start on MongoDB: bring over anything saved in the local file.
    if (!stored) stored = await readFileDb().catch(() => null);
  } else {
    await fs.mkdir(DATA_DIR, { recursive: true, mode: 0o700 });
    stored = await readFileDb();
  }
  const base = empty();
  db = { ...base, ...(stored || {}) };
  db.settings = { ...base.settings, ...db.settings };
  for (const k of ["applications", "ambassadors", "referrals", "payouts", "enquiries"]) db[k] ||= [];
  if (!stored) await persist();
  return db;
}

async function load() {
  if (db) return db;
  loading ||= open().catch((err) => {
    loading = null; // try again on the next request
    throw err;
  });
  return loading;
}

/** Opens the store at start-up, so a bad MONGODB_URI shows in the logs straight away. */
export const ready = () => load();

function persist() {
  const snapshot = JSON.stringify(db);
  queue = queue
    .catch(() => {})
    .then(async () => {
      if (collection) {
        await collection.replaceOne({ _id: "main" }, { _id: "main", data: JSON.parse(snapshot), savedAt: new Date() }, { upsert: true });
      } else {
        const tmp = `${DB_FILE}.${process.pid}.tmp`;
        await fs.writeFile(tmp, snapshot, { mode: 0o600 }); // owner-only: personal data
        await fs.rename(tmp, DB_FILE);
      }
    });
  return queue;
}

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O or 1/I

function randomChars(n) {
  let out = "";
  for (const b of crypto.randomBytes(n)) out += ALPHABET[b % ALPHABET.length];
  return out;
}

/** Human-friendly, hard-to-guess application reference, e.g. DIT-7K3QX9. */
function newReference() {
  return `DIT-${randomChars(6)}`;
}

/* ── Settings ── */

export async function getSettings() {
  return { ...(await load()).settings };
}

export async function updateSettings(patch) {
  const d = await load();
  d.settings = { ...d.settings, ...patch, updatedAt: new Date().toISOString() };
  await persist();
  return { ...d.settings };
}

/** Money for one registration: what the student pays and what the ambassador earns. */
export function priceFor(settings, withCode) {
  const feeInr = settings.feeInr;
  if (!withCode) return { feeInr, discountInr: 0, payableInr: feeInr, rewardInr: 0 };
  const discountInr = Math.min(feeInr - 1, Math.round((feeInr * settings.studentDiscountPercent) / 100));
  const rewardInr = Math.round((feeInr * settings.ambassadorRewardPercent) / 100);
  return { feeInr, discountInr, payableInr: feeInr - discountInr, rewardInr };
}

/* ── Applications ── */

export async function createPendingApplication({ form, feeInr, orderId, coupon }) {
  const d = await load();
  let reference;
  do reference = newReference();
  while (d.applications.some((a) => a.reference === reference));
  const app = {
    id: crypto.randomUUID(),
    reference,
    status: "pending",
    ...form,
    feeInr, // amount charged
    couponCode: coupon?.code || null,
    discountInr: coupon?.discountInr || 0,
    rewardInr: coupon?.rewardInr || 0,
    orderId,
    paymentId: null,
    createdAt: new Date().toISOString(),
    paidAt: null,
  };
  d.applications.push(app);
  await persist();
  return app;
}

export async function findByOrderId(orderId) {
  return (await load()).applications.find((a) => a.orderId === orderId) || null;
}

/** Marks the application for `orderId` as paid and credits its ambassador. Idempotent. */
export async function markPaid(orderId, paymentId) {
  const d = await load();
  const app = d.applications.find((a) => a.orderId === orderId);
  if (!app) return null;
  if (app.status !== "paid") {
    app.status = "paid";
    app.paymentId = paymentId;
    app.paidAt = new Date().toISOString();
    const amb = app.couponCode && d.ambassadors.find((a) => a.code === app.couponCode);
    if (amb && !d.referrals.some((r) => r.applicationId === app.id)) {
      d.referrals.push({
        id: crypto.randomUUID(),
        ambassadorId: amb.id,
        code: amb.code,
        source: "website",
        applicationId: app.id,
        studentName: app.fullName,
        note: app.reference,
        amountInr: app.feeInr,
        rewardInr: app.rewardInr,
        createdAt: app.paidAt,
      });
    }
    await persist();
  }
  return app;
}

export async function listApplications() {
  return [...(await load()).applications].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Deletes an unpaid attempt. Returns "deleted", "paid" (refused) or "missing". */
export async function deleteUnpaidApplication(id) {
  const d = await load();
  const app = d.applications.find((a) => a.id === id);
  if (!app) return "missing";
  if (app.status === "paid") return "paid";
  d.applications = d.applications.filter((a) => a.id !== id);
  await persist();
  return "deleted";
}

/* ── Campus ambassadors ── */

/** Code from the first name plus random characters, e.g. RAHUL7K3Q. */
function newCode(d, fullName) {
  const letters = fullName.normalize("NFKD").replace(/[^A-Za-z]/g, "").toUpperCase().slice(0, 6) || "DIT";
  let code;
  do code = `${letters}${randomChars(4)}`;
  while (d.ambassadors.some((a) => a.code === code));
  return code;
}

export const normaliseCode = (code) => (typeof code === "string" ? code.trim().toUpperCase().replace(/[^A-Z0-9]/g, "") : "");

function statsFor(d, ambassadorId) {
  const refs = d.referrals.filter((r) => r.ambassadorId === ambassadorId);
  const earnedInr = refs.reduce((s, r) => s + (r.rewardInr || 0), 0);
  const paidOutInr = d.payouts.filter((p) => p.ambassadorId === ambassadorId).reduce((s, p) => s + p.amountInr, 0);
  return { registrations: refs.length, earnedInr, paidOutInr, balanceInr: earnedInr - paidOutInr };
}

const last10 = (phone) => phone.replace(/\D/g, "").slice(-10);

/** Registers an ambassador. Returns { ambassador } or { duplicate: "email" | "phone" }. */
export async function createAmbassador(form) {
  const d = await load();
  if (d.ambassadors.some((a) => a.email === form.email)) return { duplicate: "email" };
  if (d.ambassadors.some((a) => last10(a.phone) === last10(form.phone))) return { duplicate: "phone" };
  const ambassador = {
    id: crypto.randomUUID(),
    code: newCode(d, form.fullName),
    ...form,
    status: "active",
    createdAt: new Date().toISOString(),
  };
  d.ambassadors.push(ambassador);
  await persist();
  return { ambassador };
}

/** An ambassador's own dashboard, found by email + mobile number (both must match). */
export async function findAmbassadorByLogin(email, phone) {
  const d = await load();
  const amb = d.ambassadors.find((a) => a.email === email && last10(a.phone) === last10(phone));
  if (!amb) return null;
  const referrals = d.referrals
    .filter((r) => r.ambassadorId === amb.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((r) => ({ date: r.createdAt, student: (r.studentName || "Student").split(/\s+/)[0], rewardInr: r.rewardInr }));
  return { ambassador: amb, stats: statsFor(d, amb.id), referrals };
}

/** An active ambassador for a coupon code, or null. */
export async function findActiveCode(code) {
  const c = normaliseCode(code);
  if (!c) return null;
  return (await load()).ambassadors.find((a) => a.code === c && a.status === "active") || null;
}

export async function listAmbassadors() {
  const d = await load();
  return d.ambassadors
    .map((a) => ({
      ...a,
      stats: statsFor(d, a.id),
      referrals: d.referrals.filter((r) => r.ambassadorId === a.id).sort((x, y) => y.createdAt.localeCompare(x.createdAt)),
      payouts: d.payouts.filter((p) => p.ambassadorId === a.id).sort((x, y) => y.createdAt.localeCompare(x.createdAt)),
    }))
    .sort((a, b) => b.stats.registrations - a.stats.registrations || b.createdAt.localeCompare(a.createdAt));
}

export async function setAmbassadorStatus(id, status) {
  const d = await load();
  const amb = d.ambassadors.find((a) => a.id === id);
  if (!amb) return null;
  amb.status = status;
  await persist();
  return amb;
}

/** Adds a registration paid outside the website (e.g. Google Form + UPI) to an ambassador. */
export async function addManualReferral(id, { studentName, note, amountInr, rewardInr }) {
  const d = await load();
  const amb = d.ambassadors.find((a) => a.id === id);
  if (!amb) return null;
  const ref = { id: crypto.randomUUID(), ambassadorId: amb.id, code: amb.code, source: "manual", applicationId: null, studentName, note, amountInr, rewardInr, createdAt: new Date().toISOString() };
  d.referrals.push(ref);
  await persist();
  return ref;
}

/** Removes a referral (e.g. the student was refunded). */
export async function deleteReferral(referralId) {
  const d = await load();
  const before = d.referrals.length;
  d.referrals = d.referrals.filter((r) => r.id !== referralId);
  if (d.referrals.length === before) return false;
  await persist();
  return true;
}

export async function addPayout(id, { amountInr, note }) {
  const d = await load();
  const amb = d.ambassadors.find((a) => a.id === id);
  if (!amb) return null;
  const payout = { id: crypto.randomUUID(), ambassadorId: amb.id, amountInr, note, createdAt: new Date().toISOString() };
  d.payouts.push(payout);
  await persist();
  return payout;
}

export async function deletePayout(payoutId) {
  const d = await load();
  const before = d.payouts.length;
  d.payouts = d.payouts.filter((p) => p.id !== payoutId);
  if (d.payouts.length === before) return false;
  await persist();
  return true;
}

/* ── Contact-form enquiries ── */

export const ENQUIRY_STATUSES = ["new", "contacted", "closed"];

export async function createEnquiry(form) {
  const d = await load();
  const enquiry = { id: crypto.randomUUID(), ...form, status: "new", createdAt: new Date().toISOString() };
  d.enquiries.push(enquiry);
  await persist();
  return enquiry;
}

export async function listEnquiries() {
  return [...(await load()).enquiries].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function setEnquiryStatus(id, status) {
  const d = await load();
  const enquiry = d.enquiries.find((e) => e.id === id);
  if (!enquiry) return null;
  enquiry.status = status;
  enquiry.updatedAt = new Date().toISOString();
  await persist();
  return enquiry;
}

export async function deleteEnquiry(id) {
  const d = await load();
  const before = d.enquiries.length;
  d.enquiries = d.enquiries.filter((e) => e.id !== id);
  if (d.enquiries.length === before) return false;
  await persist();
  return true;
}
