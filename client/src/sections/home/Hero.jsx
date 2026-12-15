import AnimatedText from "../../components/AnimatedText";
import ScrollReveal from "../../components/ScrollReveal";
import Button from "../../components/Button";
import Marquee from "../../components/Marquee";
import HeroVisual from "./HeroVisual";
import { heroCapabilities } from "../../data/content";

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

          <ScrollReveal delay={0.7} y={24} className="mt-10 flex flex-wrap items-center gap-3">
            <Button to="/services" size="lg" magnetic>Explore Our Services</Button>
            <Button to="/contact" size="lg" variant="outline">Start a Project</Button>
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
