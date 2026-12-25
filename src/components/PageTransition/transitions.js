import { gsap, ScrollTrigger, SplitText } from "@/lib/gsap";

export const splitTitleLetters = (title) => title.split("");

export const CURTAIN_EASE = "power4.inOut";
export const CURTAIN_DURATION = 0.9;

const CURTAIN_HOLD = 0.12;

export const TITLE_DURATION = 0.8;
export const TITLE_STAGGER = 0.03; 
export const WORD_DELAY = 0.05;
export const LETTER_STAGGER = 0.03; 

export const LINE_DURATION = 0.9;
export const LINE_STAGGER = 0.08;

function getFadeTargets(rootEl) {
  if (!rootEl) return [];
  return Array.from(rootEl.querySelectorAll(".page-enter-fade"));
}

/** Titles inside a `[data-scroll-reveal]` container are revealed on scroll, not on page enter. */
function notScrollRevealed(rootEl) {
  return (el) => {
    const container = el.closest("[data-scroll-reveal]");
    return !container || container === rootEl || !rootEl.contains(container);
  };
}

function getTitleLetters(rootEl) {
  if (!rootEl) return [];
  return Array.from(rootEl.querySelectorAll(".page-title-letter")).filter(notScrollRevealed(rootEl));
}

export const TYPE_CHAR_DURATION = 0.04;
export const TYPE_LINE_DELAY = 0.2;

const pillSizes = new WeakMap();
const chipSizes = new WeakMap();

function getTypeTargets(rootEl) {
  return rootEl ? Array.from(rootEl.querySelectorAll(".type-text")) : [];
}

/** Chips inside a `[data-scroll-reveal]` container are expanded on scroll, not on page enter. */
function getChipTargets(rootEl) {
  return rootEl
    ? Array.from(rootEl.querySelectorAll(".page-enter-chip")).filter(notScrollRevealed(rootEl))
    : [];
}

function getPillTargets(rootEl) {
  return rootEl ? Array.from(rootEl.querySelectorAll(".page-enter-pill")) : [];
}

/** Types every `.type-text` (see TypeText) character by character. No translate. */
export function animateTyping(rootEl, timeline, position = 0) {
  getTypeTargets(rootEl).forEach((el, index) => {
    const chars = el.querySelectorAll(".type-char");
    if (!chars.length) return;
    timeline.to(
      chars,
      { opacity: 1, duration: 0.001, ease: "none", stagger: TYPE_CHAR_DURATION },
      typeof position === "number" ? position + index * TYPE_LINE_DELAY : position
    );
  });
}

// Share of the pill tween spent growing the circle, before it starts stretching.
const PILL_CIRCLE_AT = 0.8;

/**
 * Clip for a pill at progress `p` (0 = nothing, 1 = full size). Wide pills stretch rightwards
 * from a circle at the left edge; tall pills stretch up and down from a circle in the centre.
 */
function getPillClipPath(w, h, p) {
  const grow = Math.min(p / PILL_CIRCLE_AT, 1);
  const stretch = Math.max((p - PILL_CIRCLE_AT) / (1 - PILL_CIRCLE_AT), 0);
  const inset = (Math.min(w, h) / 2) * (1 - grow);
  const rest = Math.abs(w - h) * (1 - stretch);
  const top = h > w ? inset + rest / 2 : inset;
  const right = h > w ? inset : inset + rest;

  return `inset(${top}px ${right}px ${top}px ${inset}px round 999px)`;
}

/** `.page-enter-pill`: pops from nothing to a circle, then stretches into a pill. */
export function animatePill(rootEl, timeline, position = 0) {
  getPillTargets(rootEl).forEach((el) => {
    const size = pillSizes.get(el);
    if (!size) return;
    const { w, h } = size;
    const at = typeof position === "number" ? position : 0;

    // One continuous tween (point -> circle -> pill) on a single decelerating ease,
    // so the shape is always moving and never holds as a circle.
    const state = { p: 0 };
    timeline.to(
      state,
      {
        p: 1,
        duration: 1.3,
        ease: "power3.out",
        onUpdate: () => {
          el.style.clipPath = getPillClipPath(w, h, state.p);
        },
      },
      at
    );
  });
}

