# Snehil Pandey — Engineering Portfolio

An editorial, watercolor-accented personal portfolio built with **React 19**, **TypeScript**, **Vite 6**, and **GSAP 3**. It showcases real software projects, engineering case studies, technical writing, and academic background as a calm, tactile digital field notebook—pairing cotton-paper warmth with deliberate, sequential motion.

---

## 1. The Theme Story — *An Engineer’s Field Notebook*

Most developer portfolios reach for dark neon themes, glowing cards, and terminal clichés. This portfolio takes a quieter route: it is designed to feel like opening an **engineer’s physical cotton-paper sketchbook and field notebook**—a place where shipped software, half-formed essays, campus memories, and technical sketches live side by side.

Every visual surface carries a deliberate role in that story:

- **The Paper (`#FBF9F4` Ivory & Repeating Cotton Grain):** The primary canvas mimics warm, uncoated rag paper overlaid with a subtle repeating grain texture (`mix-blend-mode: multiply`), softened away from harsh digital `#FFFFFF`.
- **The Pigments (Muted Watercolor Palette):** Rather than synthetic gradients, color enters the page the way watercolor soaks into paper—**Warm Stone** (`#D2C6B2`), **Faded Terracotta** (`#8A4F3B`), **Muted Olive** (`#6E7861`), and **Dusty Blue** (`#95AEC3`). Each pigment wash blooms organically from the center with a slightly darker wet edge before settling quietly into the background.
- **The Desk Artifacts:** Small tactile details reinforce the notebook metaphor without cluttering the layout:
  - A **handwritten note** (*Build. Create. Explore.*) traced line by line beside the hero portrait.
  - **Torn masking-tape chips** across project/skill tags—7 distinct pastel variations, each with its own jagged torn edges.
  - **Hand-drawn ink doodles** (curved arrows, sketch circles, swirls, stars, and a looped paper plane) that trace along their paths as you scroll.
  - **A Polaroid snapshot** of **Sri Basaveshwara Block, SIT Tumkur (2027)** tucked into the About section, anchoring the digital work to a real place.
- **The Turn of the Page (Dark Charcoal Surface, `#141517`):** Near the middle of Featured Projects, the experimental **Vyxen** feature card drops onto dark charcoal paper with botanical night artwork. That same charcoal paper returns to close the portfolio in the **Footer**, where a scroll-scrubbed botanical vine grows across the margins above the quiet sign-off: *“End of notebook.”*

---

## 2. Design Philosophy

Four principles guided every visual and technical decision:

1. **Restraint over spectacle:** Every wash, illustration, and animation has to earn its place. When an element started feeling cluttered (such as the old footer washes competing with the botanical vine), it was removed rather than layered over.
2. **Reveal first. Settle second. Ambient motion last.** Motion is treated like choreography, not fireworks. Primary reveals complete before subtle idle movement begins, so the page always feels composed and intentional.
3. **Instant content, optional polish:** Decorative intros and shaders must never hold visitors hostage. All sections mount immediately, the intro overlay is skippable by click, tap, or keyboard, and `prefers-reduced-motion: reduce` delivers the settled final page instantly.
4. **Evidence over hype:** Real screenshots, actual hardware prototype photos, honest status labels (*In Development*, *Team Project*, *Working Prototype*, *Live*), and direct repository links matter more than inflated claims or generic mockup cards.

---

## 3. UI/UX Thinking & Cognitive Ergonomics

### Sequential Choreography vs. Parallel Chaos
Human vision struggles to track multiple unrelated entrances at once. Instead of fading, sliding, and floating everything simultaneously on load, the hero runs in a **strict five-stage sequence**: washes bloom first → *Build. Create. Explore.* traces → portrait settles left with text, swoosh, arrow, and paper plane → right-edge blue wash blooms **last** → ambient hover motion finally wakes up.

### Viewport-Aware Attention Gating
Below the fold, a shared viewport coordinator (`washCoordinator.ts`) pauses ambient CSS hover/float animations whenever any watercolor wash visible in the viewport is still painting. Once visible washes settle, the page gently breathes again—without ever blocking links, scrolling, or clicks.

