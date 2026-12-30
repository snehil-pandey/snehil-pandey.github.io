# Snehil Pandey — Engineering Portfolio

A personal portfolio built with **React 19**, **TypeScript**, **Vite 6**, **Tailwind CSS 3**, **GSAP 3**, and **Framer Motion**. It is laid out as an engineer's field notebook: warm paper, watercolor pigment washes, hand-drawn doodles, real project artifacts, and a matching dark theme.

**Case study:** Read the documentary write-up with screenshots, animation tables, and lab benchmarks in [`docs/case-study/CASE_STUDY.md`](docs/case-study/CASE_STUDY.md).

<!-- Screenshot placeholders — replace with final captures -->
| Light Theme | Dark Theme |
| :---: | :---: |
| [Light theme screenshot](docs/screenshots/light.png) | [Dark theme screenshot](docs/screenshots/dark.png) |

---

## 1. The Design Idea — *An Engineer's Field Notebook*

Instead of glowing cards and terminal tropes, the page borrows from a physical cotton-paper sketchbook:

- **Paper:** Light mode uses warm ivory (`#FBF9F4`) with a repeating grain overlay (`mix-blend-mode: multiply`). Dark mode is the same notebook at night: a warm near-black / greyish-brown base (`#181715`, alternate `#1C1B19`, raised `#211F1D` / `#292623`, footer `#100F0E`) rather than blue or pure black.
- **Pigment:** Muted watercolor washes (warm stone, faded terracotta, muted olive, dusty blue) bloom from the center with a wet edge before settling into the page.
- **Doodles & Desk Artifacts:** A traced handwritten note (*Build. Create. Explore.*), torn masking-tape tag chips, scroll-traced SVG ink doodles, and a Polaroid snapshot of Sri Basaveshwara Block (SIT Tumkur).
- **Motion:** Reveals run sequentially (washes → handwriting → portrait glide and text → blue edge wash → ambient hover), never all at once.

---

## 2. Design Principles

1. **Restraint over spectacle:** Every wash, illustration, and motion has to serve the page.
2. **Reveal first. Settle second. Ambient motion last.** Primary reveals finish before idle hover motion starts.
3. **Instant content, optional polish:** Sections mount immediately, the intro overlay can be skipped, and `prefers-reduced-motion: reduce` shows the settled page right away.
4. **Evidence over hype:** Real screenshots, hardware photos, honest status labels, and direct links to code and notes.

---

## 3. Responsive Design

Breakpoint constants live in [`src/constants/breakpoints.ts`](src/constants/breakpoints.ts):
- **Hamburger:** `(max-width: 1023px) and (orientation: portrait), (max-width: 767px)`
- **Desktop:** `(min-width: 1024px), (min-width: 768px) and (orientation: landscape)`

| Area | Hamburger (phones & portrait tablets) | Desktop (landscape tablets & up) | Why |
| :--- | :--- | :--- | :--- |
| **Navbar** | Menu button opens full-screen overlay; overlay wash/art images wait until first open | Inline anchor links + theme toggle | Avoids loading hidden overlay art on initial visit |
| **Hero** | Portrait stacked above text; starts centered, glides upward; `max-height: 700px` sizes portrait to `195px` | Two-column layout; portrait glides left | Keeps name and both CTAs above the fold on short phones |
| **Projects** | Single-column flow with compact cards | Alternating wide feature rows; Vyxen sits on a dark surface | Preserves readability on narrow screens and rhythm on wide ones |
| **Education** | Accordion (`openIdx` defaults to `0`, `aria-expanded` / `aria-controls`) | Expanded cards + scrubbed curvy SVG timeline (`clip-path`) | Avoids tall scrolling walls on small screens while keeping the timeline on desktop |
| **Footer** | `FooterVine` hidden; two lazy watercolor washes (`lg:hidden md:landscape:hidden`) | Scroll-scrubbed `FooterVine` + bottom-left botanical art, no washes | Keeps smaller screens uncluttered without leaving the footer bare |

---

## 4. Working Across Devices

