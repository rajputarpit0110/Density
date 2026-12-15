import { useRouteError } from "react-router-dom";
import Button from "../components/Button";

/** Shown inside the main layout if a page fails to render (keeps nav + footer). */
export default function RouteError() {
  const error = useRouteError();
  if (import.meta.env.DEV) console.error(error);
  return (
    <section className="relative grid min-h-[80vh] place-items-center overflow-hidden pt-24">
      <div className="grid-lines pointer-events-none absolute inset-0 mask-radial" aria-hidden="true" />
      <div className="container-x relative max-w-2xl text-center">
        <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-mint">Something went wrong</p>
        <h1 className="mt-4 text-3xl font-semibold sm:text-5xl">This page hit a snag.</h1>
        <p className="mx-auto mt-4 max-w-md text-lg text-slate">Please reload the page. If it keeps happening, head back home or get in touch.</p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Button onClick={() => window.location.reload()} size="lg">Reload page</Button>
          <Button href="/" size="lg" variant="outline">Back to Home</Button>
        </div>
      </div>
    </section>
  );
}
