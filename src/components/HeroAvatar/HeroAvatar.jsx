"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import TransitionLink from "@/components/PageTransition/TransitionLink";
import { usePageTransition } from "@/components/PageTransition/PageTransitionContext";
import { withBasePath } from "@/lib/basePath";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useIsClient } from "@/lib/useIsClient";
import "./HeroAvatar.css";

const CONTACT_SLUG = "/contact";
const IMAGE_INTERVAL_MS = 700;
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
 * Hero pill that, once the page scrolls, rounds into a circle and shrinks to nothing, while a
 * "Contact me" avatar scales up from nothing in the bottom-right corner. Scrolling back up reverses it.
 *
 * The dock is portaled to `body`, because ScrollSmoother's transform would otherwise capture
 * `position: fixed`.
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
    if (!isClient || !slot || !slotShape || !dock) return;

    const shape = dock.querySelector(".hero-avatar-shape");
    const ring = dock.querySelector(".hero-avatar-ring");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // morph: hero pill rounds into a circle. hide: that circle shrinks to nothing.
    // show: the docked avatar grows from nothing. ring: the "Contact me" text appears.
    const state = { morph: 0, hide: 0, show: 0, ring: 0 };

    const render = () => {
      // Named keys only: GSAP stores its own cache on tweened objects.
      const isHomed = state.morph === 0 && state.hide === 0 && state.show === 0 && state.ring === 0;
      const isDocked = state.hide === 1 && state.show === 1 && state.ring === 1;

      dock.style.visibility = state.show > 0 || state.ring > 0 ? "visible" : "";

      if (isHomed) {
        gsap.set(slotShape, { clearProps: "all" });
      } else {
        // Pill -> circle is a mask change only: the images live in a fixed-size frame inside.
        gsap.set(slotShape, {
          top: "50%",
          left: "50%",
          right: "auto",
          bottom: "auto",
          xPercent: -50,
          yPercent: -50,
          width: interpolate(slot.offsetWidth, slot.offsetHeight, state.morph),
          height: slot.offsetHeight,
          borderRadius: "999px",
          scale: Math.max(0, 1 - state.hide),
        });
      }

      // Docked or hidden: the stylesheet describes the resting state, so resizes need no work.
      if (isHomed || isDocked) {
        gsap.set([shape, ring], { clearProps: "transform,opacity" });
        return;
      }

      gsap.set(shape, { scale: Math.max(0, state.show) });
      gsap.set(ring, {
        scale: interpolate(0.55, 1, state.ring),
        rotation: -90 * (1 - state.ring),
        opacity: state.ring,
      });
    };

    // One paused timeline is the single source of truth. Scrolling plays or reverses it from
    // wherever it currently is, so interrupting a flight never restarts or skips a beat.
    // Pill becomes a circle, the circle collapses, then the dock avatar pops up.
    const flight = gsap.timeline({ paused: true, onUpdate: render });
    flight
      .to(state, { morph: 1, duration: 0.45, ease: "power2.inOut" }, 0)
      .to(state, { hide: 1, duration: 0.4, ease: "power3.in" }, 0.25)
      .to(state, { show: 1, duration: 0.8, ease: "back.out(1.5)" }, 0.6)
      .to(state, { ring: 1, duration: 0.7, ease: "power3.out" }, 0.9);

    let target = 0;
    const flyTo = (next, instant = false) => {
      if (next === target) return;
      target = next;
      if (instant || reduce) {
        flight.progress(next).pause();
        render();
      } else {
        next === 1 ? flight.play() : flight.reverse();
      }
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
      if (!isHome) {
        // Every other page keeps the avatar docked, except the contact page it links to.
        if (activeSlug !== CONTACT_SLUG) flyTo(1, true);
        return;
      }

      const trigger = ScrollTrigger.create({
        start: () => window.innerHeight * HOME_BEFORE,
        end: () => window.innerHeight * DOCK_AFTER,
        onLeave: () => flyTo(1),
        onLeaveBack: () => flyTo(0),
      });

      // Mounting while already scrolled past the dock line (restored scroll, back navigation).
      if (trigger.scroll() > trigger.end) flyTo(1, true);
    });

    return () => {
      ctx.revert();
      flight.kill();
      Object.assign(state, { morph: 0, hide: 0, show: 0, ring: 0 });
      render();
    };
  }, [isClient, isHome, activeSlug]);

  return (
    <>
      <span ref={slotRef} className="home-hero-pill page-enter-pill">
        <span ref={slotShapeRef} className="hero-avatar-slot">
          <span className="hero-avatar-frame">
            <AvatarImages activeIndex={imageIndex} priority />
          </span>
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
