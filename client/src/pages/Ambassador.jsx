import { useEffect, useId, useState } from "react";
import { Link } from "react-router-dom";
import {
  BadgeCheck, BadgePercent, Building2, Check, CircleAlert, Copy, GraduationCap, IndianRupee, Loader2,
  Mail, MapPin, MessageCircle, Phone, Search, Share2, Ticket, TrendingUp, User, Wallet,
} from "lucide-react";
import useDocumentMeta from "../hooks/useDocumentMeta";
import { useInternshipConfig } from "../hooks/useInternshipFee";
import PageHero from "../components/PageHero";
import Button from "../components/Button";
import SectionHeading from "../components/SectionHeading";
import ScrollReveal from "../components/ScrollReveal";
import FAQ from "../components/FAQ";
import { api, ApiError, formatInr } from "../lib/api";
import { mailtoLink, siteConfig } from "../config/site";
import {
  AMBASSADOR_PATH, ambassadorFaqs, ambassadorPerks, ambassadorRules, ambassadorSteps, claimEmail, defaultTerms, payoutSteps, shareMessage,
} from "../data/ambassador";

const EMPTY = { fullName: "", email: "", phone: "", college: "", course: "", city: "", upiId: "", consent: false };
const perkIcons = [Ticket, BadgePercent, Wallet, TrendingUp];

function validate(f) {
  const e = {};
  if (f.fullName.trim().length < 2) e.fullName = "Please enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) e.email = "Please enter a valid email address.";
  if (!/^[6-9]\d{9}$/.test(f.phone)) e.phone = "Please enter a valid 10-digit mobile number.";
  if (f.college.trim().length < 2) e.college = "Please enter your college name.";
  if (f.course.trim().length < 2) e.course = "Please enter your course and year.";
  if (f.city.trim().length < 2) e.city = "Please enter your city.";
  if (!/^[a-z0-9._-]{2,64}@[a-z][a-z0-9]{1,63}$/i.test(f.upiId.trim())) e.upiId = "Please enter a valid UPI ID, e.g. name@okaxis";
  if (!f.consent) e.consent = "Please confirm you agree to the programme terms.";
  return e;
}

const fill = (text, t) => text.replaceAll("{discount}", t.discountPercent).replaceAll("{reward}", t.rewardPercent);

