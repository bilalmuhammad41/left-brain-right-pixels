"use client";

import { useEffect } from "react";
import { gsap, ScrollSmoother, refreshScroll } from "@/lib/gsap";

export default function ScrollSmootherWrapper({ children }) {
  useEffect(() => {
    // Touch devices keep native scrolling. Matches the media query on #smooth-wrapper.
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const ctx = gsap.context(() => {
      ScrollSmoother.create({
        wrapper: "#smooth-wrapper",
        content: "#smooth-content",
        smooth: 1.2,
        effects: true,
        normalizeScroll: true,
      });
      refreshScroll();
    });

    return () => {
      ScrollSmoother.get()?.kill();
      ctx.revert();
    };
  }, []);

  return (
    <div id="smooth-wrapper">
      <div id="smooth-content">{children}</div>
    </div>
  );
}
