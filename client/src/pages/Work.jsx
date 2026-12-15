import { useState } from "react";
import useDocumentMeta from "../hooks/useDocumentMeta";
import PageHero from "../components/PageHero";
import ProjectCard from "../components/ProjectCard";
import CTASection from "../components/CTASection";
import { projects, projectCategories } from "../data/projects";

export default function Work() {
  const [active, setActive] = useState("all");
  useDocumentMeta({
    title: "Our Work",
    description: "Web experiences, mobile applications, creative & video and AI & automation — explore concept showcases from Density IT Solutions.",
    path: "/work",
  });
  const list = active === "all" ? projects : projects.filter((p) => p.category === active);

  return (
    <>
      <PageHero
        eyebrow="Our Work"
        lines={["Ideas, Shaped Into", [{ text: "Digital " }, { text: "Experiences.", className: "text-mint" }]]}
        intro="A look at the kind of work we create across web, mobile, video and AI. The projects below are illustrative concept showcases — client case studies will be added here as they're published."
      />

      <section className="on-light bg-paper py-20 text-ink sm:py-28" aria-labelledby="work-grid-title">
        <h2 id="work-grid-title" className="sr-only">Projects</h2>
        <div className="container-x">
          <div role="group" aria-label="Filter projects by category" className="-mx-1 mb-14 flex gap-2 overflow-x-auto px-1 pb-2">
            {projectCategories.map((c) => {
              const count = c.id === "all" ? projects.length : projects.filter((p) => p.category === c.id).length;
              const on = active === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setActive(c.id)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-semibold transition-colors ${on ? "border-ink bg-ink text-ivory" : "border-ink/15 hover:border-ink"}`}
                >
                  {c.label}
                  <span className={`text-xs tabular-nums ${on ? "text-mint" : "text-graphite"}`}>{count}</span>
                </button>
              );
            })}
          </div>

          <div key={active} className="grid gap-x-8 gap-y-16 md:grid-cols-2 xl:grid-cols-3">
            {list.map((p, i) => (
              <div key={p.id} className="animate-fade-up" style={{ animationDelay: `${i * 60}ms` }}>
                <ProjectCard project={p} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="h-3 sm:h-4" aria-hidden="true" />
      <CTASection eyebrow="Your project next" lines={["Your Project Could", [{ text: "Be Next on " }, { text: "This Page.", className: "text-mint" }]]} />
      <div className="h-16 sm:h-24" aria-hidden="true" />
    </>
  );
}
