import { useEffect, useId, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowLeft, BadgeCheck, BookOpen, Building2, Check, CircleAlert, CreditCard, GraduationCap, Landmark,
  Link2, Loader2, LockKeyhole, Mail, MapPin, Phone, ShieldCheck, Smartphone, Ticket, User, X,
} from "lucide-react";
import useDocumentMeta from "../hooks/useDocumentMeta";
import Button from "../components/Button";
import { Eyebrow } from "../components/SectionHeading";
import { internshipDomains } from "../data/internships";
import { internshipApplication, siteConfig } from "../config/site";
import { api, ApiError, formatInr, loadRazorpay } from "../lib/api";

const EMPTY = { fullName: "", email: "", phone: "", city: "", college: "", course: "", domain: "", portfolio: "", consent: false };

/** Mirrors the server's validation so people get instant feedback. */
function validate(f) {
  const e = {};
  if (f.fullName.trim().length < 2) e.fullName = "Please enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) e.email = "Please enter a valid email address.";
  if (!/^(\+?91)?[6-9]\d{9}$/.test(f.phone.replace(/[\s-]/g, ""))) e.phone = "Please enter a valid 10-digit mobile number.";
  if (f.city.trim().length < 2) e.city = "Please enter your city.";
  if (f.college.trim().length < 2) e.college = "Please enter your college or organisation.";
  if (f.course.trim().length < 2) e.course = "Please enter your course and year.";
  if (!f.domain) e.domain = "Please choose an internship domain.";
  if (f.portfolio.trim() && !/^https?:\/\/[^\s]+\.[^\s]+$/i.test(f.portfolio.trim())) e.portfolio = "Please enter a full link starting with https://";
  if (!f.consent) e.consent = "Please confirm you have read and agree to the terms above.";
  return e;
}

export default function Apply() {
  return internshipApplication.externalFormUrl ? <ExternalForm url={internshipApplication.externalFormUrl} /> : <ApplyForm />;
}

/** While applications run on an external form, this page sends people there. */
function ExternalForm({ url }) {
  useDocumentMeta({ path: "/careers/apply" });
  useEffect(() => { window.location.replace(url); }, [url]);
  return (
    <section className="container-x grid min-h-[70vh] place-items-center pb-20 pt-32 text-center">
      <div className="max-w-lg">
        <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-5xl">Apply for Your Internship.</h1>
        <p className="mt-4 leading-relaxed text-slate">Taking you to our registration form… If it doesn't open, use the button below.</p>
        <div className="mt-8"><Button href={url} external icon="external" size="lg">Open the registration form</Button></div>
      </div>
    </section>
  );
}

