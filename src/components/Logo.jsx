import { Link } from "react-router-dom";

export function LogoMark({ className = "size-9" }) {
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <rect width="36" height="36" rx="10" fill="#536DFF" />
      <path d="M11 8.5h7a9.5 9.5 0 0 1 0 19h-7z" fill="none" stroke="#F5F4F0" strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M15.5 13.5h2.5a4.5 4.5 0 0 1 0 9h-2.5z" fill="#C6F36B" />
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