/** Campus Ambassador programme: sign up for a personal code, check registrations & rewards. */
export default function Ambassador() {
  useDocumentMeta({ path: AMBASSADOR_PATH });
  const config = useInternshipConfig();
  const terms = config?.coupon || defaultTerms;
  const fee = config?.feeInr ?? null;

  return (
    <>
      <PageHero
        eyebrow="Campus Ambassador Programme"
        lines={["Lead at Your Campus.", [{ text: "Earn as You " }, { text: "Share.", className: "text-mint" }]]}
        intro={`Become a ${siteConfig.name} campus ambassador. Get your own code and share it with students at your college — they get ${terms.discountPercent}% off the internship registration fee, and you earn a ${terms.rewardPercent}% reward on every successful registration.`}
        aside={<CouponPreview terms={terms} />}
      >
        <div className="flex flex-wrap items-start gap-3">
          <Button href="#join" size="lg" magnetic>Become an Ambassador</Button>
          <Button href="#find" variant="outline" size="lg">Find My Code</Button>
        </div>
      </PageHero>

      {/* Perks */}
      <section className="on-light relative bg-ivory py-16 text-ink sm:py-28" aria-labelledby="perks-title">
        <div className="grid-lines-dark pointer-events-none absolute inset-x-0 top-0 h-96 mask-fade-b" aria-hidden="true" />
        <div className="container-x relative">
          <SectionHeading
            id="perks-title"
            tone="light"
            eyebrow="Why join"
            title={["Share an Opportunity.", [{ text: "Get " }, { text: "Rewarded.", className: "text-cobalt" }]]}
          />
          <ScrollReveal as="ul" selector=":scope > li" y={30} stagger={0.06} className="mt-10 grid gap-3 sm:mt-14 sm:grid-cols-2 lg:grid-cols-4">
            {ambassadorPerks.map((p, i) => {
              const Icon = perkIcons[i];
              const accent = i === 2;
              return (
                <li key={p.title} className={`flex flex-col rounded-[1.5rem] p-6 sm:p-7 ${accent ? "bg-cobalt text-white" : i === 1 ? "bg-ink text-ivory" : "border border-ink/10 bg-white"}`}>
                  <span className={`grid size-11 place-items-center rounded-xl ${accent ? "bg-white/15" : i === 1 ? "bg-mint text-ink" : "bg-paper text-cobalt"}`}>
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-8 font-display text-xl font-semibold tracking-tight">{fill(p.title, terms)}</h3>
                  <p className={`mt-2 text-sm leading-relaxed ${accent ? "text-white/85" : i === 1 ? "text-slate" : "text-graphite"}`}>{fill(p.text, terms)}</p>
                </li>
              );
            })}
          </ScrollReveal>
        </div>
      </section>

      {/* How it works */}
      <section className="relative overflow-hidden border-b border-white/[0.07] py-16 sm:py-28" aria-labelledby="how-title">
        <div className="pointer-events-none absolute -left-40 top-0 size-[30rem] rounded-full bg-cobalt/15 blur-[120px]" aria-hidden="true" />
        <div className="container-x relative">
          <SectionHeading id="how-title" eyebrow="How it works" title={["Three Steps to", [{ text: "Start " }, { text: "Earning.", className: "text-mint" }]]} />
          <ScrollReveal as="ol" selector="li" y={40} stagger={0.1} className="mt-10 grid gap-3 sm:mt-14 sm:gap-4 md:grid-cols-3">
            {ambassadorSteps.map((step, i) => (
              <li key={step.index} className={`relative flex flex-col justify-between gap-6 overflow-hidden rounded-[1.75rem] p-8 sm:min-h-[240px] ${i === 1 ? "bg-cobalt text-white" : "border border-white/10 bg-surface"}`}>
                <span className={`font-display text-4xl font-semibold tracking-tighter sm:text-6xl ${i === 1 ? "text-white/30" : "text-outline [--stroke-color:rgba(245,244,240,0.3)]"}`} aria-hidden="true">{step.index}</span>
                <div>
                  <h3 className="text-xl font-semibold sm:text-2xl">{step.title}</h3>
                  <p className={`mt-3 leading-relaxed ${i === 1 ? "text-white/85" : "text-slate"}`}>{step.text}</p>
                </div>
              </li>
            ))}
          </ScrollReveal>
        </div>
      </section>

      {/* Join + find */}
      <section id="join" className="on-light scroll-mt-20 bg-paper py-16 text-ink sm:py-28" aria-labelledby="join-title">
        <div className="container-x grid gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <SignUp terms={terms} fee={fee} />
          </div>
          <div className="space-y-6 lg:col-span-5">
            <HowToGetPaid />
            <FindMyCode terms={terms} fee={fee} />
            <Rules />
          </div>
        </div>
      </section>

      <FAQ
        id="ambassador-faq"
        items={ambassadorFaqs}
        tone="dark"
        eyebrow="Ambassador FAQ"
        title={["Questions From", [{ text: "Ambassadors." }]]}
        subtitle="Everything you need to know before you start sharing your code."
      />
      <div className="h-16 sm:h-24" aria-hidden="true" />
    </>
  );
}

