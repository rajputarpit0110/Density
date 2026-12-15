import { Globe, Clapperboard, Smartphone, PhoneCall, Bot, Layers } from "lucide-react";

/**
 * Service catalogue. `visual` maps to an illustration in
 * src/components/visuals/ServiceVisual.jsx.
 */
export const services = [
  {
    id: "web",
    index: "01",
    icon: Globe,
    visual: "browser",
    title: "Website Development",
    shortTitle: "Web Development",
    eyebrow: "Websites & Web Apps",
    summary:
      "Fast, beautiful websites and web apps engineered to make a strong first impression — and turn visitors into customers.",
    headline: "Websites that look premium and work hard for your business.",
    description:
      "Your website is often the first conversation you have with a customer. We design and build responsive, high-performance websites — from a freelancer's portfolio to a full online store or a custom web application — with clean code, clear messaging and a structure built to convert.",
    deliverables: [
      "Portfolio websites for freelancers",
      "Business & corporate websites",
      "Landing pages for startups",
      "E-commerce websites",
      "Personal branding websites",
      "Custom web applications",
      "Website redesign & optimization",
    ],
    audience: ["Freelancers & creators", "Startups", "Small & growing businesses", "Personal brands", "Agencies needing a dev partner"],
  },
  {
    id: "video",
    index: "02",
    icon: Clapperboard,
    visual: "video",
    title: "Video Editing & Creative Production",
    shortTitle: "Video & Creative",
    eyebrow: "Video & Motion",
    summary:
      "Scroll-stopping edits, Reels, Shorts and motion graphics that help your story land — and keep people watching.",
    headline: "Content that stops the scroll and tells your story well.",
    description:
      "Great content is made in the edit. We shape raw footage into polished, platform-ready videos — pacing, captions, sound, colour and motion graphics included — so creators and brands can publish consistently without compromising on quality.",
    deliverables: [
      "Professional video editing",
      "YouTube video editing",
      "Instagram Reels & YouTube Shorts",
      "Promotional & advertising videos",
      "Motion graphics & visual effects",
      "Social media content production",
      "Personal brand content",
    ],
    audience: ["YouTubers & creators", "Coaches & personal brands", "Brands & marketing teams", "Businesses launching products"],
  },
  {
    id: "mobile",
    index: "03",
    icon: Smartphone,
    visual: "phone",
    title: "Mobile Application Development",
    shortTitle: "Mobile Apps",
    eyebrow: "iOS & Android",
    summary:
      "Intuitive Android, iOS and cross-platform apps — designed around your users and built to grow with your business.",
    headline: "Apps people enjoy opening — on every device.",
    description:
      "From idea to app store, we design and develop mobile applications that feel smooth, look sharp and solve a real problem. Whether you need a focused MVP or a feature-rich business app, we plan the right architecture and build it to scale.",
    deliverables: [
      "Android application development",
      "iOS application development",
      "Cross-platform mobile apps",
      "Business & startup applications",
      "Custom application development",
      "UI/UX design for mobile apps",
    ],
    audience: ["Startups building an MVP", "Businesses going mobile-first", "Service providers & bookings", "Founders with a product idea"],
  },
  {
    id: "voice",
    index: "04",
    icon: PhoneCall,
    visual: "voice",
    title: "AI Calling Agents & Voice Automation",
    shortTitle: "AI Calling Agents",
    eyebrow: "Voice AI",
    summary:
      "Natural-sounding AI voice agents that answer, qualify, follow up and book — around the clock.",
    headline: "Never miss a call. Never miss a lead.",
    description:
      "AI calling agents handle inbound and outbound phone conversations in a natural voice — answering questions, qualifying leads, following up and scheduling appointments. We design the conversation, connect it to your tools and tune it to sound like your brand.",
    deliverables: [
      "AI-powered inbound calling agents",
      "AI outbound calling agents",
      "Automated customer support calls",
      "Lead qualification & follow-up calls",
      "Appointment scheduling agents",
      "Sales & customer interaction automation",
    ],
    audience: ["Clinics, salons & service businesses", "Real estate & sales teams", "Customer support teams", "Businesses with high call volume"],
  },
  {
    id: "agents",
    index: "05",
    icon: Bot,
    visual: "agent",
    title: "AI Agents & Intelligent Automation",
    shortTitle: "AI Agents & Automation",
    eyebrow: "Agents & Workflows",
    summary:
      "Custom AI agents, chatbots and automated workflows that take repetitive work off your plate and respond to customers instantly.",
    headline: "Put intelligent agents to work inside your business.",
    description:
      "We build AI agents that understand your business — answering customers on your website, qualifying leads, assisting your team and running multi-step workflows across the tools you already use. Practical automation that saves time and scales with you.",
    deliverables: [
      "AI chatbots",
      "Website customer support agents",
      "AI-powered virtual assistants",
      "Business workflow automation",
      "Lead generation & qualification agents",
      "AI-powered CRM workflows",
      "Custom AI agent development",
      "Third-party API & AI integrations",
    ],
    audience: ["Growing businesses", "E-commerce & D2C brands", "Support & sales teams", "Operations-heavy companies"],
  },
  {
    id: "digital",
    index: "06",
    icon: Layers,
    visual: "digital",
    title: "Custom Digital Solutions",
    shortTitle: "Digital Solutions",
    eyebrow: "Design, Brand & Software",
    summary:
      "UI/UX, brand identity, marketing, custom software and technical consulting — whatever your next step needs.",
    headline: "Everything else your digital journey needs.",
    description:
      "Not every challenge fits a single box. From product design and brand identity to custom software, marketing and technical advice, we put together the right mix of skills to solve the problem in front of you.",
    deliverables: [
      "UI/UX design",
      "Graphic & brand identity design",
      "Digital marketing solutions",
      "Business automation",
      "Custom software solutions",
      "Technical consulting",
      "Other customized digital services",
    ],
    audience: ["New brands & startups", "Teams needing design support", "Businesses modernising operations", "Anyone with a unique requirement"],
  },
];

export const getService = (id) => services.find((s) => s.id === id);
