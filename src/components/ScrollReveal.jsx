import { useLayoutEffect, useRef } from "react";
import { gsap, MOTION_OK, safeMatchMedia, REVEAL } from "../lib/gsap";

/**
 * Reveals its children (or descendants matching `selector`) as they scroll into view.
 * Content is fully visible by default; motion is only applied when JS runs and the
 * user hasn't requested reduced motion.
 */
export default function ScrollReveal({
  as: Tag = "div",
  selector,
  y = 40,
  x = 0,
  scale = 1,
  stagger = 0.08,
  delay = 0,
  duration = 1.1,
  start = "top 85%",
  className = "",
  children,
  ...rest
}) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mm = safeMatchMedia();
    mm.add(MOTION_OK, () => {
      const targets = selector ? el.querySelectorAll(selector) : [el];
      if (!targets.length) return;
      gsap.from(targets, {
        y, x, scale,
        autoAlpha: 0,
        duration,
        delay,
        stagger,
        ease: "expo.out",
        scrollTrigger: { trigger: el, start, ...REVEAL },
      });
    });
    return () => mm.revert();
  }, [selector, y, x, scale, stagger, delay, duration, start]);

  return (
    <Tag ref={ref} className={className} {...rest}>
      {children}
    </Tag>
  );
}
