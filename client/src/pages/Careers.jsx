import { Link } from "react-router-dom";
import { ArrowUpRight, BookOpen, Check, Hammer, Sprout, Ticket, Users } from "lucide-react";
import useDocumentMeta from "../hooks/useDocumentMeta";
import { useInternshipConfig } from "../hooks/useInternshipFee";
import { defaultTerms } from "../data/ambassador";
import { formatInr } from "../lib/api";
import { internshipApplication } from "../config/site";
import PageHero from "../components/PageHero";
import ApplyButton from "../components/ApplyButton";
import Button from "../components/Button";
import CTASection from "../components/CTASection";
import SectionHeading, { Eyebrow } from "../components/SectionHeading";
import ScrollReveal from "../components/ScrollReveal";
import AnimatedText from "../components/AnimatedText";
import { internshipDomains, culturePoints, whoCanApply, applySteps } from "../data/content";
import { careerFaqs } from "../data/faqs";
import FAQ from "../components/FAQ";
import MobileApplyBar from "../components/MobileApplyBar";

const pillars = [
  { icon: BookOpen, word: "Learn", text: "Hands-on, project-first learning", tone: "bg-mint text-ink" },
  { icon: Hammer, word: "Build", text: "Contribute to real work", tone: "bg-surface text-ivory" },
  { icon: Users, word: "Collaborate", text: "Grow with a supportive team", tone: "bg-surface text-ivory" },
  { icon: Sprout, word: "Grow", text: "Skills, confidence & portfolio", tone: "bg-cobalt text-white" },
];

const groupTone = {
  Engineering: "text-cobalt",
  AI: "text-[#6b8f1f]",
  Data: "text-[#0e7490]",
  Design: "text-[#c2410c]",
};

