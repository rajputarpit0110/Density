import AnimatedText from "./AnimatedText";
import ScrollReveal from "./ScrollReveal";
import { Eyebrow } from "./SectionHeading";

/** Dark page header used on inner pages. */
export default function PageHero({ eyebrow, lines, intro, children, aside, asideClassName = "", className = "" }) {
  return (
    <section className={`relative overflow-hidden pt-28 pb-14 sm:pt-44 sm:pb-28 ${className}`}>
      <div className="grid-lines pointer-events-none absolute inset-0 mask-radial opacity-70" aria-hidden="true" />
      <div className="pointer-events-none absolute -top-40 right-[-10%] size-[38rem] rounded-full bg-cobalt/25 blur-[120px]" aria-hidden="true" />
      <div className="container-x relative grid items-end gap-10 lg:grid-cols-12 lg:gap-12">
        <div className={aside ? "lg:col-span-7" : "lg:col-span-10"}>
          {eyebrow && <ScrollReveal y={12}><Eyebrow className="mb-6 sm:mb-8">{eyebrow}</Eyebrow></ScrollReveal>}
          <AnimatedText
            as="h1"
            trigger="load"
            delay={0.15}
            lines={lines}
            className={`text-balance font-semibold leading-[0.98] tracking-[-0.045em] ${aside ? "text-[clamp(2.15rem,5.6vw,5.1rem)]" : "text-[clamp(2.15rem,7vw,6.2rem)]"}`}
          />
          {intro && (
            <ScrollReveal delay={0.45} y={20}>
              <p className="mt-6 max-w-2xl sm:mt-8 text-pretty text-base leading-relaxed text-slate sm:text-xl">{intro}</p>
            </ScrollReveal>
          )}
          {children && <ScrollReveal delay={0.6} y={20} className="mt-8 sm:mt-10">{children}</ScrollReveal>}
        </div>
        {aside && <ScrollReveal delay={0.4} className={`lg:col-span-5 ${asideClassName}`}>{aside}</ScrollReveal>}
      </div>
    </section>
  );
}
