import { socials } from "./profile.js";

const projects = [
  {
    title: "BLANX",
    slug: "blanx",
    description: "Custom apparel shop with a generative art studio built in",
    industry: "Ecommerce",
    link: "https://blanx.vercel.app/",
    year: "2024",
    thumbnail: {
      src: "/project-assets/blanx/blanx-thumbnail.jpg",
      alt: "BLANX hero with a skater in a printed shirt and the line Fill in the Blanx",
    },
    sections: [
      {
        type: "media",
        src: "/project-assets/blanx/blanx-details-main.jpg",
        alt: "BLANX hero with a skater in a printed shirt and the line Fill in the Blanx",
        ratio: "1920 / 1080",
      },
      {
        type: "text",
        label: "The Challenge",
        paragraphs: [
          "Blanx was an idea of a platform which enables people to start their print on demand storefront powered by their in-house built in AI builders.",
          "I was hired to build the platform from a figma design. There were total of 28 pages spaning across user journeys for customers and the business operations team.",
          "The project required incredible attention to detail. Developing the beautiful gradients, text rich content pages and ensuring faithful design consitency across screens was crucial.",
        ],
        launch: true,
      },
      {
        type: "media",
        src: "/project-assets/blanx/blanx-project-overview.jpg",
        alt: "Generative art studio with text to image selected and four results to choose from",
        ratio: "1897 / 1080",
      },
      {
        type: "text",
        label: "Product Overview",
        heading: "Product Overview",
        paragraphs: [
          "A print on demand apparel business storefront that lets customers design their own designs using the fine-tuned AI builder.",
        ],
      },

      {
        type: "gallery",
        items: [
          {
            src: "/project-assets/blanx/blanx-gallery-builder.jpg",
            alt: "Blanx Club rewards on a phone, with a points gauge from Basic to Bronze",
            ratio: "square",
            caption: "Rewards and incentive mechanism for customer retention.",
          },
          {
            src: "/project-assets/blanx/blanx-gallery-responsive.jpg",
            alt: "Membership plans on a phone, from pay as you go to BLANX Premium",
            ratio: "tall",
            caption: "Responsive mobile experience across customer and admin workflows",
          },
          {
            src: "/project-assets/blanx/blanx-gallery-rewards.jpg",
            alt: "Blanx Club rewards on a phone, with a points gauge from Basic to Bronze",
            ratio: "tall",
            caption: "Membership incentive that translates to user rewards",
          },
          {
            src: "/project-assets/blanx/blanx-gallery-account.jpg",
            alt: "Blanx Club rewards on a phone, with a points gauge from Basic to Bronze",
            ratio: "square",
          },
        ],
      },
    ],
  },
  {
    title: "SEEDINOV",
    slug: "seedinov",
    description: "Studio site for custom software, AI products, and shipped case studies",
    industry: "Technology",
    link: "https://www.seedinov.com/",
    year: "2024",
    thumbnail: {
      src: "/project-assets/seedinov/seedinov-thumbnail.jpg",
      alt: "SeedInov hero, Innovation Cultivated, Seeds Grown, with a wireframe plant",
    },
    sections: [
      {
        type: "media",
        src: "/project-assets/seedinov/seedinov-details-main.jpg",
        alt: "SeedInov hero with a dark field, a wireframe seedling, and services across the navigation",
        ratio: "1920 / 1080",
      },
      {
        type: "text",
        label: "The Challenge",
        paragraphs: [
          "I was hired by the SeedInov team for their website refresh and creating new pages that showcase their AI powered services as they began expanding in that vertical.",
          "The challenge was to preserve the brand identity while making the new sections and pages look distinct.",
        ],
        launch: true,
      },
      {
        type: "media",
        src: "/project-assets/seedinov/seedinov-project-overview.jpg",
        alt: "Case study grid of software products from Podcut.Ai to EsperWise",
        ratio: "1897 / 1080",
      },
      {
        type: "text",
        label: "Project Overview",
        heading: "Project Overview",
        paragraphs: [
          "I mainly created new cards and sections for their already delivered products, AI services and refreshed their contact box.",
        ],
      },
        {
        type: "gallery",
        items: [
          {
            src: "/project-assets/seedinov/seedinov-gallery-projects.jpg",
            alt: "Past projects of seedinov where they helped startups and businesses with their tech needs.",
            ratio: "square",
            caption: "",
          },
          {
            src: "/project-assets/seedinov/seedinov-gallery-thermal.jpg",
            alt: "Thermal imaging analysis for one of seedinov's product demo.",
            ratio: "square",
            caption: "",
          },
          {
            src: "/project-assets/seedinov/seedinov-gallery-ai.jpg",
            alt: "AI service cards that seedinov offers",
            ratio: "square",
            caption: "",
          },
         
        ],
      },
    ],
  },
  {
    title: "THIS IS DIGITAL",
    slug: "this-is-digital",
    description: "Case study: A digital agency landing page recreation",
    industry: "Agency",
    link: "https://bilalmuhammad41.github.io/this-is-digital-replica/",
    year: "2022",
    thumbnail: {
      src: "/project-assets/this-is-digital/thisisdigital-thumbnail.jpg",
      alt: "This Is Digital landing page hero",
    },
    // Detail page layout. Add, remove or reorder entries to show/hide sections.
    // Section types:
    //   media   { src, alt, ratio?, fit?: "cover" | "contain", mark? }
    //   text    { label, heading?, paragraphs, launch? }
    //   gallery { items: [{ src, alt, caption, ratio?: "square" | "tall" | "wide", fit? }] }
    // Omit `sections` entirely to use the generic placeholder layout.
    sections: [
      {
        type: "media",
        src: "/project-assets/this-is-digital/this-is-digital-details-main.jpg",
        alt: "This Is Digital landing page hero",
        ratio: "1920 / 1080",
      },
         {
        type: "text",
        label: "Project Overview",
        heading: "Project Overview",
        paragraphs: [
          "this is digital is a digital performance solutions agency. When I was starting out in software development I found their page to be very clean and well-designed and wanted to give a shot at recreating it for learning and my introduction to web design.",
          "The landing page is designed by Made By Shape - a separate design studio. I think I did justice at recreating the design, the animations and interactions. I was a great learning experience.",
        ],
      },
      {
        type: "media",
        src: "/project-assets/this-is-digital/thisisdigital-project-overview.jpg",
        alt: "Collage of office photography beside the services introduction",
        ratio: "1913 / 942",
      },
      
      {
        type: "gallery",
        items: [
          {
            src: "/project-assets/this-is-digital/thisisdigital-gallery-mobile.jpg",
            alt: "Mobile hero with headline and call to action",
            ratio: "square",
            caption: "",
          },
          {
            src: "/project-assets/this-is-digital/thisisdigital-gallery-pages.jpg",
            alt: "Grid of partner brand logos on mobile",
            ratio: "square",  
            caption: "",
          },
          {
            src: "/project-assets/this-is-digital/thisisdigital-gallery-impact.jpg",
            alt: "Grid of partner brand logos on mobile",
            ratio: "square",  
            caption: "",
          },
        ],
      },
    ],
  },
  {
    title: "SMARTCHOICE",
    slug: "smartchoice",
    description: "Case study: Website for insurance comparison for car, bike, health and travel cover in Pakistan",
    industry: "Insurance",
    link: "https://smartchoice.pk/",
    year: "2024",
    thumbnail: {
      src: "/project-assets/smartchoice/smartchoice-thumbnail.jpg",
      alt: "Smartchoice hero, Insurance made simple for you, with car, bike, health, and travel",
    },
    sections: [
      {
        type: "media",
        src: "/project-assets/smartchoice/smartchoice-details-main.jpg",
        alt: "Smartchoice hero with category shortcuts for car, bike, health, and travel insurance",
        ratio: "1920 / 1080",
      },
      {
        type: "text",
        label: "Project Overview",
        heading: "Project Overview",
        paragraphs: [
          "Smartchoice is an online insurance marketplace and comparison platform. During my internship at Wenawa, I was tasked to recreate there website. Why? I have no clue - probably to test my skills.",
          "I was just starting out as a software dev and this challenge was a big one due to the number of pages and content that needed to be created. Luckily, I was not a noob and had experience in creating websites like these from my personal projects",
          "I created a pixel perfect replica. From font-family, to font sizes, layouts, colors, animations and interaction and responsiveness across screen sizes.",
          "I liked how it turned out and I ended up being hired :)"
        ],
        launch: true,
      },
      {
        type: "media",
        src: "/project-assets/smartchoice/smartchoice-project-overview.jpg",
        alt: "Bank promotions for health and travel insurance from Bank Alfalah, JS Bank, and Faysal Bank",
        ratio: "1913 / 942",
      },
      {
        type: "gallery",
        items: [
          {
            src: "/project-assets/smartchoice/smartchoice-gallery-1.jpg",
            alt: "Mobile hero with headline and call to action",
            ratio: "square",
            caption: "",
          },
          {
            src: "/project-assets/smartchoice/smartchoice-gallery-2.jpg",
            alt: "Grid of partner brand logos on mobile",
            ratio: "square",  
            caption: "",
          },
          {
            src: "/project-assets/smartchoice/smartchoice-gallery-3.jpg",
            alt: "Grid of partner brand logos on mobile",
            ratio: "tall",  
            caption: "",
          },
        ],
      },
    ],
  },
  {
    title: "LINKLATER",
    slug: "linklater",
    description: "A one-page way to ask a friend out, built around Richard Linklater",
    industry: "Consumer",
    link: "https://linklater.vercel.app/",
    year: "2024",
    thumbnail: {
      src: "/project-assets/linklater/linklater-thumbnail.jpg",
      alt: "Linklater wordmark with a portrait in the lettering and a row of photos to choose from",
    },
    sections: [
      {
        type: "media",
        src: "/project-assets/linklater/linklater-details-main.jpg",
        alt: "Linklater wordmark with a portrait in the lettering and the start of the photo picker",
        ratio: "1920 / 1080",
      },
      {
        type: "text",
        label: "The invitation",
        paragraphs: [
          "The whole product is a pun. Pick a photograph of Richard Linklater, name the kind of link you want, and send it to a friend.",
          "Pink, blue, and a face inside the wordmark. The page is one joke told in three steps.",
        ],
        launch: true,
      },
      {
        type: "media",
        src: "/project-assets/linklater/steps-desktop.png",
        alt: "Step two link choices and step three phone number, ending in a sent confirmation",
        ratio: "1900 / 959",
      },
      {
        type: "gallery",
        items: [
          {
            src: "/project-assets/linklater/hero-mobile.png",
            alt: "Linklater on a phone, with five portraits in a grid under step one",
            ratio: "tall",
            fit: "contain",
            caption: "On a phone the portraits drop into a grid under the wordmark.",
          },
          {
            src: "/project-assets/linklater/steps-mobile.png",
            alt: "Link choices and phone field stacked on a phone, with the send button",
            ratio: "tall",
            fit: "contain",
            caption: "The link choices and the phone field stack into one column.",
          },
        ],
      },
      {
        type: "text",
        label: "The message",
        heading: "The message",
        paragraphs: [
          "Sending lands in a text. The friend gets the portrait and two lines: someone wants to link for a drink, and a nudge to link back.",
        ],
      },
      {
        type: "media",
        src: "/project-assets/linklater/footer.png",
        alt: "Phone showing a delivered text with a Linklater portrait and a hangout message",
        ratio: "1899 / 962",
      },
    ],
  },
].filter((project) => !project.hidden);