/**
 * Records a chip's natural size, then collapses it to a hidden dot with its label hidden.
 * Required before `animateChip`; call it directly for scroll-revealed chips.
 */
export function prepareChip(el) {
  gsap.set(el, { clearProps: "width,transform" });
  chipSizes.set(el, { w: el.offsetWidth, h: el.offsetHeight });
  const { h } = chipSizes.get(el);
  gsap.set(el, { width: h, scale: 0, opacity: 1 });
  gsap.set(el.querySelector(".chip-label"), { opacity: 0 });
}

/** `.page-enter-chip`: pops in as a circle, widens into the full chip, then fades the label in. */
export function animateChip(rootEl, timeline, position = 0) {
  getChipTargets(rootEl).forEach((el) => {
    const size = chipSizes.get(el);
    if (!size) return;
    const at = typeof position === "number" ? position : 0;

    timeline
      .to(el, { scale: 1, duration: 0.2, ease: "back.out(1.7)" }, at)
      .to(el, { width: size.w, duration: 0.35, ease: "power3.inOut" }, at + 0.2)
      .to(
        el.querySelector(".chip-label"),
        { opacity: 1, duration: 0.2, ease: "none" },
        at + 0.4
      )
      .set(el, { clearProps: "width,transform" }, at + 0.6);
  });
}

/**
 * Raises `elements` into view line by line. They must be hidden by CSS (`visibility: hidden`)
 * beforehand. The text is split only while it animates, so it reflows freely before and after.
 * Style the clipping mask with `.reveal-line-mask`.
 */
export function animateLines(elements, timeline, position = 0) {
  if (!elements.length) return;

  // `inherit`, not `visible`: a visible child would show through its hidden, inactive page.
  gsap.set(elements, { visibility: "inherit" });
  const splits = elements.map((el) =>
    SplitText.create(el, { type: "lines", mask: "lines", linesClass: "reveal-line" })
  );

  timeline.fromTo(
    splits.flatMap((split) => split.lines),
    { yPercent: 130 },
    {
      yPercent: 0,
      duration: LINE_DURATION,
      ease: "power3.out",
      stagger: LINE_STAGGER,
      onComplete: () => splits.forEach((split) => split.revert()),
    },
    position
  );
}