### Progressive Disclosure
A portfolio should be scannable in 30 seconds by a recruiter and deep enough for an engineer who wants details. High-level cards communicate *what was built, why it matters, and its status* cleanly on the scroll. Full case studies, architecture notes, equations (**KaTeX**), diagrams (**Mermaid**), and screenshots live inside the lazy-loaded **`MarkdownReader`** and project gallery modals—keeping initial load fast and the main layout uncluttered.

### Editorial Hierarchy & Perceptual Grouping
- **Typography pairing:** Expressive serif display headings (**Cormorant**) give the portfolio warmth and editorial voice; clean humanist sans body copy (**Lato**) maximizes long-form readability; crisp monospace labels (**Source Code Pro**) lend engineering precision to metadata and tags.
- **Gestalt & Von Restorff contrast:** Generous whitespace and subtle dashed frames group related content naturally without heavy card boxes. The dark charcoal **Vyxen** showcase breaks the ivory rhythm intentionally so experimental flagship work stands apart immediately.
- **Jakob’s Law:** Conventional anchor navigation, predictable modal close/`Esc` controls, and a single unobtrusive *Back to Top* action in the footer keep navigation effortless.

### Readability, Accessibility & Mobile Ergonomics
- Minimum non-Navbar label size of `12px` (`text-xs` / `label-sm`) for comfortable scanning on high-DPI and mobile screens.
- High-contrast terracotta (`#8A4F3B`) `:focus-visible` outlines across interactive controls for clear keyboard navigation.
- `touch-action: manipulation` on `a`, `button`, and `[role="button"]` to eliminate the 300ms mobile tap delay.
- Explicit `width`/`height` reservations and responsive `<picture>` WebP portraits (`srcset`/`sizes`) to avoid layout shifts and preserve sharp rendering on Retina displays.
- Full `prefers-reduced-motion: reduce` support across WebGL washes, GSAP timelines, CSS transitions, and the intro overlay.

---

## 4. Architecture Overview

| Layer | Implementation |
| :--- | :--- |
| **Framework & Build** | React 19 + TypeScript (`tsc --noEmit`) + Vite 6 (`manualChunks`: `react-vendor`, `motion-vendor`, `icons-vendor`) |
| **Scroll Architecture** | Single full-window root scroll container (`#portfolio-scroll-container`, `100vw × 100dvh`, `overflow-y: auto`, hidden scrollbar across Chrome/Edge/Firefox/Safari) |
| **Animation Engines** | GSAP 3 (`ScrollTrigger`, `MotionPathPlugin`), CSS `@keyframes` ambient hover-float, HTML5 Canvas (`FooterVine`), shared WebGL shader (`WatercolorWash`) |
| **Heavy Feature Isolation** | `MarkdownReader` (ReactMarkdown, remark/rehype, KaTeX, Mermaid) is lazy-loaded via `React.lazy` + `Suspense` |
| **Styling & Typography** | Cormorant (display/headings), Lato (body), Source Code Pro (labels/code), Material Symbols Outlined (non-blocking `preload` stylesheets), cotton-paper grain overlay |
| **Content Source** | Structured data in `src/data/portfolioContent.ts`, `writingLinks.tsx`, and `src/data/tracedDoodles.ts` |

### Section Order
1. **Hero** (`SectionHero.tsx`) — Portrait, sequential watercolor washes, *Build. Create. Explore.* trace, swoosh, spiral arrow, flying paper plane, right-edge blue wash.
2. **About** (`SectionAbout.tsx`) — Engineering summary, *What I build / Where I focus*, Polaroid of Sri Basaveshwara Block (SIT Tumkur, 2027).
3. **Featured Projects & More** (`SectionProjects.tsx`) — HisabPro, Park Here, Root Analyser, Vyxen *(In Development)*, DORMEX-SIT, Declarative MD Engine, `movenlink`, `banker-lab`, `clean-n-adapt`, Lucent, Team Avalanche (`teamavalanche.site`), Web Terminal.
4. **How I Build** (`SectionPrinciples.tsx`) — Three core engineering principles.
5. **Capabilities** (`SectionSkills.tsx`) — Architecture & Scaling, CI/CD & DevOps, Frontend & Cross-Platform, Backend/Data/CLI.
6. **Focus** (`SectionFocus.tsx`) — Active engineering areas (*On My Radar*).
7. **Writings** (`SectionWritings.tsx`) — *Silicon Basics* multi-file series, Medium essays, and stories with bespoke covers.
8. **Education** (`SectionEducation.tsx`) — Scroll-revealed curvy timeline (`clip-path`) and stacked book illustration.
9. **Footer** (`SectionFooter.tsx`) — Dark charcoal surface, scroll-scrubbed botanical vine (`FooterVine.tsx`), single-line meta bar (`SP`, `Karnataka - 2027`, `Back to Top`, `End of notebook.`).