function CouponPreview({ terms }) {
  return (
    <div className="relative mx-auto max-w-md" aria-hidden="true">
      <div className="absolute -inset-6 rounded-[2.5rem] bg-mint/10 blur-2xl" />
      <div className="relative overflow-hidden rounded-[1.75rem] bg-mint p-6 text-ink sm:p-8">
        <div className="flex items-center justify-between">
          <span className="text-[0.7rem] font-semibold uppercase tracking-[0.2em]">Campus Ambassador</span>
          <Ticket className="size-6" />
        </div>
        <p className="mt-8 text-xs font-semibold uppercase tracking-[0.18em] opacity-70">Your code</p>
        <p className="mt-1 font-display text-4xl font-semibold tracking-[0.06em] sm:text-5xl">RAHUL7K3Q</p>
        <div className="relative my-6 border-t-2 border-dashed border-ink/25">
          <span className="absolute -left-10 -top-4 size-8 rounded-full bg-ink" />
          <span className="absolute -right-10 -top-4 size-8 rounded-full bg-ink" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-ink p-4 text-ivory">
            <p className="font-display text-3xl font-semibold">{terms.discountPercent}%</p>
            <p className="mt-1 text-xs text-slate">off for your friends</p>
          </div>
          <div className="rounded-2xl bg-white/60 p-4">
            <p className="font-display text-3xl font-semibold">{terms.rewardPercent}%</p>
            <p className="mt-1 text-xs opacity-70">reward for you</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function SignUp({ terms, fee }) {
  const uid = useId();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [done, setDone] = useState(null);

  const set = (k) => (e) => {
    const v = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    setNotice("");
    const errs = validate(form);
    setErrors(errs);
    const first = Object.keys(EMPTY).find((k) => errs[k]);
    if (first) return e.currentTarget.querySelector(`[name="${first}"]`)?.focus();
    setBusy(true);
    try {
      setDone(await api("/ambassador/register", { method: "POST", body: form }));
    } catch (err) {
      if (err instanceof ApiError) setErrors(err.fields);
      setNotice(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="rounded-[1.75rem] bg-white p-6 shadow-[0_40px_80px_-40px_rgba(11,16,32,0.35)] ring-1 ring-ink/[0.06] sm:p-10">
        <span className="grid size-14 place-items-center rounded-full bg-mint"><BadgeCheck className="size-7" aria-hidden="true" /></span>
        <h2 id="join-title" className="mt-5 font-display text-2xl font-semibold tracking-tight sm:text-3xl">Welcome aboard, {done.name.split(" ")[0]}!</h2>
        <p className="mt-2 leading-relaxed text-graphite">You're now a {siteConfig.name} campus ambassador. Here's your personal code: share it and start earning.</p>
        <CodeCard code={done.code} terms={done} fee={fee} className="mt-6" />
        <p className="mt-4 text-sm text-graphite">Save your code. You can find it again any time with “Find my code”.</p>
      </div>
    );
  }

  const a11y = (k) => ({ id: `${uid}-${k}`, name: k, "aria-invalid": errors[k] ? true : undefined, "aria-describedby": errors[k] ? `${uid}-${k}-err` : undefined });
  const err = (k) => errors[k] && (
    <p id={`${uid}-${k}-err`} className="mt-1.5 flex items-center gap-1.5 text-sm text-[#b42318]">
      <CircleAlert className="size-3.5 shrink-0" aria-hidden="true" />{errors[k]}
    </p>
  );
  const field = (k, label, icon, props = {}, className = "") => (
    <div className={className}>
      <label htmlFor={`${uid}-${k}`} className="mb-1.5 block text-sm font-semibold">{label} <span className="text-cobalt" aria-hidden="true">*</span></label>
      <IconInput icon={icon} invalid={errors[k]}>
        <input {...a11y(k)} className={inputCls} value={form[k]} onChange={set(k)} {...props} />
      </IconInput>
      {err(k)}
    </div>
  );

  return (
    <form onSubmit={submit} noValidate className="rounded-[1.75rem] bg-white p-6 shadow-[0_40px_80px_-40px_rgba(11,16,32,0.35)] ring-1 ring-ink/[0.06] sm:p-10">
      <p className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-cobalt">Free to join</p>
      <h2 id="join-title" className="mt-2 font-display text-2xl font-semibold tracking-tight sm:text-3xl">Become a Campus Ambassador</h2>
      <p className="mt-2 text-sm leading-relaxed text-graphite">
        Your code is created instantly. Friends get {terms.discountPercent}% off and you earn a {terms.rewardPercent}% reward on each successful registration.
      </p>

      <fieldset disabled={busy} className="mt-7 grid gap-4 sm:grid-cols-2 sm:gap-5">
        {field("fullName", "Full name", User, { autoComplete: "name", placeholder: "Your full name" }, "sm:col-span-2")}
        {field("email", "Email", Mail, { type: "email", autoComplete: "email", placeholder: "you@example.com" })}
        <div>
          <label htmlFor={`${uid}-phone`} className="mb-1.5 block text-sm font-semibold">Mobile number <span className="text-cobalt" aria-hidden="true">*</span></label>
          <div className={`${shellCls} ${errors.phone ? errShell : ""}`}>
            <span className="flex h-full items-center gap-2 border-r border-ink/10 pl-3.5 pr-3 text-sm font-semibold text-graphite"><Phone className="size-4" aria-hidden="true" />+91</span>
            <input
              {...a11y("phone")}
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              maxLength={10}
              className={`${inputCls} pl-3`}
              placeholder="98765 43210"
              value={form.phone}
              onChange={(e) => set("phone")({ target: { type: "text", value: e.target.value.replace(/\D/g, "").slice(-10) } })}
            />
          </div>
          {err("phone")}
        </div>
        {field("college", "College / University", Building2, { autoComplete: "organization", placeholder: "Your college name" }, "sm:col-span-2")}
        {field("course", "Course & year", GraduationCap, { placeholder: "e.g. B.Tech CSE, 2nd year" })}
        {field("city", "City", MapPin, { autoComplete: "address-level2", placeholder: "Your city" })}
        <div className="sm:col-span-2">
          {field("upiId", "UPI ID for rewards", IndianRupee, { autoCapitalize: "none", autoCorrect: "off", spellCheck: false, placeholder: "name@okaxis" })}
          <p className="mt-1.5 text-xs text-graphite">Your rewards are sent to this UPI ID. Please double-check it.</p>
        </div>
      </fieldset>

      <label className={`mt-6 flex cursor-pointer items-start gap-3 rounded-2xl border p-4 text-sm leading-relaxed transition-colors ${form.consent ? "border-cobalt/40 bg-cobalt/[0.04]" : errors.consent ? "border-[#d14343]" : "border-ink/10"}`}>
        <input
          type="checkbox"
          name="consent"
          checked={form.consent}
          onChange={set("consent")}
          disabled={busy}
          aria-invalid={errors.consent ? true : undefined}
          aria-describedby={errors.consent ? `${uid}-consent-err` : undefined}
          className="mt-0.5 size-5 shrink-0 accent-cobalt"
        />
        <span>
          I agree to the programme rules on this page, the <Link to="/terms" className="font-semibold underline underline-offset-2">Terms & Conditions</Link> and the{" "}
          <Link to="/privacy" className="font-semibold underline underline-offset-2">Privacy Policy</Link>.
        </span>
      </label>
      {err("consent")}

      {notice && (
        <p role="alert" className="mt-5 flex items-start gap-3 rounded-xl bg-[#fdecea] p-4 text-sm font-medium text-[#8a1c12]">
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />{notice}
        </p>
      )}

      <Button type="submit" size="lg" variant="dark" className="mt-6 w-full" disabled={busy} aria-busy={busy || undefined} icon={busy ? null : "arrow"}>
        {busy ? <span className="inline-flex items-center gap-2"><Loader2 className="size-4 animate-spin" aria-hidden="true" />Creating your code…</span> : "Get My Ambassador Code"}
      </Button>
    </form>
  );
}

function FindMyCode({ terms, fee }) {
  const uid = useId();
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [me, setMe] = useState(null);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      setMe(await api("/ambassador/me", { method: "POST", body: { email, phone } }));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div id="find" className="scroll-mt-24 rounded-[1.75rem] bg-ink p-6 text-ivory sm:p-8">
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-mint text-ink"><Search className="size-[18px]" aria-hidden="true" /></span>
        <h2 className="font-display text-xl font-semibold">Find my code</h2>
      </div>
      {me ? (
        <div className="mt-6">
          <p className="text-sm text-slate">Hi {me.name.split(" ")[0]}{me.active ? "" : " — your code is currently inactive. Please contact us."}</p>
          <CodeCard code={me.code} terms={{ ...terms, ...me }} fee={fee} dark className="mt-4" />
          <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
            {[
              ["Registrations", me.stats.registrations],
              ["Rewards earned", formatInr(me.stats.earnedInr)],
              ["Received", formatInr(me.stats.paidOutInr)],
            ].map(([l, v]) => (
              <div key={l} className="flex flex-col-reverse rounded-xl bg-white/[0.06] px-2 py-3">
                <dt className="mt-0.5 text-[0.7rem] text-slate">{l}</dt>
                <dd className="font-display text-lg font-semibold tabular-nums sm:text-xl">{v}</dd>
              </div>
            ))}
          </dl>
          {me.stats.balanceInr > 0 && (
            <div className="mt-4 rounded-xl border border-mint/30 bg-mint/[0.08] p-4">
              <p className="text-sm text-ivory">
                <span className="font-semibold text-mint">{formatInr(me.stats.balanceInr)}</span> is ready to claim. Email us and it reaches your UPI ID {me.upiId} within 24 hours of verification.
              </p>
              <ClaimButtons
                className="mt-3"
                dark
                email={claimEmail({
                  name: me.name,
                  code: me.code,
                  email,
                  registrations: me.stats.registrations,
                  amountInr: me.stats.balanceInr,
                })}
              />
            </div>
          )}
          {me.referrals.length > 0 && (
            <ul className="mt-4 max-h-48 divide-y divide-white/10 overflow-auto rounded-xl border border-white/10 text-sm">
              {me.referrals.map((r, i) => (
                <li key={i} className="flex items-center justify-between gap-3 px-4 py-2.5">
                  <span>{r.student}<span className="ml-2 text-xs text-slate">{new Date(r.date).toLocaleDateString("en-IN", { dateStyle: "medium" })}</span></span>
                  <span className="font-semibold tabular-nums text-mint">+{formatInr(r.rewardInr)}</span>
                </li>
              ))}
            </ul>
          )}
          <button type="button" onClick={() => setMe(null)} className="mt-4 text-sm text-slate underline underline-offset-2 hover:text-ivory">Check another account</button>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-5 space-y-3">
          <p className="text-sm leading-relaxed text-slate">Already an ambassador? Enter the email and mobile number you signed up with to see your code, registrations and rewards.</p>
          <label htmlFor={`${uid}-e`} className="sr-only">Email</label>
          <input id={`${uid}-e`} type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className={darkInput} />
          <label htmlFor={`${uid}-p`} className="sr-only">Mobile number</label>
          <input id={`${uid}-p`} type="tel" inputMode="numeric" autoComplete="tel-national" required maxLength={10} value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(-10))} placeholder="10-digit mobile number" className={darkInput} />
          {error && <p role="alert" className="text-sm text-coral">{error}</p>}
          <button type="submit" disabled={busy || !email || phone.length !== 10} className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-mint font-semibold text-ink transition-opacity disabled:opacity-50">
            {busy && <Loader2 className="size-4 animate-spin" aria-hidden="true" />} Show my code
          </button>
        </form>
      )}
    </div>
  );
}

