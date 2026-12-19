"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import TransitionLink from "@/components/PageTransition/TransitionLink";
import { usePageTransition } from "@/components/PageTransition/PageTransitionContext";
import { withBasePath } from "@/lib/basePath";
import { CustomEase, gsap, ScrollTrigger } from "@/lib/gsap";
import { useIsClient } from "@/lib/useIsClient";
import "./HeroAvatar.css";

const IMAGE_INTERVAL_MS = 700;
const FLIGHT_DURATION = 2.2;
const RING_SPIN_DURATION = 14;
/** Scroll distance, in viewport heights, past which the avatar docks and before which it goes home. */
const DOCK_AFTER = 0.18;
const HOME_BEFORE = 0.1;
/** Each phrase fills half of the r=40 circle, less a gap that matches its own word spacing. */
const RING_PHRASE_LENGTH = Math.PI * 40 - 13.5;

const images = JSON.parse(process.env.NEXT_PUBLIC_PROFILE_PICTURES ?? "[]").map((name) =>
  withBasePath(`/project-assets/profile-pictures/${encodeURIComponent(name)}`),
);

const { interpolate } = gsap.utils;

/** Both axes share one curve so the avatar travels in a straight line: explosive start, long glide to a stop. */
const leadEase = CustomEase.create("heroAvatarLead", "0.2,0.55,0.25,1");

function AvatarImages({ activeIndex, priority = false }) {
  return images.map((src, i) => (
    <Image
      key={src}
      src={src}
      alt=""
      width={600}
      height={300}
      priority={priority && i === 0}
      draggable={false}
      className={`home-hero-pill-image home-hero-pill-image--portrait${
        i === activeIndex ? " active" : ""
      }`}
    />
  ));
}

/**
 * Hero pill that, once the page scrolls, arcs to the bottom-right corner while rounding into a
 * circle, and docks there as a "Contact me" link. Scrolling back up retraces the arc.
 *
 * The flight uses a fixed twin portaled to `body`, because ScrollSmoother's transform would
 * otherwise capture `position: fixed`.
 */
export default function HeroAvatar() {
  const isClient = useIsClient();
  const { activeSlug } = usePageTransition();
  const isHome = activeSlug === "/";
  const slotRef = useRef(null);
  const slotShapeRef = useRef(null);
  const dockRef = useRef(null);
  const [imageIndex, setImageIndex] = useState(0);

  useEffect(() => {
    if (images.length < 2) return;
    const id = setInterval(() => setImageIndex((i) => (i + 1) % images.length), IMAGE_INTERVAL_MS);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const slot = slotRef.current;
    const slotShape = slotShapeRef.current;
    const dock = dockRef.current;
    if (!isClient || !isHome || !slot || !slotShape || !dock) return;

    const shape = dock.querySelector(".hero-avatar-shape");
    const ring = dock.querySelector(".hero-avatar-ring");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Every value runs 0 (pill in the hero) to 1 (docked).
    const state = { x: 0, y: 0, morph: 0, ring: 0 };
    let target = 0;
    let flight = null;

    const render = () => {
      // Named keys only: GSAP stores its own cache on tweened objects.
      const values = [state.x, state.y, state.morph, state.ring];
      const isHomed = values.every((value) => value === 0);
      const isDocked = values.every((value) => value === 1);

      dock.style.visibility = isHomed ? "" : "visible";
      slotShape.style.visibility = isHomed || reduce ? "" : "hidden";

      // Docked or hidden: the stylesheet describes the resting state, so resizes need no work.
      if (isHomed || isDocked) {
        gsap.set([shape, ring], { clearProps: "width,height,transform,opacity" });
        return;
      }

      const from = slot.getBoundingClientRect();
      const to = dock.getBoundingClientRect();
      const height = interpolate(from.height, shape.parentElement.offsetWidth, state.morph);
      // The hero keeps scrolling away during the flight; don't let it drag the avatar off-screen.
      const fromY = Math.max(from.top + from.height / 2, from.height);

      gsap.set(shape, {
        width: height * interpolate(from.width / from.height, 1, state.morph),
        height,
        xPercent: -50,
        yPercent: -50,
        x: (from.left + from.width / 2 - (to.left + to.width / 2)) * (1 - state.x),
        y: (fromY - (to.top + to.height / 2)) * (1 - state.y),
      });
      gsap.set(ring, {
        scale: interpolate(0.55, 1, state.ring),
        rotation: -90 * (1 - state.ring),
        opacity: state.ring,
      });
    };

    const flyTo = (next) => {
      if (next === target) return;
      target = next;
      flight?.kill();

      if (reduce) {
        gsap.set(state, { x: next, y: next, morph: next, ring: next });
        render();
        return;
      }

      const docking = next === 1;
      const duration = FLIGHT_DURATION;
      // Out: sweep right, then fall into the corner. Home: rise first, then sweep left.
      flight = gsap
        .timeline({ onUpdate: render })
        .to(state, { x: next, duration, ease: leadEase }, 0)
        .to(state, { y: next, duration, ease: leadEase }, 0)
        .to(
          state,
          { morph: next, duration: duration * 0.65, ease: docking ? "sine.out" : "sine.inOut" },
          docking ? 0 : duration * 0.15,
        )
        .to(
          state,
          docking
            ? { ring: 1, duration: 0.9, ease: "power3.out" }
            : { ring: 0, duration: 0.3, ease: "power2.out" },
          docking ? duration * 0.6 : 0,
        );
    };

    const ctx = gsap.context(() => {
      if (!reduce) {
        gsap.to(ring.querySelector("svg"), {
          rotation: 360,
          duration: RING_SPIN_DURATION,
          ease: "none",
          repeat: -1,
        });
      }

      // The gap between the two lines stops small scrolls from flipping the avatar back and forth.
      ScrollTrigger.create({
        start: () => window.innerHeight * HOME_BEFORE,
        end: () => window.innerHeight * DOCK_AFTER,
        onLeave: () => flyTo(1),
        onLeaveBack: () => flyTo(0),
      });
    });

    return () => {
      ctx.revert();
      flight?.kill();
      Object.assign(state, { x: 0, y: 0, morph: 0, ring: 0 });
      render();
    };
  }, [isClient, isHome]);

  return (
    <>
      <span ref={slotRef} className="home-hero-pill page-enter-pill">
        <span ref={slotShapeRef} className="hero-avatar-slot">
          <AvatarImages activeIndex={imageIndex} priority />
        </span>
      </span>

      {isClient &&
        createPortal(
          <TransitionLink
            ref={dockRef}
            href="/contact"
            className="hero-avatar-dock"
            aria-label="Contact me"
          >
            <span className="hero-avatar-ring" aria-hidden="true">
              <svg viewBox="0 0 100 100">
                <defs>
                  <path
                    id="hero-avatar-ring-path"
                    d="M50 50m-40 0a40 40 0 1 1 80 0a40 40 0 1 1 -80 0"
                  />
                </defs>
                {["0%", "50%"].map((offset) => (
                  <text key={offset}>
                    <textPath
                      href="#hero-avatar-ring-path"
                      startOffset={offset}
                      textLength={RING_PHRASE_LENGTH}
                    >
                      Contact me •
                    </textPath>
                  </text>
                ))}
              </svg>
            </span>
            <span className="hero-avatar-seat">
              <span className="hero-avatar-shape">
                <span className="hero-avatar-frame">
                  <AvatarImages activeIndex={imageIndex} />
                </span>
              </span>
            </span>
          </TransitionLink>,
          document.body,
        )}
    </>
  );
}
