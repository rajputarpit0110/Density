import { useLayoutEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { gsap, MOTION_OK, safeMatchMedia, safeRefresh } from "../lib/gsap";

export default function MainLayout() {
  const { pathname, hash } = useLocation();
  const mainRef = useRef(null);

  // Scroll handling + subtle page transition on route change
  useLayoutEffect(() => {
    let hashTimer;
    if (hash) {
      // Lazy-loaded pages may not have rendered yet — retry briefly until the target exists.
      const id = decodeURIComponent(hash.slice(1));
      let tries = 0;
      const tryScroll = () => {
        const target = document.getElementById(id);
        if (target) target.scrollIntoView();
        else if (tries++ < 40) hashTimer = setTimeout(tryScroll, 50);
      };
      tryScroll();
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }

    const mm = safeMatchMedia();
    mm.add(MOTION_OK, () => {
      gsap.fromTo(mainRef.current, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: "power3.out", clearProps: "transform,opacity,visibility" });
    });
    const t = setTimeout(() => safeRefresh(), 120);
    return () => { clearTimeout(t); clearTimeout(hashTimer); mm.revert(); };
  }, [pathname, hash]);

  // Refresh trigger positions once web fonts settle
  useLayoutEffect(() => {
    document.fonts?.ready.then(() => safeRefresh());
  }, []);

  return (
    <div id="top" className="relative flex min-h-dvh flex-col">
      <Navbar />
      <main id="main" ref={mainRef} tabIndex={-1} className="flex-1 outline-none">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