/** `.page-enter-lines` outside scroll-reveal containers are revealed line by line on page enter. */
function animatePageLines(rootEl, timeline, position = 0) {
  if (!rootEl || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const elements = Array.from(rootEl.querySelectorAll(".page-enter-lines")).filter(
    notScrollRevealed(rootEl)
  );
  animateLines(elements, timeline, position);
}

function preparePageEnter(contentEl, rootEl) {
  if (!contentEl) return;

  gsap.set(contentEl, { opacity: 1, y: 0 });

  const letters = getTitleLetters(rootEl);
  if (letters.length) gsap.set(letters, { y: "100%", opacity: 1 });

  getTypeTargets(rootEl).forEach((el) => {
    gsap.set(el.querySelectorAll(".type-char"), { opacity: 0 });
  });

  getChipTargets(rootEl).forEach(prepareChip);

  getPillTargets(rootEl).forEach((el) => {
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    pillSizes.set(el, { w, h });
    gsap.set(el, { clipPath: getPillClipPath(w, h, 0) });
  });

  getFadeTargets(rootEl).forEach((el) => {
    gsap.set(el, { opacity: 0, y: 48 });
  });
}

export function animateTitleStagger(rootEl, timeline, position) {
  if (!rootEl) return;
  const keep = notScrollRevealed(rootEl);
  let words = Array.from(rootEl.querySelectorAll(".page-title-word")).filter(keep);
  if (!words.length) {
    words = Array.from(rootEl.querySelectorAll(".page-title > span")).filter(keep);
  }

  if (!words || !words.length) {
    // Fallback to legacy character-only query if no words are found
    const letters = getTitleLetters(rootEl);
    if (!letters.length) return;
    timeline.fromTo(
      letters,
      { y: "100%" },
      {
        y: "0%",
        duration: TITLE_DURATION,
        ease: "power4.out",
        stagger: TITLE_STAGGER,
      },
      position
    );
    return;
  }

  const basePosition = position !== undefined ? position : "+=0";
  const labelName = `title-start-${Math.random().toString(36).substring(2, 9)}`;
  timeline.addLabel(labelName, basePosition);

  words.forEach((wordEl, wordIndex) => {
    const letters = wordEl.querySelectorAll(".page-title-letter");
    if (!letters.length) return;

    const wordDelay = wordIndex * WORD_DELAY;
    timeline.fromTo(
      letters,
      { y: "100%" },
      {
        y: "0%",
        duration: TITLE_DURATION,
        ease: "power4.out",
        stagger: LETTER_STAGGER,
      },
      `${labelName}+=${wordDelay}`
    );
  });
}

/**
 * Plays a one-shot timeline when `trigger` scrolls into view. `build(timeline)` must populate
 * the timeline first: an empty one keeps end at 0 and breaks ScrollTrigger refreshes.
 */
export function revealOnScroll(trigger, build, start = "top 80%") {
  const timeline = gsap.timeline({ paused: true });
  build(timeline);
  ScrollTrigger.create({
    trigger,
    start,
    animation: timeline,
    toggleActions: "play none none none",
  });
  return timeline;
}

function animateBodyFadeIn(rootEl, timeline, position) {
  const fadeTargets = getFadeTargets(rootEl);
  if (!fadeTargets.length) return;

  timeline.to(
    fadeTargets,
    {
      opacity: 1,
      y: 0,
      duration: 0.6,
      ease: "power3.out",
      stagger: 0.1,
    },
    position
  );
}

export function fadeContentIn(contentEl, rootEl) {
  if (!contentEl) return Promise.resolve();

  preparePageEnter(contentEl, rootEl);

  const tl = gsap.timeline();
  animateTitleStagger(rootEl, tl, 0);
  animatePageLines(rootEl, tl, 0);
  animateTyping(rootEl, tl, 0);
  animatePill(rootEl, tl, 0);
  animateChip(rootEl, tl, 0);
  animateBodyFadeIn(rootEl, tl);

  return tl;
}

export function slideCurtainUp(curtainEl, overlayEl) {
  if (!curtainEl) return Promise.resolve();

  gsap.set(curtainEl, {
    yPercent: 100,
    opacity: 1,
    borderTopLeftRadius: "40px",
    borderTopRightRadius: "40px",
  });

  if (overlayEl) {
    gsap.set(overlayEl, { opacity: 0 });
  }

  const tl = gsap.timeline();

  if (overlayEl) {
    tl.to(
      overlayEl,
      {
        opacity: 1,
        duration: CURTAIN_DURATION * 0.65,
        ease: "power2.out",
      },
      0
    );
  }

  tl.to(
    curtainEl,
    {
      yPercent: 0,
      duration: CURTAIN_DURATION,
      ease: CURTAIN_EASE,
    },
    0
  ).to(
    curtainEl,
    {
      borderTopLeftRadius: "0px",
      borderTopRightRadius: "0px",
      duration: 0.25,
      ease: "power2.out",
    },
    `-=${CURTAIN_DURATION * 0.15}`
  );

  return tl;
}

export function revealContentUnderCurtain(curtainEl, overlayEl, contentEl, rootEl) {
  if (!contentEl) return Promise.resolve();

  preparePageEnter(contentEl, rootEl);

  const tl = gsap.timeline();

  tl.to({}, { duration: CURTAIN_HOLD });

  tl.to(
    curtainEl,
    {
      opacity: 0,
      duration: 0.15,
      ease: "power2.out",
    },
    0
  );

  if (overlayEl) {
    tl.set(overlayEl, { opacity: 0 }, 0);
  }

  const enterAt = tl.duration();
  animateTitleStagger(rootEl, tl, "+=0.00");
  animatePageLines(rootEl, tl, enterAt);
  animateTyping(rootEl, tl, enterAt);
  animatePill(rootEl, tl, enterAt);
  animateChip(rootEl, tl, enterAt);
  animateBodyFadeIn(rootEl, tl, "+=0.0");

  tl.set(curtainEl, { yPercent: 100, opacity: 1 });

  return tl;
}