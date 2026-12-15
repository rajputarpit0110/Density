import useDocumentMeta from "../hooks/useDocumentMeta";
import PageHero from "../components/PageHero";
import { siteConfig, isConfigured, mailtoLink } from "../config/site";

const content = {
  privacy: {
    title: "Privacy Policy",
    sections: [
      ["Information we collect", "When you contact us or submit an enquiry, we may collect details you provide such as your name, email address, company and project information."],
      ["How we use it", "We use this information only to respond to your enquiry, provide our services and communicate with you about your project."],
      ["Internship applications", "When you apply for an internship we collect the details on the application form (such as your name, contact details, education, chosen domain and any links you share) to review your application and contact you about it."],
      ["Payments", "Application fees are processed by Razorpay. We receive a payment confirmation and reference ID, but we never see or store your card, UPI or bank details. Razorpay's own privacy policy applies to the payment."],
      ["Third-party services", "Our website may use other third-party tools (for example, form or hosting providers). Their own privacy policies apply to data processed through them."],
      ["Your choices", "You can ask us to access, correct or delete the personal information you've shared with us at any time."],
    ],
  },
  terms: {
    title: "Terms of Service",
    sections: [
      ["Use of this website", "The content on this website is provided for general information about our services and may change without notice."],
      ["Project engagements", "Specific scope, timelines, pricing and responsibilities for any project are agreed separately in writing before work begins."],
      ["Intellectual property", "Branding, design and content on this website belong to Density IT Solutions unless stated otherwise."],
      ["Internship applications & fee", "The internship application fee is a one-time payment for the internship guide and digital learning material for the chosen domain. It is not a selection fee: submitting an application or paying the fee does not guarantee selection, a stipend or any other outcome."],
      ["Concept showcases", "Portfolio items marked as concept showcases are illustrative examples and do not represent work for specific clients."],
    ],
  },
};

content.refund = {
  title: "Refund Policy",
  sections: [
    ["What the fee covers", "The internship application fee is a one-time payment for the internship guide and digital learning material for your chosen domain. The current amount is shown on the application form before you pay."],
    ["Refund eligibility", "[Describe your refund policy here — for example, whether refunds are offered, under which conditions and within how many days of payment.]"],
    ["How to request a refund", "[Explain how applicants should request a refund — for example, by contacting us with their Application ID and Payment ID — and how long processing takes.]"],
    ["Failed or duplicate payments", "If money was deducted but the payment failed, it is usually reversed automatically by your bank or payment provider. If you were charged twice for the same application, contact us with both payment IDs."],
  ],
};
content["refund-policy"] = content.refund;

export default function Legal({ kind }) {
  const page = content[kind];
  useDocumentMeta({ title: page.title, path: `/${kind}` });
  return (
    <>
      <PageHero eyebrow="Legal" lines={[page.title]} />
      <section className="on-light bg-ivory py-20 text-ink sm:py-28">
        <div className="container-x max-w-3xl">
          <p className="mb-12 rounded-2xl border border-dashed border-ink/25 bg-white p-5 text-sm leading-relaxed text-graphite">
            <strong className="text-ink">Template notice:</strong> this is a general placeholder. Replace it with your reviewed legal text in <code className="rounded bg-paper px-1.5 py-0.5">src/pages/Legal.jsx</code> before going live.
          </p>
          <div className="space-y-10">
            {page.sections.map(([h, p]) => (
              <div key={h}>
                <h2 className="text-xl sm:text-2xl font-semibold">{h}</h2>
                <p className="mt-3 text-base sm:text-lg leading-relaxed text-graphite">{p}</p>
              </div>
            ))}
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold">Contact</h2>
              <p className="mt-3 text-base sm:text-lg leading-relaxed text-graphite">
                Questions? {isConfigured(siteConfig.email) ? <a className="text-cobalt underline underline-offset-4" href={mailtoLink(page.title)}>{siteConfig.email}</a> : "Reach us through our contact page."}
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
