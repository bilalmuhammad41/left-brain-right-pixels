# Design System

Semantic tokens, typography, breakpoints, and interaction attributes. Source of truth for tokens: `src/app/globals.css`.

## Color tokens

### Accent aliases

| Token | Value | Usage |
|-------|-------|-------|
| `--primary` | `#daf820` | Brand primary (reuse via `var(--primary)`) |
| `--yellow-color` | `#FCF55F` | Accent highlight |
| `--dark-color` | `#161616` | Inverse accent alias |

### Palette

Dark applies while a page registered with `theme: "dark"` is active.

| Token | Light | Dark |
|-------|-------|------|
| `--bg` | `#ebebeb` | `#161616` |
| `--bg-elevated` | `#ffffff` | `#242424` |
| `--text` | `#161616` | `#ffffff` |
| `--text-muted` | `#6b6b6b` | `#a8a8a8` |
| `--text-dim` | `#9a9a9a` | `#8c8c8c` |
| `--border` | `rgba(0,0,0,0.12)` | `rgba(255,255,255,0.2)` |
| `--accent` | `#161616` | `#ffffff` |
| `--overlay-scrim` | `rgba(0,0,0,0.5)` | same |
| `--curtain-shadow` | `0 -28px 80px rgba(0,0,0,0.16)` | same |
| `--mobile-menu-bg` | `#ebebea` | `#161616` |
| `--mobile-menu-text` | `#161616` | `#ffffff` |
| `--mobile-menu-border` | `rgba(0,0,0,0.1)` | `rgba(255,255,255,0.16)` |

## Layout tokens

| Token | Value |
|-------|-------|
| `--section-padding` | `clamp(1.25rem, 4vw, 3rem)` |
| `--max-width` | `1700px` |

## Typography

Font: DM Sans (`--font-sans`), weights in `public/fonts/DMSans/`. No separate display font is active despite Gilroy files in `public/`.

All type uses the [Material Design 3 type scale](https://m3.material.io/styles/typography/type-scale-tokens). Never set `font-size` / `font-weight` / `line-height` / `letter-spacing` by hand.

| Role | Variants (large / medium / small) |
|------|-----------------------------------|
| Display | `display-large` 57/64, `display-medium` 45/52, `display-small` 36/44 |
| Headline | `headline-large` 32/40, `headline-medium` 28/36, `headline-small` 24/32 |
| Title | `title-large` 22/28, `title-medium` 16/24, `title-small` 14/20 |
| Label | `label-large` 14/20, `label-medium` 12/16, `label-small` 11/16 |
| Body | `body-large` 16/24, `body-medium` 14/20, `body-small` 12/16 |
| Extension | `display-xl` (responsive, up to 120px) for oversized editorial type |

Tokens live in `globals.css` as `--type-{role}-{size}` (font shorthand) and `--type-{role}-{size}-tracking`.

Usage:

```jsx
<Typography variant="headline-small" as="h2">Title</Typography>
<Typography variant="display-medium" weight="black" as="p">Statement</Typography>
<PageTitle title="Services" variant="display-xl" weight="black" /> {/* defaults */}
```

`weight` (`regular` | `medium` | `bold` | `black`) overrides the variant's token weight via `.type-weight-*`. `.type-*` classes are plain single-class selectors (so they beat Tailwind preflight's `h1–h6` element rules). Component CSS that overrides a layout-specific value such as `line-height` must use a two-class selector; never re-declare `font` shorthand in component CSS.

```css
.my-label {
  font: var(--type-label-large);
  letter-spacing: var(--type-label-large-tracking);
}
```

Or add the `.type-label-large` class directly to an element. `text-transform` and color stay in component CSS.

## Breakpoints

From `tailwind.config.js`:

| Name | Min width | Typical use |
|------|-----------|-------------|
| `xs` | 375px | Small phones |
| `ss` | 620px | Large phones |
| `sm` | 768px | Tablet / cursor enable threshold |
| `md` | 1060px | Desktop nav |
| `lg` | 1200px | Wide desktop |
| `xl` | 1700px | Max content width |

## Interaction attributes (cursor system)

Declare behavior on HTML elements. Parsed by [Cuberto Mouse Follower](https://github.com/Cuberto/mouse-follower) via `src/lib/cursor/mouseFollower.js`.

| Attribute | Example | Effect |
|-----------|---------|--------|
| `data-cursor` | `"-exclusion"` | Cursor state(s) — CSS classes on `.mf-cursor` |
| `data-cursor-stick` | `""` | Cursor sticks to element center |
| `data-cursor-text` | `"View"` | Label shown in cursor |
| `data-cursor-img` | `"/img.png"` | Image preview in cursor |
| `data-cursor-video` | `"/clip.mp4"` | Video preview in cursor |

Custom states in `src/components/CustomCursor/CustomCursor.css`:

- `-exclusion` — mix-blend-mode exclusion (used on links)
- `-view` — enlarged primary cursor with a diagonal arrow, no blend (home project cards)
- `-menu` / `-menu-mobile` — enlarged cursor for nav menu buttons

### Cursor CSS classes

Base styles from `mouse-follower/dist/mouse-follower.min.css`. Theme overrides in `src/components/CustomCursor/CustomCursor.css`:

- `.mf-cursor` — root cursor element
- `.mf-cursor-text`, `.mf-cursor-media` — inner structure
- State classes: `-pointer`, `-exclusion`, `-text`, `-hidden`, etc.

## Motion conventions

| Pattern | Standard |
|---------|----------|
| Page enter title | GSAP letter stagger via `PageTitle` + `transitions.js` |
| Page enter body | `.page-enter-fade` class, stagger 0.1s |
| Page transition | Curtain slide `power4.inOut`, 0.9s |
| Link hover | CSS transitions, `cubic-bezier(0.25, 1.08, 0.68, 0.98)` |
| Scroll | GSAP ScrollSmoother, smooth 1.2 |
| Reduced motion | Cursor disabled; respect `prefers-reduced-motion` |

## Component patterns

### Page view template

```jsx
<section className="section-container">
  <PageTitle title="Page Name" />
  <div className="page-enter-fade">
    {/* content */}
  </div>
</section>
```

### Internal link

```jsx
<TransitionLink href="/projects" className="link-arrow">
  View work
</TransitionLink>
```

### Sticky button

```jsx
<button data-cursor-stick data-cursor="-menu">
  Menu
</button>
```

## Assets

| Export | Path | File |
|--------|------|------|
| `lines` | `/lines.png` | Decorative |
| `close` | `/close.png` | Nav close icon |
| `arrow_down` | `/arrow-down-line.png` | UI arrow |
| `arrow_right_up` | `/arrow-right-up-line.png` | UI arrow |
| `profile_picture` | `/profile_picture.jpg` | Profile |

Source: `src/assets/index.js` (base-path aware via `withBasePath`)

## Related

- [styling.md](./styling.md) — CSS architecture
- [animation.md](./animation.md) — motion system
- [../components/component-index.md](../components/component-index.md)
