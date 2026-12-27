import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { CustomEase } from "gsap/CustomEase";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, ScrollSmoother, CustomEase, SplitText);
// A collapsing mobile address bar must not re-measure the page mid-scroll.
ScrollTrigger.config({ ignoreMobileResize: true });

export function getScrollSmoother() {
  return ScrollSmoother.get();
}

let scrollTween = null;

export function scrollToTop(instant = true) {
  const smoother = ScrollSmoother.get();
  if (smoother) {
    if (instant) {
      smoother.scrollTop(0);
      return;
    }

    // Tween the native scroll position so the trip is slow and eased (duration
    // grows with distance); ScrollSmoother adds its own lag on top.
    const start = smoother.scrollTop();
    if (start <= 0) return;
    scrollTween?.kill();
    const pos = { y: start };
    const stop = () => scrollTween?.kill();
    const events = ["wheel", "touchstart", "keydown"];
    events.forEach((e) => window.addEventListener(e, stop, { passive: true, once: true }));
    scrollTween = gsap.to(pos, {
      y: 0,
      duration: Math.min(3.2, Math.max(1.2, start / 1800)),
      ease: "power3.inOut",
      overwrite: true,
      onUpdate: () => smoother.scrollTop(pos.y),
      onComplete: () => events.forEach((e) => window.removeEventListener(e, stop)),
      onInterrupt: () => events.forEach((e) => window.removeEventListener(e, stop)),
    });
    return;
  }
  window.scrollTo({ top: 0, behavior: instant ? "auto" : "smooth" });
}

export function refreshScroll() {
  ScrollSmoother.get()?.refresh();
  ScrollTrigger.refresh();
}

export function setScrollPaused(paused) {
  const smoother = ScrollSmoother.get();
  if (smoother) {
    smoother.paused(paused);
    return;
  }
  document.documentElement.style.overflow = paused ? "hidden" : "";
}

export { gsap, ScrollTrigger, ScrollSmoother, CustomEase, SplitText };
