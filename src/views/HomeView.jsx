"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import HeroAvatar from "@/components/HeroAvatar/HeroAvatar";
import Chip from "@/components/Chip/Chip";
import JsonLd from "@/components/JsonLd/JsonLd";
import PageTitle from "@/components/PageTransition/PageTitle";
import Typography from "@/components/Typography/Typography";
import Footer from "@/components/Footer/Footer";
import TransitionLink from "@/components/PageTransition/TransitionLink";
import { projects, services } from "@/constants";
// import { blogPosts } from "@/constants/blog"; // used by the hidden Case Studies section
import { profile } from "@/constants/profile";
import { withBasePath } from "@/lib/basePath";
import { homeJsonLd } from "@/lib/seo";
import {
  animateChip,
  animateLines,
  prepareChip,
  revealOnScroll,
} from "@/components/PageTransition/transitions";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import "@/sections/Home/Home.css";
import "./views.css";

const introHighlightSources = [
  "/project-assets/blanx/blanx-details-main.jpg",
  "/project-assets/linklater/linklater-details-main.jpg",
  "/project-assets/smartchoice/smartchoice-details-main.jpg",
  "/project-assets/seedinov/seedinov-details-main.jpg",
  "/project-assets/this-is-digital/this-is-digital-details-main.jpg",
];

const introHighlights = introHighlightSources.slice(0, 8).map((src) => ({
  src: withBasePath(src),
}));

const workCursorArrow =
  '<svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M9 7h8v8"/></svg>';

