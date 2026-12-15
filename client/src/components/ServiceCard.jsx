import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

const tones = {
  ink: { card: "bg-ink text-ivory", muted: "text-slate", chip: "bg-white/10 text-ivory", icon: "bg-mint text-ink", cta: "text-mint" },
  surface: { card: "bg-surface text-ivory", muted: "text-slate", chip: "bg-white/10", icon: "bg-cobalt text-white", cta: "text-mint" },
  cobalt: { card: "bg-cobalt text-white", muted: "text-white/80", chip: "bg-white/15", icon: "bg-white text-cobalt", cta: "text-white" },
  mint: { card: "bg-mint text-ink", muted: "text-ink/70", chip: "bg-ink/10", icon: "bg-ink text-mint", cta: "text-ink" },
  white: { card: "bg-white text-ink ring-1 ring-ink/[0.07]", muted: "text-graphite", chip: "bg-ink/5", icon: "bg-ink text-ivory", cta: "text-cobalt" },
  paper: { card: "bg-paper text-ink", muted: "text-graphite", chip: "bg-white", icon: "bg-cobalt text-white", cta: "text-ink" },
};

/**
 * Bento-style service card. `children` renders the illustration area.
 * `size="lg"` gives the headline more presence.
 */
export default function ServiceCard({ service, tone = "white", size = "md", className = "", visualClassName = "", children, showChips = false, chipsClassName = "" }) {
  const t = tones[tone];
  const Icon = service.icon;
  return (
    <Link
      to={`/services#${service.id}`}
      className={`group relative isolate flex flex-col overflow-hidden rounded-[1.5rem] p-6 transition-transform duration-700 ease-[var(--ease-expo)] hover:-translate-y-1.5 sm:p-9 ${t.card} ${className}`}
      aria-label={`${service.title} — explore service`}
    >
      <div className="flex items-start justify-between gap-6">
        <span className={`grid size-12 place-items-center rounded-2xl ${t.icon}`}>
          <Icon className="size-5" strokeWidth={2} aria-hidden="true" />
        </span>
        <span className={`text-sm font-medium tabular-nums ${t.muted}`}>{service.index}</span>
      </div>

      <div className="mt-6 max-w-lg sm:mt-8">
        <p className={`mb-3 text-[0.7rem] font-semibold uppercase tracking-[0.2em] ${t.muted}`}>{service.eyebrow}</p>
        <h3 className={`font-semibold leading-[1.02] ${size === "lg" ? "text-[clamp(1.6rem,3.4vw,3rem)]" : "text-[clamp(1.45rem,2.4vw,2.1rem)]"}`}>
          {service.shortTitle}
        </h3>
        <p className={`mt-3 text-pretty text-[0.95rem] leading-relaxed sm:mt-4 sm:text-base ${t.muted}`}>{service.summary}</p>
      </div>

      {showChips && (
        <ul className={`mt-6 flex flex-wrap gap-2 ${chipsClassName}`}>
          {service.deliverables.map((d) => (
            <li key={d} className={`rounded-full px-3.5 py-1.5 text-sm font-medium ${t.chip}`}>{d}</li>
          ))}
        </ul>
      )}

      <span className={`mt-auto inline-flex pt-7 lg:mt-7 lg:pt-0 items-center gap-2 text-sm font-semibold ${t.cta}`}>
        Explore Service
        <ArrowUpRight className="size-4 transition-transform duration-500 ease-[var(--ease-expo)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:rotate-45" aria-hidden="true" />
      </span>

      {children && (
        <div className={`pointer-events-none relative mt-8 flex-1 transition-transform duration-700 ease-[var(--ease-expo)] group-hover:-translate-y-2 group-hover:scale-[1.02] ${visualClassName}`} aria-hidden="true">
          {children}
        </div>
      )}
    </Link>
  );
}
