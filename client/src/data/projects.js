/**
 * Portfolio entries.
 *
 * The entries below are ILLUSTRATIVE CONCEPT SHOWCASES (isConcept: true),
 * not real client work. To add a real project:
 *   - set isConcept: false
 *   - optionally add `image: "/work/your-image.webp"` (put the file in /public/work)
 *   - optionally add `href` (live site / case study URL)
 * Cards with an `image` show that image instead of the illustrated mockup.
 */
export const projectCategories = [
  { id: "all", label: "All Work" },
  { id: "web", label: "Web Experiences" },
  { id: "mobile", label: "Mobile Applications" },
  { id: "video", label: "Creative & Video" },
  { id: "ai", label: "AI & Automation" },
];

export const projects = [
  {
    id: "portfolio-site",
    category: "web",
    title: "Creative Portfolio Website",
    summary: "A bold, editorial portfolio concept for an independent designer — case-study pages, smooth transitions and a contact flow.",
    tags: ["Web Design", "Frontend", "Animation"],
    visual: "browser",
    tone: "cobalt",
    featured: true,
    isConcept: true,
  },
  {
    id: "voice-receptionist",
    category: "ai",
    title: "AI Receptionist Voice Agent",
    summary: "An inbound calling agent concept that answers FAQs, captures caller details and books appointments into a calendar.",
    tags: ["Voice AI", "Scheduling", "Integrations"],
    visual: "voice",
    tone: "ink",
    featured: true,
    isConcept: true,
  },
  {
    id: "booking-app",
    category: "mobile",
    title: "Service Booking App",
    summary: "A cross-platform app concept for booking local services — discovery, scheduling, payments and reminders.",
    tags: ["Cross-platform", "UI/UX", "Payments"],
    visual: "phone",
    tone: "mint",
    featured: true,
    isConcept: true,
  },
  {
    id: "launch-film",
    category: "video",
    title: "Product Launch Promo",
    summary: "A short-form launch video concept with kinetic typography, motion graphics and cut-downs for Reels and Shorts.",
    tags: ["Motion Graphics", "Editing", "Social"],
    visual: "video",
    tone: "coral",
    featured: true,
    isConcept: true,
  },
  {
    id: "storefront",
    category: "web",
    title: "D2C E-commerce Storefront",
    summary: "A conversion-focused storefront concept with product storytelling, fast filtering and a streamlined checkout.",
    tags: ["E-commerce", "Performance", "CMS"],
    visual: "store",
    tone: "paper",
    isConcept: true,
  },
  {
    id: "support-agent",
    category: "ai",
    title: "Website Support Chat Agent",
    summary: "An AI support agent concept trained on business FAQs that resolves common queries and hands off to humans.",
    tags: ["AI Chatbot", "Knowledge Base", "Handoff"],
    visual: "agent",
    tone: "cobalt",
    isConcept: true,
  },
  {
    id: "creator-edits",
    category: "video",
    title: "YouTube Creator Edit System",
    summary: "An editing style system concept for a tech creator — intros, captions, B-roll pacing and thumbnail direction.",
    tags: ["YouTube", "Captions", "Branding"],
    visual: "video",
    tone: "ink",
    isConcept: true,
  },
  {
    id: "lead-workflow",
    category: "ai",
    title: "Lead Qualification Workflow",
    summary: "An automation concept that captures leads, scores them with AI, updates the CRM and triggers personalised follow-ups.",
    tags: ["Automation", "CRM", "AI Scoring"],
    visual: "workflow",
    tone: "mint",
    isConcept: true,
  },
  {
    id: "fitness-app",
    category: "mobile",
    title: "Habit & Fitness Tracker",
    summary: "A mobile app concept with goal tracking, streaks and a friendly, motivating interface.",
    tags: ["iOS", "Android", "Product Design"],
    visual: "phone",
    tone: "coral",
    isConcept: true,
  },
];
