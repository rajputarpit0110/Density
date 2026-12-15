import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import Logo from "./Logo";
import Button from "./Button";
import SocialLinks from "./SocialLinks";
import useScrolled from "../hooks/useScrolled";
import { mainNav } from "../data/navigation";
import { gsap, MOTION_OK, safeMatchMedia } from "../lib/gsap";
import { siteConfig, isConfigured, mailtoLink } from "../config/site";

export default function Navbar() {
  const scrolled = useScrolled(24);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const panelRef = useRef(null);
  const toggleRef = useRef(null);

  // Close on route change
  useEffect(() => setOpen(false), [pathname]);

  // Scroll lock + Escape + focus management
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
      if (e.key === "Tab" && panelRef.current) {
        const f = panelRef.current.querySelectorAll("a[href], button:not([disabled])");
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    panelRef.current?.querySelector("a")?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Menu animation
  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const mm = safeMatchMedia();
    mm.add(MOTION_OK, () => {
      if (open) {
        gsap.fromTo(panel, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.8, ease: "expo.inOut" });
        gsap.fromTo(panel.querySelectorAll("[data-menu-item]"), { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.9, stagger: 0.05, delay: 0.25, ease: "expo.out" });
      }
    });
    return () => mm.revert();
  }, [open]);

  const solid = scrolled || open;

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-mint focus:px-4 focus:py-2 focus:text-ink">
        Skip to content
      </a>
      <div className={`transition-[background-color,border-color,backdrop-filter] duration-500 ${solid ? "border-b border-white/[0.07] bg-ink/80 backdrop-blur-xl" : "border-b border-transparent"}`}>
        <nav className={`container-x flex items-center justify-between transition-[height] duration-500 ${scrolled || open ? "h-16" : "h-20"}`} aria-label="Primary">
          <Logo />

          <ul className="hidden items-center gap-1 lg:flex">
            {mainNav.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === "/"}
                  className={({ isActive }) =>
                    `group relative px-3.5 py-2 text-[0.92rem] font-medium transition-colors ${isActive ? "text-ivory" : "text-slate hover:text-ivory"}`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {item.label}
                      <span
                        className={`absolute inset-x-3.5 -bottom-0.5 h-px origin-left bg-mint transition-transform duration-500 ease-[var(--ease-expo)] ${isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}`}
                        aria-hidden="true"
                      />
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2 sm:gap-3">
            <Button to="/contact" size="sm" magnetic className="max-[359px]:h-9 max-[359px]:px-3.5 max-[359px]:whitespace-nowrap max-[359px]:[&>span[aria-hidden]]:hidden">Let's Talk</Button>
            <button
              ref={toggleRef}
              type="button"
              className="relative grid size-11 shrink-0 place-items-center rounded-full border border-white/15 lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((o) => !o)}
            >
              <span className={`absolute h-[1.5px] w-5 bg-ivory transition-transform duration-500 ease-[var(--ease-expo)] ${open ? "rotate-45" : "-translate-y-[4px]"}`} />
              <span className={`absolute h-[1.5px] w-5 bg-ivory transition-transform duration-500 ease-[var(--ease-expo)] ${open ? "-rotate-45" : "translate-y-[4px]"}`} />
            </button>
          </div>
        </nav>
      </div>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        ref={panelRef}
        hidden={!open}
        className="fixed inset-x-0 bottom-0 top-16 overflow-y-auto bg-ink lg:hidden"
      >
        <div className="grid-lines pointer-events-none absolute inset-0 opacity-50 mask-fade-b" aria-hidden="true" />
        <div className="container-x relative flex min-h-full flex-col pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4 sm:pt-8">
          <p className="mb-2 text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-slate" data-menu-item>Menu</p>
          <ul>
            {mainNav.map((item, i) => (
              <li key={item.to} className="overflow-hidden">
                <NavLink
                  to={item.to}
                  end={item.to === "/"}
                  data-menu-item
                  className={({ isActive }) =>
                    `group flex items-center gap-4 border-b border-white/[0.07] py-3 font-display text-[1.3rem] font-semibold tracking-tight transition-colors sm:py-4 sm:text-[2rem] ${isActive ? "text-mint" : "text-ivory hover:text-mint"}`
                  }
                >
                  <span className="w-5 text-[0.7rem] font-medium tabular-nums text-slate">0{i + 1}</span>
                  <span className="flex-1">{item.label}</span>
                  <ArrowUpRight className="size-4 text-slate transition-transform duration-300 group-hover:rotate-45" aria-hidden="true" />
                </NavLink>
              </li>
            ))}
          </ul>
          <div className="mt-auto space-y-5 pt-8" data-menu-item>
            <Button to="/contact" size="md" className="w-full">Let's Talk</Button>
            {isConfigured(siteConfig.email) && (
              <a href={mailtoLink()} className="flex items-center gap-2 text-slate hover:text-ivory">
                {siteConfig.email} <ArrowUpRight className="size-4" />
              </a>
            )}
            <SocialLinks />
          </div>
        </div>
      </div>
    </header>
  );
}
