const blogPosts = [
  {
    slug: "building-emotional-sites",
    image: "/project-assets/this-is-digital/thumbnail.png", // placeholder
    readTime: "5 min read",
    title: "How to Cook an Emotional Site",
    category: "Web Development",
    tag: "Design Course",
    date: "10/21/2024",
    excerpt:
      "Exploring the ingredients that make a website feel alive — motion, typography, and pacing.",
    sections: [
      {
        heading: "Start with the feeling",
        paragraphs: [
          "Before opening a design tool, decide what a visitor should feel in the first few seconds. Every later choice, from type to timing, serves that single sentence.",
          "Write it down and keep it visible. It is the quickest way to say no to ideas that look good but do not belong.",
        ],
      },
      {
        heading: "Let motion carry the pacing",
        paragraphs: [
          "Motion is rhythm. Quick moves signal energy, slow eases signal confidence, and a pause gives the eye somewhere to rest.",
          "Reuse a small set of durations and curves across the site so the page feels like one voice instead of many effects.",
        ],
      },
      {
        heading: "Make typography do the heavy lifting",
        paragraphs: [
          "Large, confident type can replace decoration. Contrast in size and weight creates hierarchy without extra boxes or icons.",
        ],
      },
    ],
  },
  {
    slug: "ui-ux-frontend",
    image: "/project-assets/blanx/orders.png", // placeholder
    readTime: "5 min read",
    title: "How to Make UI/UX Website for your Business",
    category: "Frontend development",
    tag: "Design Course",
    date: "10/23/2024",
    excerpt:
      "A practical walkthrough of turning design systems into polished, performant interfaces.",
    sections: [
      {
        heading: "Turn the design system into tokens",
        paragraphs: [
          "Colours, spacing and type scales belong in variables. When the design changes, one edit should update the whole interface.",
        ],
      },
      {
        heading: "Build components, not pages",
        paragraphs: [
          "Small, focused components keep the code readable and the interface consistent. Start with the smallest reusable piece and compose upward.",
        ],
      },
      {
        heading: "Polish the details",
        paragraphs: [
          "States, focus rings and loading behaviour are what make an interface feel finished. Budget time for them from the start.",
        ],
      },
    ],
  },
  {
    slug: "custom-cursor-effects",
    image: "/project-assets/seedinov/hero.jpg", // placeholder
    readTime: "5 min read",
    title: "Custom Cursor Follower",
    category: "Dev Source",
    tag: "Dev Source",
    date: "4/11/2022",
    excerpt:
      "Building a magnetic cursor with smooth interpolation and hover states.",
    sections: [
      {
        heading: "Smooth the movement",
        paragraphs: [
          "A follower that eases toward the pointer feels alive. Interpolate position each frame instead of snapping to it.",
        ],
      },
      {
        heading: "Give hover states meaning",
        paragraphs: [
          "Change the cursor when it meets something interactive. A label or a shape change tells people what will happen before they click.",
        ],
      },
      {
        heading: "Respect accessibility",
        paragraphs: [
          "Keep the native cursor available for touch and reduced-motion users, and never hide information behind the follower alone.",
        ],
      },
    ],
  },
];

const interestOptions = [
  "Software Engineering",
  "UI/UX Workflow Design",
  "Travel & Aviation Software",
  "Branding",
  "Motion Design",
  "Other",
];

export { blogPosts, interestOptions };
