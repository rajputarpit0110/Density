import ServiceCard from "../../components/ServiceCard";
import SectionHeading from "../../components/SectionHeading";
import ScrollReveal from "../../components/ScrollReveal";
import Button from "../../components/Button";
import AgentChat from "../../components/visuals/AgentChat";
import WorkflowGraph from "../../components/visuals/WorkflowGraph";
import BrowserMockup from "../../components/visuals/BrowserMockup";
import PhoneMockup from "../../components/visuals/PhoneMockup";
import VideoEditor from "../../components/visuals/VideoEditor";
import VoiceAgentCard from "../../components/visuals/VoiceAgentCard";
import { getService } from "../../data/services";
import CarouselDots from "../../components/CarouselDots";
import { useRef } from "react";

const slide = "w-[86%] shrink-0 snap-start sm:w-[58%] md:w-[46%] lg:w-auto";
const cardH = "h-[560px] lg:h-full";

export default function ServicesBento() {
  const trackRef = useRef(null);
  return (
    <section className="on-light relative bg-ivory py-16 text-ink sm:py-32" aria-labelledby="services-title">
      <div className="grid-lines-dark pointer-events-none absolute inset-x-0 top-0 h-[480px] mask-fade-b" aria-hidden="true" />
      <div className="container-x relative">
        <div className="mb-14 grid items-end gap-8 lg:mb-20 lg:grid-cols-12">
          <SectionHeading
            className="lg:col-span-8"
            tone="light"
            id="services-title"
            index="01"
            eyebrow="Services"
            title={["Everything You Need to", "Build, Create & Scale."]}
          />
          <ScrollReveal className="lg:col-span-4 lg:pb-2" y={20}>
            <p className="font-display text-xl font-medium leading-snug tracking-tight sm:text-2xl">
              One technology partner. <span className="text-graphite">Multiple possibilities.</span>
            </p>
            <Button to="/services" variant="outline-dark" size="md" className="mt-6">View all services</Button>
          </ScrollReveal>
        </div>

        <ScrollReveal selector="[data-card]" y={60} stagger={0.1}>
          {/* Below lg: a swipeable scroll-snap row. From lg: the bento grid (lg:order sets its layout). */}
          <div
            ref={trackRef}
            className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:mx-0 lg:grid lg:snap-none lg:grid-cols-12 lg:gap-5 lg:overflow-visible lg:px-0 lg:pb-0 [&::-webkit-scrollbar]:hidden"
          >
            <div data-card className={`${slide} lg:order-2 lg:col-span-5`}>
              <ServiceCard service={getService("web")} tone="cobalt" className={`${cardH} lg:min-h-0`} visualClassName="-mb-24 sm:-mb-28">
                <BrowserMockup className="ml-6 w-[115%] sm:ml-10" />
              </ServiceCard>
            </div>

            <div data-card className={`${slide} lg:order-4 lg:col-span-6`}>
              <ServiceCard service={getService("video")} tone="white" className={`${cardH} lg:min-h-[520px]`} visualClassName="-mb-20">
                <VideoEditor className="mx-auto max-w-[440px] rotate-[-2deg]" />
              </ServiceCard>
            </div>

            <div data-card className={`${slide} lg:order-3 lg:col-span-5`}>
              <ServiceCard service={getService("mobile")} tone="mint" className={`${cardH} lg:min-h-0`} visualClassName="-mb-40 flex justify-end">
                <PhoneMockup className="mr-2 w-[150px] rotate-[8deg] lg:w-[170px]" />
              </ServiceCard>
            </div>

            <div data-card className={`${slide} lg:order-5 lg:col-span-6`}>
              <ServiceCard service={getService("voice")} tone="surface" className={`${cardH} lg:min-h-[520px]`} visualClassName="flex items-end -mb-10">
                <VoiceAgentCard className="mx-auto w-full max-w-[400px]" />
              </ServiceCard>
            </div>

            <div data-card className={`${slide} lg:order-1 lg:col-span-7 lg:row-span-2`}>
              <ServiceCard service={getService("agents")} tone="ink" size="lg" showChips chipsClassName="hidden lg:flex" className={`${cardH} lg:min-h-[620px]`} visualClassName="flex items-end">
                <div className="relative h-[250px] w-full sm:h-[380px]">
                  <div className="absolute -inset-10 rounded-full bg-cobalt/30 blur-3xl" />
                  <WorkflowGraph className="absolute bottom-[-40px] left-0 hidden w-[58%] max-w-[300px] -rotate-2 lg:block" />
                  <AgentChat className="absolute bottom-[-56px] right-0 w-full max-w-[360px] rotate-2 lg:w-[64%]" />
                </div>
              </ServiceCard>
            </div>

            <div data-card className={`${slide} lg:order-6 lg:col-span-12`}>
              <ServiceCard service={getService("digital")} tone="paper" showChips chipsClassName="max-lg:[&>li:nth-child(n+6)]:hidden" className={`${cardH} lg:h-auto`} />
            </div>
          </div>
          <CarouselDots
            trackRef={trackRef}
            count={6}
            labels={["Web Development", "Video & Creative", "Mobile Apps", "AI Calling Agents", "AI Agents & Automation", "Digital Solutions"]}
            className="mt-5 lg:hidden"
          />
        </ScrollReveal>
      </div>
    </section>
  );
}
