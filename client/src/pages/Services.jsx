import { ArrowDownRight, Check } from "lucide-react";
import useInternshipFee from "../hooks/useInternshipFee";
import { formatInr } from "../lib/api";
import { pricing } from "../data/pricing";
import useDocumentMeta from "../hooks/useDocumentMeta";
import PageHero from "../components/PageHero";
import CTASection from "../components/CTASection";
import Button from "../components/Button";
import ServiceDetail from "../sections/services/ServiceDetail";
import Process from "../sections/home/Process";
import { services } from "../data/services";
import { engagementModels } from "../data/content";
import { serviceFaqs } from "../data/faqs";
import FAQ from "../components/FAQ";
import SectionHeading from "../components/SectionHeading";
import ScrollReveal from "../components/ScrollReveal";
import MobileServiceNav from "../sections/services/MobileServiceNav";

export default function Services() {
  useDocumentMeta({ path: "/services" });
  const fee = useInternshipFee();

  return (
    <>
      <PageHero
        eyebrow="Services"
        lines={["Capabilities Built", [{ text: "for What's " }, { text: "Next.", className: "text-mint" }]]}
        intro="Six ways we help creators, startups and businesses grow — explained in plain language. Pick a service to see exactly what we deliver and who it's for."
        asideClassName="hidden lg:block"
        aside={
          <nav aria-label="Services on this page" className="rounded-[1.75rem] border border-white/10 bg-white/[0.03] p-3 backdrop-blur">
            <ul>
              {services.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="group flex items-center gap-4 rounded-2xl px-4 py-3.5 transition-colors hover:bg-white/5">
                    <span className="text-xs font-medium tabular-nums text-slate">{s.index}</span>
                    <span className="flex-1 font-display text-base sm:text-lg font-medium tracking-tight">{s.shortTitle}</span>
                    <ArrowDownRight className="size-4 text-slate transition-all duration-500 group-hover:-rotate-45 group-hover:text-mint" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        }
      >
        <Button to="/contact" size="lg">Start a Project</Button>
      </PageHero>

      <div className="relative">
        <MobileServiceNav />
        {services.map((s, i) => (
          <ServiceDetail key={s.id} service={s} flip={i % 2 === 1} light={i % 2 === 0} />
        ))}
      </div>

      {/* Ways to work together */}
      <section className="relative overflow-hidden border-t border-white/[0.07] py-16 sm:py-32" aria-labelledby="engage-title">
        <div className="container-x">
          <SectionHeading
            id="engage-title"
            index="07"
            eyebrow="Ways to work with us"
            title={["Flexible Engagements.", [{ text: "Built Around " }, { text: "You.", className: "text-mint" }]]}
            subtitle="Every project is different, so we keep the way we work flexible — from a single launch to a long-term partnership."
          />
          <ScrollReveal as="ul" selector="li" y={40} stagger={0.1} className="mt-10 grid gap-3 sm:mt-16 sm:gap-4 md:grid-cols-3">
            {engagementModels.map((m, i) => (
              <li key={m.title} className={`flex gap-8 sm:min-h-[300px] flex-col justify-between rounded-[1.75rem] p-7 sm:p-10 ${["bg-surface border border-white/10", "bg-mint text-ink", "bg-surface border border-white/10"][i]}`}>
                <span className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${i === 1 ? "bg-ink text-mint" : "bg-white/10 text-ivory"}`}>{m.best}</span>
                <div className="sm:mt-12">
                  <h3 className="text-xl sm:text-[1.75rem] font-semibold leading-tight">{m.title}</h3>
                  <p className={`mt-3 leading-relaxed ${i === 1 ? "text-ink/75" : "text-slate"}`}>{m.text}</p>
                </div>
              </li>
            ))}
          </ScrollReveal>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="relative scroll-mt-24 border-t border-white/[0.07] py-16 sm:py-32" aria-labelledby="pricing-title">
        <div className="container-x">
          <SectionHeading
            id="pricing-title"
            index="08"
            eyebrow="Pricing"
            title={["Clear Pricing.", [{ text: "No " }, { text: "Surprises.", className: "text-mint" }]]}
            subtitle="Client projects are priced on scope with a written quote up front. The internship programme has one fixed, one-time fee."
          />
          <ScrollReveal as="ul" selector="li" y={40} stagger={0.1} className="mt-10 grid gap-3 sm:mt-16 sm:gap-4 md:grid-cols-2">
            {pricing.map((p, i) => (
              <li key={p.title} className={`flex flex-col rounded-[1.75rem] p-7 sm:p-10 ${i === 1 ? "bg-mint text-ink" : "border border-white/10 bg-surface"}`}>
                <p className={`text-sm font-semibold ${i === 1 ? "text-ink/70" : "text-slate"}`}>{p.title}</p>
                <p className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-5xl">
                  {p.internship ? (fee ? formatInr(fee) : "One-time fee") : p.price}
                </p>
                <p className={`mt-2 text-sm ${i === 1 ? "text-ink/70" : "text-slate"}`}>{p.unit}</p>
                <ul className="mt-6 space-y-2.5 text-sm sm:text-base">
                  {p.points.map((pt) => (
                    <li key={pt} className="flex gap-3">
                      <Check className={`mt-0.5 size-4 shrink-0 ${i === 1 ? "text-ink" : "text-mint"}`} strokeWidth={3} aria-hidden="true" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-8">
                  <Button to={p.to} variant={i === 1 ? "dark" : undefined} size="md">{p.cta}</Button>
                </div>
              </li>
            ))}
          </ScrollReveal>
        </div>
      </section>

      <Process index="09" />
      <FAQ
        id="services-faq"
        items={serviceFaqs}
        index="10"
        eyebrow="Services FAQ"
        title={["Good Questions.", "Straight Answers."]}
        subtitle="Still unsure about something? Ask us directly — we're happy to help."
        aside={<Button to="/contact" variant="dark" size="md">Ask a question</Button>}
      />
      <div className="h-3 sm:h-4" aria-hidden="true" />
      <CTASection
        eyebrow="Not sure where to start?"
        lines={["Tell Us the Goal.", [{ text: "We'll Find the " }, { text: "Way.", className: "text-mint" }]]}
        text="Many projects combine services — a website with an AI support agent, or an app with launch videos. Share your idea and we'll recommend the right mix."
      />
      <div className="h-16 sm:h-24" aria-hidden="true" />
    </>
  );
}