/** How rewards are claimed: steps, the email to write, and buttons to write or copy it. */
function HowToGetPaid() {
  const sample = claimEmail();
  return (
    <div className="rounded-[1.75rem] border border-ink/10 bg-white p-6 sm:p-8">
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-mint text-ink"><Wallet className="size-[18px]" aria-hidden="true" /></span>
        <h2 className="font-display text-xl font-semibold">How you get paid</h2>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-graphite">
        Claim your rewards by email whenever you like. After we verify your registrations, the money reaches your registered UPI ID <strong className="text-ink">within 24 hours</strong>.
      </p>
      <ol className="mt-5 space-y-4">
        {payoutSteps.map((st, i) => (
          <li key={st.title} className="flex gap-3">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-ink font-display text-xs font-semibold text-mint">{i + 1}</span>
            <div>
              <p className="font-semibold leading-snug text-ink">{st.title}</p>
              <p className="mt-0.5 text-sm leading-relaxed text-graphite">{st.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-6 rounded-2xl bg-paper p-4 text-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-graphite">Your claim email</p>
        <dl className="mt-2 space-y-1">
          <div className="flex gap-2"><dt className="w-16 shrink-0 text-graphite">To</dt><dd className="min-w-0 break-all font-medium text-ink">{siteConfig.email}</dd></div>
          <div className="flex gap-2"><dt className="w-16 shrink-0 text-graphite">Subject</dt><dd className="font-medium text-ink">Campus Ambassador reward claim – YOUR CODE</dd></div>
        </dl>
        <p className="mt-2 leading-relaxed text-graphite">
          Include your name, ambassador code, registered email, the number of registrations with your code and the amount you're claiming. Send it from the email address you registered with.
        </p>
        <ClaimButtons className="mt-4" email={sample} />
      </div>
      <p className="mt-4 text-xs leading-relaxed text-graphite">
        Tip: use <a href="#find" className="font-semibold text-ink underline underline-offset-2">Find my code</a> first. It shows your exact numbers and fills in the email for you.
      </p>
    </div>
  );
}

/** "Write email" (opens the mail app, pre-filled) and "Copy email" buttons for a claim. */
function ClaimButtons({ email, dark = false, className = "" }) {
  const [copied, setCopied] = useState(false);
  const href = mailtoLink(email.subject, email.body);
  async function copy() {
    try {
      await navigator.clipboard.writeText(`To: ${siteConfig.email}\nSubject: ${email.subject}\n\n${email.body}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }
  const secondary = dark
    ? "border border-white/20 text-ivory hover:bg-white/[0.06]"
    : "border border-ink/15 text-ink hover:bg-white";
  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {href && (
        <a href={href} className="inline-flex h-11 flex-1 basis-36 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-mint px-4 text-sm font-semibold text-ink transition-opacity hover:opacity-90">
          <Mail className="size-4" aria-hidden="true" /> Write email
        </a>
      )}
      <button type="button" onClick={copy} className={`inline-flex h-11 flex-1 basis-36 items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 text-sm font-semibold transition-colors ${secondary}`}>
        {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
        <span aria-live="polite">{copied ? "Copied" : "Copy email"}</span>
      </button>
    </div>
  );
}

/** The ambassador's code with copy & share buttons. */
function CodeCard({ code, terms, fee, dark = false, className = "" }) {
  const [copied, setCopied] = useState("");
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(""), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  const applyUrl = `${siteConfig.url}/careers/apply?code=${code}`;
  const payable = terms.payableWithCodeInr ?? (fee ? fee - Math.round((fee * terms.discountPercent) / 100) : null);
  const message = shareMessage({ code, discountPercent: terms.discountPercent, feeInr: fee, payableInr: payable, applyUrl });

  async function copy(text, what) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
    } catch {
      window.prompt("Copy this:", text);
    }
  }

  async function share() {
    if (navigator.share) {
      try { await navigator.share({ text: message }); } catch { /* cancelled */ }
    } else copy(message, "message");
  }

  const btn = `inline-flex h-11 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors ${dark ? "border border-white/15 hover:border-white/40" : "border border-ink/15 hover:border-ink"}`;
  return (
    <div className={className}>
      <div className={`flex items-center justify-between gap-3 rounded-2xl border-2 border-dashed p-4 sm:p-5 ${dark ? "border-mint/50 bg-mint/[0.06]" : "border-cobalt/40 bg-cobalt/[0.04]"}`}>
        <div className="min-w-0">
          <p className={`text-xs font-semibold uppercase tracking-[0.16em] ${dark ? "text-slate" : "text-graphite"}`}>Your code</p>
          <p className={`mt-1 break-all font-display text-xl font-semibold tracking-[0.06em] min-[400px]:text-2xl sm:text-3xl ${dark ? "text-mint" : "text-ink"}`}>{code}</p>
        </div>
        <button type="button" onClick={() => copy(code, "code")} className={btn} aria-label={`Copy code ${code}`}>
          {copied === "code" ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
          {copied === "code" ? "Copied" : "Copy"}
        </button>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
        <a href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" className="col-span-2 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#25D366] sm:col-span-1 px-4 text-sm font-semibold text-[#063b1c] hover:brightness-95">
          <MessageCircle className="size-4" aria-hidden="true" /> WhatsApp
        </a>
        <button type="button" onClick={share} className={btn}><Share2 className="size-4" aria-hidden="true" />Share</button>
        <button type="button" onClick={() => copy(message, "message")} className={btn}>
          {copied === "message" ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
          {copied === "message" ? "Copied" : "Copy text"}
        </button>
      </div>
      <p role="status" className="sr-only">{copied ? `${copied === "code" ? "Code" : "Message"} copied` : ""}</p>
    </div>
  );
}

function Rules() {
  return (
    <div className="rounded-[1.75rem] border border-ink/10 bg-white p-6 sm:p-8">
      <h2 className="font-display text-xl font-semibold">Programme rules</h2>
      <ul className="mt-4 space-y-3 text-sm leading-relaxed text-graphite">
        {ambassadorRules.map((r) => (
          <li key={r} className="flex gap-3">
            <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-mint text-ink"><Check className="size-3" strokeWidth={3.5} aria-hidden="true" /></span>
            {r}
          </li>
        ))}
      </ul>
    </div>
  );
}

const shellCls = "flex h-12 w-full items-center rounded-xl border border-ink/12 bg-white text-base text-ink transition-[border-color,box-shadow] focus-within:border-cobalt focus-within:ring-4 focus-within:ring-cobalt/15";
const errShell = "border-[#d14343]";
const inputCls = "h-full w-full min-w-0 flex-1 bg-transparent pr-4 text-base text-ink placeholder:text-ink/35 focus:outline-none";
const darkInput = "h-12 w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 text-base text-ivory placeholder:text-slate focus:border-mint focus:outline-none";

function IconInput({ icon: Icon, invalid, children }) {
  return (
    <div className={`${shellCls} ${invalid ? errShell : ""}`}>
      <Icon className="ml-3.5 mr-2.5 size-4 shrink-0 text-graphite" aria-hidden="true" />
      {children}
    </div>
  );
}
