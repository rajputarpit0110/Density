/* Pricing shown on the Services page (and in its prerendered HTML).
   The internship fee itself comes from the admin panel. */
export const pricing = [
  {
    title: "Client projects: websites, apps, video & AI",
    price: "Custom quote",
    unit: "Priced on scope · free consultation",
    points: [
      "Free first consultation to understand your goals",
      "Written quote with the full price before any work starts",
      "No hidden charges: anything extra is agreed with you first",
    ],
    cta: "Get a quote",
    to: "/contact",
  },
  {
    title: "Internship programme",
    internship: true,
    unit: "One-time fee · paid online via Razorpay",
    points: [
      "Internship guide for your chosen domain",
      "Digital learning material to prepare and build skills",
      "Internship certificate after completing your internship",
      "Full refund if your application is not selected",
    ],
    cta: "See internships",
    to: "/careers",
  },
];
