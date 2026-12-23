/**
 * Runs after `vite build` (see package.json). For every public page it writes a
 * real HTML file into dist/ with:
 *   • the page's own <title>, description, canonical URL and social-preview tags
 *   • structured data (JSON-LD) so search engines know who Density IT Solutions is
 *   • the page's main text, so Google and Bing (Edge) can read it without running
 *     JavaScript. When the app loads, React replaces it with the full design.
 * It also writes sitemap.xml and robots.txt.
 *
 * All text comes from src/data (seo.js, services.js, faqs.js …) and src/config/site.js.
 */
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { siteConfig, isConfigured } from "../src/config/site.js";
import { seoPages, seoAliases } from "../src/data/seo.js";
import { services } from "../src/data/services.js";
import { generalFaqs, serviceFaqs, careerFaqs } from "../src/data/faqs.js";
import { internshipDomains } from "../src/data/internships.js";
import { about } from "../src/data/about.js";
import { projects } from "../src/data/projects.js";
import { pricing } from "../src/data/pricing.js";
import { ambassadorSteps, ambassadorPerks, ambassadorRules, ambassadorFaqs, payoutSteps, defaultTerms } from "../src/data/ambassador.js";
import { mainNav, legalNav } from "../src/data/navigation.js";

const DIST = join(dirname(fileURLToPath(import.meta.url)), "..", "dist");
const SITE = (process.env.SITE_URL || siteConfig.url).replace(/\/+$/, "");
if (!/^https?:\/\//.test(SITE)) {
  console.warn("[prerender] siteConfig.url is not set — skipping SEO pages.");
  process.exit(0);
}
const template = readFileSync(join(DIST, "index.html"), "utf8");
const today = new Date().toISOString().slice(0, 10);
const NAME = siteConfig.name;

/* ── helpers ── */
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const abs = (path) => SITE + (path === "/" ? "/" : path);
const jsonLd = (data) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;
const list = (items) => `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`;
const faqHtml = (faqs) => `<h2>Frequently asked questions</h2>${faqs.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join("")}`;

/* ── structured data ── */
const email = isConfigured(siteConfig.email) ? siteConfig.email : undefined;
const phone = isConfigured(siteConfig.phone) ? siteConfig.phone : undefined;
const sameAs = siteConfig.socials.map((s) => s.url).filter(isConfigured);

const organization = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE}/#organization`,
  name: NAME,
  alternateName: ["Density", "Density IT", "Density IT Solutions"],
  url: `${SITE}/`,
  logo: `${SITE}/logo.png`,
  image: `${SITE}/og-image.png`,
  description: seoPages["/"].description,
  slogan: siteConfig.tagline,
  ...(email && { email }),
  ...(phone && { telephone: phone }),
  ...(sameAs.length && { sameAs }),
  ...((email || phone) && {
    contactPoint: [{ "@type": "ContactPoint", contactType: "customer support", ...(email && { email }), ...(phone && { telephone: phone }), areaServed: "IN", availableLanguage: ["English", "Hindi"] }],
  }),
  ...(isConfigured(siteConfig.address) && {
    address: { "@type": "PostalAddress", addressLocality: "New Delhi", addressRegion: "Delhi", addressCountry: "IN" },
    areaServed: "IN",
  }),
  knowsAbout: services.map((s) => s.title),
};

const website = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE}/#website`,
  name: NAME,
  alternateName: ["Density", "Density IT"],
  url: `${SITE}/`,
  publisher: { "@id": `${SITE}/#organization` },
  inLanguage: "en-IN",
};

const faqPage = (faqs) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});

const breadcrumbs = (path) => {
  const items = [{ name: "Home", path: "/" }];
  if (path.startsWith("/careers/")) items.push({ name: "Careers", path: "/careers" });
  items.push({ name: seoPages[path].heading, path });
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: abs(it.path) })),
  };
};

