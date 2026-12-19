# Architecture Overview

Portfolio site for Muhammad Bilal — a **Next.js 16 App Router** project with **static export** deployed to **GitHub Pages**. The UI runs as a **client SPA shell** on top of Next.js routing: all views stay mounted; visibility and transitions are managed client-side.

## Stack

| Layer     | Technology                                                                                         |
| --------- | -------------------------------------------------------------------------------------------------- |
| Framework | Next.js 16 (App Router, `output: "export"`)                                                        |
| UI        | React 19                                                                                           |
| Animation | GSAP 3 (`ScrollSmoother`, `ScrollTrigger`)                                                         |
| Styling   | Tailwind CSS 3 + co-located CSS + CSS variables                                                    |
| Cursor    | [Cuberto mouse-follower](https://github.com/Cuberto/mouse-follower) via `src/lib/cursor/mouseFollower.js` |
| Deploy    | GitHub Actions → GitHub Pages                                                                      |

## Hybrid routing model

Next.js provides URL structure, SSG for project slugs, and static HTML export. Actual page content is rendered by `PageTransitionShell` via `PAGE_REGISTRY` in `src/lib/pages.js`.

```
Next route (URL only)     →  PAGE_REGISTRY slug  →  View component
app/(site)/page.jsx       →  /                   →  HomeView
app/(site)/projects/...   →  /projects           →  ProjectsView
app/(site)/projects/[slug]→  /projects/{slug}    →  ProjectDetailView
```

See [routing.md](./routing.md) for details.

## Application flow

```mermaid
flowchart TB
  RootLayout["app/layout.jsx"] --> SiteLayout["app/(site)/layout.jsx"]
  SiteLayout --> SiteShell
  SiteShell --> Splash["SplashScreen"]
  SiteShell --> Cursor["CustomCursor"]
  SiteShell --> PTS["PageTransitionShell"]
  PTS --> Nav
  PTS --> Smoother["ScrollSmootherWrapper"]
  PTS --> Views["PAGE_REGISTRY views"]
  PTS --> Curtain["TransitionCurtain + Overlay"]
  Cursor --> CursorLib["lib/cursor/mouseFollower.js"]
  Smoother --> GSAP["lib/gsap.js"]
```

### Boot sequence

1. `RootLayout` — DM Sans `@font-face`, `globals.css`
2. `SiteLayout` — renders `SiteShell` only (does not render `{children}`)
3. `SplashScreen` — preloads assets via `preloadAssets`, then exits
4. `CustomCursor` — mounts Cuberto Mouse Follower and magnetic targets (desktop only)
5. `PageTransitionShell` — renders the active view in the initial HTML, mounts other views on navigation, runs the enter animation after the splash, and handles navigation

The splash covers the viewport, but it does not replace the document. The active page's text is in the first HTML response so crawlers that do not run JavaScript can read it. Inactive views stay out of that document until someone navigates to them.

## Folder map

```
src/
├── app/                    Next.js routes + globals.css
│   └── (site)/             Route group; pages return null
├── assets/                 Public asset URL exports
├── components/             Reusable UI + shell + motion
├── constants/              Static data (projects, nav, blog)
├── lib/                    Utilities, GSAP, cursor, page registry
├── sections/               Legacy CSS only (styles imported by views)
└── views/                  Active page content (used by PAGE_REGISTRY)
public/
├── fonts/DMSans/           Runtime font files
├── fonts/Gilroy/           Preloaded but not @font-face'd
└── *.png, *.jpg            Static images
```

## Providers & state

No Redux/Zustand. One React context:

| Context        | File                                                      | Provides                                                       |
| -------------- | --------------------------------------------------------- | -------------------------------------------------------------- |
| PageTransition | `src/components/PageTransition/PageTransitionContext.jsx` | `navigate`, `activeSlug`, `isTransitioning`, `registerPageRef` |

## Where to add features

| Task                    | Location                                                                                                        |
| ----------------------- | --------------------------------------------------------------------------------------------------------------- |
| New page/view           | `src/views/` + register in `src/lib/pages.js` + App Router stub in `src/app/(site)/`                            |
| New shared component    | `src/components/{Name}/` + document in `docs/components/component-index.md`                                     |
| New animation           | Extend `src/lib/gsap.js` or `src/components/PageTransition/transitions.js` — see [animation.md](./animation.md) |
| New scroll effect       | Use `@/lib/gsap` ScrollTrigger; refresh via `refreshScroll()`                                                   |
| New interactive element | Add cursor `data-*` attributes — see [design-system.md](./design-system.md)                                     |
| Static content          | `src/constants/`                                                                                                |
| Design tokens           | `src/app/globals.css` `:root`                                                                                   |

## Configuration

| File                              | Role                                                            |
| --------------------------------- | --------------------------------------------------------------- |
| `next.config.mjs`                 | Static export, `basePath`, trailing slashes, unoptimized images |
| `tailwind.config.js`              | Custom breakpoints, content paths                               |
| `eslint.config.mjs`               | ESLint 9 flat config + `eslint-config-next`                     |
| `tsconfig.json` / `jsconfig.json` | `@/*` → `./src/*`                                               |
| `.nvmrc`                          | Node 24                                                         |
| `.github/workflows/`              | CI lint/build; manual GitHub Pages deploy                       |

## Related docs

- [routing.md](./routing.md) — URL ↔ slug ↔ view mapping
- [animation.md](./animation.md) — GSAP, transitions, cursor
- [styling.md](./styling.md) — CSS architecture
- [design-system.md](./design-system.md) — tokens, typography, interaction attrs
- [../features/feature-map.md](../features/feature-map.md) — feature boundaries
- [../components/component-index.md](../components/component-index.md) — component inventory

## Analytics

Cloudflare Web Analytics beacon is injected in `src/app/layout.jsx` only when `NEXT_PUBLIC_CF_ANALYTICS_TOKEN` is set at build time. In CI it comes from the GitHub repo **variable** `CF_ANALYTICS_TOKEN` (`deploy-github-pages.yml`). Cookie-free; no consent banner needed. The beacon tracks SPA route changes via `history.pushState`.
