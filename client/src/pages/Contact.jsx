import { useSearchParams } from "react-router-dom";
import { ArrowUpRight, Clock, GraduationCap, Mail, MapPin, MessageCircle } from "lucide-react";
import useDocumentMeta from "../hooks/useDocumentMeta";
import PageHero from "../components/PageHero";
import ContactForm from "../components/ContactForm";
import ScrollReveal from "../components/ScrollReveal";
import SocialLinks from "../components/SocialLinks";
import Button from "../components/Button";
import { Eyebrow } from "../components/SectionHeading";
import { siteConfig, isConfigured, mailtoLink, whatsappLink } from "../config/site";
import { nextSteps } from "../data/content";
import SectionHeading from "../components/SectionHeading";

function Channel({ icon: Icon, label, value, href, external, pending }) {
  const inner = (
    <>
      <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white/5 text-mint transition-colors duration-500 group-hover:bg-mint group-hover:text-ink">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm text-slate">{label}</span>
        <span className="block truncate font-display text-base sm:text-lg font-medium tracking-tight">{value}</span>
      </span>
      {href && <ArrowUpRight className="size-5 text-slate transition-transform duration-500 group-hover:rotate-45 group-hover:text-mint" aria-hidden="true" />}
    </>
  );
  const cls = "group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.02] p-4 transition-colors hover:border-white/25";
  if (href) return <a href={href} className={cls} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{inner}</a>;
  return <div className={`${cls} ${pending ? "opacity-60" : ""}`}>{inner}</div>;
}

export default function Contact() {
  const [params] = useSearchParams();
  useDocumentMeta({
    title: "Contact — Start a Project",
    description: "Tell us about your website, app, video or AI project. Let's build something great together.",
    path: "/contact",
  });

  const emailOk = isConfigured(siteConfig.email);
  const wa = whatsappLink("Hi Density IT Solutions, I'd like to discuss a project.");

  return (
    <>
      <PageHero
        eyebrow="Contact"
        lines={["Let's Build Something", [{ text: "Great " }, { text: "Together.", className: "text-mint" }]]}
        intro="Have a project in mind, a question about our services, or an idea you'd like to explore? Share a few details and we'll get back to you."
      />

      <section className="pb-20 sm:pb-36" aria-label="Contact options and enquiry form">
        <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div id="channels" className="scroll-mt-28 lg:col-span-5">
            <ScrollReveal selector="[data-r]" y={30} stagger={0.08} className="space-y-3">
              <Eyebrow data-r className="mb-4">Reach us directly</Eyebrow>
              <div data-r>
                <Channel icon={Mail} label="Email" value={emailOk ? siteConfig.email : "Email address coming soon"} href={emailOk ? mailtoLink("Project enquiry") : null} pending={!emailOk} />
              </div>
              <div data-r>
                <Channel icon={MessageCircle} label="WhatsApp" value={wa ? siteConfig.phone && isConfigured(siteConfig.phone) ? siteConfig.phone : "Chat with us" : "WhatsApp coming soon"} href={wa} external pending={!wa} />
              </div>
              {isConfigured(siteConfig.location) && (
                <div data-r><Channel icon={MapPin} label="Location" value={siteConfig.location} /></div>
              )}
              <div data-r className="flex items-center gap-3 px-1 pt-3 text-sm text-slate">
                <Clock className="size-4 text-mint" aria-hidden="true" /> {siteConfig.responseTime}
              </div>
              <div data-r className="pt-6">
                <p className="mb-4 text-sm font-semibold text-ivory">Follow along</p>
                <SocialLinks />
              </div>
              <div data-r className="pt-8">
                <div className="rounded-[1.5rem] border border-white/10 bg-gradient-to-br from-surface to-ink p-6">
                  <GraduationCap className="size-6 text-mint" aria-hidden="true" />
                  <p className="mt-5 font-display text-xl font-semibold tracking-tight">Looking for an internship?</p>
                  <p className="mt-2 text-sm leading-relaxed text-slate">Students and freshers can apply directly through our careers page.</p>
                  <Button to="/careers#internships" variant="ghost" size="sm" className="mt-3">View internships</Button>
                </div>
              </div>
            </ScrollReveal>
          </div>

          <ScrollReveal y={50} className="lg:col-span-7">
            <ContactForm defaultService={params.get("service") || ""} />
          </ScrollReveal>
        </div>
      </section>

      <section className="on-light bg-ivory py-16 text-ink sm:py-32" aria-labelledby="next-title">
        <div className="container-x">
          <SectionHeading id="next-title" tone="light" eyebrow="What happens next" title={["From First Message", [{ text: "to a Clear " }, { text: "Plan.", className: "text-cobalt" }]]} />
          <ScrollReveal as="ol" selector="li" y={40} stagger={0.1} className="mt-16 grid gap-4 md:grid-cols-3">
            {nextSteps.map((s, i) => (
              <li key={s.index} className={`flex gap-6 sm:min-h-[240px] flex-col justify-between rounded-[1.75rem] p-8 ${i === 2 ? "bg-ink text-ivory" : "bg-white ring-1 ring-ink/[0.07]"}`}>
                <span className={`font-display text-sm font-semibold tabular-nums ${i === 2 ? "text-mint" : "text-cobalt"}`}>{s.index}</span>
                <div>
                  <h3 className="text-xl sm:text-2xl font-semibold">{s.title}</h3>
                  <p className={`mt-3 leading-relaxed ${i === 2 ? "text-slate" : "text-graphite"}`}>{s.text}</p>
                </div>
              </li>
            ))}
          </ScrollReveal>
        </div>
      </section>
    </>
  );
}
