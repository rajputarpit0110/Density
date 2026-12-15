import { siteConfig, isConfigured } from "../config/site";
import SocialIcon from "./SocialIcon";

/** Renders configured socials as links; unconfigured ones as dimmed, non-interactive placeholders. */
export default function SocialLinks({ tone = "dark", className = "" }) {
  const base =
    tone === "dark"
      ? "border-white/10 text-ivory hover:border-mint hover:bg-mint hover:text-ink"
      : "border-ink/15 text-ink hover:border-ink hover:bg-ink hover:text-ivory";
  return (
    <ul className={`flex flex-wrap gap-2 ${className}`}>
      {siteConfig.socials.map((s) => {
        const live = isConfigured(s.url);
        const cls = `grid size-10 place-items-center rounded-full border transition-colors duration-300 ${base}`;
        return (
          <li key={s.id}>
            {live ? (
              <a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.label} className={cls}>
                <SocialIcon id={s.id} />
              </a>
            ) : (
              <span className={`${cls} pointer-events-none opacity-35`} title={`${s.label} — link coming soon`}>
                <SocialIcon id={s.id} />
                <span className="sr-only">{s.label} (coming soon)</span>
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
