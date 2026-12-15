import useDocumentMeta from "../hooks/useDocumentMeta";
import Button from "../components/Button";

export default function NotFound() {
  useDocumentMeta({ title: "Page not found" });
  return (
    <section className="relative grid min-h-[80vh] place-items-center overflow-hidden pt-24">
      <div className="grid-lines pointer-events-none absolute inset-0 mask-radial" aria-hidden="true" />
      <div className="container-x relative text-center">
        <p className="text-outline font-display text-[clamp(7rem,26vw,18rem)] font-semibold leading-none tracking-tighter [--stroke-color:var(--color-cobalt-soft)]" aria-hidden="true">404</p>
        <h1 className="mt-4 text-3xl font-semibold sm:text-5xl">This page took a different route.</h1>
        <p className="mx-auto mt-4 max-w-md text-lg text-slate">The page you're looking for doesn't exist or has moved.</p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Button to="/" size="lg">Back to Home</Button>
          <Button to="/contact" size="lg" variant="outline">Contact Us</Button>
        </div>
      </div>
    </section>
  );
}
