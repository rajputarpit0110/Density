import { useLayoutEffect, useRef } from "react";
import { gsap, MOTION_OK, safeMatchMedia, REVEAL } from "../lib/gsap";

/**
 * Masked word-by-word reveal for display headings.
 * `lines` is an array of strings (or of arrays of { text, className } segments).
 * The full text is exposed to assistive tech via aria-label.
 */
export default function AnimatedText({ as: Tag = "h2", lines, className = "", lineClassName = "", trigger = "scroll", delay = 0, stagger = 0.06, ...rest }) {
  const ref = useRef(null);
  const normalized = lines.map((l) => (typeof l === "string" ? [{ text: l }] : l));
  const label = normalized.map((segs) => segs.map((s) => s.text).join(" ")).join(" ");

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mm = safeMatchMedia();
    mm.add(MOTION_OK, () => {
      gsap.from(el.querySelectorAll(".word-inner"), {
        yPercent: 115,
        rotate: 4,
        duration: 1.2,
        ease: "expo.out",
        stagger,
        delay,
        ...(trigger === "scroll" ? { scrollTrigger: { trigger: el, start: "top 88%", ...REVEAL } } : {}),
      });
    });
    return () => mm.revert();
  }, [trigger, delay, stagger]);

  return (
    <Tag ref={ref} className={className} aria-label={label} {...rest}>
      {normalized.map((segs, li) => (
        <span key={li} className={`block ${lineClassName}`} aria-hidden="true">
          {segs.map((seg, si) =>
            seg.text.split(" ").filter(Boolean).map((word, wi, arr) => (
              <span key={`${si}-${wi}`} className="word-mask">
                <span className={`word-inner ${seg.className || ""}`}>
                  {word}
                  {wi < arr.length - 1 || si < segs.length - 1 ? " " : ""}
                </span>
              </span>
            ))
          )}
        </span>
      ))}
    </Tag>
  );
}
