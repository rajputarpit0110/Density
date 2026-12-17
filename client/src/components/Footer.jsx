import { Link } from "react-router-dom";
import { ArrowUpRight, Mail, MapPin, MessageCircle } from "lucide-react";
import Logo from "./Logo";
import SocialLinks from "./SocialLinks";
import { mainNav, legalNav } from "../data/navigation";
import { services } from "../data/services";
import { siteConfig, isConfigured, mailtoLink, whatsappLink } from "../config/site";

function Col({ title, children }) {
  return (
    <div>
      <h2 className="mb-3 font-sans text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-slate">{title}</h2>
      <ul className="space-y-1 text-[0.95rem]">{children}</ul>
    </div>
  );
}

const linkCls = "inline-flex items-center gap-1.5 py-1.5 text-ivory/80 transition-colors hover:text-mint";

export default function Footer() {
  const year = new Date().getFullYear();
  const wa = whatsappLink();
  return (
    <footer className="relative overflow-hidden border-t border-white/[0.07] bg-midnight">
      <div className="container-x relative pt-20 pb-10">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Logo />
            <p className="mt-6 max-w-sm text-pretty leading-relaxed text-slate">
              Websites, mobile apps, creative content and AI-powered systems for creators, startups and businesses ready to move forward.
            </p>
            <p className="mt-5 font-display text-base sm:text-lg font-medium text-ivory">{siteConfig.tagline}</p>
            <SocialLinks className="mt-8" />
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-8">
            <Col title="Navigate">
              {mainNav.map((n) => (
                <li key={n.to}><Link to={n.to} className={linkCls}>{n.label}</Link></li>
              ))}
            </Col>
            <Col title="Services">
              {services.map((s) => (
                <li key={s.id}><Link to={`/services#${s.id}`} className={linkCls}>{s.shortTitle}</Link></li>
              ))}
            </Col>
            <div className="col-span-2 space-y-10 sm:col-span-1">
              <Col title="Careers">
                <li><Link to="/careers" className={linkCls}>Open opportunities</Link></li>
                <li><Link to="/careers#internships" className={linkCls}>Instant internship</Link></li>
                <li><Link to="/careers/campus-ambassador" className={linkCls}>Campus ambassador</Link></li>
              </Col>
              <Col title="Contact">
                <li>
                  {isConfigured(siteConfig.email) ? (
                    <a href={mailtoLink()} className={linkCls}><Mail className="size-4" />{siteConfig.email}</a>
                  ) : (
                    <Link to="/contact" className={linkCls}><Mail className="size-4" />Send an enquiry</Link>
                  )}
                </li>
                {wa && (
                  <li><a href={wa} target="_blank" rel="noopener noreferrer" className={linkCls}><MessageCircle className="size-4" />WhatsApp</a></li>
                )}
                {isConfigured(siteConfig.location) && (
                  <li className="flex items-center gap-1.5 text-ivory/80"><MapPin className="size-4" />{siteConfig.location}</li>
                )}
              </Col>
            </div>
          </div>
        </div>

        <div className="relative mt-14 select-none sm:mt-20" aria-hidden="true">
          <p className="font-display text-[clamp(4.5rem,19vw,17rem)] font-semibold leading-[0.8] tracking-[-0.06em] text-white/[0.07]">
            density<span className="text-mint/70">.</span>
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-4 border-t border-white/[0.07] pt-8 text-sm text-slate sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {siteConfig.name}. All rights reserved.</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-1">
            {legalNav.map((l) => (
              <li key={l.to}><Link to={l.to} className="inline-block py-2 hover:text-ivory">{l.label}</Link></li>
            ))}
            <li>
              <a href="#top" className="inline-flex items-center gap-1 py-2 hover:text-ivory">Back to top <ArrowUpRight className="size-3.5 -rotate-45" /></a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