function ApplyForm() {
  useDocumentMeta({ path: "/careers/apply" });

  const uid = useId();
  const [params] = useSearchParams();
  const [config, setConfig] = useState({ state: "loading" });
  const [form, setForm] = useState(() => {
    const d = params.get("domain");
    return { ...EMPTY, domain: internshipDomains.some((x) => x.title === d) ? d : "" };
  });
  const [errors, setErrors] = useState({});
  const [phase, setPhase] = useState("idle"); // idle | ordering | paying | verifying
  const [notice, setNotice] = useState(null); // { tone, text }
  const [done, setDone] = useState(null);
  const formRef = useRef(null);
  // Campus ambassador code (optional), e.g. from a shared link: /careers/apply?code=RAHUL7K3Q
  const [codeInput, setCodeInput] = useState(() => (params.get("code") || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 20));
  const [coupon, setCoupon] = useState({ state: "idle" }); // idle | checking | valid | error

  async function checkCode(raw = codeInput) {
    const code = raw.trim();
    if (!code) return setCoupon({ state: "idle" });
    setCoupon({ state: "checking" });
    try {
      const c = await api(`/coupon/${encodeURIComponent(code)}`);
      setCoupon({ state: "valid", ...c });
      setCodeInput(c.code);
    } catch (err) {
      setCoupon({ state: "error", message: err.message });
    }
  }

  function removeCode() {
    setCodeInput("");
    setCoupon({ state: "idle" });
    if (errors.couponCode) setErrors((x) => ({ ...x, couponCode: undefined }));
  }

  // A code from a shared link is checked straight away.
  useEffect(() => {
    if (codeInput) checkCode(codeInput);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const ctrl = new AbortController();
    api("/internship/config", { signal: ctrl.signal })
      .then((c) => setConfig({ state: "ready", ...c }))
      .catch((err) => { if (err.name !== "AbortError") setConfig({ state: "error", message: err.message }); });
    return () => ctrl.abort();
  }, []);

  useEffect(() => { if (done) window.scrollTo({ top: 0, behavior: "instant" }); }, [done]);

  const set = (k) => (e) => {
    const v = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  const focusFirstError = (errs) => {
    const first = Object.keys(EMPTY).find((k) => errs[k]);
    if (first) formRef.current?.querySelector(`[name="${first}"]`)?.focus();
  };

  async function onSubmit(e) {
    e.preventDefault();
    if (phase !== "idle") return;
    setNotice(null);
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length) return focusFirstError(errs);

    try {
      setPhase("ordering");
      const body = coupon.state === "valid" ? { ...form, couponCode: coupon.code } : form;
      const [Razorpay, order] = await Promise.all([loadRazorpay(), api("/internship/order", { method: "POST", body })]);
      setPhase("paying");

      const rzp = new Razorpay({
        key: order.keyId,
        order_id: order.orderId,
        amount: order.amount,
        currency: order.currency,
        name: siteConfig.name,
        description: "Internship guide & digital learning material",
        prefill: order.prefill,
        notes: { reference: order.reference },
        theme: { color: "#536DFF" },
        modal: {
          ondismiss: () => {
            setPhase("idle");
            setNotice({ tone: "warn", text: "Payment was cancelled, so your application hasn't been submitted yet. You can try again whenever you're ready." });
          },
        },
        handler: async (resp) => {
          setPhase("verifying");
          try {
            const result = await api("/internship/verify", { method: "POST", body: resp });
            setDone({ ...result, paymentId: resp.razorpay_payment_id, email: form.email });
          } catch (err) {
            setPhase("idle");
            setNotice({
              tone: "error",
              text: `${err.message} Payment ID: ${resp.razorpay_payment_id}`,
            });
          }
        },
      });
      rzp.on("payment.failed", (resp) => {
        setNotice({ tone: "error", text: `Payment failed: ${resp.error?.description || "please try again"}. You haven't been charged for a failed payment.` });
      });
      rzp.open();
    } catch (err) {
      setPhase("idle");
      if (err instanceof ApiError && Object.keys(err.fields).length) {
        setErrors(err.fields);
        if (err.fields.couponCode) setCoupon({ state: "error", message: err.fields.couponCode });
        focusFirstError(err.fields);
      }
      setNotice({ tone: "error", text: err.message });
    }
  }

  if (done) return <Success result={done} />;

  const fee = config.state === "ready" ? config.feeInr : null;
  const feeText = fee !== null ? formatInr(fee) : "…";
  const discount = coupon.state === "valid" && fee !== null ? Math.min(coupon.discountInr, fee - 1) : 0;
  const totalText = fee !== null ? formatInr(fee - discount) : "…";
  const closed = config.state === "ready" && !config.applicationsOpen;
  const payDisabled = config.state !== "ready" || closed || !config.paymentsEnabled;
  const busy = phase !== "idle";

  // Progress: which sections are complete (uses the same rules as validation).
  const v = validate(form);
  const steps = [
    { label: "Your details", done: !["fullName", "email", "phone", "college", "course", "city"].some((k) => v[k]) },
    { label: "Internship", done: !v.domain && !v.portfolio },
    { label: "Pay & submit", done: false },
  ];
  const current = steps.findIndex((st) => !st.done);

  const a11y = (k) => ({ id: `${uid}-${k}`, name: k, "aria-invalid": errors[k] ? true : undefined, "aria-describedby": errors[k] ? `${uid}-${k}-err` : undefined });
  const err = (k) => errors[k] && (
    <p id={`${uid}-${k}-err`} className="mt-1.5 flex items-center gap-1.5 text-sm text-[#b42318]">
      <CircleAlert className="size-3.5 shrink-0" aria-hidden="true" />{errors[k]}
    </p>
  );

  return (
    <>
      <section className="relative overflow-hidden pb-24 pt-28 sm:pb-32 sm:pt-36">
        <div className="grid-lines pointer-events-none absolute inset-0 mask-radial opacity-60" aria-hidden="true" />
        <div className="pointer-events-none absolute -top-40 right-[-10%] size-[34rem] rounded-full bg-cobalt/25 blur-[120px]" aria-hidden="true" />
        <div className="container-x relative">
          <Link to="/careers" className="mb-6 flex w-fit items-center gap-2 py-1 text-sm font-medium text-slate hover:text-ivory">
            <ArrowLeft className="size-4" aria-hidden="true" /> Back to Careers
          </Link>
          <Eyebrow className="mb-4">Instant Internship</Eyebrow>
          <h1 className="text-balance text-[clamp(2rem,5vw,4rem)] font-semibold leading-[1] tracking-[-0.04em]">
            Apply for Your <span className="text-mint">Internship.</span>
          </h1>
          <p className="mt-4 max-w-2xl text-pretty text-base leading-relaxed text-slate sm:mt-6 sm:text-lg">
            Three quick steps — tell us about yourself, pick your domain and complete the one-time {feeText} payment to submit.
          </p>
        </div>
      </section>

      <section className="on-light relative bg-ivory pb-16 text-ink sm:pb-24" aria-label="Application form">
        <div className="container-x relative -mt-16 grid gap-6 sm:-mt-20 lg:grid-cols-12 lg:gap-8">
          {/* Form */}
          <form
            ref={formRef}
            onSubmit={onSubmit}
            noValidate
            className="overflow-hidden rounded-[1.75rem] bg-white shadow-[0_40px_80px_-40px_rgba(11,16,32,0.35)] ring-1 ring-ink/[0.06] lg:col-span-8"
          >
            {/* Progress */}
            <ol className="grid grid-cols-3 border-b border-ink/[0.07] bg-paper/50" aria-label="Application progress">
              {steps.map((st, i) => {
                const active = i === current;
                return (
                  <li key={st.label} className="relative flex flex-col items-center gap-1.5 px-2 py-4 text-center sm:flex-row sm:justify-center sm:gap-2.5" aria-current={active ? "step" : undefined}>
                    <span className={`grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold transition-colors ${st.done ? "bg-mint text-ink" : active ? "bg-ink text-ivory" : "bg-ink/[0.07] text-graphite"}`}>
                      {st.done ? <Check className="size-3.5" strokeWidth={3} aria-hidden="true" /> : i + 1}
                    </span>
                    <span className={`text-xs font-semibold sm:text-sm ${st.done || active ? "text-ink" : "text-graphite"}`}>
                      {st.label}<span className="sr-only">{st.done ? " (complete)" : ""}</span>
                    </span>
                    <span className={`absolute inset-x-0 bottom-0 h-0.5 transition-colors ${st.done ? "bg-mint" : active ? "bg-ink" : "bg-transparent"}`} aria-hidden="true" />
                  </li>
                );
              })}
            </ol>

            <div className="p-5 sm:p-8 lg:p-10">
              {config.state === "error" && <Banner tone="error">{config.message}</Banner>}
              {closed && <Banner tone="warn">Applications are closed right now. Please check back soon.</Banner>}
              {config.state === "ready" && !closed && !config.paymentsEnabled && (
                <Banner tone="warn">Online payments are being set up. You can fill in the form, but submission will open shortly.</Banner>
              )}

              {/* 1 — Details */}
              <fieldset disabled={busy}>
                <SectionTitle n="1" title="Your details" text="So we know who you are and how to reach you." />
                <div className="mt-6 grid gap-4 sm:grid-cols-2 sm:gap-5">
                  <Field className="sm:col-span-2" label="Full name" htmlFor={`${uid}-fullName`} error={err("fullName")}>
                    <IconInput icon={User}><input {...a11y("fullName")} autoComplete="name" className={inputCls} placeholder="Your full name" value={form.fullName} onChange={set("fullName")} /></IconInput>
                  </Field>
                  <Field label="Email" htmlFor={`${uid}-email`} error={err("email")}>
                    <IconInput icon={Mail}><input {...a11y("email")} type="email" autoComplete="email" className={inputCls} placeholder="you@example.com" value={form.email} onChange={set("email")} /></IconInput>
                  </Field>
                  <Field label="Mobile number" htmlFor={`${uid}-phone`} error={err("phone")}>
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
                  </Field>
                  <Field label="College / University / Organisation" htmlFor={`${uid}-college`} error={err("college")}>
                    <IconInput icon={Building2}><input {...a11y("college")} autoComplete="organization" className={inputCls} placeholder="Where you study or work" value={form.college} onChange={set("college")} /></IconInput>
                  </Field>
                  <Field label="Course & year" htmlFor={`${uid}-course`} error={err("course")}>
                    <IconInput icon={GraduationCap}><input {...a11y("course")} className={inputCls} placeholder="e.g. B.Tech CSE, 3rd year" value={form.course} onChange={set("course")} /></IconInput>
                  </Field>
                  <Field className="sm:col-span-2" label="City" htmlFor={`${uid}-city`} error={err("city")}>
                    <IconInput icon={MapPin}><input {...a11y("city")} autoComplete="address-level2" className={inputCls} placeholder="Your city" value={form.city} onChange={set("city")} /></IconInput>
                  </Field>
                </div>
              </fieldset>

              {/* 2 — Internship */}
              <fieldset disabled={busy} className="mt-10 border-t border-ink/[0.07] pt-8">
                <SectionTitle n="2" title="Choose your internship" text="Pick the domain you're most excited about." />
                <div className="mt-6" role="radiogroup" aria-label="Internship domain" aria-describedby={errors.domain ? `${uid}-domain-err` : undefined}>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-2.5">
                    {internshipDomains.map((d) => {
                      const on = form.domain === d.title;
                      return (
                        <label key={d.title} className={`group relative flex cursor-pointer flex-col justify-start gap-1 rounded-xl border px-3 py-2.5 transition-all duration-300 sm:justify-between sm:gap-3 sm:rounded-2xl sm:p-4 ${on ? "border-cobalt bg-cobalt/[0.06] ring-2 ring-cobalt/20" : "border-ink/10 hover:border-ink/30"}`}>
                          <input type="radio" name="domain" value={d.title} checked={on} onChange={set("domain")} className="peer sr-only" />
                          <span className={`pr-5 text-[0.56rem] font-semibold uppercase tracking-[0.12em] sm:pr-6 sm:text-[0.65rem] sm:tracking-[0.16em] ${groupTone[d.group]}`}>{d.group}</span>
                          <span className="font-display text-[0.84rem] font-semibold leading-snug sm:pr-5 sm:text-base">{d.title.replace(/ Intern$/, "")}</span>
                          <span className={`absolute right-2.5 top-2.5 grid size-4 place-items-center sm:right-3 sm:top-3 sm:size-5 rounded-full border transition-colors ${on ? "border-cobalt bg-cobalt text-white" : "border-ink/20"}`} aria-hidden="true">
                            {on && <Check className="size-2.5 sm:size-3" strokeWidth={3.5} />}
                          </span>
                          <span className="pointer-events-none absolute inset-0 rounded-xl peer-focus-visible:ring-4 sm:rounded-2xl peer-focus-visible:ring-cobalt/30" aria-hidden="true" />
                        </label>
                      );
                    })}
                  </div>
                  {err("domain")}
                </div>

                <div className="mt-6 grid gap-5">
                  <Field label="Portfolio / LinkedIn / GitHub link" optional htmlFor={`${uid}-portfolio`} error={err("portfolio")}>
                    <IconInput icon={Link2}><input {...a11y("portfolio")} type="url" inputMode="url" className={inputCls} placeholder="https://" value={form.portfolio} onChange={set("portfolio")} /></IconInput>
                  </Field>
                </div>
              </fieldset>

              {/* 3 — Pay */}
              <div className="mt-10 border-t border-ink/[0.07] pt-8">
                <SectionTitle n="3" title="Review & pay" text="Your application is submitted as soon as the payment is confirmed." />

                <div className="mt-6 rounded-2xl border border-ink/10">
                  <div className="flex items-start justify-between gap-4 p-4 sm:p-5">
                    <div className="flex gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-ink text-mint"><BookOpen className="size-[18px]" aria-hidden="true" /></span>
                      <div>
                        <p className="font-semibold leading-snug">Internship guide & digital learning material</p>
                        <p className="mt-0.5 text-sm text-graphite">{form.domain ? form.domain.replace(/ Intern$/, "") : "Your chosen domain"} · one-time</p>
                      </div>
                    </div>
                    <p className="shrink-0 font-semibold tabular-nums">{feeText}</p>
                  </div>
                  {discount > 0 && (
                    <div className="flex items-center justify-between gap-4 border-t border-ink/[0.07] px-4 py-3 text-sm sm:px-5">
                      <p className="flex items-center gap-2 font-medium text-[#0f7a3d]"><Ticket className="size-4" aria-hidden="true" />Ambassador code {coupon.code} ({coupon.discountPercent}% off)</p>
                      <p className="shrink-0 font-semibold tabular-nums text-[#0f7a3d]">−{formatInr(discount)}</p>
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-4 rounded-b-2xl border-t border-dashed border-ink/15 bg-paper/50 px-4 py-3.5 sm:px-5">
                    <p className="font-semibold">Total payable</p>
                    <p className="font-display text-2xl font-semibold tabular-nums">{totalText}</p>
                  </div>
                </div>

                {/* Ambassador code */}
                <div className="mt-4">
                  <label htmlFor={`${uid}-couponCode`} className="text-sm font-semibold">Campus ambassador code <span className="font-normal text-graphite">(optional)</span></label>
                  <div className="mt-1.5 flex gap-2">
                    <div className={`${shellCls} ${coupon.state === "error" ? errShell : coupon.state === "valid" ? "border-[#0f7a3d]" : ""}`}>
                      <Ticket className="ml-3.5 mr-2.5 size-4 shrink-0 text-graphite" aria-hidden="true" />
                      <input
                        id={`${uid}-couponCode`}
                        name="couponCode"
                        autoCapitalize="characters"
                        autoComplete="off"
                        spellCheck={false}
                        maxLength={20}
                        disabled={busy || coupon.state === "valid"}
                        aria-invalid={coupon.state === "error" || undefined}
                        aria-describedby={`${uid}-couponCode-msg`}
                        className={`${inputCls} uppercase tracking-[0.08em]`}
                        placeholder="e.g. RAHUL7K3Q"
                        value={codeInput}
                        onChange={(e) => { setCodeInput(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "")); if (coupon.state === "error") setCoupon({ state: "idle" }); }}
                        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); checkCode(); } }}
                      />
                    </div>
                    {coupon.state === "valid" ? (
                      <button type="button" onClick={removeCode} disabled={busy} className="inline-flex h-12 shrink-0 items-center gap-1.5 rounded-xl border border-ink/12 px-4 text-sm font-semibold hover:border-ink"><X className="size-4" aria-hidden="true" />Remove</button>
                    ) : (
                      <button type="button" onClick={() => checkCode()} disabled={busy || !codeInput || coupon.state === "checking"} className="inline-flex h-12 shrink-0 items-center gap-1.5 rounded-xl bg-ink px-5 text-sm font-semibold text-ivory transition-opacity disabled:opacity-40">
                        {coupon.state === "checking" && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}Apply
                      </button>
                    )}
                  </div>
                  <p id={`${uid}-couponCode-msg`} role="status" className={`mt-1.5 text-sm ${coupon.state === "error" ? "text-[#b42318]" : "text-[#0f7a3d]"}`}>
                    {coupon.state === "valid" ? `Code applied: you save ${formatInr(discount)}.` : coupon.state === "error" ? coupon.message : ""}
                  </p>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-graphite">{internshipApplication.feeNote}</p>

                <label className={`mt-5 flex cursor-pointer items-start gap-3 rounded-2xl border p-4 text-sm leading-relaxed transition-colors ${form.consent ? "border-cobalt/40 bg-cobalt/[0.04]" : errors.consent ? "border-[#d14343]" : "border-ink/10"}`}>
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
                    I understand this is a one-time payment for the guide & learning material, and I agree to the{" "}
                    <Link to="/terms" className="font-semibold underline underline-offset-2">Terms & Conditions</Link>,{" "}
                    <Link to="/privacy" className="font-semibold underline underline-offset-2">Privacy Policy</Link> and{" "}
                    <Link to="/cancellation-refund-policy" className="font-semibold underline underline-offset-2">Cancellation & Refund Policy</Link>.
                  </span>
                </label>
                {err("consent")}

                {notice && <Banner tone={notice.tone} className="mt-5">{notice.text}</Banner>}

                <Button type="submit" size="lg" variant="dark" className="mt-6 w-full" disabled={busy || payDisabled} aria-busy={busy || undefined} icon={busy ? null : "arrow"}>
                  {busy ? (
                    <span className="inline-flex items-center gap-2">
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                      {phase === "ordering" ? "Preparing payment…" : phase === "paying" ? "Complete payment in the window…" : "Confirming payment…"}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-2"><LockKeyhole className="size-4" aria-hidden="true" />Pay {totalText} & Submit</span>
                  )}
                </Button>
                <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-graphite">
                  <span className="inline-flex items-center gap-1.5"><ShieldCheck className="size-4 text-cobalt" aria-hidden="true" />Secured by Razorpay</span>
                  <span className="inline-flex items-center gap-1.5"><Smartphone className="size-4 text-cobalt" aria-hidden="true" />UPI</span>
                  <span className="inline-flex items-center gap-1.5"><CreditCard className="size-4 text-cobalt" aria-hidden="true" />Cards</span>
                  <span className="inline-flex items-center gap-1.5"><Landmark className="size-4 text-cobalt" aria-hidden="true" />Net banking</span>
                </div>
              </div>
            </div>
          </form>

          {/* Summary (desktop) */}
          <aside className="hidden lg:sticky lg:top-24 lg:col-span-4 lg:block lg:self-start">
            <div className="rounded-[1.75rem] bg-ink p-7 text-ivory shadow-[0_40px_80px_-40px_rgba(11,16,32,0.6)]">
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-mint">One-time fee</p>
              <p className="mt-2 font-display text-5xl font-semibold tracking-tight" aria-live="polite">
                {fee !== null ? formatInr(fee) : <span className="inline-block h-11 w-28 animate-pulse rounded-lg bg-white/10" />}
              </p>
              <ul className="mt-6 space-y-3 border-t border-white/10 pt-6 text-sm">
                {internshipApplication.feeCovers.map((c) => (
                  <li key={c} className="flex gap-3"><span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-mint text-ink"><Check className="size-3" strokeWidth={3.5} aria-hidden="true" /></span>{c}</li>
                ))}
              </ul>
              <ol className="mt-6 space-y-4 border-t border-white/10 pt-6 text-sm">
                {["Fill in your details", "Choose your domain", "Pay securely & get your Application ID", "Our team will review your application and contact you shortly"].map((t, i) => (
                  <li key={t} className="flex gap-3 text-slate"><span className="w-5 shrink-0 font-semibold tabular-nums text-ivory">0{i + 1}</span>{t}</li>
                ))}
              </ol>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}

