/* Prerendered pages also exist as /about.html etc. If a host serves one at that
   address (e.g. a redirect rule instead of a rewrite), show the clean URL so the
   router finds the page instead of a 404. */
const { pathname, search, hash } = window.location;
if (/\.html$/.test(pathname)) {
  const clean = pathname.replace(/(\/index)?\.html$/, "") || "/";
  window.history.replaceState(null, "", clean + search + hash);
}
