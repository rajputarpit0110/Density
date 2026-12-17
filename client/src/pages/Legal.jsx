import { Link } from "react-router-dom";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import useDocumentMeta from "../hooks/useDocumentMeta";
import PageHero from "../components/PageHero";
import { siteConfig, policyDetails, isConfigured, mailtoLink, telLink } from "../config/site";
import { AMBASSADOR_PATH, ambassadorRules } from "../data/ambassador";

const name = siteConfig.businessName;
const { materialDelivery, refundTime } = policyDetails;
const emailText = isConfigured(siteConfig.email) ? siteConfig.email : "the email address on our Contact page";
const jurisdiction = isConfigured(siteConfig.jurisdiction) ? siteConfig.jurisdiction : "the city where we are based";

/** Inline link to another policy page. */
const L = ({ to, children }) => <Link to={to} className="text-cobalt underline underline-offset-4">{children}</Link>;

/*
 * Each page: title, intro and sections. Search-engine titles and descriptions
 * live in src/data/seo.js.
 * A section has a heading, then optional paragraphs (p), a bullet list (list)
 * and paragraphs after the list (after).
 */
const pages = {
  privacy: {
    title: "Privacy Policy",
    intro: `${name} ("we", "us", "our") respects your privacy. This policy explains what information we collect through this website, why we collect it and how we keep it safe.`,
    sections: [
      {
        h: "Information we collect",
        p: ["We only collect information you choose to give us, plus basic technical data needed to run the website:"],
        list: [
          "Enquiries: your name, email, phone number and project details when you contact us.",
          "Internship applications: your name, email, mobile number, city, college or organisation, course and year, chosen internship domain and any portfolio, LinkedIn or GitHub link you share.",
          "Campus ambassadors: your name, email, mobile number, college, course and year, city and the UPI ID where you want to receive rewards, plus a record of the registrations made with your code.",
          "Payments: when you pay the internship fee, Razorpay (our payment partner) shares the order ID, payment ID, amount and payment status with us. We never see or store your card, UPI or bank account details.",
          "Technical data: like most websites, our hosting provider records standard server logs (such as IP address, browser type and pages requested) for security and to keep the site running.",
        ],
      },
      {
        h: "How we use your information",
        list: [
          "To reply to your enquiries and provide the services you ask for.",
          "To review internship applications, send the internship guide and learning material, and contact you about your application.",
          "To confirm payments, process refunds and keep records required by law.",
          "To run the Campus Ambassador programme: match registrations to ambassador codes and send rewards to the ambassador's UPI ID.",
          "To keep the website secure and prevent fraud or misuse.",
        ],
        after: ["We do not sell or rent your personal information, and we do not send marketing messages you haven't asked for."],
      },
      {
        h: "Cookies",
        p: ["We do not use advertising or tracking cookies. The website may store small settings in your browser that it needs to work properly. Fonts are loaded from Google Fonts, which receives your IP address to deliver them."],
      },
      {
        h: "Sharing your information",
        p: ["We share information only with service providers that help us run our business, and only as much as they need:"],
        list: [
          "Razorpay, to process payments and refunds.",
          "Our website hosting and email providers, to run the website and send you emails.",
          "Government or law-enforcement authorities, if the law requires it.",
        ],
      },
      {
        h: "How long we keep it",
        p: ["We keep application and enquiry details for as long as needed for the purpose they were collected, and payment records for as long as accounting and tax laws require. After that, we delete or anonymise them."],
      },
      {
        h: "Security",
        p: ["The website uses HTTPS encryption. Application data is stored on secured servers, and only authorised members of our team can access it. No method of storing data online is completely secure, but we take reasonable steps to protect your information."],
      },
      {
        h: "Your rights",
        p: [`You can ask us to access, correct or delete your personal information, or withdraw your consent, by emailing ${emailText}. We'll respond within a reasonable time, generally within 30 days. Some records, such as payment records, may need to be kept for legal reasons.`],
      },
      {
        h: "Applicants under 18",
        p: ["If you are under 18, please apply only with the permission of a parent or guardian."],
      },
      {
        h: "Grievances",
        p: [`If you have a concern about how your information is handled, write to us at ${emailText} with the subject "Privacy grievance". We'll acknowledge it and work to resolve it promptly.`],
      },
      {
        h: "Changes to this policy",
        p: ["We may update this policy from time to time. The latest version is always on this page, with the date it was last updated."],
      },
    ],
  },

  terms: {
    title: "Terms & Conditions",
    intro: `These terms apply to your use of this website, which is operated by ${name} ("we", "us", "our"), and to the internship programme offered through it. By using the website or applying for an internship, you agree to these terms.`,
    sections: [
      {
        h: "Our services",
        p: ["We provide website development, mobile app development, video editing and creative production, AI calling agents, AI automation and related digital services. The scope, timeline, price and payment terms of any client project are agreed separately in writing (for example, in a quote or proposal) before work begins."],
      },
      {
        h: "Internship programme",
        list: [
          "Eligibility: the programme is open to students, freshers and aspiring professionals. If you are under 18, you need a parent's or guardian's permission to apply.",
          "Application: you must give accurate details. Your application is submitted once your payment is confirmed, and you receive an Application ID.",
          "Fee: a one-time fee, shown in Indian Rupees (INR) on the application form before you pay.",
          `What the fee covers: an internship guide and digital learning material for your chosen domain, sent to your registered email ${materialDelivery} of payment, and an internship certificate issued after you complete your internship.`,
          "Review: our team reviews every application and informs you of the decision by email or phone. If you are not selected, your fee is refunded in full, as set out in our Cancellation & Refund Policy.",
          "Certificate: the internship certificate is issued after you complete the internship tasks and duration communicated to you by our team.",
          "Conduct: we may end your participation in the programme for misconduct, plagiarism or misuse of our material.",
          "Learning material: the guide and material are for your personal learning only. Please don't resell, share publicly or redistribute them.",
        ],
      },
      {
        h: "Campus Ambassador programme",
        p: [<>Students can join our <L to={AMBASSADOR_PATH}>Campus Ambassador programme</L> for free and share a personal code. Students who use a valid code get a discount on the internship fee, and the ambassador earns a reward on each successful registration made with it. These rules apply:</>],
        list: ambassadorRules,
      },
      {
        h: "Payments",
        p: ["Payments are processed securely by Razorpay using UPI, debit or credit cards, net banking or other methods shown at checkout. We do not store your card, UPI or bank details. Razorpay's own terms apply to the payment itself."],
      },
      {
        h: "Cancellation & refunds",
        p: [<>Cancellations and refunds are covered by our <L to="/cancellation-refund-policy">Cancellation & Refund Policy</L>, which forms part of these terms.</>],
      },
      {
        h: "Intellectual property",
        p: [`The branding, design, text, graphics and learning material on this website belong to ${name} unless stated otherwise. You may not copy or reuse them for commercial purposes without our written permission.`],
      },
      {
        h: "Portfolio and concept showcases",
        p: ["Portfolio items marked as concept showcases are illustrative examples created to demonstrate our capabilities. They do not represent work for specific clients."],
      },
      {
        h: "Using this website",
        p: ["Please don't misuse the website — for example, by trying to gain unauthorised access, disrupt it, submit false information or use it for anything unlawful. Information on the website is for general purposes and may change without notice."],
      },
      {
        h: "Third-party services",
        p: ["The website uses third-party services such as Razorpay and may link to other websites. We are not responsible for their content or practices; their own terms and policies apply."],
      },
      {
        h: "Limitation of liability",
        p: [`To the extent permitted by law, ${name} is not liable for any indirect or consequential loss arising from your use of the website. For the internship programme, our total liability is limited to the fee you paid.`],
      },
      {
        h: "Changes to these terms",
        p: ["We may update these terms from time to time. The latest version is always on this page. Continuing to use the website after an update means you accept the updated terms."],
      },
      {
        h: "Governing law",
        p: [`These terms are governed by the laws of India. Any dispute is subject to the exclusive jurisdiction of the courts in ${jurisdiction}.`],
      },
    ],
  },

  refund: {
    title: "Cancellation & Refund Policy",
    intro: `This policy applies to the one-time internship application fee paid on this website through Razorpay. Please read it before you pay.`,
    sections: [
      {
        h: "What the fee covers",
        p: [`The fee covers an internship guide and digital learning material for your chosen domain, and an internship certificate issued after you complete your internship. The current amount is shown on the application form before you pay.`],
      },
      {
        h: "Cancellation",
        p: ["Once your payment is complete and your application is submitted, the application cannot be cancelled. Please check your details and chosen domain before paying. If you entered a wrong email address or phone number, contact us and we'll correct it."],
      },
      {
        h: "Delivery of the guide & learning material",
        p: [`The internship guide and digital learning material are sent to your registered email address ${materialDelivery} of a successful payment. Nothing is shipped physically. If you haven't received them, please check your spam folder and then contact us with your Application ID.`],
      },
      {
        h: "Full refund if you are not selected",
        list: [
          "If your application is not selected, we refund the full fee. You don't need to ask — we start the refund ourselves when we inform you of the decision.",
          `The refund is made through Razorpay to your original payment method (the same UPI ID, card or bank account), and is usually credited within ${refundTime} after it is initiated.`,
          "The guide and learning material already sent to you remain yours for personal learning.",
        ],
      },
      {
        h: "When a refund is not given",
        list: [
          "Once you have been selected for the internship.",
          "If you decide not to continue with the internship after applying or after being selected.",
        ],
      },
      {
        h: "Failed, duplicate or extra payments",
        list: [
          `If money was deducted but the payment failed, it is normally reversed automatically by your bank or payment provider within ${refundTime}.`,
          `If you were charged more than once for the same application, contact us with the payment IDs. After we verify it, the extra amount is refunded in full to your original payment method within ${refundTime}.`,
        ],
      },
      {
        h: "Refund status & help",
        p: [`For any question about a payment or refund, email ${emailText} with your Application ID and Razorpay Payment ID. We reply during our support hours (${siteConfig.supportHours}).`],
      },
      {
        h: "Client projects",
        p: ["Cancellation and refund terms for client projects (websites, apps, video, AI and automation work) are set out in the written quote or agreement for that project."],
      },
    ],
  },
};

