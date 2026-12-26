/** Canonical origin for the deployed portfolio. Discovery URLs always use this. */
export const SITE_URL = "https://muhammadbilal.dev";

/** Public inbox. The contact form delivers here. */
export const CONTACT_EMAIL = "hello@muhammadbilal.dev";

/** Date the public profile copy was last updated. */
export const PROFILE_UPDATED = "2026-12-26";

export const socials = [
  { name: "Behance", link: "https://www.behance.net/bilalmohammad41" },
  { name: "Dribbble", link: "https://dribbble.com/bilalmohammad41" },
  { name: "LinkedIn", link: "https://www.linkedin.com/in/bilalmohammad41/" },
  { name: "Fiverr", link: "https://www.fiverr.com/users/mbilal41/" },
  { name: "GitHub", link: "https://github.com/bilalmuhammad41" },
];

export const profile = {
  name: "Muhammad Bilal",
  alternateName: "M Bilal",
  jobTitle: "Software Engineer",
  tagline: "An engineer who speaks fluent design",
  location: "Pakistan",
  worksFor: {
    name: "Aeroglobe",
    url: "https://aeroglobe.io/",
  },
  knowsAbout: [
    "Software engineering",
    "Design thinking",
    "UI/UX workflow design",
    "Travel software",
    "Aviation software",
    "Interface design",
    "Motion and interaction design",
    "Product strategy",
  ],
  summary:
    "Muhammad Bilal is a software engineer with a design practice, based in Pakistan. He builds reliable product interfaces and designs the workflows behind them. His domain is travel and aviation software, and he currently works at Aeroglobe.",
};

/** Not rendered. Written into `llm/index.md` for AI tools. */
export const faqs = [
  {
    question: "Who is Muhammad Bilal?",
    answer:
      "I'm Muhammad Bilal, a software engineer with a design practice, based in Pakistan. I design and build product interfaces, and I treat design thinking as part of the engineering work rather than a separate step.",
  },
  {
    question: "What services do you offer?",
    answer:
      "I offer three services. Software engineering: building from first principles, with product thinking and design taste. Motion and interaction: purposeful, native-feeling motion built into your design system. Product strategy: helping established and emerging brands design product experiences that feel intentional, intuitive and true to who they are.",
  },
  {
    question: "Do you build travel and aviation software?",
    answer:
      "Yes. I work on travel and aviation software, currently at Aeroglobe. That work covers product interfaces and operational workflows, not only marketing sites.",
  },
  {
    question: "What is it like to work with you?",
    answer:
      "I stay with the work from the workflow through to the implementation. I can make interface decisions, not only assemble a layout, and I care that the product keeps working after launch.",
  },
  {
    question: "How can I hire you?",
    answer:
      "Send me a note through the contact page with your product, the workflow and your timeline.",
  },
];

export const sitePages = {
  home: {
    path: "/",
    markdown: "llm/index.md",
    title: "Muhammad Bilal — Software Engineer",
    absoluteTitle: true,
    ogTitle: "Muhammad Bilal",
    description:
      "Muhammad Bilal is a software engineer in Pakistan offering software engineering, motion design and product strategy, with a focus on travel and aviation.",
    changeFrequency: "monthly",
    priority: 1,
  },
  services: {
    path: "/services",
    markdown: "llm/services.md",
    title: "Services",
    description:
      "Software engineering, motion and interaction, and product strategy for product teams.",
    changeFrequency: "monthly",
    priority: 0.9,
  },
  projects: {
    path: "/projects",
    markdown: "llm/projects.md",
    title: "Work",
    description:
      "A curated collection of projects across  web design, development, and product design.",
    changeFrequency: "monthly",
    priority: 0.8,
  },
  blog: {
    path: "/blog",
    markdown: "llm/blog.md",
    title: "Blogs",
    description:
      "Blogs studies on motion, interface design and frontend engineering.",
    changeFrequency: "monthly",
    priority: 0.5,
  },
  contact: {
    path: "/contact",
    markdown: "llm/contact.md",
    title: "Contact",
    description:
      "Reach out to me!",
    changeFrequency: "yearly",
    priority: 0.7,
  },
};

export const servicesIntro =
  "I am a software engineer with a design practice: design thinking up front, then a reliable interface in code.";

export const projectsIntro =
  "A curated collection of projects across  web design, development, and product design.";

export const blogIntro =
  "Blogs on interface motion, interface design and frontend engineering.";

/** Absolute URL for an HTML route. Always includes a trailing slash. */
export function absoluteUrl(path = "/") {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (normalized === "/") return `${SITE_URL}/`;
  const withSlash = normalized.endsWith("/") ? normalized : `${normalized}/`;
  return `${SITE_URL}${withSlash}`;
}

/** Absolute URL for a markdown twin, with no trailing slash. */
export function markdownUrl(file) {
  const clean = String(file).replace(/^\//, "");
  return `${SITE_URL}/${clean}`;
}
