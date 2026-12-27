# Animation System

Animation is a first-class architecture concern. **GSAP is the sole animation engine.** Do not add parallel stacks (Framer Motion, the `motion` package, etc.) without explicit approval.

## Architecture

```mermaid
flowchart TB
  subgraph scroll [Scroll Layer]
    gsapLib["lib/gsap.js"]
    Smoother["ScrollSmootherWrapper"]
    ST["ScrollTrigger in views/Nav"]
  end

  subgraph transitions [Page Transitions]
    PTS["PageTransitionShell"]
    transJS["transitions.js"]
    Curtain["TransitionCurtain"]
    Overlay["TransitionOverlay"]
    PageTitle["PageTitle line reveal"]
  end

  subgraph cursor [Cursor Layer]
    CC["CustomCursor.jsx"]
    MF["lib/cursor/mouseFollower.js"]
    MFLib["mouse-follower npm"]
  end

  gsapLib --> Smoother
  gsapLib --> ST
  PTS --> transJS
  transJS --> Curtain
  CC --> MF
  MF --> MFLib
  MF --> gsapLib
```

## GSAP entry point

**Always import scroll utilities from `@/lib/gsap`** (registers plugins):

```js
import { gsap, ScrollTrigger, ScrollSmoother, refreshScroll, scrollToTop, setScrollPaused } from "@/lib/gsap";
```

| Export | Purpose |
|--------|---------|
| `gsap`, `ScrollTrigger`, `ScrollSmoother`, `CustomEase`, `SplitText` | Registered re-exports |
| `getScrollSmoother()` | `ScrollSmoother.get()` |
| `scrollToTop(instant?)` | Reset scroll on page change |
| `refreshScroll()` | Refresh smoother + ScrollTrigger after DOM changes |
| `setScrollPaused(paused)` | Pause scroll during transitions |

File: `src/lib/gsap.js`

### ScrollSmoother

`src/components/ScrollSmoother/ScrollSmootherWrapper.jsx` wraps content in `#smooth-wrapper` / `#smooth-content`.

Config: `smooth: 1.2`, `effects: true`, `normalizeScroll: true`. Created only for `(pointer: fine)`; touch devices scroll natively, so code must work when `getScrollSmoother()` is undefined.

Layout CSS in `src/app/globals.css` (`#smooth-wrapper`, `#smooth-content`).

## Page transitions

Orchestrator: `src/components/PageTransition/PageTransitionShell.jsx`

### Lifecycle

1. **Initial load** — `fadeContentIn` (no curtain)
2. **Navigation** — `slideCurtainUp` → swap slug → `scrollToTop(true)` → `revealContentUnderCurtain`
3. Scroll paused during transition via `setScrollPaused(true)`

### Animation functions

File: `src/components/PageTransition/transitions.js`

| Function | When |
|----------|------|
| `fadeContentIn(contentEl, rootEl)` | First page enter |
| `slideCurtainUp(curtainEl, overlayEl)` | Exit before slug swap |
| `revealContentUnderCurtain(...)` | Enter after curtain covers screen |

### Timing constants

| Constant | Value |
|----------|-------|
| `CURTAIN_EASE` | `power4.inOut` |
| `CURTAIN_DURATION` | `0.9` |
| `LINE_DURATION` | `0.9` |
| `LINE_STAGGER` | `0.08` |

### DOM contract for page enter

Views must include:

1. **`PageTitle`** — renders plain heading text with `.page-enter-lines`, revealed line by line via `animateLines`
2. **`.page-enter-fade`** — body content blocks that fade up on enter

Example pattern in views:

```jsx
<PageTitle title="Projects" />
<div className="page-enter-fade">...</div>
```

CSS initial states: `src/components/PageTransition/PageViews.css`

### Portals

- `TransitionCurtain` — z-index 56, portal to `document.body`
- `TransitionOverlay` — z-index 52, dark scrim

## ScrollTrigger usage

