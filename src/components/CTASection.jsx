import AnimatedText from "./AnimatedText";
import ScrollReveal from "./ScrollReveal";
import Button from "./Button";
import { LogoMark } from "./Logo";

/**
 * High-impact closing call to action. Pass `actions` to override the default buttons.
 */
export default function CTASection({
  eyebrow = "Start a project",
  lines = ["Have an Idea?", [{ text: "Let's Make It " }, { text: "Real.", className: "text-mint" }]],
  text = "Tell us what you're trying to build. We'll help you turn it into a digital solution.",
  actions,
}) {
  return (
    <section className="relative px-3 py-3 sm:px-4 sm:py-4" aria-labelledby="cta-heading">
      <div className="relative overflow-hidden rounded-[2rem] bg-cobalt sm:rounded-[2.75rem]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_85%_10%,rgba(198,243,107,0.35),transparent_45%),radial-gradient(ellipse_at_0%_100%,rgba(11,16,32,0.55),transparent_55%)]" aria-hidden="true" />
        <div className="grid-lines pointer-events-none absolute inset-0 opacity-60 mask-radial" aria-hidden="true" />
        <svg className="pointer-events-none absolute -right-24 -bottom-24 size-[28rem] text-white/15 sm:size-[36rem]" viewBox="0 0 400 400" fill="none" aria-hidden="true">
          {[190, 150, 110, 70].map((r) => <circle key={r} cx="200" cy="200" r={r} stroke="currentColor" />)}
        </svg>
        <div className="container-x relative py-20 sm:py-28 lg:py-32">
          <ScrollReveal y={16} className="mb-8 flex items-center gap-3 text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-white/80">
            <LogoMark className="size-6" /> {eyebrow}
          </ScrollReveal>
          <AnimatedText
            as="h2"
            id="cta-heading"
            lines={lines}
            className="max-w-5xl text-balance text-[clamp(2.15rem,8vw,7.5rem)] font-semibold leading-[0.95] tracking-[-0.05em] text-white"
          />
          <ScrollReveal delay={0.2} y={20} className="mt-10 flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
            <p className="max-w-lg text-pretty text-base leading-relaxed text-white/85 sm:text-xl">{text}</p>
            <div className="flex flex-wrap gap-3">
              {actions || (
                <>
                  <Button to="/contact" size="lg" magnetic>Start a Project</Button>
                  <Button to="/contact#channels" size="lg" variant="outline" className="border-white/40">Contact Us</Button>
                </>
              )}
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
