# Density IT Solutions — Website

React 19 + Vite + Tailwind CSS v4 + GSAP (ScrollTrigger) + React Router + Lucide.

```bash
npm install
cp .env.example .env   # then fill in Razorpay keys + admin password
npm run dev:api   # API server (applications, payments, admin) on :8787
npm run dev       # website on :5173 (proxies /api to the API server)

npm run build     # production build → dist/
npm start         # production: API server also serves dist/ on $PORT
```

## Internship applications, payments & admin

- **Apply flow** (`/careers/apply`): the applicant fills in the form → the server creates a Razorpay order for the current fee → Razorpay Checkout opens → after payment the server verifies the signature and only then marks the application **paid/submitted**. Closing the payment window leaves an "unpaid attempt", never a submitted application.
- **Fee**: what it covers is described in `internshipApplication` in `src/config/site.js`. The amount (default ₹199, from `DEFAULT_FEE_INR`) is changed by the admin — no code change or redeploy needed.
- **Admin** (`/admin`, password = `ADMIN_PASSWORD`): total paid applications, today's count, fees collected, unpaid attempts, per-domain and last-7-days charts, searchable list with full details, CSV export, change the fee, open/close applications.
- **Razorpay setup**: Dashboard → API Keys → put `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` in `.env` (start with `rzp_test_` keys; switch to live keys after KYC). Recommended: add a webhook to `https://YOUR_DOMAIN/api/razorpay/webhook` (events `payment.captured`, `order.paid`) and set `RAZORPAY_WEBHOOK_SECRET` — it records payments even if the applicant closes the page right after paying. Razorpay requires Terms, Privacy, Refund and Contact pages on your site; fill in the placeholders in `src/pages/Legal.jsx` (especially `/refund-policy`).
- **Data**: stored in `DATA_DIR/db.json` (default `./data`). Back this folder up. Server code: `server/`.
- **Hosting**: payments need the Node server, so a static-only host isn't enough. Deploy to any Node host with a persistent disk (Render, Railway, a VPS…): `npm install && npm run build && npm start`, with the `.env` variables set and `DATA_DIR` on the persistent disk. Serve over HTTPS.


## Configure before launch

Everything company-specific lives in **`src/config/site.js`**. Any value that still starts with `YOUR_` is treated as "not set": the site hides it or shows a "coming soon" state, so nothing looks broken.

| Setting | What it does |
| --- | --- |
| `internshipApplication` | Text shown with the internship fee (what it covers, the "not a selection fee" note). The fee amount is set in the admin panel. |
| `CONTACT_FORM_ENDPOINT` | Optional JSON POST endpoint for the enquiry form (Formspree, Getform, your own API…). If empty and `email` is set, the form opens the visitor's email app pre-filled. If neither is set, the form says it isn't connected yet and never fakes success. |
| `siteConfig.email`, `whatsapp`, `phone`, `location` | Contact details used in the footer, contact page and mobile menu. |
| `siteConfig.socials` | Social links. Unset ones show as dimmed icons. |
| `siteConfig.url` | Your domain, used for canonical and `og:url` tags. |
| `siteConfig.budgetRanges` | Budget options in the enquiry form (change the currency here). |

## Content

- `src/data/services.js`: the six services (copy, deliverables, audience).
- `src/data/projects.js`: portfolio entries. The current ones are **concept showcases** (`isConcept: true`) and are labelled that way on the site. To add real work, set `isConcept: false` and optionally add `image` (put the file in `public/work/`) and `href`.
- `src/data/content.js`: Why Us, process, internship domains, culture and Who Can Apply.
- `src/data/about.js`: About page copy. Fill in `founderStory` to show a founder note.
- `src/pages/Legal.jsx`: Privacy and Terms. **These are placeholders: replace them with reviewed legal text.**
- `public/og-image.png`: the social sharing image (1200×630). Replace it with your own if you like.

## Structure

```
src/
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
- SPA fallback is included for Netlify (`public/_redirects`) and Vercel (`vercel.json`).