/* ── page body text (replaced by React once the app loads) ── */
const bodies = {
  "/": () => `
    <h2>Our services</h2>
    ${services.map((s) => `<h3><a href="/services#${esc(s.id)}">${esc(s.title)}</a></h3><p>${esc(s.summary)}</p>`).join("")}
    <h2>Internships</h2>
    <p>Students and freshers can apply for internships in ${esc(internshipDomains.map((d) => d.title.replace(/ Intern$/, "")).join(", "))}. <a href="/careers">Explore internships</a>.</p>
    ${faqHtml(generalFaqs)}`,
  "/services": () => `
    ${services.map((s) => `<h2 id="${esc(s.id)}">${esc(s.title)}</h2><p>${esc(s.description)}</p>${list(s.deliverables)}`).join("")}
    <h2 id="pricing">Pricing</h2>
    ${pricing.map((p) => `<h3>${esc(p.title)}</h3><p>${esc(p.price || "One-time internship fee")} · ${esc(p.unit)}</p>${list(p.points)}`).join("")}
    ${faqHtml(serviceFaqs)}`,
  "/work": () => projects.map((p) => `<h2>${esc(p.title)}</h2><p>${esc(p.summary)}</p>`).join(""),
  "/about": () => `
    ${about.whoWeAre.map((t) => `<p>${esc(t)}</p>`).join("")}
    <h2>Our mission</h2><p>${esc(about.mission)}</p>
    <h2>Our vision</h2><p>${esc(about.vision)}</p>
    <h2>How we work</h2>${about.approach.map((a) => `<h3>${esc(a.title)}</h3><p>${esc(a.text)}</p>`).join("")}`,
  "/careers": () => `
    <h2>Internship domains</h2>
    ${internshipDomains.map((d) => `<h3><a href="/careers/apply?domain=${encodeURIComponent(d.title)}">${esc(d.title)}</a></h3>${list(d.learn)}`).join("")}
    <p><a href="/careers/apply">Apply for an internship</a> · <a href="/careers/campus-ambassador">Become a campus ambassador</a></p>
    ${faqHtml(careerFaqs)}`,
  "/careers/campus-ambassador": () => {
    const fill = (t) => t.replaceAll("{discount}", defaultTerms.discountPercent).replaceAll("{reward}", defaultTerms.rewardPercent);
    return `
    <h2>Why join</h2>
    ${ambassadorPerks.map((p) => `<h3>${esc(fill(p.title))}</h3><p>${esc(fill(p.text))}</p>`).join("")}
    <h2>How it works</h2>
    ${ambassadorSteps.map((s) => `<h3>${esc(s.title)}</h3><p>${esc(s.text)}</p>`).join("")}
    <h2>How you get paid</h2>
    ${payoutSteps.map((s) => `<h3>${esc(s.title)}</h3><p>${esc(s.text)}</p>`).join("")}
    <h2>Programme rules</h2>${list(ambassadorRules)}
    ${faqHtml(ambassadorFaqs)}`;
  },
  "/careers/apply": () => `<h2>Internship domains</h2>${list(internshipDomains.map((d) => d.title))}`,
  "/contact": () => [
    email && `<p>Email: <a href="mailto:${esc(email)}">${esc(email)}</a></p>`,
    phone && `<p>Phone: ${esc(phone)}</p>`,
    isConfigured(siteConfig.address) && `<p>Headquarters: ${esc(siteConfig.address)}</p>`,
    `<p>${esc(siteConfig.supportHours)}</p>`,
  ].filter(Boolean).join(""),
};

/* The shell is visually hidden (still in the HTML for search engines) so it does not flash
   before React mounts and replaces it; with JavaScript off, <noscript> shows it. */
const shell = (path, page) => `
<style>[data-prerendered]{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}</style>
<noscript><style>[data-prerendered]{position:static;width:auto;height:auto;overflow:visible;clip-path:none;white-space:normal}</style></noscript>
<div data-prerendered style="max-width:72rem;margin:0 auto;padding:2rem 1.25rem;color:#f5f4f0;background:#0b1020;font-family:Manrope,system-ui,sans-serif;line-height:1.6">
  <header>
    <a href="/" style="color:#f5f4f0;font-weight:700;text-decoration:none">${esc(NAME)}</a>
    <nav aria-label="Main">${mainNav.map((n) => `<a href="${n.to}" style="color:#c6f36b;margin-right:1rem">${esc(n.label)}</a>`).join("")}</nav>
  </header>
  <main>
    <h1>${esc(page.heading)}</h1>
    <p>${esc(page.description)}</p>
    ${(bodies[path] || (() => ""))()}
  </main>
  <footer>
    <p>© ${new Date().getFullYear()} ${esc(NAME)}${email ? ` · <a href="mailto:${esc(email)}" style="color:#c6f36b">${esc(email)}</a>` : ""}</p>
    <nav aria-label="Legal">${legalNav.map((n) => `<a href="${n.to}" style="color:#c6f36b;margin-right:1rem">${esc(n.label)}</a>`).join("")}</nav>
  </footer>
</div>`;