pages["refund-policy"] = pages.refund;
pages["cancellation-refund-policy"] = pages.refund;

/** Business identity block — payment gateways look for these details on policy pages. */
function ContactCard() {
  const email = isConfigured(siteConfig.email) ? siteConfig.email : null;
  const phone = isConfigured(siteConfig.phone) ? siteConfig.phone : null;
  const address = isConfigured(siteConfig.address) ? siteConfig.address : null;
  const rows = [
    address && { icon: MapPin, label: "Headquarters", value: address },
    email && { icon: Mail, label: "Email", value: email, href: mailtoLink() },
    phone && { icon: Phone, label: "Phone", value: phone, href: telLink() },
    { icon: Clock, label: "Support hours", value: siteConfig.supportHours },
  ].filter(Boolean);
  return (
    <div className="rounded-2xl border border-ink/10 bg-white p-6 sm:p-8">
      <h2 className="text-xl font-semibold sm:text-2xl">Contact us</h2>
      <p className="mt-2 text-graphite">{name}</p>
      <dl className="mt-5 space-y-4">
        {rows.map(({ icon: Icon, label, value, href }) => (
          <div key={label} className="flex gap-3">
            <Icon className="mt-0.5 size-5 shrink-0 text-cobalt" aria-hidden="true" />
            <div className="min-w-0">
              <dt className="text-sm text-graphite">{label}</dt>
              <dd className="break-words font-medium">{href ? <a href={href} className="underline-offset-4 hover:underline">{value}</a> : value}</dd>
            </div>
          </div>
        ))}
      </dl>
      <p className="mt-6 text-sm text-graphite">You can also reach us through our <L to="/contact">Contact page</L>.</p>
    </div>
  );
}

