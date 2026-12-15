import { useId } from "react";
import { Link } from "react-router-dom";

/*
 * The mark: a "D" drawn with vertical lines that pack closer and closer together
 * until they merge into a solid shape — scattered data becoming dense, solid
 * technology. That's the idea behind the name "Density".
 */
const BARS = [9, 13, 16.28, 18.97, 21.18, 22.98, 24.47];
const SOLID_FROM = 25.68;
const D_SHAPE = "M9 7.5H19.5A12.5 12.5 0 0 1 19.5 32.5H9Z";

export function LogoMark({ className = "size-9" }) {
  // Unique ids: several marks can be on one page (navbar, footer, sections).
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}g`} x1="9" x2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#F5F4F0" />
          <stop offset="1" stopColor="#C6F36B" />
        </linearGradient>
        <clipPath id={`${id}c`}>
          <path d={D_SHAPE} />
        </clipPath>
      </defs>
      <rect width="40" height="40" rx="11" fill="#536DFF" />
      <g clipPath={`url(#${id}c)`} fill={`url(#${id}g)`}>
        {BARS.map((x) => <rect key={x} x={x} y="6" width="1.6" height="28" />)}
        <rect x={SOLID_FROM} y="6" width="10" height="28" />
      </g>
    </svg>
  );
}

export default function Logo({ tone = "light", className = "" }) {
  const sub = tone === "light" ? "text-slate" : "text-graphite";
  return (
    <Link to="/" className={`group inline-flex items-center gap-3 ${className}`} aria-label="Density IT Solutions — home">
      <LogoMark className="size-9 transition-transform duration-500 ease-[var(--ease-expo)] group-hover:rotate-[-8deg]" />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[1.15rem] font-semibold tracking-[-0.03em]">Density</span>
        <span className={`mt-1 whitespace-nowrap text-[0.6rem] font-semibold uppercase tracking-[0.22em] max-[359px]:tracking-[0.14em] ${sub}`}>IT Solutions</span>
      </span>
    </Link>
  );
}