export default function HomeView() {
  const introSectionRef = useRef(null);
  const circleRef = useRef(null);
  const heroPillRef = useRef(null);
  const servicesRef = useRef(null);

  useEffect(() => {
    const section = introSectionRef.current;
    const circle = circleRef.current;
    if (!section || !circle) return;

    const readSquareSize = () => {
      const height = circle.style.height;
      const width = circle.style.width;
      circle.style.height = "";
      circle.style.width = "";
      const size = circle.getBoundingClientRect().height;
      circle.style.height = height;
      circle.style.width = width;
      return size;
    };

    const getPillMaxWidth = () => {
      const viewportMax = window.innerWidth * 0.8;
      const container = section.querySelector(".home-intro-content");
      const containerWidth = container?.getBoundingClientRect().width ?? viewportMax;

      return Math.min(viewportMax, containerWidth);
    };

    const getPillWidth = () => Math.max(readSquareSize(), getPillMaxWidth());

    const getCenterShift = () => {
      const width = getPillWidth();
      const parent = circle.parentElement;
      if (!parent) return 0;

      const parentRect = parent.getBoundingClientRect();
      const parentStyle = getComputedStyle(parent);
      const paddingLeft = parseFloat(parentStyle.paddingLeft) || 0;
      const paddingRight = parseFloat(parentStyle.paddingRight) || 0;
      const contentWidth = parentRect.width - paddingLeft - paddingRight;
      const marginRight = parseFloat(getComputedStyle(circle).marginRight) || 0;
      const layoutLeft = parentRect.left + paddingLeft + contentWidth - marginRight - width;

      return window.innerWidth / 2 - (layoutLeft + width / 2);
    };

    const ctx = gsap.context(() => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      [circle, heroPillRef.current].filter(Boolean).forEach((container) => {
        const slides = gsap.utils.toArray(".home-intro-slide", container);
        if (slides[0]) gsap.set(slides[0], { autoAlpha: 1, zIndex: 1 });
        if (reduce || slides.length < 2) return;

        const hold = 1.7;
        const fade = 0.65;
        const loop = slides.length * hold;
        const slideshow = gsap.timeline({ repeat: -1 });

        slides.forEach((slide, index) => {
          const at = index * hold;

          if (index === 0) {
            slideshow.set(slide, { autoAlpha: 1, zIndex: 1 }, 0);
          } else {
            slideshow.set(slide, { zIndex: index + 1 }, at);
            slideshow.fromTo(
              slide,
              { autoAlpha: 0 },
              { autoAlpha: 1, duration: fade, ease: "sine.out" },
              at,
            );
          }

          slideshow.set(slide, { autoAlpha: 0 }, index === slides.length - 1 ? loop : at + hold + fade);
        });

        slideshow.set(slides[0], { zIndex: slides.length + 1 }, loop - fade);
        slideshow.fromTo(
          slides[0],
          { autoAlpha: 0 },
          { autoAlpha: 1, duration: fade, ease: "sine.out", immediateRender: false },
          loop - fade,
        );
      });

      if (reduce) return;

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 70%",
          end: "top 28%",
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      timeline.fromTo(
        circle,
        { width: readSquareSize },
        {
          width: getPillWidth,
          ease: "none",
          duration: 1,
        },
        0,
      );

      timeline.fromTo(
        circle,
        { x: 0 },
        { x: getCenterShift, ease: "none", duration: 0.5 },
        0.5,
      );
    });

    // ScrollTrigger already refreshes on resize, and `invalidateOnRefresh` re-measures.
    return () => ctx.revert();
  }, []);
  const featured = projects.slice(0, 3);

  useEffect(() => {
    const root = servicesRef.current;
    if (!root) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context((self) => {
      gsap.utils.toArray(".home-service", root).forEach((panel) => {
        const copy = panel.querySelector(".home-service-copy");
        const chips = gsap.utils.toArray(".home-service-chips .chip", panel);
        const media = panel.querySelector(".home-service-media");

        if (reduce) {
          chips.forEach((chip) => {
            gsap.set(chip, { opacity: 1 });
          });
          return;
        }

        chips.forEach(prepareChip);

        // Split on arrival, so lines match the layout at that moment.
        ScrollTrigger.create({
          trigger: copy,
          start: "top 85%",
          once: true,
          onEnter: () =>
            self.add(() => {
              const lines = gsap.utils.toArray(".home-service-lines", copy);
              animateLines(lines, gsap.timeline());
            }),
        });

        revealOnScroll(
          copy,
          (timeline) => {
            animateChip(copy, timeline, 0.3);
            // Circle reveal: scales up from the centre.
            timeline.fromTo(
              media,
              { scale: 0, transformOrigin: "50% 50%" },
              { scale: 1, duration: 1.6, ease: "expo.out" },
              0,
            );
            // Image counter-moves for a kinetic, settling feel.
            timeline.fromTo(
              media.querySelector("img"),
              { scale: 1.5, transformOrigin: "50% 50%" },
              { scale: 1, duration: 1.8, ease: "expo.out" },
              0.05,
            );
          },
          "top 85%",
        );
      });

      if (reduce) return;

      // Very subtle parallax: image drifts inside its overflow-hidden square.
      gsap.utils.toArray(".home-service", root).forEach((panel) => {
        gsap.fromTo(
          panel.querySelector(".home-service-media img"),
          { yPercent: -4 },
          {
            yPercent: 4,
            ease: "none",
            scrollTrigger: { trigger: panel, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <div className="view-page">
      <JsonLd data={homeJsonLd()} />
      <section className="home section-container">
        <div className="home-hero">
          <div className="home-hero-meta">
            <p className="home-hero-kicker">
              <span className="home-hero-dot" aria-hidden="true" />
              <span className="page-enter-lines">
                {profile.name} — {profile.jobTitle}
              </span>
            </p>
            <p className="home-hero-kicker page-enter-lines">Portfolio — 2027</p>
          </div>

          <div className="home-hero-main">
            <div ref={heroPillRef} className="home-hero-mobile-pill page-enter-pill" aria-hidden="true">
              {introHighlights.map((image) => (
                <span key={image.src} className="home-intro-slide">
                  <Image
                    src={image.src}
                    alt=""
                    width={1200}
                    height={1200}
                    loading="eager"
                    draggable={false}
                  />
                </span>
              ))}
            </div>
            <Typography variant="display-xl" weight="bold" as="div" className="home-headline-wrap">
              <div className="home-headline-line">
                <PageTitle title="I build" className="home-headline" />
                <HeroAvatar />
              </div>
              <div className="home-headline-line">
                <PageTitle title="products with taste" className="home-headline" />
              </div>
            </Typography>

            <div className="home-hero-footer">
              <Typography
                variant="body-large"
                as="p"
                className="home-hero-summary page-enter-fade"
              >
                I do the thinking so your users don&apos;t have to.
              </Typography>

            </div>
          </div>
        </div>
      </section>

      <section ref={introSectionRef} className="home-intro-section">
        <div className="section-container home-intro-content">
          <div ref={circleRef} className="home-intro-circle" aria-hidden="true">
            {introHighlights.map((image) => (
              <span key={image.src} className="home-intro-slide">
                <Image
                  src={image.src}
                  alt=""
                  width={1200}
                  height={1200}
                  loading="eager"
                  draggable={false}
                />
              </span>
            ))}
          </div>
          <div className="overflow-hidden home-intro-text-wrap">
           
            <Typography
              variant="display-medium"
              weight="small"
              as="p"
              className="home-intro-statement page-enter-fade"
            >
              An engineer who speaks fluent design.
            </Typography>
            <Typography
              variant="display-medium"
              weight="small"
              as="p"
              className="home-intro-statement page-enter-fade"
            >
              I create delightful websites, digital experiences and web apps. 
            </Typography>

          </div>
        </div>
      </section>

      {/* Projects section — temporarily disabled
      <section className="home-work page-enter-fade">
        <div className="section-container">
        <p className="section-label">Latest work</p>
        <div className="home-work-list">
          {featured.map((project) => {
            const focus = project.sections?.find((section) => section.type === "text");

            return (
              <TransitionLink
                key={project.slug}
                href={`/projects/${project.slug}`}
                className="home-work-card"
                data-cursor="-view"
                data-cursor-text={workCursorArrow}
              >
                <span className="home-work-media">
                  {project.thumbnail?.src ? (
                    <Image
                      src={withBasePath(project.thumbnail.src)}
                      alt={project.thumbnail.alt ?? ""}
                      width={1200}
                      height={900}
                      draggable={false}
                    />
                  ) : null}
                </span>
                <span className="home-work-copy">
                  <span className="home-work-title">{project.title}</span>
                  <span className="home-work-summary">
                    {focus?.paragraphs?.[0] ?? project.description}
                  </span>
                  <span className="home-work-meta">
                    <span>
                      <span className="home-work-meta-label">Year</span>
                      <span className="home-work-meta-value">{project.year}</span>
                    </span>
                    {project.industry ? (
                      <span>
                        <span className="home-work-meta-label">Industry</span>
                        <span className="home-work-meta-value">{project.industry}</span>
                      </span>
                    ) : null}
                  </span>
                </span>
              </TransitionLink>
            );
          })}
        </div>

        <TransitionLink href="/projects" className="link-arrow">
          View all projects
        </TransitionLink>
        </div>
      </section>
      */}

      <section ref={servicesRef} className="home-services">
        {services.map((service, index) => (
          <article
            key={service.title}
            className={`home-service${index % 2 ? " reverse" : ""}`}
            style={{ backgroundColor: service.color }}
            data-scroll-reveal
          >
            <div className="section-container home-service-inner">
              <div className="home-service-copy">
                <Typography
                  variant="display-xl"
                  weight="bold"
                  as="h2"
                  className="home-service-title home-service-lines"
                >
                  {service.title}
                </Typography>
                <Typography
                  variant="title-large"
                  as="p"
                  className="home-service-desc home-service-lines"
                >
                  {service.description}
                </Typography>
                <ul className="home-service-chips">
                  {service.tags.map((tag) => (
                    <li key={tag}>
                      <Chip variant="label-large" className="page-enter-chip">
                        {tag}
                      </Chip>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="home-service-media">
                <Image
                  src={withBasePath(service.media)}
                  alt=""
                  width={800}
                  height={800}
                  draggable={false}
                />
              </div>
            </div>
          </article>
        ))}
      </section>

      {/* Case Studies section hidden for now
      <section className="home-blog">
        <div className="section-container">
          <h2 className="section-heading">Case Studies</h2>
        </div>
        <div className="section-container home-blog-list">
          {blogPosts.slice(0, 3).map((post) => (
            <TransitionLink
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="home-blog-card"
              data-cursor="-view"
              data-cursor-text={workCursorArrow}
            >
              <span className="home-blog-media">
                <Image
                  src={withBasePath(post.image)}
                  alt=""
                  width={800}
                  height={600}
                  draggable={false}
                />
              </span>
              <span className="home-blog-meta">
                {post.category} <i aria-hidden="true" /> {post.readTime}
              </span>
              <span className="home-blog-title">{post.title}</span>
            </TransitionLink>
          ))}
        </div>
      </section>
      */}

      <Footer />
    </div>
  );
}
