/**
 * Search-engine text for every page — one place for titles and descriptions.
 *
 * Used twice:
 *  • in the browser by useDocumentMeta (sets <title>, description, canonical…)
 *  • at build time by scripts/prerender.mjs, which writes a real HTML file per
 *    page so Google and Bing (Edge) can read it without running JavaScript.
 *
 * Keep titles under ~60 characters and descriptions under ~160, and keep
 * "Density IT Solutions" in them so the brand name is what people find.
 */
export const seoPages = {
  "/": {
    title: "Density IT Solutions | Website, App, Video & AI Development",
    description:
      "Density IT Solutions builds websites, mobile apps, creative video content, AI calling agents and AI automation for creators, startups and businesses in India.",
    heading: "Density IT Solutions — Building Digital Experiences. Powering What Comes Next.",
  },
  "/services": {
    title: "IT Services: Websites, Apps, Video & AI | Density IT Solutions",
    description:
      "Website development, mobile apps, video editing, AI calling agents, AI agents & automation and custom digital solutions — all from Density IT Solutions.",
    heading: "Our Services",
  },
  "/work": {
    title: "Our Work | Density IT Solutions",
    description:
      "Web experiences, mobile applications, creative & video and AI & automation — explore concept showcases from Density IT Solutions.",
    heading: "Our Work",
  },
  "/about": {
    title: "About Us | Density IT Solutions",
    description:
      "Density IT Solutions brings technology, creativity, software development and AI together to help businesses and individuals solve practical problems.",
    heading: "About Density IT Solutions",
  },
  "/careers": {
    title: "Internships & Careers | Density IT Solutions",
    description:
      "Apply for an internship at Density IT Solutions in web, full stack, mobile app development, AI/ML, data science, AI & automation or UI/UX design.",
    heading: "Careers & Internships at Density IT Solutions",
  },
  "/careers/apply": {
    title: "Apply for an Internship | Density IT Solutions",
    description:
      "Apply online for an internship at Density IT Solutions — fill in your details, choose your domain and submit in minutes.",
    heading: "Apply for Your Internship",
  },
  "/careers/campus-ambassador": {
    title: "Campus Ambassador Programme | Density IT Solutions",
    description:
      "Become a Density IT Solutions campus ambassador. Get your own code, share it with students and earn a reward on every successful internship registration.",
    heading: "Campus Ambassador Programme",
  },
  "/contact": {
    title: "Contact Us | Density IT Solutions",
    description:
      "Contact Density IT Solutions about a website, mobile app, video or AI project, or about internships. We usually reply within one business day.",
    heading: "Contact Density IT Solutions",
  },
  "/privacy": {
    title: "Privacy Policy | Density IT Solutions",
    description: "How Density IT Solutions collects, uses and protects your personal information.",
    heading: "Privacy Policy",
  },
  "/terms": {
    title: "Terms & Conditions | Density IT Solutions",
    description: "Terms for using the Density IT Solutions website, our services and internship programme.",
    heading: "Terms & Conditions",
  },
  "/cancellation-refund-policy": {
    title: "Cancellation & Refund Policy | Density IT Solutions",
    description: "Cancellation and refund terms for the Density IT Solutions internship application fee.",
    heading: "Cancellation & Refund Policy",
  },
};

/** Paths that show the same page as another — they point search engines to the main one. */
export const seoAliases = {
  "/refund-policy": "/cancellation-refund-policy",
};

export const notFoundSeo = {
  title: "Page not found | Density IT Solutions",
  description: "This page doesn't exist. Explore Density IT Solutions — websites, apps, video and AI.",
};