---

## 5. Final Engineering Decisions & Rationale

### Single Full-Window Scroll Container (`App.tsx`, `index.css`)
- **Decision:** Lock `html`, `body`, and `#root` to `overflow: hidden` and move scrolling to `#portfolio-scroll-container` (`100vw × 100dvh`, scrollbar hidden).
- **Why:** Keeps one clean vertical scrolling surface across desktop and mobile without showing an OS scrollbar over the full-bleed paper canvas.
- **Critical detail:** `ScrollTrigger.defaults({ scroller: rootRef.current })` passes the **DOM element ref** inside `useLayoutEffect`, never a string selector (GSAP scopes string selectors inside `gsap.context(..., sectionRef)`, which cannot resolve an ancestor container).

### Shared WebGL Watercolor Bloom (`src/utils/watercolorEngine.ts`, `components/WatercolorWash.tsx`)
- **Decision:** Render watercolor washes through a **single shared offscreen WebGL context** running an fBM wet-edge bloom shader, then blit each frame onto the wash's lightweight 2D `<canvas>`.
- **Why:**
  - Browsers cap concurrent WebGL contexts (~8–16); one shared context prevents context loss across 12+ washes.
  - Each wash stops `requestAnimationFrame` permanently once settled (`0%` idle CPU while scrolling).
  - Capped at `320px` (mobile) / `420px` (desktop) and `~30fps` during bloom to halve GPU→2D transfers while preserving soft organic paint edges.
  - Automatically falls back to a static `<img>` under `prefers-reduced-motion: reduce` or if WebGL is unavailable.
  - Completed washes never replay on backward scroll (`completedRef`).

### Viewport-Aware Animation Gate (`src/utils/washCoordinator.ts`, `index.css`)
- **Decision:** Track every wash's lifecycle (`pending` → `running` → `completed`) with a single shared `IntersectionObserver` scoped to `#portfolio-scroll-container`, toggling `.washes-animating` on `<html>`.
- **Why:** Prevents ambient `.hover-float*` animations from competing with active watercolor reveals in the current viewport, while never blocking navigation, scrolling, or clicks. Gates always release on completion, error, unmount, or reduced motion.

### Strict Sequential Hero Choreography (`components/SectionHero.tsx`)
- **Decision:** Pre-hide and position elements in `useLayoutEffect` before first paint, then run:
  1. Portrait washes bloom first (`faded-terracotta`, `warm-beige`, `muted-olive`).
  2. *Build. Create. Explore.* traces line by line.
  3. Portrait slides left (`x: centerOffset → 0`), text column reveals, swoosh draws bottom-to-top, spiral arrow draws, star appears, paper plane flies along its path.
  4. Right-edge blue wash blooms **last** after the hero timeline finishes.
  5. Hero ambient hover motion begins once the blue wash finishes.
- **Why:** Eliminates parallel visual clutter, prevents the portrait from snapping to center after washes paint, and prevents the swoosh/arrow/star from flashing early. Also **removed** the old programmatic `+60px / −60px` scroll nudge so the page never moves itself.

### Removing Structural Jitter (`index.css`, `App.tsx`)
- **Decision:** Removed `transition: transform 600ms` from `.reveal-section` and removed the redundant `App.tsx` mount stagger (`y: 40 → 0`) and premature `ScrollTrigger.refresh()`.
- **Why:** A CSS `transform` transition running simultaneously with GSAP frame-by-frame `transform` updates causes rubbery stuttering jitter.

