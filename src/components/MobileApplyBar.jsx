import { useEffect, useState } from "react";
import ApplyButton from "./ApplyButton";

/**
 * Phone-only bottom bar that keeps the internship CTA within thumb reach.
 * Appears after the hero and steps aside near the end of the page, where the
 * closing CTA and footer already offer the same action.
 */
export default function MobileApplyBar() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        const remaining = document.documentElement.scrollHeight - (y + window.innerHeight);
        setShow(y > window.innerHeight * 0.9 && remaining > 1100);
      });
    };
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-[transform,opacity] duration-500 ease-[var(--ease-expo)] md:hidden ${show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-full opacity-0"}`}
      inert={show ? undefined : true}
    >
      <div className="flex items-center gap-3 rounded-[1.4rem] border border-white/10 bg-ink/90 p-2 pl-4 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.7)] backdrop-blur-xl">
        <p className="min-w-0 flex-1 text-[0.8rem] font-semibold leading-tight text-ivory">
          Internships open
          <span className="block text-[0.7rem] font-medium text-slate">Web · Design · Video · AI · Growth</span>
        </p>
        <ApplyButton size="md" noteTone="dark">Apply Now</ApplyButton>
      </div>
    </div>
  );
}