const groupTone = {
  Engineering: "text-cobalt",
  AI: "text-[#5f8a12]",
  Data: "text-[#0e7490]",
  Design: "text-[#c2410c]",
};

const shellCls = "flex h-12 w-full items-center rounded-xl border border-ink/12 bg-white text-base text-ink transition-[border-color,box-shadow] focus-within:border-cobalt focus-within:ring-4 focus-within:ring-cobalt/15 focus:border-cobalt focus:outline-none focus:ring-4 focus:ring-cobalt/15";
const errShell = "border-[#d14343]";
const inputCls = "h-full w-full min-w-0 flex-1 bg-transparent pr-4 text-base text-ink placeholder:text-ink/35 focus:outline-none";

function IconInput({ icon: Icon, children }) {
  const invalid = children?.props?.["aria-invalid"];
  return (
    <div className={`${shellCls} ${invalid ? errShell : ""}`}>
      <Icon className="ml-3.5 mr-2.5 size-4 shrink-0 text-graphite" aria-hidden="true" />
      {children}
    </div>
  );
}

function Field({ label, htmlFor, optional, error, hint, className = "", children }) {
  return (
    <div className={className}>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label htmlFor={htmlFor} className="text-sm font-semibold text-ink">
          {label} {optional ? <span className="font-normal text-graphite">(optional)</span> : <span className="text-cobalt" aria-hidden="true">*</span>}
        </label>
        {hint && <span className="text-xs tabular-nums text-graphite">{hint}</span>}
      </div>
      {children}
      {error}
    </div>
  );
}

