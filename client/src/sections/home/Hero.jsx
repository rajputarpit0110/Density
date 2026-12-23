import AnimatedText from "../../components/AnimatedText";
import ScrollReveal from "../../components/ScrollReveal";
import Button from "../../components/Button";
import Marquee from "../../components/Marquee";
import HeroVisual from "./HeroVisual";
import { Link } from "react-router-dom";
import { ArrowUpRight, GraduationCap, Ticket } from "lucide-react";
import { heroCapabilities } from "../../data/content";
import { internshipApplication } from "../../config/site";
import { AMBASSADOR_PATH } from "../../data/ambassador";

const chip =
  "group inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-medium text-ivory/90 transition-colors hover:border-mint/50 hover:bg-white/[0.07] hover:text-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint";

/** Main calls to action: internships and the campus ambassador programme. */
function StudentCtas() {
  const ext = internshipApplication.externalFormUrl;
  const apply = ext ? { href: ext, external: true } : { to: "/careers/apply" };
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button {...apply} size="lg" magnetic>
        <span className="inline-flex items-center gap-2"><GraduationCap className="size-5" aria-hidden="true" />Apply for an Internship</span>
      </Button>
      <Button to={AMBASSADOR_PATH} size="lg" variant="outline">
        <span className="inline-flex items-center gap-2"><Ticket className="size-5" aria-hidden="true" />Become a Campus Ambassador</span>
      </Button>
    </div>
  );
}

/** Smaller links for businesses looking for our services. */
function BusinessLinks() {
  const arrow = <ArrowUpRight className="size-3.5 text-mint transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />;
  return (
    <nav aria-label="For businesses" className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-2.5">
      <span className="w-full text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-slate sm:w-auto">For businesses</span>
      <Link to="/services" className={chip}>Explore our services{arrow}</Link>
      <Link to="/contact" className={chip}>Start a project{arrow}</Link>
    </nav>
  );
}

export default function Hero() {
  return (
    <section className="relative overflow-hidden pt-28 sm:pt-36 lg:pt-40" aria-labelledby="hero-title">
      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="grid-lines absolute inset-0 mask-radial opacity-80" />
        <div className="absolute -right-40 -top-56 size-[46rem] rounded-full bg-cobalt/30 blur-[140px]" />
        <div className="absolute -left-40 top-1/3 size-[26rem] rounded-full bg-mint/[0.07] blur-[120px]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-ink" />
      </div>

      <div className="container-x relative grid items-center gap-14 lg:grid-cols-12 lg:gap-8">
        <div className="min-w-0 lg:col-span-7">
          <ScrollReveal y={14} duration={1.2}>
            <p className="mb-6 inline-flex max-w-full items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] py-1.5 pl-1.5 pr-3.5 text-[0.72rem] sm:mb-8 sm:gap-3 sm:pr-4 sm:text-[0.78rem] font-medium text-ivory/90 backdrop-blur">
              <span className="rounded-full bg-mint px-2.5 py-1 text-[0.68rem] font-bold uppercase tracking-wider text-ink">Studio</span>
              <span className="truncate">Technology <span className="text-mint">•</span> Creativity <span className="text-mint">•</span> Intelligence</span>
            </p>
          </ScrollReveal>

          <AnimatedText
            as="h1"
            id="hero-title"
            trigger="load"
            delay={0.1}
            stagger={0.07}
            lines={[
              "Building Digital",
              "Experiences.",
              [{ text: "Powering " }, { text: "What", className: "text-outline [--stroke-color:var(--color-ivory)]" }],
              [{ text: "Comes Next.", className: "text-mint" }],
            ]}
            className="text-[clamp(2.25rem,6.1vw,5.6rem)] font-semibold leading-[0.95] tracking-[-0.05em]"
          />

          <ScrollReveal delay={0.55} y={24}>
            <p className="mt-6 max-w-xl text-pretty text-[1.0625rem] leading-relaxed text-slate sm:mt-8 sm:text-[1.2rem]">
              From stunning websites and creative content to intelligent AI agents and powerful mobile applications — we help individuals and businesses turn ambitious ideas into real-world solutions.
            </p>
          </ScrollReveal>

          <ScrollReveal delay={0.7} y={24} className="mt-10">
            <StudentCtas />
          </ScrollReveal>

          <ScrollReveal delay={0.8} y={20}>
            <BusinessLinks />
          </ScrollReveal>
        </div>

        <div className="lg:col-span-5 lg:-mr-8 xl:-mr-16">
          <HeroVisual />
        </div>
      </div>

      {/* Capability ticker */}
      <div className="relative mt-14 border-y border-white/[0.07] bg-white/[0.015] py-4 sm:mt-24 sm:py-6">
        <h2 className="sr-only">What we do</h2>
        <Marquee items={heroCapabilities} itemClassName="font-display text-lg font-medium tracking-tight text-ivory/70 sm:text-2xl" />
      </div>
    </section>
  );
}
