# Density IT Solutions — Website

The project is split into two separate apps, each with its own `package.json`:

| Folder | What it is | Stack |
|---|---|---|
| **`client/`** | The website (all pages, the apply form, the `/admin` panel UI) | React 19 + Vite + Tailwind CSS v4 + GSAP + React Router + Lucide |
| **`server/`** | The API: internship applications, Razorpay payments, admin data | Node + Express |

## Run locally

```bash
# 1. API server  → http://localhost:8787
cd server
npm install
cp .env.example .env    # then fill in Razorpay keys + admin password
npm run dev

# 2. Website     → http://localhost:5173  (in a second terminal)
cd client
npm install
npm run dev             # /api requests are proxied to localhost:8787
```

From the repo root, `npm run install:all`, `npm run dev:server` and `npm run dev:client` do the same.

## Deploy (two services, e.g. on Render)

**1. API — Render "Web Service"**
- Root Directory: `server` · Build Command: `npm install` · Start Command: `npm start`
- Environment variables (from `server/.env.example`): `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `ADMIN_PASSWORD`, `ADMIN_TOKEN_SECRET`, `DEFAULT_FEE_INR`, `APP_TIMEZONE`, **`MONGODB_URI`**, and **`CLIENT_ORIGIN`** = the website's URL (e.g. `https://density-client.onrender.com`; comma-separate several, such as your custom domain). Requests from any other website are refused with 403, so this must be set and must match exactly (including `https://` and any `www.`). Don't set `PORT` — Render provides it.
- Data (applications, campus ambassadors, rewards) is saved in MongoDB when **`MONGODB_URI`** is set. Use a free MongoDB Atlas cluster: Database → Connect → Drivers → copy the connection string (with your database user's password), and in Network Access allow `0.0.0.0/0`. Without `MONGODB_URI` the server saves to `DATA_DIR/db.json`, which Render's free plan wipes on every deploy/restart.

**2. Website — Render "Static Site"**
- Root Directory: `client` · Build Command: `npm install && npm run build` · Publish Directory: `dist`
- Environment variable: **`VITE_API_URL`** = the API's URL (e.g. `https://density-api.onrender.com`, no trailing slash). It's baked in at build time, so redeploy the site after changing it.
- Redirects/Rewrites: add a rule **Source `/*` → Destination `/index.html`, Action: Rewrite**, so routes like `/careers/apply` and `/admin` work on refresh.

**3. Razorpay webhook**: `https://YOUR_API_URL/api/razorpay/webhook` (events `payment.captured`, `order.paid`), then put its secret in `RAZORPAY_WEBHOOK_SECRET` on the API service.

## SEO

- **Titles & descriptions** for every page are in `client/src/data/seo.js` (one place).
- **Prerendering:** `npm run build` runs `client/scripts/prerender.mjs` after Vite. It writes a real HTML file per page (`dist/about/index.html` and `dist/about.html`, …) with the page's title, description, canonical URL, social tags, structured data (Organization, WebSite, FAQ, breadcrumbs) and main text — so Google and Bing/Edge can read every page without running JavaScript. React replaces that text with the full design when it loads.
- **sitemap.xml & robots.txt** are generated at build time from `siteConfig.url` (`client/src/config/site.js`). Change `url` when you move to your own domain, then rebuild.
- **Search Console / Bing Webmaster Tools:** paste the verification codes into `searchVerification` in `site.js`, deploy, verify, then submit `https://YOUR_SITE/sitemap.xml` in both.

## Security

- **Payments can't be faked**: an application is marked paid only after the Razorpay signature (HMAC with the key secret) is verified on the server; webhooks are verified with the webhook secret. The amount comes from the server-side fee, never from the browser.
- **Admin**: password checked in constant time, then a signed 12-hour token (HMAC with `ADMIN_TOKEN_SECRET`); every admin route requires it. Admin responses are sent with `Cache-Control: no-store`. Paid applications can't be deleted (they are payment records).
- **Other websites**: with `CLIENT_ORIGIN` set, browser requests from any other origin get 403 and no CORS headers. Note that CORS/Origin checks only stop *browsers*; tools like curl can still call public endpoints, which is why every route validates its input and the sensitive ones need a signature or the admin token.
- **Abuse limits**: per-IP rate limits (login 10 / 15 min, order 15 / 10 min, verify 30 / 10 min), 20 KB JSON body limit, strict validation of every field, CSV export guarded against spreadsheet formula injection.
- **Headers**: `nosniff`, `X-Frame-Options: DENY`, `CSP default-src 'none'`, `Referrer-Policy: no-referrer`, HSTS over HTTPS; `X-Powered-By` removed.
- **Secrets & data**: `.env` files and `server/data/` are git-ignored; the data file is written owner-only (`600`). Use a long random `ADMIN_PASSWORD` and `ADMIN_TOKEN_SECRET`, and never share the Razorpay key secret.

## Internship applications, payments & admin

- **Apply flow** (`/careers/apply`): the applicant fills in the form → the server creates a Razorpay order for the current fee → Razorpay Checkout opens → after payment the server verifies the signature and only then marks the application **paid/submitted**. Closing the payment window leaves an "unpaid attempt", never a submitted application.
- **Fee**: what it covers is described in `internshipApplication` in `client/src/config/site.js`. The amount (default ₹199, from `DEFAULT_FEE_INR`) is changed by the admin — no code change or redeploy needed.
- **Admin** (`/admin`, password = `ADMIN_PASSWORD`): total paid applications, today's count, fees collected, unpaid attempts, per-domain and last-7-days charts, searchable list with full details, CSV export, change the fee, open/close applications.
- **Razorpay setup**: Dashboard → API Keys → put `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` in `server/.env` (start with `rzp_test_` keys; switch to live keys after KYC). Recommended: add a webhook to `https://YOUR_API_URL/api/razorpay/webhook` (events `payment.captured`, `order.paid`) and set `RAZORPAY_WEBHOOK_SECRET` — it records payments even if the applicant closes the page right after paying. Razorpay requires Terms, Privacy, Refund and Contact pages on your site; fill in the placeholders in `client/src/pages/Legal.jsx` (especially `/refund-policy`).
- **Data**: stored in MongoDB (`MONGODB_URI`, one document in the `state` collection), or locally in `DATA_DIR/db.json` (default `server/data`) when it isn't set. On the first start with MongoDB, an existing local file is copied in.
- **Campus ambassadors** (`/careers/campus-ambassador`): students sign up and get a code instantly. A student using a code gets a discount and the ambassador earns a reward per successful registration (both percentages are set in the admin panel; default 5% each). Website payments with a code are credited automatically; for registrations made elsewhere (e.g. a Google Form), add them in the admin panel under Campus ambassadors → Add registration, and record reward payments there too.
- **Contact enquiries**: the Contact page form sends enquiries to the API (`POST /api/contact`, email required, rate-limited, honeypot against bots). They're saved with the other data and listed in the admin panel under Enquiries, where you can reply by email, mark them as contacted or closed, delete them or export a CSV.
- **Domain list**: the internship domains exist in two places — `client/src/data/internships.js` (shown on the site) and `server/internships.js` (used to validate applications). Change both together.
- **Hosting**: payments need the Node API, so the website alone on a static host isn't enough — deploy both apps as described above. Serve both over HTTPS.


## Configure before launch

Everything company-specific lives in **`client/src/config/site.js`**. Any value that still starts with `YOUR_` is treated as "not set": the site hides it or shows a "coming soon" state, so nothing looks broken.

| Setting | What it does |
| --- | --- |
| `internshipApplication` | Text shown with the internship fee (what it covers and the note shown with the fee). The fee amount is set in the admin panel. |
| `siteConfig.email`, `whatsapp`, `phone`, `location` | Contact details used in the footer, contact page and mobile menu. |
| `siteConfig.socials` | Social links. Unset ones show as dimmed icons. |
| `siteConfig.url` | Your domain, used for canonical and `og:url` tags. |
| `siteConfig.budgetRanges` | Budget options in the enquiry form (change the currency here). |

## Content

- `client/src/data/services.js`: the six services (copy, deliverables, audience).
- `client/src/data/projects.js`: portfolio entries. The current ones are **concept showcases** (`isConcept: true`) and are labelled that way on the site. To add real work, set `isConcept: false` and optionally add `image` (put the file in `client/public/work/`) and `href`.
- `client/src/data/content.js`: Why Us, process, internship domains, culture and Who Can Apply.
- `client/src/data/about.js`: About page copy. Fill in `founderStory` to show a founder note.
- `client/src/pages/Legal.jsx`: Privacy and Terms. **These are placeholders: replace them with reviewed legal text.**
- `client/public/og-image.png`: the social sharing image (1200×630). Replace it with your own if you like.

## Structure

```
client/src/
  config/     site-wide settings (edit this first)
  data/       all copy and content
  components/ Navbar, Footer, Button, ApplyButton, SectionHeading, AnimatedText,
              ScrollReveal, ServiceCard, ProjectCard, CTASection, ContactForm, visuals/
  sections/   page sections (home/, services/)
  pages/      Home, Services, Work, About, Careers, Contact, Legal, NotFound
  layouts/    MainLayout (nav, footer, page transitions, scroll handling)
  hooks/      useDocumentMeta, useMagnetic, useScrolled
  lib/gsap.js GSAP + ScrollTrigger registration
```

## Notes

- Animations use `gsap.matchMedia` and only run when `prefers-reduced-motion` is not set. Content is visible by default, so it stays readable if JavaScript or animation fails.
- SPA fallback is included for Netlify (`client/public/_redirects`) and Vercel (`client/vercel.json`); on Render add the rewrite rule above.
