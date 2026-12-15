import { useEffect } from "react";
import { siteConfig, isConfigured } from "../config/site";

function setMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

/** Per-page <title>, description, Open Graph & canonical tags. */
export default function useDocumentMeta({ title, description, path = "/" }) {
  useEffect(() => {
    const fullTitle = title ? `${title} — ${siteConfig.name}` : `${siteConfig.name} — ${siteConfig.tagline}`;
    const desc = description || siteConfig.description;
    document.title = fullTitle;
    setMeta("name", "description", desc);
    setMeta("property", "og:title", fullTitle);
    setMeta("property", "og:description", desc);
    setMeta("name", "twitter:title", fullTitle);
    setMeta("name", "twitter:description", desc);

    if (isConfigured(siteConfig.url)) {
      const url = siteConfig.url.replace(/\/$/, "") + path;
      setMeta("property", "og:url", url);
      let link = document.head.querySelector('link[rel="canonical"]');
      if (!link) {
        link = document.createElement("link");
        link.rel = "canonical";
        document.head.appendChild(link);
      }
      link.href = url;
    }
  }, [title, description, path]);
}
