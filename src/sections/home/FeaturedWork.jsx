import SectionHeading from "../../components/SectionHeading";
import ScrollReveal from "../../components/ScrollReveal";
import ProjectCard from "../../components/ProjectCard";
import Button from "../../components/Button";
import { projects, projectCategories } from "../../data/projects";

export default function FeaturedWork() {
  const featured = projects.filter((p) => p.featured).slice(0, 4);
  return (
    <section className="on-light relative bg-paper py-16 text-ink sm:py-32" aria-labelledby="work-title">
      <div className="container-x">
        <div className="mb-16 grid items-end gap-8 lg:grid-cols-12">
          <SectionHeading
            id="work-title"
            className="lg:col-span-8"
            tone="light"
            index="03"
            eyebrow="Our Work"
            title={["Ideas, Shaped Into", "Digital Experiences."]}
          />
          <ScrollReveal className="lg:col-span-4" y={20}>
            <ul className="mb-6 flex flex-wrap gap-2">
              {projectCategories.slice(1).map((c) => (
                <li key={c.id} className="rounded-full border border-ink/15 px-3.5 py-1.5 text-sm font-medium">{c.label}</li>
              ))}
            </ul>
            <p className="text-sm leading-relaxed text-graphite">
              Illustrative concept projects demonstrating what we design and build. Client case studies will be published here.
            </p>
          </ScrollReveal>
        </div>

        <div className="grid gap-x-6 gap-y-16 md:grid-cols-2 lg:gap-x-10">
          {featured.map((p, i) => (
            <ScrollReveal key={p.id} y={70} className={i % 2 === 1 ? "md:mt-28" : ""}>
              <ProjectCard project={p} />
            </ScrollReveal>
          ))}
        </div>

        <ScrollReveal className="mt-20 flex justify-center" y={20}>
          <Button to="/work" variant="dark" size="lg">See all work</Button>
        </ScrollReveal>
      </div>
    </section>
  );
}