- **Adaptive watercolor pixel budget (`src/utils/washQuality.ts`):** Three levels with zero layout/CSS change — `high` (`420px` desktop / `320px` mobile, max `176,400 px`, uncapped), `medium` (`320` / `240`, max `102,400 px`, uncapped), `constrained` (`240` / `192`, max `57,600 px`, `30 fps` cap using elapsed time). Step-down requires `12` slow raw `requestAnimationFrame` intervals (`> 34 ms`) plus a `3 s` cooldown; step-up requires `30` fast raw intervals (`< 20 ms`) plus a `6 s` cooldown. Samples are ignored right after page load (`1.5 s`), tab return (`1 s`), and resize (`0.8 s`).
- **Finished washes stay sharp:** Quality step-downs affect only animating or unstarted washes. Theme switches and debounced resizes redraw finished washes at the current level or higher.
- **WebGL loss & missing WebGL (`src/utils/watercolorEngine.ts`):** One shared offscreen WebGL context blits to 2D wash canvases using a grow-only backing store and scissor sub-rect. On `webglcontextlost`, washes switch to static `<img>` fallbacks; on `webglcontextrestored`, shaders/buffers/textures rebuild and canvases redraw without replaying completed blooms. Missing WebGL falls back straight to static `<img>` elements.
- **Off-screen & hidden-tab pausing:** `WatercolorWash` pauses via `IntersectionObserver` (`rootMargin: '25% 0px 25% 0px'`) and `src/utils/visibility.ts` (`visibilitychange`, `pagehide`/`pageshow`). `FooterVine` caches per-theme sprites, skips `< 0.5 px` tip deltas, debounces resize (`150 ms`), and gates on visibility.
- **Lighter images & deferred loading:** Resized copies for small displays (`open-ledger-sm.png`, `map-pin-route-sm.png`), WebP for `hardware_sensor_setup.webp` (PNG kept for gallery), and `MarkdownReader` lazy-loaded via `React.lazy`.
- **Reduced motion & cleanup:** `prefers-reduced-motion: reduce` disables WebGL bloom, GSAP timelines, and CSS transitions. `Navbar.handleScroll` is throttled to one `rAF`, and modals cancel focus `rAF` calls on unmount.

---

## 5. Measured Results (Lab Data)

Collected in **headed Chromium with hardware WebGL** (`ANGLE / Intel(R) UHD Graphics`), `1440×900`, on a Windows laptop (Intel i3, 4 GB RAM). These are local lab numbers from files in `perf/`, not field RUM data.

| Change | Metric | Before | After | Source |
| :--- | :--- | ---: | ---: | :--- |
| **Phase 1–2** (`ea2008e`): grow-only WebGL blit, off-screen wash pause, `rAF` scroll throttle | Profile A scroll (10.5s, 3-run median) | `371` frames, p95 `66.8 ms`, `>25ms`: `32.8%` | `572` frames, p95 `33.3 ms`, `>25ms`: `7.5%` | `perf/phase2-trace-baseline.json` |
| **Tailwind build-time** (`ece2b68`): Play CDN removed | Profile A FCP / LCP (3-run median) | `1,072 ms` / `1,072 ms` | **`440 ms` / `440 ms`** | `perf/tailwind-compare/strict/fcp-lcp.json` |
| **Tailwind build-time** (`ece2b68`) | Profile B (4× CPU) FCP / LCP (3-run median) | `3,368 ms` / `3,368 ms` | **`1,308 ms` / `1,308 ms`** | `perf/tailwind-compare/strict/fcp-lcp.json` |
| **Tailwind build-time** (`ece2b68`) | Profile A scroll (10.5s, 5-run median) | `572` frames, p95 `33.3 ms`, `>25ms`: `7.5%` | `579` frames, p95 `33.3 ms`, `>25ms`: `7.1%` | `perf/tailwind-scroll-5run.json` |
| **Tailwind build-time** (`ece2b68`) | Play CDN `MutationObserver` in trace | `61.8 ms` | **`0.0 ms`** (`count=0`) | `perf/phase2-trace-baseline.json`, `perf/tailwind-scroll-5run.json` |
| **Phase 3** (`1c48b03`): uncapped `high`/`medium` rAF, adaptive budget, context recovery | Profile A scroll (10.5s, 3-run median) | `579` frames, p95 `33.3 ms`, `>25ms`: `7.1%` | **`611` frames, p95 `17.0 ms`, `>25ms`: `2.8%`** | `perf/phase3-shots/phase3-rev-verify.json` |
| **Phase 1 leak check** (20 open/scroll cycles) | Heap / DOM / Listeners / Canvases | Cycle 1: `13.19 MB`, `939` DOM, `388` listeners | Cycle 20: `14.06 MB`, `939` DOM, `390` listeners, `15` canvases | `perf/phase1-leak.json` |

