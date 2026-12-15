import { ArrowUpRight } from "lucide-react";
import ServiceVisual from "./visuals/ServiceVisual";
import { projectCategories } from "../data/projects";

const tones = {
  cobalt: "bg-cobalt",
  ink: "bg-surface",
  mint: "bg-mint",
  coral: "bg-coral",
  paper: "bg-stone",
};

const categoryLabel = (id) => projectCategories.find((c) => c.id === id)?.label ?? id;

/**
 * Portfolio card. Shows `project.image` if provided, otherwise an illustrated mockup.
 * Wraps in a link when `project.href` is set.
 */
export default function ProjectCard({ project, tall = false, tone = "light" }) {
  const muted = tone === "light" ? "text-graphite" : "text-slate";
  const media = (
    <div className={`relative overflow-hidden rounded-[1.5rem] ${tones[project.tone] || "bg-surface"} ${tall ? "aspect-[4/5]" : "aspect-[4/3]"}`}>
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
      {project.image ? (
        <img src={project.image} alt={project.imageAlt || project.title} loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover transition-transform duration-[1.2s] ease-[var(--ease-expo)] group-hover:scale-105" />
      ) : (
        <div className={`absolute inset-0 flex justify-center px-[7%] pb-[5%] pt-14 sm:px-[9%] sm:pb-[6%] sm:pt-16 ${project.visual === "phone" ? "items-start" : "items-center"} transition-transform duration-[1.2s] ease-[var(--ease-expo)] group-hover:scale-[1.04]`}>
          <ServiceVisual type={project.visual} className={`w-full ${project.visual === "phone" ? "max-w-[190px]" : "max-w-[420px]"}`} />
        </div>
      )}
      <div className="absolute left-3 top-3 flex flex-wrap gap-1.5 sm:left-4 sm:top-4 sm:gap-2">
        <span className="rounded-full bg-ink/85 px-2.5 py-1 text-[0.65rem] sm:px-3 sm:py-1.5 sm:text-[0.7rem] font-semibold text-ivory backdrop-blur">{categoryLabel(project.category)}</span>
        {project.isConcept && (
          <span className="rounded-full bg-white/85 px-2.5 py-1 text-[0.65rem] sm:px-3 sm:py-1.5 sm:text-[0.7rem] font-semibold text-ink backdrop-blur">Concept showcase</span>
        )}
      </div>
      {project.href && (
        <span className="absolute bottom-4 right-4 grid size-11 place-items-center rounded-full bg-ivory text-ink transition-transform duration-500 group-hover:rotate-45" aria-hidden="true">
          <ArrowUpRight className="size-5" />
        </span>
      )}
    </div>
  );

  const body = (
    <>
      {media}
      <div className="mt-4 flex items-start sm:mt-6 justify-between gap-6">
        <div>
          <h3 className="text-xl font-semibold leading-tight sm:text-[1.7rem]">{project.title}</h3>
          <p className={`mt-3 max-w-lg text-pretty leading-relaxed ${muted}`}>{project.summary}</p>
        </div>
      </div>
      <ul className="mt-5 flex flex-wrap gap-2" aria-label="Tags">
        {project.tags.map((t) => (
          <li key={t} className={`rounded-full border px-3 py-1 text-xs font-medium ${tone === "light" ? "border-ink/15 text-graphite" : "border-white/15 text-slate"}`}>{t}</li>
        ))}
      </ul>
    </>
  );

  return (
    <article className="group">
      {project.href ? (
        <a href={project.href} target="_blank" rel="noopener noreferrer" className="block">{body}</a>
      ) : (
        body
      )}
    </article>
  );
}
