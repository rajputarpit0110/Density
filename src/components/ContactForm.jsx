import { useId, useState } from "react";
import { CircleAlert, CircleCheck, LoaderCircle } from "lucide-react";
import Button from "./Button";
import { services } from "../data/services";
import { CONTACT_FORM_ENDPOINT, siteConfig, isConfigured, mailtoLink } from "../config/site";

const OTHER = "Something else / Not sure";

/**
 * Project enquiry form.
 * Delivery modes (in order):
 *   1. CONTACT_FORM_ENDPOINT set → JSON POST to that endpoint.
 *   2. siteConfig.email set     → opens the visitor's email app with the enquiry pre-filled.
 *   3. Neither                  → form shows that it isn't connected yet (never fakes success).
 */
export default function ContactForm({ defaultService = "" }) {
  const uid = useId();
  const endpoint = CONTACT_FORM_ENDPOINT.trim();
  const mode = endpoint ? "endpoint" : isConfigured(siteConfig.email) ? "email" : "none";
  const initialService = services.find((s) => s.id === defaultService)?.title || "";
  const [status, setStatus] = useState({ state: "idle", message: "" });
  const [errors, setErrors] = useState({});

  const validate = (data) => {
    const e = {};
    if (!data.name?.trim()) e.name = "Please enter your name.";
    if (!data.email?.trim()) e.email = "Please enter your email address.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) e.email = "Please enter a valid email address.";
    if (!data.service) e.service = "Please choose a service.";
    if (!data.message?.trim() || data.message.trim().length < 10) e.message = "Please tell us a little about your project (10+ characters).";
    return e;
  };

  async function onSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    if (data.website) return; // honeypot
    const e = validate(data);
    setErrors(e);
    if (Object.keys(e).length) {
      form.querySelector(`[name="${Object.keys(e)[0]}"]`)?.focus();
      return;
    }

    if (mode === "endpoint") {
      setStatus({ state: "loading", message: "" });
      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ ...data, website: undefined }),
        });
        if (!res.ok) throw new Error(`Request failed (${res.status})`);
        form.reset();
        setStatus({ state: "success", message: "Thanks! Your enquiry has been sent. We'll be in touch soon." });
      } catch {
        setStatus({ state: "error", message: "Something went wrong while sending. Please try again or use the contact options on this page." });
      }
      return;
    }

    if (mode === "email") {
      const body = [
        `Name: ${data.name}`,
        `Email: ${data.email}`,
        data.company && `Company: ${data.company}`,
        `Service: ${data.service}`,
        data.budget && `Budget: ${data.budget}`,
        "",
        data.message,
      ].filter((l) => l !== undefined && l !== false && l !== "").join("\n");
      window.location.href = mailtoLink(`Project enquiry — ${data.service}`, body);
      setStatus({ state: "success", message: "Your email app should now open with your enquiry ready to send." });
      return;
    }

    setStatus({ state: "error", message: "Online enquiries aren't connected yet. Please reach us through the contact options on this page." });
  }

  const field = "peer w-full rounded-xl border border-ink/12 bg-white px-4 text-base text-ink placeholder:text-ink/35 transition-colors focus:border-cobalt focus:outline-none focus:ring-4 focus:ring-cobalt/15 aria-[invalid=true]:border-[#d14343]";
  const label = "mb-2 block text-sm font-semibold text-ink";
  const err = (k) => errors[k] && <p id={`${uid}-${k}-err`} className="mt-2 text-sm text-[#b42318]">{errors[k]}</p>;
  const a11y = (k) => ({ "aria-invalid": errors[k] ? true : undefined, "aria-describedby": errors[k] ? `${uid}-${k}-err` : undefined });

  return (
    <form onSubmit={onSubmit} noValidate className="on-light rounded-[2rem] bg-ivory p-6 text-ink sm:p-10" aria-describedby={`${uid}-note`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-xl font-semibold tracking-tight sm:text-3xl">Tell us about your project</h2>
        {mode === "none" && (
          <span className="rounded-full bg-paper px-3 py-1 text-xs font-semibold text-graphite">Form integration pending</span>
        )}
      </div>
      <p id={`${uid}-note`} className="mt-2 text-sm text-graphite">Fields marked * are required.</p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`${uid}-name`} className={label}>Full Name *</label>
          <input id={`${uid}-name`} name="name" autoComplete="name" className={`${field} h-12`} placeholder="Your name" {...a11y("name")} />
          {err("name")}
        </div>
        <div>
          <label htmlFor={`${uid}-email`} className={label}>Email Address *</label>
          <input id={`${uid}-email`} name="email" type="email" autoComplete="email" className={`${field} h-12`} placeholder="you@example.com" {...a11y("email")} />
          {err("email")}
        </div>
        <div>
          <label htmlFor={`${uid}-company`} className={label}>Company / Organization <span className="font-normal text-graphite">(optional)</span></label>
          <input id={`${uid}-company`} name="company" autoComplete="organization" className={`${field} h-12`} placeholder="Company name" />
        </div>
        <div>
          <label htmlFor={`${uid}-budget`} className={label}>Budget Range <span className="font-normal text-graphite">(optional)</span></label>
          <select id={`${uid}-budget`} name="budget" defaultValue="" className={`${field} h-12 appearance-none bg-[url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' fill='none'%3E%3Cpath d='m1 1.5 5 5 5-5' stroke='%230b1020' stroke-width='1.8'/%3E%3C/svg%3E")] bg-[length:12px] bg-[right_1rem_center] bg-no-repeat pr-10`}>
            <option value="">Select a range</option>
            {siteConfig.budgetRanges.map((b) => <option key={b}>{b}</option>)}
          </select>
        </div>
      </div>

      <fieldset className="mt-6">
        <legend className={label}>Service Required *</legend>
        <div className="flex flex-wrap gap-2" {...a11y("service")}>
          {[...services.map((s) => s.title), OTHER].map((s) => (
            <label key={s} className="cursor-pointer">
              <input type="radio" name="service" value={s} defaultChecked={s === initialService} className="peer sr-only" />
              <span className="inline-flex rounded-full border border-ink/15 px-4 py-2 text-sm font-medium transition-colors hover:border-ink peer-checked:border-ink peer-checked:bg-ink peer-checked:text-ivory peer-focus-visible:ring-4 peer-focus-visible:ring-cobalt/25">
                {s}
              </span>
            </label>
          ))}
        </div>
        {err("service")}
      </fieldset>

      <div className="mt-6">
        <label htmlFor={`${uid}-message`} className={label}>Project Description *</label>
        <textarea id={`${uid}-message`} name="message" rows={5} className={`${field} resize-y py-3`} placeholder="What are you building? Goals, timeline, links or references…" {...a11y("message")} />
        {err("message")}
      </div>

      {/* Honeypot */}
      <div className="hidden" aria-hidden="true">
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-sm text-sm text-graphite">
          {mode === "endpoint" && "We'll only use your details to respond to this enquiry."}
          {mode === "email" && "Submitting opens your email app with your enquiry pre-filled."}
          {mode === "none" && "Online submission will be enabled soon. Meanwhile, please use the contact options on this page."}
        </p>
        <Button type="submit" variant="dark" size="lg" disabled={status.state === "loading"} icon={status.state === "loading" ? null : "arrow"}>
          {status.state === "loading" ? <span className="inline-flex items-center gap-2"><LoaderCircle className="size-4 animate-spin" />Sending…</span> : "Send Enquiry"}
        </Button>
      </div>

      <div aria-live="polite" className="empty:hidden">
        {status.message && (
          <p className={`mt-6 flex items-start gap-3 rounded-xl p-4 text-sm font-medium ${status.state === "success" ? "bg-mint/40 text-ink" : "bg-paper text-ink"}`}>
            {status.state === "success" ? <CircleCheck className="size-5 shrink-0 text-[#3f6212]" /> : <CircleAlert className="size-5 shrink-0 text-[#b45309]" />}
            {status.message}
          </p>
        )}
      </div>
    </form>
  );
}
