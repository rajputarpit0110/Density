import AnimatedText from "./AnimatedText";
import ScrollReveal from "./ScrollReveal";

export function Eyebrow({ children, index, tone = "dark", className = "" }) {
  const color = tone === "dark" ? "text-slate" : "text-graphite";
  const dot = tone === "dark" ? "bg-mint" : "bg-cobalt";
  return (
    <p className={`inline-flex items-center gap-3 text-[0.72rem] font-semibold uppercase tracking-[0.22em] ${color} ${className}`}>
      {index && <span className={tone === "dark" ? "text-mint" : "text-cobalt"}>({index})</span>}
      {!index && <span className={`size-1.5 rounded-full ${dot}`} aria-hidden="true" />}
      {children}
    </p>
  );
}

/**
 * Section title block. `title` accepts a string or an array of lines for AnimatedText.
 */
export default function SectionHeading({ id, eyebrow, index, title, subtitle, tone = "dark", align = "left", as = "h2", className = "", titleClassName = "", children }) {
  const lines = Array.isArray(title) ? title : [title];
  const sub = tone === "dark" ? "text-slate" : "text-graphite";
  const center = align === "center";
  return (
    <div className={`${center ? "mx-auto text-center" : ""} ${className}`}>
      {eyebrow && <Eyebrow index={index} tone={tone} className="mb-6">{eyebrow}</Eyebrow>}
      <AnimatedText
        as={as}
        id={id}
        lines={lines}
        className={`text-balance text-[clamp(1.8rem,4.6vw,4rem)] font-semibold leading-[1.02] ${titleClassName}`}
      />
      {subtitle && (
        <ScrollReveal delay={0.15} y={20}>
          <p className={`mt-4 max-w-2xl text-pretty text-base sm:mt-6 sm:text-lg leading-relaxed ${sub} ${center ? "mx-auto" : ""}`}>{subtitle}</p>
        </ScrollReveal>
      )}
      {children}
    </div>
  );
}
