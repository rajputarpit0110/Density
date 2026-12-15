import useDocumentMeta from "../hooks/useDocumentMeta";
import Hero from "../sections/home/Hero";
import Statement from "../sections/home/Statement";
import ServicesBento from "../sections/home/ServicesBento";
import WhyUs from "../sections/home/WhyUs";
import FeaturedWork from "../sections/home/FeaturedWork";
import Process from "../sections/home/Process";
import CTASection from "../components/CTASection";
import FAQ from "../components/FAQ";
import Button from "../components/Button";
import { generalFaqs } from "../data/faqs";

export default function Home() {
  useDocumentMeta({ path: "/" });
  return (
    <>
      <Hero />
      <Statement />
      <ServicesBento />
      <WhyUs />
      <FeaturedWork />
      <Process />
      <FAQ
        id="faq"
        items={generalFaqs}
        index="05"
        eyebrow="FAQ"
        title={["Questions,", "Answered."]}
        subtitle="Everything you might want to know before starting a project with us."
        aside={<Button to="/contact" variant="dark" size="md">Start a conversation</Button>}
      />
      <div className="h-3 sm:h-4" aria-hidden="true" />
      <CTASection />
      <div className="h-16 sm:h-24" aria-hidden="true" />
    </>
  );
}
