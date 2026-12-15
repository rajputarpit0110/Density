import { forwardRef, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import useMagnetic from "../hooks/useMagnetic";

const variants = {
  primary: "bg-mint text-ink hover:bg-ivory",
  cobalt: "bg-cobalt text-white hover:bg-ivory hover:text-ink",
  outline: "border border-white/20 text-ivory hover:border-ivory hover:bg-ivory hover:text-ink",
  dark: "bg-ink text-ivory hover:bg-cobalt",
  "outline-dark": "border border-ink/20 text-ink hover:border-ink hover:bg-ink hover:text-ivory",
  ghost: "text-ivory hover:text-mint px-0!",
};

const sizes = {
  sm: "h-10 px-4 text-sm gap-2",
  md: "h-12 px-5 text-[0.92rem] gap-2 sm:px-6 sm:text-[0.95rem] sm:gap-2.5",
  lg: "h-14 px-6 text-[0.95rem] gap-2.5 sm:px-7 sm:text-base sm:gap-3",
};

/**
 * Polymorphic button: pass `to` for internal routes, `href` for external
 * links (opens in a new tab when `external`), or neither for a <button>.
 */
const Button = forwardRef(function Button(
  { to, href, external, variant = "primary", size = "md", icon = "arrow", magnetic = false, className = "", children, ...rest },
  forwarded
) {
  const local = useRef(null);
  const ref = forwarded || local;
  useMagnetic(ref, 0.2, magnetic);

  const Icon = icon === "external" ? ArrowUpRight : ArrowRight;
  const cls = `group/btn relative inline-flex shrink-0 items-center justify-center overflow-hidden text-center rounded-full min-[360px]:whitespace-nowrap font-semibold tracking-[-0.01em] transition-colors duration-300 ease-[var(--ease-expo)] disabled:cursor-not-allowed disabled:opacity-55 ${variants[variant]} ${sizes[size]} ${className}`;

  const content = (
    <>
      <span className="relative">{children}</span>
      {icon && (
        <span className="relative inline-grid size-[1.1em] overflow-hidden" aria-hidden="true">
          <Icon className="col-start-1 row-start-1 size-full transition-transform duration-500 ease-[var(--ease-expo)] group-hover/btn:translate-x-[130%] group-hover/btn:-translate-y-0" strokeWidth={2.2} />
          <Icon className="col-start-1 row-start-1 size-full -translate-x-[130%] transition-transform duration-500 ease-[var(--ease-expo)] group-hover/btn:translate-x-0" strokeWidth={2.2} />
        </span>
      )}
    </>
  );

  if (to) return <Link ref={ref} to={to} className={cls} {...rest}>{content}</Link>;
  if (href)
    return (
      <a ref={ref} href={href} className={cls} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...rest}>
        {content}
      </a>
    );
  return <button ref={ref} type="button" className={cls} {...rest}>{content}</button>;
});

export default Button;