/* ── head ── */
function setTag(html, pattern, replacement) {
  if (!pattern.test(html)) throw new Error(`[prerender] tag not found in index.html: ${pattern}`);
  return html.replace(pattern, replacement);
}

function renderPage(path, canonicalPath) {
  const page = seoPages[canonicalPath];
  const url = abs(canonicalPath);
  const image = `${SITE}/og-image.png`;
  let html = template;
  html = setTag(html, /<title>[\s\S]*?<\/title>/, `<title>${esc(page.title)}</title>`);
  html = setTag(html, /<meta name="description"[^>]*>/, `<meta name="description" content="${esc(page.description)}" />`);
  html = setTag(html, /<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${esc(page.title)}" />`);
  html = setTag(html, /<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${esc(page.description)}" />`);
  html = setTag(html, /<meta property="og:image"[^>]*>/, `<meta property="og:image" content="${image}" />\n    <meta property="og:image:width" content="1200" />\n    <meta property="og:image:height" content="630" />\n    <meta property="og:url" content="${url}" />\n    <meta property="og:locale" content="en_IN" />`);
  html = setTag(html, /<meta name="twitter:title"[^>]*>/, `<meta name="twitter:title" content="${esc(page.title)}" />`);
  html = setTag(html, /<meta name="twitter:description"[^>]*>/, `<meta name="twitter:description" content="${esc(page.description)}" />`);
  html = setTag(html, /<meta name="twitter:image"[^>]*>/, `<meta name="twitter:image" content="${image}" />`);

  const v = siteConfig.searchVerification || {};
  const extra = [
    `<link rel="canonical" href="${url}" />`,
    `<meta name="robots" content="index, follow, max-image-preview:large" />`,
    v.google && `<meta name="google-site-verification" content="${esc(v.google)}" />`,
    v.bing && `<meta name="msvalidate.01" content="${esc(v.bing)}" />`,
    jsonLd(organization),
    canonicalPath === "/" ? jsonLd(website) : jsonLd(breadcrumbs(canonicalPath)),
    canonicalPath === "/" && jsonLd(faqPage(generalFaqs)),
    canonicalPath === "/services" && jsonLd(faqPage(serviceFaqs)),
    canonicalPath === "/careers" && jsonLd(faqPage(careerFaqs)),
    canonicalPath === "/careers/campus-ambassador" && jsonLd(faqPage(ambassadorFaqs)),
  ].filter(Boolean).join("\n    ");
  html = setTag(html, /<\/head>/, `    ${extra}\n  </head>`);
  html = setTag(html, /<div id="root"><\/div>/, `<div id="root">${shell(canonicalPath, page)}</div>`);
  return html;
}

function write(path, html) {
  if (path === "/") return writeFileSync(join(DIST, "index.html"), html);
  // Both /about/index.html and /about.html, so any static host finds the page.
  const dir = join(DIST, path.slice(1));
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), html);
  writeFileSync(`${dir}.html`, html);
}

const written = [];
for (const path of Object.keys(seoPages)) {
  write(path, renderPage(path, path));
  written.push(path);
}
for (const [alias, target] of Object.entries(seoAliases)) write(alias, renderPage(alias, target));

/* ── sitemap & robots ── */
const priority = (p) => (p === "/" ? "1.0" : ["/services", "/careers", "/contact"].includes(p) ? "0.8" : ["/privacy", "/terms", "/cancellation-refund-policy"].includes(p) ? "0.3" : "0.6");
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${written.map((p) => `  <url><loc>${abs(p)}</loc><lastmod>${today}</lastmod><priority>${priority(p)}</priority></url>`).join("\n")}
</urlset>
`;
writeFileSync(join(DIST, "sitemap.xml"), sitemap);
writeFileSync(join(DIST, "robots.txt"), `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${SITE}/sitemap.xml\n`);

if (!existsSync(join(DIST, "logo.png"))) console.warn("[prerender] public/logo.png is missing — structured data points to it.");
console.log(`[prerender] ${written.length} pages + sitemap.xml + robots.txt for ${SITE}`);