### Non-Blocking Intro & Instant Content (`components/PageIntro.tsx`, `App.tsx`)
- **Decision:** Mount all sections immediately (`contentMounted = true`) and allow skipping the `PageIntro` overlay via click/tap/`Esc`/`Enter`/`Space`, plus instant skip under `prefers-reduced-motion: reduce`.
- **Why:** Decorative introductions must never trap visitors or hide content from the DOM.

### Footer Botanical Vine (`components/FooterVine.tsx`, `components/SectionFooter.tsx`)
- **Decision:** Scroll-scrubbed HTML5 Canvas vine (`start: 'top 75%'`, `end: 'bottom 98%'`, `scrub: 0.6`), flipped horizontally and vertically (`transform: scale(-1, -1)`), hidden on hamburger viewports (`hidden lg:block md:landscape:block`). **No watercolor washes in the footer.**
- **Why:**
  - Flipping H+V frames the top and right margins cleanly without adding extra height below the bottom divider line.
  - Matching the exact `Navbar` hamburger breakpoint keeps smaller screens uncluttered.
  - Stem completes at `progress = 0.88`, handing off the riding bud directly to the tip blossom at `0.945` so no branch grows past a bloomed flower.
  - Removing footer washes keeps focus strictly on the botanical vine and corner illustration (`footer-botanical-dark.png`).

### Education Curvy Timeline (`components/SectionEducation.tsx`)
- **Decision:** Reveal the curvy timeline SVG using GPU-composited `clip-path: inset(0% 0% ...% 0%)` on an HTML wrapper `<div>`.
- **Why:** Avoids a Chromium bug where combining `pathLength={1}` + `vectorEffect="non-scaling-stroke"` + `preserveAspectRatio="none"` miscalculates stroke dash lengths across screen sizes.

---

## 6. Asset Catalog (`public/assets/`)

### `hero/` — Hero Portrait & Handwritten Note
| File | Size | Purpose |
| :--- | ---: | :--- |
| `snehil-portrait-sm.webp` | 61.2 KB | Primary WebP hero portrait (`550×920`, `-88.3%` vs PNG) |
| `snehil-portrait-md.webp` | 110.0 KB | Primary WebP hero portrait (`825×1380`, `-90.5%` vs PNG) — preloaded LCP |
| `snehil-portrait-lg.webp` | 175.7 KB | Primary WebP hero portrait (`1100×1840`, `-94.4%` vs PNG) |
| `snehil-portrait-sm/md/lg.png` | 523.8 / 1,162.1 / 3,137.5 KB | PNG fallback sources inside `<picture>` |
| `build-create-explore.png` | 127.4 KB | Handwritten *Build. Create. Explore.* annotation revealed line by line |

### `washes/` — Watercolor Pigment Washes (WebP)
| File | Size | Where Used |
| :--- | ---: | :--- |
| `warm-beige-wash.webp` | 131.8 KB | Hero portrait background wash (Stage 1) |
| `faded-terracotta-wash.webp` | 133.0 KB | Hero portrait (Stage 1) & About polaroid |
| `muted-olive-wash.webp` | 131.5 KB | Hero portrait (Stage 1) & About polaroid |
| `hero-light-blue-wash.webp` | 91.8 KB | Hero right edge (Stage 4, blooms last) |
| `corner-top-right.webp` | 201.5 KB | Featured Projects (HisabPro corner) |
| `dark-terracotta-cloud.webp` | 113.9 KB | Vyxen dark feature card |
| `edge-wash-left.webp` | 178.2 KB | How I Build (Principles) left edge |
| `section-background-wash.webp` | 321.1 KB | Capabilities (Skills) atmospheric wash |
| `dusty-blue-cloud.webp` | 179.2 KB | Capabilities (Skills) right margin |
| `edge-wash-right.webp` | 170.2 KB | Focus right edge |
| `blue-terracotta-overlap.webp` | 211.1 KB | Writings left margin |
| `corner-bottom-right.webp` | 246.4 KB | Education bottom-right corner |
| `nav-warm-beige-wash.webp` | 185.3 KB | Mobile/tablet navigation overlay |
| `nav-terracotta-cloud.webp` | 187.4 KB | Mobile/tablet navigation overlay |
| `brush-swipe-terracotta.webp`, `pigment-dab-blue.webp`, `pigment-dab-olive.webp` | 73.1 / 95.5 / 101.5 KB | Supporting watercolor palette assets |

