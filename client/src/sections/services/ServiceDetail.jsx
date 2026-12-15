import { useLayoutEffect, useRef } from "react";
import { Check } from "lucide-react";
import AnimatedText from "../../components/AnimatedText";
import ScrollReveal from "../../components/ScrollReveal";
import Button from "../../components/Button";
import ServiceVisual from "../../components/visuals/ServiceVisual";
import { gsap, MOTION_OK, safeMatchMedia } from "../../lib/gsap";

const panelTones = {
  web: "bg-cobalt",
  video: "bg-gradient-to-br from-[#2a1530] via-surface to-ink",
  mobile: "bg-mint",
  voice: "bg-gradient-to-br from-cobalt-deep to-ink",
  agents: "bg-stone",
  digital: "bg-gradient-to-br from-surface-2 to-ink",
};

/** One service block on the Services page. Alternates layout and surface. */
export default function ServiceDetail({ service, flip = false, light = false }) {
  const panelRef = useRef(null);
  const Icon = service.icon;
  const muted = light ? "text-graphite" : "text-slate";
  const line = light ? "border-ink/10" : "border-white/10";

  useLayoutEffect(() => {
    const mm = safeMatchMedia();
    mm.add(`${MOTION_OK} and (min-width: 1024px)`, () => {
      gsap.fromTo(panelRef.current.querySelector("[data-parallax]"), { y: 60 }, {
        y: -60, ease: "none",
        scrollTrigger: { trigger: panelRef.current, start: "top bottom", end: "bottom top", scrub: true },
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section
      id={service.id}
      className={`relative scroll-mt-0 py-16 sm:py-32 ${light ? "on-light bg-ivory text-ink" : "bg-ink text-ivory"}`}
      aria-labelledby={`${service.id}-title`}
    >
      <div className="container-x grid items-center gap-10 sm:gap-14 lg:grid-cols-12 lg:gap-16">
        <div className={`lg:col-span-6 ${flip ? "lg:order-2" : ""}`}>
          <ScrollReveal y={16} className="mb-6 flex items-center gap-4 sm:mb-8">
            <span className={`grid size-12 place-items-center rounded-2xl ${light ? "bg-ink text-mint" : "bg-mint text-ink"}`}>
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <span className={`text-[0.72rem] font-semibold uppercase tracking-[0.22em] ${muted}`}>
              {service.index} — {service.eyebrow}
            </span>
          </ScrollReveal>

          <AnimatedText
            as="h2"
            id={`${service.id}-title`}
            lines={[service.title]}
            className="text-balance text-[clamp(1.8rem,4.2vw,3.5rem)] font-semibold leading-[1.02]"
          />

          <ScrollReveal selector="[data-r]" y={24} stagger={0.08} className="mt-6">
            <p data-r className="font-display text-xl font-medium leading-snug tracking-tight sm:text-2xl">{service.headline}</p>
            <p data-r className={`mt-4 text-pretty text-base leading-relaxed sm:mt-5 sm:text-lg ${muted}`}>{service.description}</p>

            <div data-r className={`mt-10 grid gap-10 border-t pt-10 sm:grid-cols-2 ${line}`}>
              <div>
                <h3 className={`mb-5 font-sans text-[0.72rem] font-semibold uppercase tracking-[0.2em] ${muted}`}>What we deliver</h3>
                <ul className="space-y-3">
                  {service.deliverables.map((d) => (
                    <li key={d} className="flex gap-3 leading-snug">
                      <Check className={`mt-0.5 size-4 shrink-0 ${light ? "text-cobalt" : "text-mint"}`} strokeWidth={2.6} aria-hidden="true" />
                      {d}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className={`mb-5 font-sans text-[0.72rem] font-semibold uppercase tracking-[0.2em] ${muted}`}>Who it's for</h3>
                <ul className="flex flex-wrap gap-2">
                  {service.audience.map((a) => (
                    <li key={a} className={`rounded-full border px-3.5 py-1.5 text-sm font-medium ${line}`}>{a}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div data-r className="mt-10">
              <Button to={`/contact?service=${service.id}`} variant={light ? "dark" : "primary"} size="lg">Discuss This Service</Button>
            </div>
          </ScrollReveal>
        </div>

        <div ref={panelRef} className={`lg:col-span-6 ${flip ? "lg:order-1" : ""}`}>
          <ScrollReveal y={60} scale={0.96}>
            <div className={`relative grid aspect-[6/5] place-items-center overflow-hidden rounded-[1.5rem] p-5 sm:aspect-[5/4] sm:rounded-[2rem] sm:p-14 ${panelTones[service.id]}`}>
              <div className="grid-lines pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
              <div className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-white/10 blur-3xl" aria-hidden="true" />
              <span className="absolute bottom-5 left-6 font-display text-[3.5rem] font-semibold leading-none tracking-tighter text-white/10 sm:text-[7rem]" aria-hidden="true">
                {service.index}
              </span>
              <div data-parallax className="relative w-full">
                <ServiceVisual type={service.visual} theme={service.id === "agents" ? "light" : "dark"} className={`mx-auto w-full ${service.visual === "phone" ? "max-w-[230px]" : "max-w-[460px]"}`} />
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