const NavItems = [
  { title: "Work", link: "/projects" },
  { title: "Blog", link: "/blog" },
  { title: "Contact", link: "/contact" },
];

const MobileNavItems = [
  { title: "Home", link: "/" },
  { title: "Work", link: "/projects" },
  { title: "Blog", link: "/blog" },
  { title: "Contact", link: "/contact" },
  ...socials.map((item) => ({ title: item.name, link: item.link })),
];

const skills = [
  {
    tag: "React & Next.js",
    title: "Software Engineering",
    media: "/project-assets/blanx/ai-builder.png", // placeholder
    description:
      "Reliable product engineering in React and Next.js. Interfaces built to stay clear and maintainable after launch.",
  },
  {
    tag: "User Flows",
    title: "UI/UX Workflow Design",
    media: "/project-assets/this-is-digital/sub-hero-section.png", // placeholder
    description:
      "Design thinking applied to real workflows. He maps the steps a person takes, then designs the interface around that path.",
  },
  {
    tag: "Booking Systems",
    title: "Travel and Aviation",
    media: "/project-assets/this-is-digital/case-studies.png", // placeholder
    description:
      "Software for travel and aviation products, from the booking flow to the operational interface. Currently at Aeroglobe.",
  },
];

// Placeholder images — swap `media` for gif/video later.
const services = [
  {
    tag: "Full-Stack",
    title: "Software Engineering",
    description:
      "Scalable, maintainable front-end and full-stack systems, built to ship fast and stay clean as products grow.",
    color: "var(--bg-elevated)",
    media: "/project-assets/blanx/blanx-thumbnail.jpg",
  },
  
  {
    tag: "GSAP Animation",
    title: "Motion & Interaction",
    description:
      "GSAP-driven transitions and micro-interactions that give interfaces rhythm, feedback and personality.",
    color: "#ffd9e0",
    media: "/project-assets/this-is-digital/thisisdigital-thumbnail.jpg",
  },
  {
    tag: "Roadmapping",
    title: "Product Strategy",
    description:
      "Turning fuzzy goals into clear scope, priorities and flows, so the right thing gets built first.",
    color: "#d5f2dc",
    media: "/project-assets/seedinov/seedinov-thumbnail.jpg",
  },
];

export { projects, NavItems, MobileNavItems, skills, socials, services };