function SectionTitle({ n, title, text }) {
  return (
    <div className="flex items-start gap-3.5">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-ink font-display text-sm font-semibold text-mint">0{n}</span>
      <div>
        <h2 className="font-display text-lg font-semibold leading-tight sm:text-xl">{title}</h2>
        <p className="mt-0.5 text-sm text-graphite">{text}</p>
      </div>
    </div>
  );
}

function Banner({ tone = "warn", className = "", children }) {
  const styles = tone === "error" ? "bg-[#fdecea] text-[#8a1c12]" : "bg-[#fff6db] text-[#6b4e00]";
  return (
    <p role={tone === "error" ? "alert" : "status"} className={`flex items-start gap-3 rounded-xl p-4 text-sm font-medium leading-relaxed ${styles} ${className || "mb-6"}`}>
      <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

function Success({ result }) {
  return (
    <section className="relative overflow-hidden pb-20 pt-28 sm:pb-28 sm:pt-40">
      <div className="grid-lines pointer-events-none absolute inset-0 mask-radial opacity-60" aria-hidden="true" />
      <div className="container-x relative mx-auto max-w-2xl text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-mint text-ink"><BadgeCheck className="size-8" aria-hidden="true" /></span>
        <h1 className="mt-6 text-balance text-[clamp(1.9rem,4.5vw,3.25rem)] font-semibold leading-tight tracking-[-0.03em]">
          Application submitted{result.name ? `, ${result.name.split(" ")[0]}` : ""}!
        </h1>
        <p className="mx-auto mt-4 max-w-lg text-pretty text-base leading-relaxed text-slate sm:text-lg">
          Your payment was received and your application for <span className="text-ivory">{result.domain}</span> is with our team.
          We'll reach out to you at <span className="text-ivory">{result.email}</span> with the next steps.
        </p>
        <dl className="mx-auto mt-8 grid max-w-md gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 text-left sm:grid-cols-2">
          <div className="bg-surface p-5">
            <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-slate">Application ID</dt>
            <dd className="mt-1 font-display text-lg font-semibold tracking-wide text-mint">{result.reference}</dd>
          </div>
          <div className="bg-surface p-5">
            <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-slate">Payment ID</dt>
            <dd className="mt-1 break-all text-sm font-medium">{result.paymentId}</dd>
          </div>
        </dl>
        <p className="mt-4 text-sm text-slate">Please save these IDs — quote them if you contact us about your application.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button to="/careers" size="lg">Back to Careers</Button>
          <Button to="/" size="lg" variant="outline">Go to Home</Button>
        </div>
      </div>
    </section>
  );
}
