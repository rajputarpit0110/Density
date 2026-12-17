/**
 * Campus Ambassador programme: text used on /careers/campus-ambassador and in
 * the pre-rendered page for search engines. The percentages themselves come from
 * the API (set in the admin panel); the defaults below are only for build time.
 */
export const AMBASSADOR_PATH = "/careers/campus-ambassador";
export const defaultTerms = { discountPercent: 5, rewardPercent: 5 };

export const ambassadorSteps = [
  { index: "01", title: "Sign up free", text: "Fill in the short form below with your college details and UPI ID. There's no fee to join." },
  { index: "02", title: "Get your code", text: "Your personal code appears instantly. Share it with friends and juniors on WhatsApp, Instagram or in class groups." },
  { index: "03", title: "Earn rewards", text: "Every time a student registers for an internship with your code and the payment is confirmed, you earn a reward." },
];

/** Benefits; {discount} and {reward} are replaced with the live percentages. */
export const ambassadorPerks = [
  { title: "Your own code", text: "A personal coupon code that's linked to you, so every registration with it counts for you." },
  { title: "{discount}% off for your friends", text: "Students who use your code get {discount}% off the internship registration fee." },
  { title: "{reward}% reward for you", text: "Earn a {reward}% reward on every successful registration made with your code, sent to your UPI ID." },
  { title: "Track your progress", text: "Check your code, registrations and rewards on this page any time with your email and mobile number." },
];

/** Programme rules, also shown in the Terms & Conditions. */
export const ambassadorRules = [
  "Joining the Campus Ambassador programme is free. It is open to college students.",
  "A reward is earned only when a student registers for an internship with your code and their payment is confirmed. If that registration is refunded, the reward for it is cancelled.",
  "Rewards are sent to the UPI ID you register with. Keep it correct; we are not responsible for payments sent to a UPI ID you entered incorrectly.",
  "You can't use your own code, and a code can't be combined with any other offer.",
  "Share your code honestly. Don't promise selection, a stipend or a job, and don't spam people. Codes that are misused may be deactivated, and rewards linked to misuse cancelled.",
  "The discount and reward percentages may change. The current values are always shown on the Campus Ambassador page.",
];

export const ambassadorFaqs = [
  { q: "Who can become a campus ambassador?", a: "Any college student can join. Sign up with your college details and UPI ID to get your personal code instantly." },
  { q: "Is there a fee to join?", a: "No. Joining the Campus Ambassador programme is completely free." },
  { q: "How do I earn rewards?", a: "Share your code. When a student registers for an internship with it and their payment is confirmed, you earn a reward on that registration." },
  { q: "What does a student get for using my code?", a: "Students who enter your code get a discount on the internship registration fee. The current discount is shown on this page." },
  { q: "How do I get paid?", a: "Rewards are sent to the UPI ID you registered with. You can check your registrations and rewards on this page with your email and mobile number." },
  { q: "I lost my code. How do I find it?", a: "Use “Find my code” on this page with the email and mobile number you signed up with." },
];

/** WhatsApp / share text for an ambassador's code. */
export function shareMessage({ code, discountPercent, feeInr, payableInr, applyUrl }) {
  const price = feeInr && payableInr ? ` (pay ₹${payableInr} instead of ₹${feeInr})` : "";
  return [
    "🚀 Remote internship opportunity at Density IT Solutions!",
    "Web, App, AI/ML, Data Science, UI/UX & more. Get real project experience, an offer letter and a certificate.",
    "",
    `🎟️ Use my code *${code}* to get ${discountPercent}% off the registration fee${price}.`,
    "",
    `Apply here: ${applyUrl}`,
  ].join("\n");
}