function HeroAside() {
  return (
    <div className="grid grid-cols-2 gap-3" aria-label="Learn, build, collaborate, grow">
      {pillars.map(({ icon: Icon, word, text, tone }, i) => (
        <div key={word} className={`flex aspect-[1/0.82] flex-col justify-between rounded-[1.5rem] p-4 sm:aspect-square sm:p-6 ${tone} ${i % 2 === 1 ? "sm:translate-y-6" : ""}`}>
          <Icon className="size-6" aria-hidden="true" />
          <div>
            <p className="font-display text-[clamp(1.05rem,5.2vw,1.25rem)] font-semibold tracking-tight sm:text-3xl">{word}</p>
            <p className="mt-1 text-xs opacity-75 sm:text-sm">{text}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Careers() {
  const config = useInternshipConfig();
  const fee = config?.feeInr ?? null;
  const terms = config?.coupon || defaultTerms;
  useDocumentMeta({ path: "/careers" });

  return (
    <>
      <PageHero
        eyebrow="Careers & Internships"
        lines={["Don't Just Look for", "Experience.", [{ text: "Build It With " }, { text: "Us.", className: "text-mint" }]]}
        intro="We believe in people who are curious, creative, and ready to build something meaningful. Start your journey with us and turn your skills into real-world experience."
        aside={<HeroAside />}
      >
        <div className="flex flex-wrap items-start gap-3">
          <ApplyButton />
          <Button href="#internships" variant="outline" size="lg">Explore Opportunities</Button>
        </div>
      </PageHero>

      {/* Instant internship */}
      <section id="internships" className="on-light relative scroll-mt-0 bg-ivory py-16 text-ink sm:py-32" aria-labelledby="internship-title">
        <div className="grid-lines-dark pointer-events-none absolute inset-x-0 top-0 h-96 mask-fade-b" aria-hidden="true" />
        <div className="container-x relative">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <SectionHeading
              id="internship-title"
              className="lg:col-span-7"
              tone="light"
              eyebrow="Instant Internship"
              title={["Start Your", [{ text: "Internship " }, { text: "Journey.", className: "text-cobalt" }]]}
            />
            <ScrollReveal className="lg:col-span-5" y={20}>
              <p className="text-pretty text-base sm:text-lg leading-relaxed text-graphite">
                Looking to gain practical experience, work on real projects, and develop industry-relevant skills? Apply to join our team and explore opportunities across software development, AI/ML, data science and UI/UX design.
              </p>
            </ScrollReveal>
          </div>

          <h3 className="sr-only">Internship domains</h3>
          <ScrollReveal as="ul" selector=":scope > li" y={30} stagger={0.04} className="mt-8 grid gap-2.5 sm:mt-16 sm:gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {internshipDomains.map((d, i) => (
              <li key={d.title} className="group relative grid grid-cols-[1fr_auto] gap-x-3 overflow-hidden rounded-2xl max-sm:items-center sm:flex sm:flex-col border border-ink/10 bg-white px-4 py-3.5 transition-colors duration-500 sm:p-6 hover:border-ink hover:bg-ink hover:text-ivory">
                <div className="flex items-center justify-between">
                  <span className={`text-[0.62rem] font-semibold uppercase tracking-[0.16em] transition-colors sm:text-[0.7rem] sm:tracking-[0.18em] group-hover:text-mint ${groupTone[d.group]}`}>{d.group}</span>
                  <span className="hidden text-xs tabular-nums text-graphite sm:inline transition-colors group-hover:text-slate">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <p className="col-span-2 mt-1.5 font-display text-[1.05rem] font-semibold leading-snug tracking-tight sm:mt-8 sm:text-xl sm:leading-tight">{d.title}</p>
                <p className="mt-5 hidden text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-graphite transition-colors group-hover:text-slate sm:block">What you'll explore</p>
                <ul className="col-span-2 mt-2.5 flex flex-wrap gap-1 sm:mt-2 sm:gap-1.5" aria-label="What you'll explore">
                  {d.learn.map((l) => (
                    <li key={l} className="rounded-full bg-paper px-2 py-0.5 text-[0.7rem] font-medium sm:px-2.5 sm:py-1 sm:text-xs text-ink transition-colors group-hover:bg-white/10 group-hover:text-ivory">{l}</li>
                  ))}
                </ul>
                <Link
                  {...(internshipApplication.externalFormUrl
                    ? { to: internshipApplication.externalFormUrl, target: "_blank", rel: "noopener noreferrer" }
                    : { to: `/careers/apply?domain=${encodeURIComponent(d.title)}` })}
                  className="col-start-2 row-start-1 inline-flex items-center gap-1 text-[0.8rem] font-semibold max-sm:justify-self-end sm:mt-auto sm:gap-1.5 sm:self-start sm:pt-5 sm:text-sm text-cobalt transition-colors after:absolute after:inset-0 group-hover:text-mint"
                  aria-label={`Apply for ${d.title}`}
                >
                  Apply <ArrowUpRight className="size-3.5 sm:size-4" aria-hidden="true" />
                </Link>
              </li>
            ))}
            <li className="flex flex-col justify-between rounded-2xl bg-cobalt px-4 py-4 text-white sm:p-6 sm:col-span-2 lg:col-span-1">
              <span className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-white/75">Your domain here?</span>
              <p className="mt-3 font-display text-[1.05rem] font-semibold leading-snug tracking-tight sm:mt-8 sm:text-xl sm:leading-tight">Tell us what you're great at in the application.</p>
            </li>
          </ScrollReveal>

          <ScrollReveal y={40} className="mt-6">
            <div className="relative overflow-hidden rounded-[1.75rem] bg-ink p-6 text-ivory sm:rounded-[2rem] sm:p-12 lg:p-14">
              <div className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-mint/20 blur-3xl" aria-hidden="true" />
              <div className="relative grid gap-10 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-7">
                  <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-mint">Applications open</p>
                  <p className="mt-4 text-balance font-display text-xl font-semibold leading-tight tracking-tight sm:text-4xl">
                    Pick the domain that excites you and tell us about yourself.
                  </p>
                  <p className="mt-4 max-w-xl leading-relaxed text-slate">
                    The form takes just a few minutes. A one-time fee{fee ? ` of ${formatInr(fee)}` : ""} for the internship guide, digital learning material & internship certificate completes your submission, and our team reviews every application. You'll receive an internship certificate after completing your internship.
                  </p>
                </div>
                <div className="lg:col-span-5 lg:flex lg:justify-end">
                  <ApplyButton>Apply for Instant Internship</ApplyButton>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* How to apply */}
      <section className="relative overflow-hidden border-b border-white/[0.07] py-16 sm:py-32" aria-labelledby="apply-steps-title">
        <div className="pointer-events-none absolute -left-40 top-0 size-[30rem] rounded-full bg-cobalt/15 blur-[120px]" aria-hidden="true" />
        <div className="container-x relative">
          <div className="grid items-end gap-8 lg:grid-cols-12">
            <SectionHeading
              id="apply-steps-title"
              className="lg:col-span-8"
              eyebrow="How to apply"
              title={["Three Simple Steps", [{ text: "to Get " }, { text: "Started.", className: "text-mint" }]]}
            />
            <ScrollReveal className="lg:col-span-4 lg:flex lg:justify-end" y={20}>
              <ApplyButton size="md" />
            </ScrollReveal>
          </div>
          <ScrollReveal as="ol" selector="li" y={40} stagger={0.1} className="mt-10 grid gap-3 sm:mt-16 sm:gap-4 md:grid-cols-3">
            {applySteps.map((step, i) => (
              <li key={step.index} className={`relative flex gap-6 sm:min-h-[260px] flex-col justify-between overflow-hidden rounded-[1.75rem] p-8 ${i === 1 ? "bg-cobalt text-white" : "border border-white/10 bg-surface"}`}>
                <span className={`font-display text-4xl font-semibold tracking-tighter sm:text-6xl ${i === 1 ? "text-white/30" : "text-outline [--stroke-color:rgba(245,244,240,0.3)]"}`} aria-hidden="true">{step.index}</span>
                <div className="sm:mt-10">
                  <h3 className="text-xl sm:text-2xl font-semibold">{step.title}</h3>
                  <p className={`mt-3 leading-relaxed ${i === 1 ? "text-white/85" : "text-slate"}`}>{step.text}</p>
                </div>
              </li>
            ))}
          </ScrollReveal>

          <ScrollReveal y={30} className="mt-6 sm:mt-10">
            <div role="region" aria-labelledby="ambassador-title" className="relative overflow-hidden rounded-[1.75rem] bg-mint p-6 text-ink sm:rounded-[2rem] sm:p-12">
              <Ticket className="pointer-events-none absolute -bottom-10 -right-6 size-56 rotate-[-18deg] text-ink/[0.07] sm:size-72" aria-hidden="true" />
              <div className="relative grid gap-8 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-8">
                  <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em]">Campus Ambassador Programme</p>
                  <h3 id="ambassador-title" className="mt-3 text-balance font-display text-2xl font-semibold leading-tight tracking-tight sm:text-4xl">
                    Share your code. Friends save {terms.discountPercent}%, you earn a {terms.rewardPercent}% reward.
                  </h3>
                  <p className="mt-3 max-w-xl leading-relaxed text-ink/75">Join free, get your personal code instantly and earn on every successful internship registration made with it.</p>
                </div>
                <div className="lg:col-span-4 lg:flex lg:justify-end">
                  <Button to="/careers/campus-ambassador" variant="dark" size="lg">Become an Ambassador</Button>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Culture */}
      <section className="relative overflow-hidden py-20 sm:py-40" aria-labelledby="culture-title">
        <div className="pointer-events-none absolute right-[-10%] top-1/4 size-[34rem] rounded-full bg-cobalt/20 blur-[130px]" aria-hidden="true" />
        <div className="container-x relative">
          <Eyebrow className="mb-8">Culture</Eyebrow>
          <AnimatedText
            as="h2"
            id="culture-title"
            lines={[
              [{ text: "Learn." }, { text: "Build.", className: "text-outline" }],
              [{ text: "Collaborate." }, { text: "Grow.", className: "text-mint" }],
            ]}
            className="text-[clamp(2.3rem,8.5vw,8rem)] font-semibold leading-[0.95] tracking-[-0.05em]"
          />

          <ScrollReveal as="ul" selector="li" y={40} stagger={0.08} className="mt-12 grid gap-px overflow-hidden sm:mt-20 rounded-[1.75rem] border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
            {culturePoints.map(({ icon: Icon, title, text }) => (
              <li key={title} className="group bg-ink p-6 transition-colors duration-500 hover:bg-surface sm:p-10">
                <Icon className="size-6 text-mint transition-transform duration-500 group-hover:-translate-y-1" aria-hidden="true" />
                <h3 className="mt-5 text-xl font-semibold leading-tight sm:mt-10 sm:text-2xl">{title}</h3>
                <p className="mt-3 leading-relaxed text-slate">{text}</p>
              </li>
            ))}
          </ScrollReveal>
        </div>
      </section>

      {/* Who can apply */}
      <section className="on-light bg-paper py-16 text-ink sm:py-32" aria-labelledby="who-title">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading
              id="who-title"
              tone="light"
              eyebrow="Who can apply"
              title={["Experience Not", "Required.", [{ text: "Curiosity " }, { text: "Is.", className: "text-cobalt" }]]}
              subtitle="Whether you're in college, just graduated or teaching yourself new skills, you're welcome to apply. We care about your enthusiasm to learn and your willingness to put in the work."
            />
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <ScrollReveal as="ul" selector="li" y={24} stagger={0.06} className="divide-y divide-ink/10 border-y border-ink/10">
              {whoCanApply.map((w) => (
                <li key={w} className="flex items-center gap-5 py-5 text-base font-medium sm:text-xl">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-ink text-mint"><Check className="size-4" strokeWidth={3} aria-hidden="true" /></span>
                  {w}
                </li>
              ))}
            </ScrollReveal>
            <ScrollReveal y={20} className="mt-10 rounded-2xl border border-ink/10 bg-white p-6 sm:p-8">
              <p className="font-display text-base sm:text-lg font-semibold">What we look for</p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {["Curiosity", "Willingness to learn", "Commitment", "Clear communication", "Ownership", "Creativity"].map((t) => (
                  <li key={t} className="rounded-full bg-paper px-3.5 py-1.5 text-sm font-medium">{t}</li>
                ))}
              </ul>
              <p className="mt-6 text-sm leading-relaxed text-graphite">
                Please note: details such as role scope, duration and any other terms are shared with shortlisted applicants.
              </p>
            </ScrollReveal>
          </div>
        </div>
      </section>

      <FAQ
        id="careers-faq"
        items={careerFaqs}
        tone="dark"
        eyebrow="Careers FAQ"
        title={["Questions From", [{ text: "Applicants." }]]}
        subtitle="Quick answers to what students and freshers usually ask before applying."
      />
      <CTASection
        eyebrow="Careers"
        lines={["Your Journey Could", [{ text: "Start " }, { text: "Here.", className: "text-mint" }]]}
        text="Bring your curiosity and drive — we'll bring real projects, a collaborative team and room to grow."
        actions={
          <>
            <ApplyButton noteTone="color" />
            <Button to="/contact" size="lg" variant="outline" className="border-white/40">
              Ask a Question
            </Button>
          </>
        }
      />
      <div className="h-16 sm:h-24" aria-hidden="true" />
      <MobileApplyBar />
    </>
  );
}