| Location | Effect |
|----------|--------|
| `src/views/HomeView.jsx` | Intro shape scrubs circle → pill → 16:9 rectangle and moves to page center; project highlights crossfade on their own timer; service panels (`[data-scroll-reveal]`) reveal title and description line by line via `animateLines` and scale the media square on scroll |
| `src/components/HeroAvatar/HeroAvatar.jsx` | Once scrolled, the hero pill rounds into a circle and scales to 0 while a fixed bottom-right avatar scales up from 0 (reversed on scroll up); the avatar is a "Contact me" link with a rotating text ring; leaves while the active page's footer is in view (IntersectionObserver + its own timeline); flight from the pill is home page only |
| `src/views/ProjectDetailView.jsx` | Line-by-line text reveals (`animateLines`; hero uses `.page-enter-lines` on page enter), one-shot section reveals, frame image parallax (±5%), direction-aware next-project reel |
| `src/components/Nav/Nav.jsx` | Close desktop menu on scroll |

After DOM/layout changes, call `refreshScroll()`.

## Custom cursor (Cuberto Mouse Follower)

React adapter: `src/components/CustomCursor/CustomCursor.jsx`  
Factory: `src/lib/cursor/mouseFollower.js` — wraps [mouse-follower](https://github.com/Cuberto/mouse-follower)

### Enable conditions

Disabled on: touch devices, `prefers-reduced-motion`, viewport `< 768px`.

### Key APIs

```js
import { createMouseFollower, CURSOR_EVENTS } from "@/lib/cursor";

const cursor = createMouseFollower();
document.addEventListener(CURSOR_EVENTS.RELEASE_STICK, () => {
  cursor.removeStick();
  cursor.removeState("-exclusion -opaque");
});
```

### Data attributes (interaction contract)

| Attribute | Effect |
|-----------|--------|
| `data-cursor` | Cursor state(s), e.g. `"-exclusion"` |
| `data-cursor-stick` | Cursor sticks to element |
| `data-cursor-text` | Show label text |

`TransitionLink` sets `data-cursor="-exclusion"` by default.

### Events

`cursor:release-stick` — dispatched by Nav when the menu trigger hides. Releases stick **and** hover states (`-exclusion -opaque`), because hiding the trigger does not fire `mouseout`.

Menu stick hold distance is `MENU_STICK_RADIUS` (160px) in `src/lib/cursor/constants.js`. `stickDelta` (0.28) is how far the follower can drift toward the mouse while stuck.

## CSS animations

Global utilities in `src/app/globals.css`:

| Class / keyframe | Purpose |
|------------------|---------|
| `.reveal-hidden` / `.reveal-visible` | Legacy CSS reveal (prefer GSAP page enter for new work) |
| `.underline-effect` | Hover underline |
| `.link-arrow` | Arrow gap animation |
| `@keyframes marquee` / `.marquee-track` | Infinite scroll ticker |

Component: `src/components/Marquee/Marquee.jsx` (legacy, unused in active views).

## Icon animation

`lucide-animated` — used only in `src/components/HomeHeroLinkArrow/HomeHeroLinkArrow.jsx`.

## Extension rules

### Do

- Import GSAP scroll plugins from `@/lib/gsap`
- Use `TransitionLink` for internal navigation
- Add page enter targets via `PageTitle` + `.page-enter-fade`
- Use cursor `data-*` attributes for hover interactions
- Call `refreshScroll()` after layout-affecting changes
- Pause scroll during custom full-screen animations via `setScrollPaused`

### Do not

- Import `motion` / Framer Motion for new animations
- Bypass `PageTransitionShell` with raw `<a>` for internal routes
- Create standalone GSAP plugin registration elsewhere
- Split text into per-letter spans in markup (crawlers and AI tools read the HTML); use `.page-enter-lines`
- Mount cursor inside scroll wrapper (breaks blend modes)

## Performance

- ScrollSmoother uses `will-change: transform` on `#smooth-content`
- Cursor disabled on mobile/touch to reduce overhead
- All views stay mounted — prefer CSS `visibility`/`aria-hidden` over unmounting
- Batch ScrollTrigger refresh after transitions, not on every frame

## Related

- [design-system.md](./design-system.md) — cursor attribute reference
- [../utilities/utilities-index.md](../utilities/utilities-index.md) — lib modules
- [../components/component-index.md](../components/component-index.md) — transition components
