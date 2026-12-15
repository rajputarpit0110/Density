import { useEffect, useRef, useState } from "react";
import { services } from "../../data/services";

/**
 * Sticky, horizontally scrollable service switcher for phones and tablets.
 * Highlights the service currently on screen. Hidden from lg up, where the
 * hero's table of contents does the same job.
 */
export default function MobileServiceNav() {
  const [active, setActive] = useState(services[0].id);
  const listRef = useRef(null);

  useEffect(() => {
    const sections = services.map((s) => document.getElementById(s.id)).filter(Boolean);
    if (!sections.length || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  // Keep the active chip visible inside the scrolling row.
  useEffect(() => {
    const list = listRef.current;
    const chip = list?.querySelector(`[data-id="${active}"]`);
    if (!list || !chip) return;
    const target = chip.offsetLeft - (list.clientWidth - chip.offsetWidth) / 2;
    list.scrollTo({ left: Math.max(0, target), behavior: "smooth" });
  }, [active]);

  return (
    <nav aria-label="Jump to a service" className="sticky top-16 z-30 border-y border-white/[0.07] bg-ink/85 backdrop-blur-xl lg:hidden">
      <ul ref={listRef} className="container-x flex gap-2 overflow-x-auto py-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {services.map((s) => {
          const on = active === s.id;
          return (
            <li key={s.id} className="shrink-0">
              <a
                href={`#${s.id}`}
                data-id={s.id}
                aria-current={on ? "true" : undefined}
                className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-semibold transition-colors duration-300 ${on ? "bg-mint text-ink" : "bg-white/[0.06] text-ivory/80"}`}
              >
                <span className={`text-[0.65rem] tabular-nums ${on ? "text-ink/60" : "text-slate"}`}>{s.index}</span>
                {s.shortTitle}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
