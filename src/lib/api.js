/** Thin fetch wrapper for the Density API (served under /api). */
export class ApiError extends Error {
  constructor(message, status, fields) {
    super(message);
    this.status = status;
    this.fields = fields || {};
  }
}

export async function api(path, { method = "GET", body, token, signal } = {}) {
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      signal,
      headers: {
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    if (err.name === "AbortError") throw err;
    throw new ApiError("Can't reach the server. Please check your connection and try again.", 0);
  }
  const isJson = (res.headers.get("content-type") || "").includes("application/json");
  const data = isJson ? await res.json().catch(() => ({})) : {};
  if (!res.ok || (!isJson && res.status !== 204)) {
    throw new ApiError(data.error || "The server is unavailable right now. Please try again shortly.", res.status, data.fields);
  }
  return data;
}

/** Loads Razorpay Checkout once. */
let checkoutPromise;
export function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve(window.Razorpay);
  checkoutPromise ||= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.async = true;
    s.onload = () => (window.Razorpay ? resolve(window.Razorpay) : reject(new Error("Razorpay unavailable")));
    s.onerror = () => {
      checkoutPromise = undefined;
      reject(new Error("Couldn't load the payment window. Please check your connection and try again."));
    };
    document.head.appendChild(s);
  });
  return checkoutPromise;
}

export const formatInr = (n) => `₹${Number(n).toLocaleString("en-IN")}`;