---

## 6. Accessibility

Only items verified directly in code or tests:
- Semantic `aria-label` / `aria-pressed` on the theme toggle, `aria-expanded` / `aria-controls` on Education accordion buttons, and `aria-hidden="true"` on decorative washes, doodles, and botanical artwork.
- Visible `:focus-visible` outlines (`var(--focus-ring)`) and `touch-action: manipulation` on interactive elements.
- `prefers-reduced-motion: reduce` respected by `WatercolorWash`, `SectionEducation`, `SectionFooter`, and CSS transitions.
- Keyboard dismissal (`Esc`) supported on the intro overlay and modals.

---

## 7. Architecture & Key Decisions

- **Single scroll container:** `html`, `body`, and `#root` stay locked; `#portfolio-scroll-container` (`100vw × 100dvh`, scrollbar hidden) is the single vertical scroll surface. `ScrollTrigger.defaults({ scroller })` uses the DOM element ref, not a string selector.
- **Compiled Tailwind CSS 3:** Built at compile time via `tailwindcss@^3.4.17`, `postcss`, `autoprefixer`, and `@tailwindcss/typography@^0.5.16` ([`tailwind.config.cjs`](tailwind.config.cjs)). Color tokens live as CSS variables under `:root` / `[data-theme="dark"]` in [`index.css`](index.css).
- **Theme asset mapping:** [`src/data/themeAssets.ts`](src/data/themeAssets.ts) selects light or dark artwork so inactive theme files are not loaded upfront.
- **Coordinated animation gate:** `src/utils/washCoordinator.ts` toggles `.washes-animating` on `<html>` while visible washes are still blooming so CSS hover-float animations wait until reveals settle.
- **Curvy Education timeline:** Revealed with GPU-composited `clip-path: inset(...)` to avoid `pathLength` + `non-scaling-stroke` rendering quirks.
- **Asset catalog:** Full verified table of light, dark, and project files moved to [`docs/ASSETS.md`](docs/ASSETS.md).

---

## 8. Run Locally

```bash
npm install
npm run dev       # Vite dev server
npm run lint      # TypeScript check (tsc --noEmit)
npm run build     # Production build to dist/
npm run preview   # Serve dist/ locally
```

On Windows PowerShell where `npm.ps1` is blocked, use `npm.cmd`.

## 9. Deploy to GitHub Pages

The `main` branch is built and deployed by [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). To enable deployment, set the repository's **Settings → Pages → Build and deployment** source to **GitHub Actions**. The workflow can also be run manually from the Actions tab.

---

## 10. Credits

- **Concept, content, code & photography:** Snehil Pandey (portrait and SIT Tumkur campus photo; project screenshots and hardware media from own projects).
- **Artwork & textures:** Custom-supplied washes, doodles, botanical artwork, vine sprites, writing covers, paper grain, and masking-tape textures.
- **Typography & icons:** Cormorant, Lato, Source Code Pro, Material Symbols Outlined (Google Fonts), and Lucide React.
- **Libraries:** React 19, TypeScript, Vite 6, Tailwind CSS 3, GSAP 3, Framer Motion, React Markdown, KaTeX, Mermaid.
- **AI assistance:** Used iteratively for engineering implementation, debugging, verification scripts, and parts of asset/illustration preparation. All commits and final choices were reviewed by Snehil Pandey.

---

## 11. Limitations & Next Steps

- **Device coverage:** Verified in Chromium desktop/emulated viewports (`360–1920px`) on one Windows laptop (Intel i3, 4 GB RAM, Intel UHD GPU). Real phones, Safari/iOS WebKit, and Firefox still need physical testing.
- **Accessibility audit:** Full screen-reader testing (NVDA/VoiceOver) and automated WCAG contrast verification across all tags and muted dark-mode captions have not yet been run.
- **Remaining technical debt:**
  - Inline base64 SVG/PNG data URIs in section components inflate `index.js` (`~1.6 MB` raw).
  - `gs` in `package.json` appears unused and awaits approval to remove.
  - GSAP ambient floats in `TracedDoodle.tsx` and `App.tsx` are not yet tied into the `.washes-animating` CSS gate.