export default function Legal({ kind }) {
  const page = pages[kind];
  useDocumentMeta({ path: `/${kind}` });
  return (
    <>
      <PageHero eyebrow="Legal" lines={[page.title]} />
      <section className="on-light bg-ivory py-16 text-ink sm:py-28">
        <div className="container-x max-w-3xl">
          <p className="text-sm font-medium text-graphite">Last updated: {policyDetails.lastUpdated}</p>
          <p className="mt-4 text-base leading-relaxed sm:text-lg">{page.intro}</p>
          <div className="mt-12 space-y-10">
            {page.sections.map((s, i) => (
              <div key={s.h}>
                <h2 className="text-xl font-semibold sm:text-2xl">
                  <span className="mr-2 tabular-nums text-cobalt">{String(i + 1).padStart(2, "0")}</span>
                  {s.h}
                </h2>
                {(s.p || []).map((t, j) => (
                  <p key={j} className="mt-3 text-base leading-relaxed text-graphite sm:text-lg">{t}</p>
                ))}
                {s.list && (
                  <ul className="mt-3 space-y-2.5">
                    {s.list.map((t, j) => (
                      <li key={j} className="flex gap-3 text-base leading-relaxed text-graphite sm:text-lg">
                        <span className="mt-[0.7em] size-1.5 shrink-0 rounded-full bg-cobalt" aria-hidden="true" />
                        <span>{t}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {(s.after || []).map((t, j) => (
                  <p key={j} className="mt-3 text-base leading-relaxed text-graphite sm:text-lg">{t}</p>
                ))}
              </div>
            ))}
          </div>
          <div className="mt-14">
            <ContactCard />
          </div>
        </div>
      </section>
    </>
  );
}
