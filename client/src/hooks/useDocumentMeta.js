import { useEffect } from "react";
import { siteConfig, isConfigured } from "../config/site";
import { seoPages, seoAliases, notFoundSeo } from "../data/seo";

function setMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function setCanonical(href) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.rel = "canonical";
    document.head.appendChild(link);
  }
  link.href = href;
}

/**
 * Per-page <title>, description, Open Graph & canonical tags.
 * Text comes from src/data/seo.js for the given path; pass `notFound` for the 404 page.
 */
export default function useDocumentMeta({ path = "/", notFound = false } = {}) {
  useEffect(() => {
    const canonicalPath = seoAliases[path] || path;
    const meta = notFound ? notFoundSeo : seoPages[canonicalPath] || seoPages["/"];
    document.title = meta.title;
    setMeta("name", "description", meta.description);
    setMeta("property", "og:title", meta.title);
    setMeta("property", "og:description", meta.description);
    setMeta("name", "twitter:title", meta.title);
    setMeta("name", "twitter:description", meta.description);

    if (isConfigured(siteConfig.url) && !notFound) {
      const url = siteConfig.url.replace(/\/$/, "") + (canonicalPath === "/" ? "/" : canonicalPath);
      setMeta("property", "og:url", url);
      setCanonical(url);
    }
  }, [path, notFound]);
}
