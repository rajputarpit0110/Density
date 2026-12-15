import { Cpu, Palette, Sparkles, Plus, Equal } from "lucide-react";
import useDocumentMeta from "../hooks/useDocumentMeta";
import PageHero from "../components/PageHero";
import CTASection from "../components/CTASection";
import SectionHeading, { Eyebrow } from "../components/SectionHeading";
import ScrollReveal from "../components/ScrollReveal";
import AnimatedText from "../components/AnimatedText";
import { about } from "../data/about";
import { beliefs } from "../data/content";

const equation = [
  { icon: Cpu, label: "Technology", tone: "bg-cobalt text-white" },
  { icon: Palette, label: "Creativity", tone: "bg-coral text-ink" },
  { icon: Sparkles, label: "Artificial Intelligence", tone: "bg-surface-3 text-ivory" },
];

function Equation() {
  return (
    <section className="relative overflow-hidden py-20 sm:py-36" aria-labelledby="equation-title">
      <div className="grid-lines pointer-events-none absolute inset-0 mask-radial opacity-60" aria-hidden="true" />
      <div className="container-x relative">
        <SectionHeading align="center" id="equation-title" eyebrow="What we bring together" title={["The Density Equation"]} className="max-w-3xl" />
        <ScrollReveal selector="[data-eq]" y={40} scale={0.9} stagger={0.12} className="mt-20 flex flex-col items-center justify-center gap-5 lg:flex-row lg:gap-0">
          {equation.map(({ icon: Icon, label, tone }, i) => (
            <div key={label} className="contents">
              <div data-eq className={`grid size-44 place-items-center rounded-full text-center sm:size-52 lg:-mx-3 ${tone} ring-8 ring-ink`}>
                <div className="flex flex-col items-center gap-3 px-6">
                  <Icon className="size-7" aria-hidden="true" />
                  <span className="font-display text-base sm:text-lg font-semibold leading-tight tracking-tight">{label}</span>
                </div>
              </div>
              {i < equation.length - 1 && (
                <span data-eq className="relative z-10 grid size-11 place-items-center rounded-full bg-ivory text-ink lg:-mx-3"><Plus className="size-5" strokeWidth={2.6} aria-hidden="true" /><span className="sr-only">plus</span></span>
              )}
            </div>
          ))}
          <span data-eq className="grid size-11 place-items-center text-mint lg:mx-8"><Equal className="size-9" strokeWidth={2.4} aria-hidden="true" /><span className="sr-only">equals</span></span>
          <div data-eq className="rounded-full bg-mint px-8 py-5 text-ink sm:px-14 sm:py-10">
            <span className="font-display text-xl font-semibold tracking-tight sm:text-5xl">Possibilities</span>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}

export default function About() {
  useDocumentMeta({
    title: "About Us",
    description: "Density IT Solutions brings technology, creativity, software development and AI together to help businesses and individuals solve practical problems.",
    path: "/about",
  });

  return (
    <>
      <PageHero
        eyebrow="About Us"
        lines={["We're Building More", "Than Digital", [{ text: "Solutions.", className: "text-mint" }]]}
        intro="We bring together technology, creativity, software development and artificial intelligence to help businesses and individuals solve practical problems — and build what comes next."
      />

      {/* Who we are */}
      <section className="on-light bg-ivory py-16 text-ink sm:py-32" aria-labelledby="who-we-are">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading id="who-we-are" tone="light" index="01" eyebrow="Who we are" title={["A Studio for the", "Ambitious."]} />
          </div>
          <ScrollReveal selector="p" y={24} stagger={0.1} className="space-y-6 lg:col-span-6 lg:col-start-7 lg:pt-16">
            {about.whoWeAre.map((p, i) => (
              <p key={i} className={i === 0 ? "font-display text-xl font-medium leading-snug tracking-tight sm:text-3xl" : "text-base leading-relaxed text-graphite sm:text-lg"}>{p}</p>
            ))}
          </ScrollReveal>
        </div>

        {/* Mission & vision */}
        <div className="container-x mt-24 grid gap-4 md:grid-cols-2">
          {[
            { label: "Our Mission", text: about.mission, tone: "bg-ink text-ivory", accent: "text-mint" },
            { label: "Our Vision", text: about.vision, tone: "bg-cobalt text-white", accent: "text-white/80" },
          ].map((c) => (
            <ScrollReveal key={c.label} y={50} className={`flex gap-10 sm:min-h-[340px] flex-col justify-between rounded-[2rem] p-8 sm:p-12 ${c.tone}`}>
              <h2 className={`font-sans text-[0.72rem] font-semibold uppercase tracking-[0.22em] ${c.accent}`}>{c.label}</h2>
              <p className="mt-10 text-balance font-display text-[clamp(1.3rem,2.8vw,2.4rem)] font-medium leading-[1.15] tracking-tight">{c.text}</p>
            </ScrollReveal>
          ))}
        </div>
      </section>

      <Equation />

      {/* Beliefs */}
      <section className="on-light bg-paper py-16 text-ink sm:py-32" aria-labelledby="beliefs-title">
        <div className="container-x">
          <SectionHeading id="beliefs-title" tone="light" index="02" eyebrow="What we believe" title={["Principles That", "Shape Our Work."]} />
          <ScrollReveal as="ul" selector="li" y={40} stagger={0.08} className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {beliefs.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-8 sm:min-h-[280px] flex-col justify-between rounded-[1.5rem] bg-white p-7 ring-1 ring-ink/[0.06]">
                <span className="grid size-11 place-items-center rounded-xl bg-ink text-mint"><Icon className="size-5" aria-hidden="true" /></span>
                <div>
                  <h3 className="text-xl sm:text-2xl font-semibold leading-tight">{title}</h3>
                  <p className="mt-3 leading-relaxed text-graphite">{text}</p>
                </div>
              </li>
            ))}
          </ScrollReveal>
        </div>
      </section>

      {/* Approach */}
      <section className="py-20 sm:py-36" aria-labelledby="approach-title">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading
              id="approach-title"
              index="03"
              eyebrow="Our approach"
              title={["Thoughtful by", [{ text: "Default.", className: "text-mint" }]]}
              subtitle="Whatever we're building — a website, an app, a video or an AI agent — the same principles guide the work."
            />
          </div>
          <ol className="lg:col-span-7">
            {about.approach.map((a, i) => (
              <ScrollReveal as="li" key={a.title} y={30} className="grid grid-cols-[2.75rem_1fr] gap-3 border-t border-white/10 py-6 sm:gap-4 sm:py-8 last:border-b sm:grid-cols-[5rem_1fr]">
                <span className="font-display text-xl font-semibold text-cobalt-soft sm:text-4xl">0{i + 1}</span>
                <div>
                  <h3 className="text-xl font-semibold sm:text-3xl">{a.title}</h3>
                  <p className="mt-2 text-base sm:text-lg leading-relaxed text-slate">{a.text}</p>
                </div>
              </ScrollReveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Why we started */}
      <section className="relative overflow-hidden pb-20 sm:pb-36" aria-labelledby="why-started">
        <div className="container-x">
          <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-surface p-8 sm:p-14 lg:p-20">
            <div className="pointer-events-none absolute -left-32 -top-32 size-96 rounded-full bg-cobalt/25 blur-3xl" aria-hidden="true" />
            <div className="relative grid gap-12 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <Eyebrow index="04">Why we started</Eyebrow>
              </div>
              <div className="lg:col-span-8">
                <AnimatedText
                  as="h2"
                  id="why-started"
                  lines={["Ideas deserve a partner", [{ text: "who can actually " }, { text: "build them.", className: "text-mint" }]]}
                  className="text-balance text-[clamp(1.6rem,3.8vw,3.25rem)] font-semibold leading-[1.05]"
                />
                <ScrollReveal selector="p" y={20} stagger={0.1} className="mt-8 space-y-5">
                  {about.whyWeStarted.map((p, i) => (
                    <p key={i} className="max-w-2xl text-base sm:text-lg leading-relaxed text-slate">{p}</p>
                  ))}
                  {about.founderStory && <p className="max-w-2xl text-base sm:text-lg leading-relaxed text-ivory">{about.founderStory}</p>}
                </ScrollReveal>
              </div>
            </div>
          </div>
        </div>
      </section>

      <CTASection />
      <div className="h-16 sm:h-24" aria-hidden="true" />
    </>
  );
}
