import { useLayoutEffect, useRef, useState } from "react";
import { Sparkles } from "lucide-react";
import BrowserMockup from "../../components/visuals/BrowserMockup";
import PhoneMockup from "../../components/visuals/PhoneMockup";
import VoiceAgentCard from "../../components/visuals/VoiceAgentCard";
import { gsap, MOTION_OK, safeMatchMedia } from "../../lib/gsap";

/** Layered, pointer-reactive 3D composition for the home hero. */
// The composition is drawn at this width. Narrower containers (phones) get an exact
// scaled-down copy, so the mockups keep their proportions instead of squeezing.
const DESIGN_W = 460;
const RATIO = 0.9; // stage height / width (aspect 10/9)

export default function HeroVisual() {
  const stageRef = useRef(null);
  const fitRef = useRef(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const el = fitRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      setScale(w && w < DESIGN_W ? w / DESIGN_W : 1);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const scaled = scale < 1;

  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const mm = safeMatchMedia();

    mm.add(MOTION_OK, () => {
      gsap.from(stage.querySelectorAll("[data-layer]"), {
        yPercent: 18, autoAlpha: 0, scale: 0.94, duration: 1.6, stagger: 0.12, delay: 0.55, ease: "expo.out",
      });
    });

    mm.add(`${MOTION_OK} and (pointer: fine)`, () => {
      const layers = [...stage.querySelectorAll("[data-depth]")].map((el) => ({
        depth: parseFloat(el.dataset.depth),
        x: gsap.quickTo(el, "x", { duration: 1.2, ease: "power3.out" }),
        y: gsap.quickTo(el, "y", { duration: 1.2, ease: "power3.out" }),
      }));
      const rx = gsap.quickTo(stage, "rotationX", { duration: 1.4, ease: "power3.out" });
      const ry = gsap.quickTo(stage, "rotationY", { duration: 1.4, ease: "power3.out" });
      const onMove = (e) => {
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        layers.forEach((l) => { l.x(nx * l.depth * 36); l.y(ny * l.depth * 28); });
        rx(ny * -6);
        ry(nx * 8);
      };
      window.addEventListener("pointermove", onMove, { passive: true });
      return () => window.removeEventListener("pointermove", onMove);
    });

    return () => mm.revert();
  }, []);

  return (
    <div
      ref={fitRef}
      className="relative"
      style={scaled ? { height: DESIGN_W * RATIO * scale } : undefined}
      role="img"
      aria-label="Illustration of a website, a mobile app and an AI voice agent working together"
    >
      <div
        className="relative [perspective:1600px]"
        style={scaled ? { width: DESIGN_W, transform: `scale(${scale})`, transformOrigin: "top left" } : undefined}
      >
      <div ref={stageRef} className="relative mx-auto aspect-[10/9] w-full max-w-[640px] [transform-style:preserve-3d]" aria-hidden="true">
        {/* Orbit rings */}
        <svg className="absolute left-1/2 top-1/2 size-[118%] -translate-x-1/2 -translate-y-1/2 text-white/[0.07]" viewBox="0 0 600 600" fill="none">
          <circle cx="300" cy="300" r="296" stroke="currentColor" />
          <circle cx="300" cy="300" r="230" stroke="currentColor" strokeDasharray="3 7" />
          <circle cx="300" cy="300" r="160" stroke="currentColor" />
          <circle cx="300" cy="4" r="4" fill="#C6F36B" />
          <circle cx="70" cy="300" r="3" fill="#536DFF" />
        </svg>
        <div className="absolute left-1/2 top-[45%] size-[60%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-cobalt/40 blur-[90px]" />

        {/* Browser */}
        <div data-layer data-depth="0.5" className="absolute left-[2%] top-[4%] w-[84%]">
          <div className="animate-float-slow">
            <BrowserMockup />
          </div>
        </div>

        {/* Phone */}
        <div data-layer data-depth="1.1" className="absolute bottom-[1%] right-[1%] w-[31%] min-w-[118px]">
          <div className="animate-float [animation-delay:-2s]">
            <PhoneMockup />
          </div>
        </div>

        {/* Voice agent */}
        <div data-layer data-depth="1.5" className="absolute bottom-[3%] left-[-2%] w-[56%] min-w-[220px]">
          <div className="animate-float [animation-delay:-4s]">
            <VoiceAgentCard compact />
          </div>
        </div>

        {/* Automation chip */}
        <div data-layer data-depth="2" className="absolute right-[-2%] top-[-1%]">
          <div className="animate-float [animation-delay:-1s]">
            <div className="flex items-center gap-2.5 rounded-full border border-white/10 bg-ink/90 py-2 pl-2 pr-4 shadow-2xl backdrop-blur">
              <span className="grid size-7 place-items-center rounded-full bg-mint text-ink"><Sparkles className="size-3.5" strokeWidth={2.5} /></span>
              <span className="text-[11px] font-semibold leading-tight text-ivory">AI workflow<br /><span className="font-medium text-slate">running · 24/7</span></span>
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}
