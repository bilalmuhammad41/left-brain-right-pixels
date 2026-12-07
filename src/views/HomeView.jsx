"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Chip from "@/components/Chip/Chip";
import JsonLd from "@/components/JsonLd/JsonLd";
import PageTitle from "@/components/PageTransition/PageTitle";
import TypeText from "@/components/TypeText/TypeText";
import Typography from "@/components/Typography/Typography";
import Footer from "@/components/Footer/Footer";
import TransitionLink from "@/components/PageTransition/TransitionLink";
import { projects, services } from "@/constants";
import { blogPosts } from "@/constants/blog";
import { profile } from "@/constants/profile";
import { withBasePath } from "@/lib/basePath";
import { homeJsonLd } from "@/lib/seo";
import {
  animateChip,
  animateTitleStagger,
  prepareChip,
  revealOnScroll,
} from "@/components/PageTransition/transitions";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import "@/sections/Home/Home.css";
import "./views.css";

const PILL_IMAGE_INTERVAL_MS = 700;

const pillImages = JSON.parse(process.env.NEXT_PUBLIC_PROFILE_PICTURES ?? "[]").map((name) =>
  withBasePath(`/project-assets/profile-pictures/${encodeURIComponent(name)}`),
);

const introHighlightSources = [
  "/project-assets/blanx/ai-builder.png",
  "/project-assets/blanx/signin.png",
  "/project-assets/blanx/orders.png",
  "/project-assets/seedinov/hero.jpg",
  "/project-assets/this-is-digital/case-studies.png",
  "/project-assets/this-is-digital/sub-hero-section.png",
  "/project-assets/this-is-digital/thumbnail.png",
];

const introHighlights = introHighlightSources.slice(0, 8).map((src) => ({
  src: withBasePath(src),
}));

const workCursorArrow =
  '<svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M9 7h8v8"/></svg>';

export default function HomeView() {
  const introSectionRef = useRef(null);
  const circleRef = useRef(null);
  const servicesRef = useRef(null);
  const [pillIndex, setPillIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(
      () => setPillIndex((i) => (i + 1) % pillImages.length),
      PILL_IMAGE_INTERVAL_MS,
    );
    return () => clearInterval(id);
  }, []);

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
      const slides = gsap.utils.toArray(".home-intro-slide", circle);
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (slides[0]) gsap.set(slides[0], { autoAlpha: 1, zIndex: 1 });

      if (!reduce && slides.length > 1) {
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
      }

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
    }, introSectionRef);

    const handleResize = () => ScrollTrigger.refresh();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      ctx.revert();
    };
  }, []);
  const featured = projects.slice(0, 3);

  useEffect(() => {
    const root = servicesRef.current;
    if (!root) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      gsap.utils.toArray(".home-service", root).forEach((panel) => {
        const copy = panel.querySelector(".home-service-copy");
        const title = panel.querySelector(".home-service-title");
        const desc = panel.querySelector(".home-service-desc");
        const chip = panel.querySelector(".home-service-copy .chip");
        const media = panel.querySelector(".home-service-media");

        // Letters are hidden by `.page-view .page-title-letter`; reveal them without motion.
        if (reduce) {
          gsap.set(copy.querySelectorAll(".page-title-letter"), { y: "0%" });
          gsap.set(chip, { opacity: 1 });
          gsap.set(chip.querySelector(".chip-label"), { opacity: 1 });
          return;
        }

        prepareChip(chip);

        revealOnScroll(
          copy,
          (timeline) => {
            animateChip(copy, timeline, 0);
            animateTitleStagger(title, timeline, 0);
            animateTitleStagger(desc, timeline, 0.12);
            timeline.fromTo(
              media,
              { scale: 0 },
              { scale: 1, duration: 1.15, ease: "power3.out" },
              0,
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
            <TypeText text={`${profile.name} — ${profile.jobTitle}`} className="home-hero-kicker">
              <span className="home-hero-dot" aria-hidden="true" />
            </TypeText>
            <TypeText text="Portfolio — 2026" className="home-hero-kicker" />
          </div>

          <div className="home-hero-main">
            <Typography variant="display-xl" weight="bold" as="div" className="home-headline-wrap">
              <div className="home-headline-line">
                <PageTitle title="I build" className="home-headline" />
                <span className="home-hero-pill page-enter-pill">
                  {pillImages.map((src, i) => (
                    <Image
                      key={src}
                      src={src}
                      alt=""
                      width={600}
                      height={300}
                      priority={i === 0}
                      className={`home-hero-pill-image home-hero-pill-image--portrait${
                        i === pillIndex ? " active" : ""
                      }`}
                    />
                  ))}
                </span>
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
                Creating delightful user experiences that look good and feel effortless to use.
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
                <Image src={image.src} alt="" width={1200} height={1200} draggable={false} />
              </span>
            ))}
          </div>
          <div className="overflow-hidden home-intro-text-wrap">
            <Typography
              variant="label-large"
              as="h2"
              className="home-intro-heading page-enter-fade"
            >
              Who Am I?
            </Typography>
            <Typography
              variant="display-medium"
              weight="medium"
              as="p"
              className="home-intro-statement page-enter-fade"
            >
              As an engineer who speaks fluent design, I create interfaces that feel alive and purpose built.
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
                <Chip className="page-enter-chip">{service.tag}</Chip>
                <PageTitle title={service.title} as="h2" className="home-service-title" />
                <PageTitle
                  as="p"
                  title={service.description}
                  variant="body-large"
                  weight="regular"
                  className="home-service-desc"
                />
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

      <Footer />
    </div>
  );
}