### `doodles/` — Vector Line Art & Accents (SVG)
| Files | Size Range | Purpose |
| :--- | ---: | :--- |
| `arrow-curved-down.svg`, `arrow-straight.svg` | 3.5–3.7 KB | Hand-drawn directional arrows (`TracedDoodle` mask tracing) |
| `circle-marks.svg`, `circle-rough.svg` | 2.9–5.9 KB | Sketch circles (e.g., Capabilities section) |
| `flight-path-loop.svg` | 5.3 KB | Looped flight path reference |
| `swirl-flourish.svg`, `swirl-spiral.svg` | 6.3–7.0 KB | Swirl flourishes traced inside-out on scroll (Education, etc.) |
| `sparkle-cluster-burst.svg`, `sparkle-cluster-three.svg`, `star-four-point-outline.svg`, `ink-specks.svg` | 4.5–8.0 KB | Editorial star/sparkle accents and ink specks |

### `illustrations/` — Botanical & Subject Artwork (PNG)
| File | Size | Purpose |
| :--- | ---: | :--- |
| `footer-botanical-dark.png` | 402.6 KB | Bottom-left dark botanical artwork in Footer (`w-[310px]`) |
| `footer-tall-leaf.png` | 137.4 KB | Tall dusty-blue leaf branch along right margin of Writings |
| `vyxen-botanical-dark.png` | 612.0 KB | Dark botanical flower composition on Vyxen feature card |
| `beige-leaf-branch.png` | 173.8 KB | Warm beige leaf branch accent in Focus section |
| `blue-botanical-flower.png` | 607.8 KB | Blue botanical floral accent |
| `olive-leaf-sprig.png` | 325.3 KB | Olive leaf sprig (mobile nav overlay / botanical accent) |
| `markdown-page.png` | 235.7 KB | Editorial page icon (mobile nav overlay) |
| `notebook-pencil.png` | 63.3 KB | Notebook & pencil illustration (Writings) |
| `open-ledger.png` | 250.9 KB | Open ledger illustration (Projects) |
| `map-pin-route.png` | 178.7 KB | Route & map pin illustration (Park Here) |
| `render-beyond-limits.png` | 171.8 KB | Editorial illustration asset |

### `photos/` — Photography & Editorial Covers
| File | Size | Purpose |
| :--- | ---: | :--- |
| `about-field-notes.webp` | 109.2 KB | Cropped `1052×900` Sri Basaveshwara Block photo, SIT Tumkur (bus & right poles removed, full top/bottom preserved) |
| `writing-silicon-basics.jpg` | 51.3 KB | Cover for *Silicon Basics* CS notes series |
| `writing-ai-knowledge.jpg` | 61.1 KB | Cover for *The Knowledge We Lose While AI Helps Us Build* |
| `writing-split-factorial.jpg` | 48.8 KB | Cover for *Understanding Split Factorial Calculation* |
| `writing-dreamy-destiny.jpg` | 86.7 KB | Cover for *Dreamy Destiny* serial |
| `writing-how-we-think.jpg` | 73.2 KB | Cover for *How Do We Even Think?* |
| `writing-the-null.jpg` | 57.6 KB | Cover for *The Null* |
| `writing-cover-primary.png`, `writing-cover-secondary.png` | 893.4 / 720.7 KB | Fallback/legacy writing covers |

### `textures/` — Paper Grain & Torn Masking Tape
| File | Size | Purpose |
| :--- | ---: | :--- |
| `ivory-paper-grain.png` | 139.5 KB | Repeating tactile cotton-paper overlay (`mix-blend-mode: multiply`) |
| `charcoal-paper-grain.png` | 135.3 KB | Repeating dark paper texture for Vyxen card and Footer |
| `tape-beige.png`, `tape-light-blue.png`, `tape-terracotta.png`, `tape-warm-beige.png`, `tape-blue.png`, `tape-sage.png`, `tape-lavender.png` | 46.0–56.1 KB | 7 masking-tape chip backgrounds with unique jagged torn edges (`nth-child(7n+...)`) |

