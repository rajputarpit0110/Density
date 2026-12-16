import { siteConfig, isConfigured } from "../config/site";
import SocialIcon from "./SocialIcon";

export const liveSocials = () => siteConfig.socials.filter((s) => isConfigured(s.url));

/** Renders only the socials that have a real URL; nothing at all when none are set. */
export default function SocialLinks({ tone = "dark", className = "" }) {
  const socials = liveSocials();
  if (!socials.length) return null;
  const base =
    tone === "dark"
      ? "border-white/10 text-ivory hover:border-mint hover:bg-mint hover:text-ink"
      : "border-ink/15 text-ink hover:border-ink hover:bg-ink hover:text-ivory";
  const cls = `grid size-10 place-items-center rounded-full border transition-colors duration-300 ${base}`;
  return (
    <ul className={`flex flex-wrap gap-2 ${className}`}>
      {socials.map((s) => (
        <li key={s.id}>
          <a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.label} className={cls}>
            <SocialIcon id={s.id} />
          </a>
        </li>
      ))}
    </ul>
  );
}
