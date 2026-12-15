import { useEffect, useState } from "react";

/**
 * Tracks which card of a horizontal scroll-snap track is in view and renders
 * pager dots for it. Only shown below `hideFrom` (the track becomes a grid there).
 */
export default function CarouselDots({ trackRef, count, labels = [], tone = "light", className = "" }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const items = [...track.children];
        if (!items.length) return;
        const left = track.getBoundingClientRect().left;
        let best = 0;
        let bestDist = Infinity;
        items.forEach((el, i) => {
          const d = Math.abs(el.getBoundingClientRect().left - left - parseFloat(getComputedStyle(track).scrollPaddingLeft || 0));
          if (d < bestDist) { bestDist = d; best = i; }
        });
        // At the very end of the track the last card can't snap to the start.
        if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 4) best = items.length - 1;
        setActive(best);
      });
    };
    track.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
    return () => {
      cancelAnimationFrame(raf);
      track.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [trackRef]);

  const goTo = (i) => {
    const track = trackRef.current;
    const el = track?.children[i];
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pad = parseFloat(getComputedStyle(track).scrollPaddingLeft || 0);
    track.scrollTo({ left: el.offsetLeft - track.offsetLeft - pad, behavior: reduce ? "auto" : "smooth" });
  };

  const on = tone === "light" ? "bg-ink" : "bg-mint";
  const off = tone === "light" ? "bg-ink/20" : "bg-white/25";

  return (
    <div className={`flex items-center justify-between gap-4 ${className}`}>
      <div className="-ml-2 flex items-center">
        {Array.from({ length: count }, (_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => goTo(i)}
            aria-label={`Show ${labels[i] || `item ${i + 1}`}`}
            aria-current={active === i ? "true" : undefined}
            className="grid h-9 min-w-6 place-items-center"
          >
            <span className={`block h-1.5 rounded-full transition-all duration-500 ease-[var(--ease-expo)] ${active === i ? `w-6 ${on}` : `w-1.5 ${off}`}`} />
          </button>
        ))}
      </div>
      <p className={`text-xs font-medium tabular-nums ${tone === "light" ? "text-graphite" : "text-slate"}`} aria-hidden="true">
        {String(active + 1).padStart(2, "0")} / {String(count).padStart(2, "0")} · Swipe
      </p>
    </div>
  );
}
