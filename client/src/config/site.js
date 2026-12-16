/**
 * ─────────────────────────────────────────────────────────────
 *  CENTRAL SITE CONFIGURATION
 *  Edit the values below to update the company details used
 *  everywhere on the site. Any value that still starts with
 *  "YOUR_" is treated as "not configured yet" and the UI hides
 *  or softens it automatically (no broken links).
 * ─────────────────────────────────────────────────────────────
 */

/**
 * Internship application (page: /careers/apply).
 * The fee amount itself is set by the admin at /admin — not here.
 * Payments run through Razorpay; keys live in the server's .env file.
 */
export const internshipApplication = {
  /** While this is set, every "Apply" button opens this external form (e.g. a Google Form)
      instead of the on-site form with Razorpay. Set it to "" to switch back to the website form. */
  externalFormUrl: "https://forms.gle/7pNg9LptXUQAvETR8",
  /** What the one-time fee covers — shown on the application form. */
  feeCovers: [
    "Internship guide for your chosen domain",
    "Digital learning material to prepare and build skills",
    "Internship certificate after completing your internship",
  ],
  /** Shown next to the fee. Keep it accurate to your policy. */
  feeNote: "One-time fee for the internship guide, digital learning material & internship certificate (given after completing your internship).",
};

/**
 * Values used in the Privacy Policy, Terms & Conditions and
 * Cancellation & Refund Policy. Keep them in line with how you actually work.
 */
export const policyDetails = {
  lastUpdated: "16 December 2026",
  materialDelivery: "within 2 working days", // guide & material sent to the registered email
  refundTime: "5–7 working days", // money back in the original payment method
};

/**
 * Optional: endpoint for the contact / project enquiry form.
 * Works with any service that accepts a JSON POST
 * (e.g. Formspree, Getform, Basin, or your own API).
 * Leave as "" to fall back to opening the visitor's email app
 * (if `email` below is configured).
 */
export const CONTACT_FORM_ENDPOINT = "";

export const siteConfig = {
  name: "Density IT Solutions",
  shortName: "Density",
  tagline: "Your Vision. Our Technology. Limitless Possibilities.",
  description:
    "Density IT Solutions builds websites, mobile apps, creative video content, AI calling agents and intelligent automation for creators, startups and businesses.",
  // The website's public address (no trailing slash). Used for canonical URLs,
  // the sitemap and social previews. Change it when you add your own domain.
  url: "https://densityitsolutions.in",

  /* Search engine ownership checks (Google Search Console, Bing Webmaster Tools).
     Paste only the content="…" value of the meta tag each tool gives you. */
  searchVerification: {
    google: "",
    bing: "",
  },

  /* Contact */
  email: "density.itsolutions@gmail.com",
  careersEmail: "YOUR_CAREERS_EMAIL_HERE", // optional
  whatsapp: "YOUR_WHATSAPP_NUMBER_HERE", // digits incl. country code, e.g. 919876543210
  phone: "YOUR_PHONE_NUMBER_HERE", // display format, e.g. +91 98765 43210
  location: "Noida, Delhi NCR, India",
  responseTime: "We usually reply within one business day.",

  /* Business details — shown on the Contact page and in the policy pages
     (payment gateways such as Razorpay check these). */
  businessName: "Density IT Solutions", // name shown as the operator of the website
  address: "Noida, Delhi NCR, India", // shown as "Headquarters" on Contact and the policy pages
  supportHours: "Monday to Saturday, 10:00 AM – 6:00 PM IST",
  jurisdiction: "Noida (Gautam Buddh Nagar), Uttar Pradesh", // courts for the Terms, e.g. Indore, Madhya Pradesh

  /* Social profiles — add real URLs to make them clickable */
  socials: [
    { id: "linkedin", label: "LinkedIn", url: "YOUR_LINKEDIN_URL_HERE" },
    { id: "instagram", label: "Instagram", url: "YOUR_INSTAGRAM_URL_HERE" },
    { id: "x", label: "X (Twitter)", url: "YOUR_X_URL_HERE" },
    { id: "youtube", label: "YouTube", url: "YOUR_YOUTUBE_URL_HERE" },
    { id: "github", label: "GitHub", url: "YOUR_GITHUB_URL_HERE" },
  ],

  /* Budget ranges shown in the enquiry form (Indian Rupees) */
  budgetRanges: [
    "Not sure yet",
    "Under ₹25,000",
    "₹25,000 – ₹75,000",
    "₹75,000 – ₹2,00,000",
    "₹2,00,000 – ₹5,00,000",
    "₹5,00,000+",
  ],

  /* Path to the social sharing image in /public */
  ogImage: "/og-image.png",
};

/** True when a config value has been filled in with a real value. */
export function isConfigured(value) {
  return typeof value === "string" && value.trim() !== "" && !/^YOUR_/i.test(value.trim());
}

export function whatsappLink(message = "") {
  if (!isConfigured(siteConfig.whatsapp)) return null;
  const digits = siteConfig.whatsapp.replace(/\D/g, "");
  return `https://wa.me/${digits}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}

/** tel: link for the configured phone number (null if not set). */
export function telLink() {
  if (!isConfigured(siteConfig.phone)) return null;
  return `tel:${siteConfig.phone.replace(/[^\d+]/g, "")}`;
}

export function mailtoLink(subject = "", body = "") {
  if (!isConfigured(siteConfig.email)) return null;
  const params = new URLSearchParams();
  if (subject) params.set("subject", subject);
  if (body) params.set("body", body);
  const q = params.toString().replace(/\+/g, "%20");
  return `mailto:${siteConfig.email}${q ? `?${q}` : ""}`;
}
