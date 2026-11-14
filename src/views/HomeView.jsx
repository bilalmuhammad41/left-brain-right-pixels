"use client";

import { useEffect, useRef } from "react";
import { profile_picture } from "@/assets";
import JsonLd from "@/components/JsonLd/JsonLd";
import PageTitle from "@/components/PageTransition/PageTitle";
import Footer from "@/components/Footer/Footer";
import TransitionLink from "@/components/PageTransition/TransitionLink";
import { projects } from "@/constants";
import { profile } from "@/constants/profile";
import { withBasePath } from "@/lib/basePath";
import { homeJsonLd } from "@/lib/seo";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import "@/sections/Home/Home.css";
import "./views.css";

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

export default function HomeView() {
  const introSectionRef = useRef(null);
  const circleRef = useRef(null);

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

    const getFrameSize = () => {
      const square = readSquareSize();
      const width = Math.min(getPillMaxWidth(), square * (16 / 9));
      return { width, height: width * (9 / 16) };
    };

    const getCenterShift = () => {
      const frame = getFrameSize();
      const parent = circle.parentElement;
      if (!parent) return 0;

      const parentRect = parent.getBoundingClientRect();
      const parentStyle = getComputedStyle(parent);
      const paddingLeft = parseFloat(parentStyle.paddingLeft) || 0;
      const paddingRight = parseFloat(parentStyle.paddingRight) || 0;
      const contentWidth = parentRect.width - paddingLeft - paddingRight;
      const marginRight = parseFloat(getComputedStyle(circle).marginRight) || 0;
      const layoutLeft = parentRect.left + paddingLeft + contentWidth - marginRight - frame.width;

      return window.innerWidth / 2 - (layoutLeft + frame.width / 2);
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
        { width: readSquareSize, height: readSquareSize },
        {
          width: () => getFrameSize().width,
          height: () => getFrameSize().height,
          ease: "none",
          duration: 1,
        },
        0,
      );

      timeline.fromTo(
        circle,
        { borderRadius: () => `${readSquareSize() / 2}px` },
        { borderRadius: "0.5rem", ease: "none", duration: 0.5 },
        0.5,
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

  return (
    <div className="view-page">
      <JsonLd data={homeJsonLd()} />
      <section className="home section-container">
        <div className="home-hero">
          <div className="home-hero-meta page-enter-fade">
            <p className="home-hero-kicker">
              <span className="home-hero-dot" aria-hidden="true" />
              {profile.name} — {profile.jobTitle}
            </p>
            <p className="home-hero-kicker">Portfolio — 2026</p>
          </div>

          <div className="home-hero-main">
            <div className="home-headline-wrap">
              <div className="home-headline-line">
                <PageTitle title="I build" className="home-headline" />
                <span className="home-hero-pill page-enter-fade">
                  <img
                    src={profile_picture}
                    alt=""
                    className="home-hero-pill-image home-hero-pill-image--portrait"
                  />
                </span>
              </div>
              <div className="home-headline-line">
                <PageTitle title="products with taste" className="home-headline" />
                
              </div>
            </div>

            <div className="home-hero-footer">
              <p className="home-hero-summary page-enter-fade">
               I build interfaces that look good and feel effortless to use. <br/>I do the thinking so your users don&apos;t have to.
                
              </p>
              
            </div>
          </div>
        </div>
      </section>

      <section ref={introSectionRef} className="home-intro-section">
        <div className="section-container home-intro-content">
          <div ref={circleRef} className="home-intro-circle" aria-hidden="true">
            {introHighlights.map((image) => (
              <span key={image.src} className="home-intro-slide">
                <img src={image.src} alt="" draggable="false" />
              </span>
            ))}
          </div>
          <div className="overflow-hidden home-intro-text-wrap">
            <p className="home-intro-statement page-enter-fade">
             An engineer who speaks fluent design.
            </p>
          </div>
        </div>
      </section>

      <section className="section-container home-preview page-enter-fade">
        <div className="home-preview-list">
          {featured.map((project, index) => (
            <TransitionLink
              key={project.slug}
              href={`/projects/${project.slug}`}
              className="home-preview-item"
            >
              <span className="home-preview-index">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="home-preview-title">
                <strong>{project.title}</strong>
                <span className="project-card-dash"> – </span>
                {project.description}
              </span>
            </TransitionLink>
          ))}
        </div>

        <TransitionLink href="/projects" className="link-arrow">
          View all projects
        </TransitionLink>
      </section>

      <Footer />
    </div>
  );
}
