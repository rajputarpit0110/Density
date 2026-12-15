import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
gsap.defaults({ ease: "expo.out", duration: 1 });
// Avoid layout jumps on mobile when the address bar shows/hides.
ScrollTrigger.config({ ignoreMobileResize: true });

export const MOTION_OK = "(prefers-reduced-motion: no-preference)";

/**
 * Play a reveal once when it enters the viewport — without `once: true`,
 * which kills the trigger mid-refresh and can crash ScrollTrigger.
 */
export const REVEAL = { toggleActions: "play none none none" };

/**
 * gsap.matchMedia() wrapper that can never break the page: if an animation
 * throws, everything it set up is reverted (content stays visible) and the
 * error is only logged.
 */
export function safeMatchMedia() {
  const mm = gsap.matchMedia();
  let failed = false;
  const fail = (err) => {
    if (import.meta.env.DEV) console.warn("[motion] animation skipped:", err);
    if (failed) return;
    failed = true;
    queueMicrotask(() => {
      try { mm.revert(); } catch { /* ignore */ }
    });
  };
  return {
    add(query, fn) {
      try {
        mm.add(query, (ctx) => {
          try { return fn(ctx); } catch (err) { fail(err); }
        });
      } catch (err) { fail(err); }
      return this;
    },
    revert() {
      try { mm.revert(); } catch { /* ignore */ }
    },
  };
}

/** ScrollTrigger.refresh() that never throws. */
export function safeRefresh() {
  try { ScrollTrigger.refresh(); } catch (err) {
    if (import.meta.env.DEV) console.warn("[motion] refresh skipped:", err);
  }
}

export { gsap, ScrollTrigger };
