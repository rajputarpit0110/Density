import { useLayoutEffect, useRef } from "react";
import SectionHeading from "../../components/SectionHeading";
import { processSteps } from "../../data/content";
import { gsap, MOTION_OK, safeMatchMedia, REVEAL } from "../../lib/gsap";

/** Animated four-step timeline — horizontal on desktop, vertical on mobile. */
export default function Process({ index = "04" }) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const el = ref.current;
    const mm = safeMatchMedia();
    mm.add(MOTION_OK, () => {
      const st = { trigger: el, start: "top 70%", end: "bottom 65%", scrub: 0.8 };
      gsap.fromTo(el.querySelector("[data-progress='y']"), { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: st });
      gsap.fromTo(el.querySelector("[data-progress='x']"), { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { ...st } });
      el.querySelectorAll("[data-step]").forEach((step) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: step, start: "top 82%", ...REVEAL } });
        tl.from(step.querySelector("[data-dot]"), { scale: 0, duration: 0.6, ease: "back.out(3)" })
          .from(step.querySelectorAll("[data-fade]"), { y: 30, autoAlpha: 0, stagger: 0.08, duration: 1 }, "<0.1");
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section className="relative overflow-hidden py-20 sm:py-40" aria-labelledby="process-title">
      <div className="pointer-events-none absolute -left-40 bottom-0 size-[32rem] rounded-full bg-cobalt/15 blur-[120px]" aria-hidden="true" />
      <div className="container-x relative">
        <div className="mb-12 grid items-end gap-6 sm:mb-20 sm:gap-8 lg:grid-cols-12">
          <SectionHeading
            id="process-title"
            className="lg:col-span-8"
            index={index}
            eyebrow="How We Work"
            title={["A Clear Process.", [{ text: "From Idea to " }, { text: "Launch.", className: "text-mint" }]]}
          />
          <p className="text-base sm:text-lg leading-relaxed text-slate lg:col-span-4">
            Simple, transparent and collaborative — you'll always know what's happening and what comes next.
          </p>
        </div>

        <ol ref={ref} className="relative grid gap-10 pl-10 sm:gap-14 lg:grid-cols-4 lg:gap-8 lg:pl-0 lg:pt-16">
          {/* Track */}
          <span className="absolute bottom-0 left-[7px] top-0 w-px bg-white/10 lg:inset-x-0 lg:top-[7px] lg:bottom-auto lg:h-px lg:w-auto" aria-hidden="true" />
          <span data-progress="y" className="absolute bottom-0 left-[7px] top-0 w-px origin-top bg-gradient-to-b from-mint to-cobalt lg:hidden" aria-hidden="true" />
          <span data-progress="x" className="absolute inset-x-0 top-[7px] hidden h-px origin-left bg-gradient-to-r from-mint to-cobalt lg:block" aria-hidden="true" />

          {processSteps.map(({ index: n, title, text, icon: Icon }) => (
            <li key={n} data-step className="relative">
              <span data-dot className="absolute -left-10 top-1 grid size-[15px] place-items-center rounded-full bg-ink ring-1 ring-mint lg:-top-16 lg:left-0" aria-hidden="true">
                <span className="size-[7px] rounded-full bg-mint" />
              </span>
              <p data-fade className="text-outline font-display text-[2.75rem] font-semibold leading-none tracking-tight [--stroke-color:rgba(245,244,240,0.35)] sm:text-[5.5rem]">{n}</p>
              <div data-fade className="mt-4 flex items-center gap-3 sm:mt-6">
                <span className="grid size-9 place-items-center rounded-xl bg-white/5 sm:size-10 text-mint"><Icon className="size-[18px]" aria-hidden="true" /></span>
                <h3 className="text-xl font-semibold sm:text-2xl">{title}</h3>
              </div>
              <p data-fade className="mt-4 max-w-xs leading-relaxed text-slate">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
