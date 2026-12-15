/**
 * Tiny JSON-file data store.
 *
 * Everything lives in one file (DATA_DIR/db.json). Writes are serialised through a
 * queue and done atomically (write temp file → rename), so a crash mid-write can't
 * corrupt the data. This is plenty for an internship application volume; swap in a
 * real database later by re-implementing the functions exported here.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

// Relative paths are resolved from the server folder, wherever the process is started.
const SERVER_DIR = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(SERVER_DIR, process.env.DATA_DIR || "./data");
const DB_FILE = path.join(DATA_DIR, "db.json");

const DEFAULT_FEE = Number(process.env.DEFAULT_FEE_INR || 199);

const empty = () => ({
  settings: { feeInr: DEFAULT_FEE, applicationsOpen: true, updatedAt: new Date().toISOString() },
  applications: [],
});

let db = null;
let queue = Promise.resolve();

async function load() {
  if (db) return db;
  await fs.mkdir(DATA_DIR, { recursive: true, mode: 0o700 });
  try {
    db = JSON.parse(await fs.readFile(DB_FILE, "utf8"));
    db.settings = { ...empty().settings, ...db.settings };
    db.applications ||= [];
  } catch (err) {
    if (err.code !== "ENOENT") throw err;
    db = empty();
    await persist();
  }
  return db;
}

function persist() {
  queue = queue.then(async () => {
    const tmp = `${DB_FILE}.${process.pid}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(db, null, 2), { mode: 0o600 }); // owner-only: personal data
    await fs.rename(tmp, DB_FILE);
  });
  return queue;
}

/** Human-friendly, hard-to-guess application reference, e.g. DIT-7K3QX9. */
function newReference() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.randomBytes(6);
  let ref = "";
  for (const b of bytes) ref += alphabet[b % alphabet.length];
  return `DIT-${ref}`;
}

export async function getSettings() {
  return { ...(await load()).settings };
}

export async function updateSettings(patch) {
  const d = await load();
  d.settings = { ...d.settings, ...patch, updatedAt: new Date().toISOString() };
  await persist();
  return { ...d.settings };
}

export async function createPendingApplication({ form, feeInr, orderId }) {
  const d = await load();
  let reference;
  do reference = newReference();
  while (d.applications.some((a) => a.reference === reference));
  const app = {
    id: crypto.randomUUID(),
    reference,
    status: "pending",
    ...form,
    feeInr,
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

/** Marks the application for `orderId` as paid. Idempotent. */
export async function markPaid(orderId, paymentId) {
  const d = await load();
  const app = d.applications.find((a) => a.orderId === orderId);
  if (!app) return null;
  if (app.status !== "paid") {
    app.status = "paid";
    app.paymentId = paymentId;
    app.paidAt = new Date().toISOString();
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
