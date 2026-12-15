import { useId, useState } from "react";
import { Plus } from "lucide-react";
import SectionHeading from "./SectionHeading";
import ScrollReveal from "./ScrollReveal";

/** Accessible accordion FAQ section. */
export default function FAQ({ items, eyebrow = "FAQ", index, title = ["Questions,", "Answered."], subtitle, tone = "light", aside, id = "faq" }) {
  const uid = useId();
  const [open, setOpen] = useState(0);
  const light = tone === "light";

  return (
    <section
      id={id}
      className={`scroll-mt-0 py-16 sm:py-32 ${light ? "on-light bg-ivory text-ink" : "bg-ink text-ivory"}`}
      aria-labelledby={`${uid}-title`}
    >
      <div className="container-x grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <SectionHeading id={`${uid}-title`} tone={light ? "light" : "dark"} index={index} eyebrow={eyebrow} title={title} subtitle={subtitle} />
            {aside && <div className="mt-10">{aside}</div>}
          </div>
        </div>
        <ScrollReveal as="ul" selector="li" y={24} stagger={0.06} className={`lg:col-span-7 border-t ${light ? "border-ink/10" : "border-white/10"}`}>
          {items.map((item, i) => {
            const isOpen = open === i;
            return (
              <li key={item.q} className={`border-b ${light ? "border-ink/10" : "border-white/10"}`}>
                <h3 className="font-sans text-base tracking-normal">
                  <button
                    type="button"
                    id={`${uid}-q${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`${uid}-a${i}`}
                    onClick={() => setOpen(isOpen ? -1 : i)}
                    className="group flex w-full items-center justify-between gap-6 py-6 text-left"
                  >
                    <span className="font-display text-base font-semibold leading-snug tracking-tight sm:text-xl">{item.q}</span>
                    <span
                      className={`grid size-9 shrink-0 place-items-center rounded-full border transition-all duration-500 ease-[var(--ease-expo)] ${
                        isOpen
                          ? light ? "rotate-45 border-ink bg-ink text-ivory" : "rotate-45 border-mint bg-mint text-ink"
                          : light ? "border-ink/15 group-hover:border-ink" : "border-white/15 group-hover:border-ivory"
                      }`}
                      aria-hidden="true"
                    >
                      <Plus className="size-4" />
                    </span>
                  </button>
                </h3>
                <div
                  id={`${uid}-a${i}`}
                  role="region"
                  aria-labelledby={`${uid}-q${i}`}
                  className={`grid transition-[grid-template-rows] duration-500 ease-[var(--ease-expo)] ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                >
                  <div className="overflow-hidden" inert={!isOpen || undefined}>
                    <p className={`max-w-2xl pb-7 pr-12 text-pretty leading-relaxed ${light ? "text-graphite" : "text-slate"}`}>{item.a}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ScrollReveal>
      </div>
    </section>
  );
}
