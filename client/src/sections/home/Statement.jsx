import { useLayoutEffect, useRef } from "react";
import { gsap, MOTION_OK, safeMatchMedia } from "../../lib/gsap";
import { Eyebrow } from "../../components/SectionHeading";

const TEXT =
  "We build websites, applications, creative experiences and intelligent AI-powered systems that help people and businesses move forward.";
const HIGHLIGHT = new Set(["websites,", "applications,", "creative", "experiences", "AI-powered", "forward."]);

/** Scroll-scrubbed manifesto: words light up as you read. */
export default function Statement() {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const el = ref.current;
    const mm = safeMatchMedia();
    mm.add(MOTION_OK, () => {
      gsap.fromTo(
        el.querySelectorAll("[data-word]"),
        { opacity: 0.25 },
        { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: el, start: "top 85%", end: "bottom 68%", scrub: 0.6 } }
      );
    });
    return () => mm.revert();
  }, []);

  return (
    <section className="relative py-20 sm:py-40" aria-labelledby="statement-title">
      <div className="container-x grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <Eyebrow>Who we are</Eyebrow>
        </div>
        <p id="statement-title" ref={ref} className="text-balance font-display text-[clamp(1.55rem,4.2vw,3.6rem)] font-medium leading-[1.1] tracking-[-0.035em] lg:col-span-9">
          {TEXT.split(" ").map((w, i) => (
            <span key={i} data-word className={HIGHLIGHT.has(w) ? "text-mint" : ""}>
              {w}{" "}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
