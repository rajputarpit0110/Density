import { useLayoutEffect, useRef } from "react";
import SectionHeading from "../../components/SectionHeading";
import { LogoMark } from "../../components/Logo";
import { whyUs } from "../../data/content";
import { gsap, MOTION_OK, safeMatchMedia } from "../../lib/gsap";

const orbit = ["Web", "Mobile", "Video", "Voice AI", "AI Agents", "Design"];

function CapabilityOrbit() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[400px]" role="img" aria-label="Diagram: one team connecting web, mobile, video, voice AI, AI agents and design">
      <div aria-hidden="true" className="absolute inset-0">
        <div className="absolute inset-[14%] rounded-full bg-cobalt/20 blur-3xl" />
        <svg className="absolute inset-0 size-full text-white/10" viewBox="0 0 400 400" fill="none">
          <circle cx="200" cy="200" r="160" stroke="currentColor" strokeDasharray="2 6" />
          <circle cx="200" cy="200" r="100" stroke="currentColor" />
        </svg>
        <div className="absolute inset-0 animate-[spin_60s_linear_infinite] motion-reduce:animate-none">
          {orbit.map((label, i) => {
            const a = (i / orbit.length) * Math.PI * 2 - Math.PI / 2;
            return (
              <div key={label} className="absolute" style={{ left: `${50 + Math.cos(a) * 38}%`, top: `${50 + Math.sin(a) * 38}%` }}>
                <span className="block -translate-x-1/2 -translate-y-1/2">
                  <span className="block animate-[spin_60s_linear_infinite_reverse] whitespace-nowrap rounded-full border border-white/10 bg-surface px-3.5 py-1.5 text-xs font-semibold text-ivory shadow-xl motion-reduce:animate-none">
                    {label}
                  </span>
                </span>
              </div>
            );
          })}
        </div>
        <div className="absolute left-1/2 top-1/2 grid -translate-x-1/2 -translate-y-1/2 place-items-center gap-2 text-center">
          <LogoMark className="size-14" />
          <span className="font-display text-sm font-semibold">One team</span>
        </div>
      </div>
    </div>
  );
}

export default function WhyUs() {
  const listRef = useRef(null);

  useLayoutEffect(() => {
    const mm = safeMatchMedia();
    mm.add(MOTION_OK, () => {
      listRef.current.querySelectorAll("[data-item]").forEach((item) => {
        gsap.fromTo(item, { opacity: 0.35 }, { opacity: 1, ease: "none", scrollTrigger: { trigger: item, start: "top 92%", end: "top 62%", scrub: true } });
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section className="relative overflow-x-clip py-20 sm:py-40" aria-labelledby="why-title">
      <div className="container-x grid gap-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <SectionHeading
              index="02"
              eyebrow="Why Density"
              title={["Not Just Service", "Providers. Your", "Technology", [{ text: "Partner.", className: "text-mint" }]]}
              titleClassName="text-[clamp(1.8rem,3.7vw,3.4rem)]!"
              subtitle="Most projects need more than one skill. We bring design, engineering, content and AI together — so your ideas move from plan to product without the hand-off chaos."
              id="why-title"
            />
            <div className="mt-14 hidden lg:block">
              <CapabilityOrbit />
            </div>
          </div>
        </div>

        <ol ref={listRef} className="lg:col-span-7 lg:pl-8">
          {whyUs.map(({ icon: Icon, title, text }, i) => (
            <li key={title} data-item className="group grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 border-t border-white/[0.08] py-9 last:border-b sm:gap-x-10 sm:py-11">
              <span className="pt-1 font-display text-sm font-medium tabular-nums text-slate">0{i + 1}</span>
              <div>
                <div className="flex items-center gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.03] text-mint transition-colors duration-500 group-hover:border-mint group-hover:bg-mint group-hover:text-ink">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="text-[clamp(1.2rem,2.6vw,2.15rem)] font-semibold leading-tight">{title}</h3>
                </div>
                <p className="mt-4 max-w-xl text-pretty text-base sm:text-lg leading-relaxed text-slate">{text}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="lg:hidden"><CapabilityOrbit /></div>
      </div>
    </section>
  );
}