### `vine/` — Footer Canvas Vine Sprites
| File | Size | Purpose |
| :--- | ---: | :--- |
| `leaf-1.png` – `leaf-4.png` | 39.6–42.7 KB | Unfurling leaves placed along the vine nodes |
| `flower-terracotta.png`, `flower-blue.png` | 406.2 / 294.9 KB | Alternating blossoms anchored directly by their yellow base to the stem |
| `bud.png` | 72.0 KB | Growing tip bud & pre-bloom flower stage |
| `lotus.png` | 607.9 KB | Lotus blossom opening along the sweep |

---

## 7. Asset Credits & Provenance

No external stock-photo URLs are used on the rendered page. All visual media is either original personal photography, project artifacts, custom-prepared artwork, or open-source software/typography:

| Category | Assets | Origin & Credit |
| :--- | :--- | :--- |
| **Personal Photography** | `snehil-portrait-*.webp/.png`, `about-field-notes.webp` (Sri Basaveshwara Block, SIT Tumkur) | Original photographs by **Snehil Pandey**; portrait cropped/optimized to responsive RGBA WebP, campus photo cropped and converted to WebP for clean Polaroid framing. |
| **Project Media & Screenshots** | `public/projects/hisab-pro/*`, `park-here/*`, `root-analyser/*`, `md-renderer/*`, `vyxen/*` | Original product screenshots, demos, and hardware prototype media captured from Snehil Pandey’s projects. |
| **Writing Editorial Covers** | `writing-silicon-basics.jpg`, `writing-ai-knowledge.jpg`, `writing-split-factorial.jpg`, `writing-dreamy-destiny.jpg`, `writing-how-we-think.jpg`, `writing-the-null.jpg` | Custom editorial-style illustrations art-directed for each essay/story series in this portfolio (matching the ivory, terracotta, olive, and dusty-blue notebook palette). |
| **Watercolor Washes, Doodles, Botanical Artwork & Textures** | `public/assets/washes/*`, `doodles/*`, `illustrations/*`, `textures/*`, `vine/*`, `hero/build-create-explore.png` | Custom-supplied and tailored artwork (color-graded masking-tape variations with unique torn edges, WebP-optimized pigment washes, SVG line art prepared for scroll-mask tracing, botanical illustrations, and `FooterVine` sprites). |
| **Typography & Icons** | **Cormorant**, **Lato**, **Source Code Pro**, **Material Symbols Outlined** | Open-source fonts served via Google Fonts (non-blocking `preload` stylesheets), plus **Lucide React** icons. |
| **Core Libraries & Rendering** | React 19, TypeScript, Vite 6, GSAP 3 (`ScrollTrigger`, `MotionPathPlugin`), Framer Motion, React Markdown (`remark-gfm`, `remark-math`, `rehype-katex`, `rehype-raw`), KaTeX, Mermaid | Open-source libraries listed in `package.json`. |
| **Design Direction & Code** | Concept, editorial art direction, content, project architecture, and final QA | **Snehil Pandey** (with iterative AI-assisted engineering, asset preparation, and illustration workflows). |

---

## 8. Development Commands

```bash
npm run dev       # Start Vite dev server
npm run lint      # Strict TypeScript check (tsc --noEmit)
npm run build     # Production build to dist/
npm run preview   # Preview production build locally
```

---

## 9. Known Technical Debt / Future Improvements

- **Build-time Tailwind CSS:** `index.html` currently loads `cdn.tailwindcss.com?plugins=typography` at runtime; migrating to compiled Tailwind via Vite will remove that startup main-thread cost.
- **Project gallery GIFs:** `public/projects/hisab-pro/*.gif` (~121 MB total, loaded only when the gallery modal opens) can be converted to MP4/WebM for much faster gallery playback.
- **Inline base64 assets:** Some SVG/PNG illustrations inside `SectionAbout.tsx`, `SectionProjects.tsx`, `SectionSkills.tsx`, and `SectionEducation.tsx` are embedded as data URIs, inflating raw `index.js` (`~1.6 MB` raw / `~700 kB` gzip). Moving them to `public/assets/` will reduce JS parse time.
- **Unified GSAP ambient gate:** `TracedDoodle.tsx`'s infinite GSAP float and `App.tsx`'s `.floating-doodle` GSAP floats currently run independently of the `.washes-animating` CSS gate.
