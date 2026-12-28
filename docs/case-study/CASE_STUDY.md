# Building an Engineer's Field Notebook — Case Study

A documentary account of the design, code, trade-offs, and measured performance of my portfolio (`dark-theme` branch, HEAD `1c48b03`). Every file path matches this repository, and every number comes directly from files in `perf/` or disk byte counts.

---

## One-Page Summary (2-Minute Read)

**The idea:** Instead of glowing cards and terminal clichés, I built a personal portfolio that reads like an engineer's cotton-paper field notebook: warm ivory paper in light mode, warm near-black paper in dark mode, muted watercolor washes, ink doodles, torn masking-tape tags, and real project artifacts.

**Who it is for & what they should remember:** Recruiters, engineering managers, freelance clients, and developers. Five minutes after closing the tab, I want them to remember two things: I care about design and detail, and I can make a media-heavy site run smoothly on weak hardware.

### Five Key Design Decisions

| Decision | Image |
| :--- | :--- |
| **1. Strict sequential hero entrance** — portrait washes bloom first, *Build. Create. Explore.* traces, the portrait glides left (or up on phones), and the right-edge blue wash blooms last so the reader is never hit with everything at once. | ![Desktop hero entrance in six frames showing washes, handwriting, portrait glide, swoosh, paper plane, and final blue wash](images/strip-hero-entrance-desktop.webp) *Hero entrance sequence on desktop (`1440×900`, `components/SectionHero.tsx`).* |
| **2. Warm near-black dark mode, not blue** — blue night tones felt funky and broke the warm notebook feel, so dark mode uses `#181715` / `#100F0E` with colourful botanical artwork. | ![Dark mode hero section showing warm near-black paper with terracotta, amber, rose, and teal accents](images/sec-hero-dark-1440.webp) *Dark theme hero (`#181715` base, `index.css`).* |
| **3. Problem-first projects & Vyxen contrast** — HisabPro leads because it is real-world work with the most depth; Vyxen sits on a dark card to signal an ambitious, experimental, unfinished project. | ![Dark Vyxen experimental feature card with botanical artwork contrasting against surrounding project layout](images/sec-projects-vyxen-dark-1440.webp) *Vyxen feature card (`components/SectionProjects.tsx`).* |
| **4. Phone-first hero & Education accordion** — on menu-sized screens, the hero portrait sits centered above the text and glides up; Education collapses to an accordion defaulting to my current degree so the timeline doesn't feel cramped. | ![Five-frame phone hero entrance showing portrait centered above text and gliding up](images/strip-hero-entrance-phone-390.webp) *Phone hero entrance at `390×844` (`components/SectionHero.tsx`).* |
| **5. Scroll-scrubbed botanical vine footer** — a dark contact block with a scroll-drawn vine that anchors the end of the notebook (and swaps to two washes on menu-sized screens). | ![Five-frame footer vine filmstrip showing stem growth from root through riding bud to full tip flower bloom](images/strip-footer-vine.webp) *Footer vine scroll progression (`components/FooterVine.tsx`).* |

### Three Measured Results (Lab Data, Windows i3 / 4 GB RAM, Headed Chromium)
1. **Scroll smoothness (`10.5 s` fixed-speed, Profile A):** `371` frames / p95 `66.8 ms` (`perf/phase0-headed-gpu-baseline.json`) → **`611` frames / p95 `17.0 ms`** (`>25 ms`: `2.8%`, `perf/phase3-shots/phase3-rev-verify.json`).
2. **First paint & LCP (3-run median, after removing Tailwind Play CDN):** Profile A `1,072 ms` → **`440 ms`** (`-59.0%`); Profile B (4× CPU) `3,368 ms` → **`1,308 ms`** (`-61.2%`) (`perf/tailwind-compare/strict/fcp-lcp.json`).
3. **Play CDN `MutationObserver` overhead:** `61.8 ms` (`perf/phase2-trace-baseline.json`) → **`0.0 ms`** (`count=0`, `perf/tailwind-scroll-5run.json`).

### Honest Limitations
- Tested only in Chromium on one Windows laptop (Intel i3, 4 GB RAM, Intel UHD Graphics). No physical phone, Safari/iOS WebKit, or Firefox testing yet.
- No full screen-reader audit (NVDA/VoiceOver) or automated WCAG contrast check across every tag and muted dark-mode label.
- `public/projects/hisab-pro/*.gif` totals ~118.6 MB inside the gallery modal; inline base64 artwork inflates `dist/assets/index-*.js` (~1.6 MB raw).
- The footer is right at the edge of being too busy, and the hero/footer animations are partly there to show design skill.

---

## 1. Opening

This portfolio is built for four groups: **recruiters**, **engineering managers**, **freelance clients**, and **other developers**. I wanted a site that introduces my actual work honestly—status labels like *In Development*, real hardware photos, and readable engineering notes—without pretending every side project is a finished SaaS product.

If someone remembers just one thing after leaving, it should be that **I care about design and detail, and I can make a heavy visual page run smoothly on weak hardware**.

---

## 2. The Idea, and What I Deliberately Avoided

The central metaphor is an **engineer's field notebook**:
- **Ivory cotton paper** in light mode (`#FBF9F4`) and **warm near-black paper** in dark mode (`#181715`), both overlaid with subtle repeating grain.
- **Watercolor pigment** that blooms from the center with a wet edge before soaking quietly into the background.
- **Ink botanicals and doodles** drawn along their actual SVG paths as you scroll.
- **Editorial typography** pairing a warm serif (`Cormorant`) with a clean sans (`Lato`) and monospace metadata (`Source Code Pro`).

**What I deliberately avoided:**
- Neon dark themes, glowing borders, and terminal-style developer clichés.
- Parallel entrance animations where everything fades and slides simultaneously.
- Blocking visitors behind a mandatory loader or hiding content until JavaScript timelines finish.
- Blue/plum night palettes—earlier dark-theme work used blue tones, which looked funky and stopped feeling like the same warm notebook.

**Honesty about restraint:** My core rule is that decoration supports the work and never competes with it. In practice, the **footer sits right at the limit** of what still feels restrained, and both the hero and footer animations are partly there to show off design and motion craft.

---

## 3. Visual System

### Colour Tokens (`index.css`)

| Role | Light (`:root` / `[data-theme="light"]`) | Dark (`[data-theme="dark"]`) | Where Used |
| :--- | :--- | :--- | :--- |
| Main background (`--bg`) | `#FBF9F4` | `#181715` | Page canvas & sections |
| Alternate background (`--bg-alt`) | `#FBF9F4` | `#1C1B19` | Subtle section contrast |
| Surface (`--surface`) | `#F0EEE9` | `#211F1D` | Subtle containers, inline code |
| Raised surface (`--surface-raised`) | `#F5F3EE` | `#292623` | Elevated surfaces, table headers |
| Footer (`--footer`) | `#141517` | `#100F0E` | Footer & deep surfaces |
| Primary text (`--text`) | `#1B1C19` | `#E9E0D4` | Headings & primary copy |
| Secondary text (`--text-secondary`) | `#3C3E42` | `#BDB1A2` | Body descriptions |
| Muted text (`--text-muted`) | `#6E6F73` | `#92877B` | Labels, metadata, captions |
| Divider (`--divider`) | `#D5D4CE` | `#35312D` | Default rule colour |
| Primary CTA (`--hero-cta-bg` / `fg`) | `#1B1C1E` / `#FFFFFF` | `#B77B62` / `#100F0E` | Hero & primary buttons |
| Primary hover (`--btn-primary-hover`) | `#303032` | `#D99A76` | Button hover state |
| Focus ring (`--focus-ring`) | `#8A4F3B` | `#D99A76` | `:focus-visible` outlines |
| Hero surname (`--hero-surname-color`) | `#1B1C19` | `#D69BAA` | *Pandey* accent in dark mode |
| Navbar pill (`--nav-pill-bg`) | `rgba(251, 249, 244, 0.88)` | `rgba(24, 23, 21, 0.88)` | Scrolled floating navbar |
| Accents | Olive `#6E7861`, Terracotta `#8A4F3B`, Stone `#D2C6B2`, Dusty Blue `#95AEC3` | Terracotta `#B77B62`, Rose `#C18C91`, Pink `#D69BAA`, Amber `#D99A76`, Olive `#849477`, Sage `#A0A78A`, Violet `#A98ACB`, Periwinkle `#9294C7`, Cyan `#75A9B0`, Champagne `#D9C5A5` | Highlights, separators, dark botanicals |

### Type Scale (`tailwind.config.cjs`)
- **Display / Headline / Title:** `"Cormorant"`, `"Instrument Serif"`, serif (`display-lg`: `64px / 68px`, mobile `32px / 36px`; `headline-lg`: `40px / 46px`, mobile `28px / 34px`; `headline-md`: `28px / 34px`).
- **Body:** `"Lato"`, `"Inter"`, sans-serif (`body-lg`: `16.5px / 28px`, `body-md`: `15px / 25px`, `body-sm`: `14px / 22px`).
- **Labels / Code:** `"Source Code Pro"`, monospace (`label-lg`: `12px / 16px`, `label-sm`: `12px / 16px`).

### Details: Buttons, Tags, Tape, Dividers & Artwork

| Light Theme | Dark Theme |
| :---: | :---: |
| ![Light mode hero buttons on hover](images/detail-buttons-hover-light.webp) *Primary & outline buttons on hover (light).* | ![Dark mode hero buttons on hover](images/detail-buttons-hover-dark.webp) *Primary & outline buttons on hover (dark).* |
| ![Light mode focus-visible outline on hero button](images/detail-buttons-focus-light.webp) *`:focus-visible` ring (light).* | ![Dark mode focus-visible outline on hero button](images/detail-buttons-focus-dark.webp) *`:focus-visible` ring (dark).* |
| ![Light mode torn masking-tape tag chips](images/detail-tags-tape-light.webp) *7 torn tape chip variants (`nth-child(7n+...)`, light).* | ![Dark mode torn masking-tape tag chips](images/detail-tags-tape-dark.webp) *Dark torn tape variants (pure visual variety).* |
| ![Light mode projects section divider](images/detail-divider-projects-light.webp) *Light divider (`--sep-projects`).* | ![Dark mode projects section divider](images/detail-divider-projects-dark.webp) *Amber-tinted dark divider (`--sep-projects`).* |

![Four-frame hover and focus state strip on hero buttons](images/strip-hover-states.webp)
*Button states from rest → primary hover → outline hover → keyboard focus-visible.*

All artwork is mapped per theme through `src/data/themeAssets.ts` so inactive theme files are not loaded upfront. Full file counts and byte sizes live in [`../ASSETS.md`](../ASSETS.md).

---

## 4. Section-by-Section Chapters

### 4.0 Chrome & Overlays (`PageIntro.tsx`, `Navbar.tsx`, `ThemeTransitionOverlay.tsx`)

- **What you see:** On first visit, an `SP` monogram draws onto the screen (`PageIntro`). A fixed top `Navbar` shows `SP`, section anchors, and the theme toggle; after scrolling, it morphs into a floating rounded pill. Clicking the toggle plays a direction-aware veil (`ThemeTransitionOverlay`) that reads *NIGHT PAPER* or *DAY PAPER* while swapping themes.
- **Why:** The floating pill keeps navigation reachable without feeling heavy or covering much of the page. Both overlays are skippable or brief so the site feels like turning a page rather than reloading.
- **Phone & tablet:** Uses the shared breakpoint in `src/constants/breakpoints.ts`: `HAMBURGER_MQ = (max-width: 1023px) and (orientation: portrait), (max-width: 767px)`. Hidden mobile-menu overlay images wait until the menu is opened (`hasOpenedMenu`).

| Light Theme | Dark Theme |
| :---: | :---: |
| ![Light navbar at top of page](images/detail-navbar-top-light.webp) *Navbar at top (light).* | ![Dark navbar at top of page](images/detail-navbar-top-dark.webp) *Navbar at top (dark).* |
| ![Light scrolled floating pill navbar](images/detail-navbar-scrolled-light.webp) *Floating pill after scrolling (light).* | ![Dark scrolled floating pill navbar](images/detail-navbar-scrolled-dark.webp) *Floating pill after scrolling (dark).* |
| ![Keyboard focus ring on light theme toggle](images/detail-toggle-focus-light.webp) *Theme toggle `:focus-visible` (light).* | ![Keyboard focus ring on dark theme toggle](images/detail-toggle-focus-dark.webp) *Theme toggle `:focus-visible` (dark).* |

| Detail & Filmstrips |
| :---: |
| ![Dark mobile navigation overlay after stagger settles](images/detail-mobile-menu-dark-390.webp) *Open mobile menu (`390×844`, dark, settled).* |
| ![Four-frame page intro monogram drawing strip](images/strip-page-intro.webp) *`PageIntro` `SP` monogram draw.* |
| ![Four-frame theme switch transition from light through night paper veil to dark](images/strip-theme-switch.webp) *`ThemeTransitionOverlay` light → dark swap.* |
| ![Four-frame mobile menu open and close strip](images/strip-mobile-menu-open-close.webp) *Mobile menu open/close (`390×844`).* |

| Animation | Trigger | Direction | Start → End | Duration | Delay | Easing | File:Line | Reason |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `S` outline draw | Mount | Along path | `strokeDashoffset: len → 0` | `1.3s` | `0s` | `power2.inOut` | `PageIntro.tsx:86` | Intro monogram reveal |
| `S` fill fade | Timeline | Opacity | `0 → 1` | `0.7s` | `-=0.25` | `power2.out` | `PageIntro.tsx:94` | Soft fill handoff |
| `P` slide-in | Timeline | Right → left | `x: 12 → 0`, `opacity: 0 → 1` | `0.85s` | `+=0.1` | `power2.out` | `PageIntro.tsx:106` | Completes `SP` mark |
| Theme veil cover | Click toggle | Opacity + scale | `veil 0 → 1`, `mark 0.94 → 1` | `0.26s` / `0.22s` | `0s` / `-=0.1` | `power2.inOut` / `power2.out` | `ThemeTransitionOverlay.tsx:73` | Hides synchronous theme swap |
| Theme veil reveal | After readiness | Opacity + upward | `mark y: 0 → -4`, `veil 1 → 0` | `0.18s` / `0.28s` | `0s` / `-=0.1` | `power2.in` / `power2.out` | `ThemeTransitionOverlay.tsx:66` | Reveals destination theme |

*Snippet (`Navbar.tsx` concept):* Scroll listener updates state inside a single `requestAnimationFrame` callback with boolean-flip guards so scroll-heavy frames don't spam React re-renders.

---

### 4.1 Hero (`SectionHero.tsx`)

- **What you see:** My portrait framed by three soft watercolor washes, a handwritten *Build. Create. Explore.* note, curved swoosh and spiral arrow, small flying paper plane, quote (*"I like understanding problems deeply and building software that works in the real world."*), role (*Software Developer & Designer*), two CTAs, and a dusty blue wash along the right edge.
- **Why:** The quote matches how I actually like to work. I am more than one role, so *"Software Developer & Designer"*. Deferring the right-edge **blue wash** until last keeps the entrance readable instead of throwing everything at the visitor at once. In code (`SectionHero.tsx:510-537`), it also prevents a 4th concurrent WebGL fBM bloom shader from ticking during Stage 1 — though I did not run an isolated A/B CPU benchmark comparing 3 vs. 4 simultaneous hero washes.
- **Light vs. dark:** Dark mode swaps the portrait to a night-lit WebP variant, shifts the surname to dusty pink (`#D69BAA`), switches the primary button to terracotta (`#B77B62`), and adds optional glow layers (`getThemeGlow`).
- **Phone & tablet:** Under `HAMBURGER_MQ`, the portrait moves **above** the text, starts vertically centered (`computeHamburgerPortraitOffsetY`), and glides up to `y: 0` while text fades in below. On short screens (`max-height: 700px`), portrait width drops to `195px` so the name and both CTAs stay above the fold.

| Light Theme (`1440×900`) | Dark Theme (`1440×900`) |
| :---: | :---: |
| ![Hero section in light theme at 1440x900](images/sec-hero-light-1440.webp) *Light hero.* | ![Hero section in dark theme at 1440x900](images/sec-hero-dark-1440.webp) *Dark hero.* |
| ![Hero section in light theme at 390x844](images/sec-hero-light-390.webp) *Light phone hero (`390×844`).* | ![Hero section in dark theme at 390x844](images/sec-hero-dark-390.webp) *Dark phone hero (`390×844`).* |

| Hero Filmstrips |
| :---: |
| ![Five-frame watercolor wash bloom strip](images/strip-watercolor-bloom.webp) *Stage 1 watercolor fBM bloom settling (`components/WatercolorWash.tsx`).* |
| ![Four-frame paper plane flight path strip](images/strip-paper-plane-path.webp) *Paper plane along SVG path (`MotionPathPlugin`).* |

| Animation | Trigger | Direction | Start → End | Duration | Delay | Easing | File:Line | Reason |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Portrait washes (×3) | `startAnimation` | Radial + fBM noise | `age < 0 → settled` | `2.0s` each | `0 / 0.2 / 0.4s` | Shader `smoothstep` | `SectionHero.tsx:535-537` | Stage 1 focal reveal |
| Hamburger portrait settle | Stage 1 done | Scale + upward | `scale 0.97 → 1`, `y: offset → 0` | `0.45s` / `0.9s` | `0.25s` / `+=0.1` | `power2.out` / `power3.inOut` | `SectionHero.tsx:236-247` | Mobile portrait-first glide |
| Hamburger text reveal | Timeline | Upward + fade | `opacity 0 → 1`, `y: 16 → 0` | `0.55s` | `-=0.45` | `power3.out` | `SectionHero.tsx:257-266` | Enters cleanly below portrait |
| Right-edge blue wash | `heroChoreoDone` | Radial + fBM noise | `age < 0 → settled` | `2.4s` | `0.1s` | Shader `smoothstep` | `SectionHero.tsx:510-519` | Stage 4 — avoids visual & shader crowding |
| Scroll-out parallax | Scroll `top→bottom` | Upward + fade | `opacity 1 → 0.3`, `y: 0 → -24` | Scrubbed | `0s` | `power1.out` | `SectionHero.tsx:131-165` | Gentle depth leaving hero |

*Trade-off:* The desktop sequence runs over ~5 seconds. It shows craft, and it can be skipped by scrolling or under `prefers-reduced-motion`.

---

### 4.2 About (`SectionAbout.tsx`)

- **What you see:** Engineering summary, *What I build / Where I focus* columns, and a Polaroid photo of **Sri Basaveshwara Block, SIT Tumkur** tucked beside muted washes.
- **Why:** It is a real place from my own life and I want visitors to know where I study. *(Reason for the specific crop around the bus and right-side poles: Reason not recorded.)*

| Light Theme (`1440×900`) | Dark Theme (`1440×900`) |
| :---: | :---: |
| ![About section light 1440](images/sec-about-light-1440.webp) *About (light, `1440×900`).* | ![About section dark 1440](images/sec-about-dark-1440.webp) *About (dark, `1440×900`).* |
| ![About section light 390](images/sec-about-light-390.webp) *About (light, `390×844`).* | ![About section dark 390](images/sec-about-dark-390.webp) *About (dark, `390×844`).* |

![Close-up of About Polaroid photo of Sri Basaveshwara Block](images/detail-polaroid-about.webp)
*Polaroid photo (`public/assets/photos/about-field-notes.webp`, cropped `1052×900`).*

![Four-frame section scroll reveal strip entering About](images/strip-section-scroll-reveal.webp)
*Scroll reveal entering `#about` (`hooks/useSectionReveal.ts`).*

| Animation | Trigger | Direction | Start → End | Duration | Delay | Easing | File:Line | Reason |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Section reveal | Scroll | Fade / settle | Hidden → visible | Scrub/reveal | `0s` | GSAP `useSectionReveal` | `hooks/useSectionReveal.ts` | Consistent below-fold entry |
| Polaroid washes | `IntersectionObserver` | Radial + fBM | Unpainted → settled | `WatercolorWash` | — | Shader `smoothstep` | `SectionAbout.tsx` | Soft framing behind photo |

---

### 4.3 Featured Projects & More (`SectionProjects.tsx`, `ProjectGalleryModal.tsx`, `StitchNoteModal.tsx`)

- **What you see:** **HisabPro** leads, followed by **Park Here** and **Root Analyser**, then the dark **Vyxen** (`In Development`) showcase, and smaller projects tucked under *"See More"*. Each project is presented problem first, then architecture, with links to repos, live demos, galleries, and full engineering notes.
- **Why:** Work matters most, so Projects comes early. HisabPro leads because it is real-world work with the most depth. Smaller projects sit under *"See More"* so the main scroll stays focused. Vyxen sits on a dark card because it is my most ambitious current project, and the contrast signals it is experimental and unfinished. *(Why Park Here specifically precedes Root Analyser: Reason not recorded.)*

| Light Theme (`1440×900`) | Dark Theme (`1440×900`) |
| :---: | :---: |
| ![Featured projects top light 1440](images/sec-projects-top-light-1440.webp) *Projects top (light).* | ![Featured projects top dark 1440](images/sec-projects-top-dark-1440.webp) *Projects top (dark).* |
| ![Vyxen feature card light 1440](images/sec-projects-vyxen-light-1440.webp) *Vyxen card (light mode).* | ![Vyxen feature card dark 1440](images/sec-projects-vyxen-dark-1440.webp) *Vyxen card (dark mode).* |
| ![More projects light 1440](images/sec-projects-more-light-1440.webp) *More projects (light).* | ![More projects dark 1440](images/sec-projects-more-dark-1440.webp) *More projects (dark).* |
| ![Projects top light 390](images/sec-projects-top-light-390.webp) *Projects (light, `390×844`).* | ![Projects top dark 390](images/sec-projects-top-dark-390.webp) *Projects (dark, `390×844`).* |

| Close-ups & Modal Filmstrip |
| :---: |
| ![Close-up of featured project card layout](images/detail-card-project.webp) *Project card anatomy (problem → architecture → links).* |
| ![Project gallery modal close-up](images/detail-modal-gallery.webp) *`ProjectGalleryModal` viewer.* |
| ![Four-frame gallery modal opening strip](images/strip-gallery-modal-open.webp) *`ProjectGalleryModal` opening sequence.* |

| Animation | Trigger | Direction | Start → End | Duration | Delay | Easing | File:Line | Reason |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Section reveal | Scroll | Fade / settle | Hidden → visible | — | `0s` | `useSectionReveal` | `SectionProjects.tsx` | Consistent entry |
| Corner & Vyxen washes | `IntersectionObserver` | Radial + fBM | Unpainted → settled | `WatercolorWash` | — | Shader `smoothstep` | `SectionProjects.tsx` | Grounds feature rows |

*Trade-off:* Gallery GIFs in `public/projects/hisab-pro/*.gif` total ~118.6 MB (loaded only when the modal opens). Converting them to MP4/WebM is the biggest remaining asset win.

---

### 4.4 How I Build / Principles (`SectionPrinciples.tsx`)

- **What you see:** Three numbered engineering principles separated by thin rules beside a left-edge watercolor wash.
- **Why:** Principles make more sense *after* seeing the projects, once a visitor has concrete examples of how I work.

| Light Theme (`1440×900`) | Dark Theme (`1440×900`) |
| :---: | :---: |
| ![Principles section light 1440](images/sec-principles-light-1440.webp) *Principles (light).* | ![Principles section dark 1440](images/sec-principles-dark-1440.webp) *Principles (dark).* |
| ![Principles section light 390](images/sec-principles-light-390.webp) *Principles (light, `390×844`).* | ![Principles section dark 390](images/sec-principles-dark-390.webp) *Principles (dark, `390×844`).* |

| Animation | Trigger | Direction | Start → End | Duration | Delay | Easing | File:Line | Reason |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Section reveal | Scroll | Fade / settle | Hidden → visible | — | `0s` | `useSectionReveal` | `SectionPrinciples.tsx` | Consistent entry |
| Left edge wash | `IntersectionObserver` | Radial + fBM | Unpainted → settled | `WatercolorWash` | — | Shader `smoothstep` | `SectionPrinciples.tsx` | Soft margin anchor |

---

### 4.5 Capabilities / Skills (`SectionSkills.tsx`)

- **What you see:** Four capability groups tagged with torn masking-tape chips over atmospheric washes and hand-drawn SVG circles/doodles.
- **Why:** The tape chips should feel like hand-torn tape stuck into a notebook. Their seven colours carry **no category meaning**—they are purely for visual variety.

| Light Theme (`1440×900`) | Dark Theme (`1440×900`) |
| :---: | :---: |
| ![Skills section light 1440](images/sec-skills-light-1440.webp) *Capabilities (light).* | ![Skills section dark 1440](images/sec-skills-dark-1440.webp) *Capabilities (dark).* |
| ![Skills section light 390](images/sec-skills-light-390.webp) *Capabilities (light, `390×844`).* | ![Skills section dark 390](images/sec-skills-dark-390.webp) *Capabilities (dark, `390×844`).* |
| ![Skills doodles close-up light](images/detail-doodles-skills-light.webp) *Hand-drawn circles & doodles (light).* | ![Skills doodles close-up dark](images/detail-doodles-skills-dark.webp) *Hand-drawn circles & doodles (dark).* |

![Four-frame SVG doodle tracing strip in Skills](images/strip-doodle-trace.webp)
*Scroll-traced SVG ink doodles (`components/TracedDoodle.tsx`).*

| Animation | Trigger | Direction | Start → End | Duration | Delay | Easing | File:Line | Reason |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TracedDoodle` draw | Scroll | Along SVG path | Hidden mask → traced | Configured per doodle | `0s` | GSAP | `components/TracedDoodle.tsx` | Looks hand-drawn on arrival |
| Section washes | `IntersectionObserver` | Radial + fBM | Unpainted → settled | `WatercolorWash` | — | Shader `smoothstep` | `SectionSkills.tsx` | Atmospheric background |

---

### 4.6 Focus (`SectionFocus.tsx`)

- **What you see:** Active engineering areas (*On My Radar*) with thin sage dividers and a right-edge wash.
- **Why:** *Reason not recorded* beyond showing current learning focus between Capabilities and Writings.

| Light Theme (`1440×900`) | Dark Theme (`1440×900`) |
| :---: | :---: |
| ![Focus section light 1440](images/sec-focus-light-1440.webp) *Focus (light).* | ![Focus section dark 1440](images/sec-focus-dark-1440.webp) *Focus (dark).* |
| ![Focus section light 390](images/sec-focus-light-390.webp) *Focus (light, `390×844`).* | ![Focus section dark 390](images/sec-focus-dark-390.webp) *Focus (dark, `390×844`).* |

| Animation | Trigger | Direction | Start → End | Duration | Delay | Easing | File:Line | Reason |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Section reveal | Scroll | Fade / settle | Hidden → visible | — | `0s` | `useSectionReveal` | `SectionFocus.tsx` | Consistent entry |

---

### 4.7 Writings (`SectionWritings.tsx`, `MarkdownReader.tsx`, `Mermaid.tsx`)

- **What you see:** Technical notes (*Silicon Basics*), essays, and fiction with custom covers. Clicking an entry opens the lazy-loaded `MarkdownReader` (with KaTeX and Mermaid support).
- **Why:** I write stories and that is part of me. The current list is still rough—**I plan to reorder it and keep only one philosophical or especially interesting fiction piece** (this is a plan, not yet done).

| Light Theme | Dark Theme |
| :---: | :---: |
| ![Writings section light 1440](images/sec-writings-light-1440.webp) *Writings (light).* | ![Writings section dark 1440](images/sec-writings-dark-1440.webp) *Writings (dark, covers slightly dimmed).* |
| ![Writings section light 390](images/sec-writings-light-390.webp) *Writings (light, `390×844`).* | ![Writings section dark 390](images/sec-writings-dark-390.webp) *Writings (dark, `390×844`).* |
| ![MarkdownReader light mode displaying HisabPro engineering note](images/detail-reader-light.webp) *`MarkdownReader` (light).* | ![MarkdownReader dark mode displaying HisabPro engineering note](images/detail-reader-dark.webp) *`MarkdownReader` (dark).* |

![Close-up of writing cards](images/detail-cards-writing.webp)
*Writing card close-up (`components/SectionWritings.tsx`).*

![Four-frame MarkdownReader opening filmstrip](images/strip-reader-open.webp)
*Lazy-loaded `MarkdownReader` opening sequence (`App.tsx` `React.lazy`).*

| Animation | Trigger | Direction | Start → End | Duration | Delay | Easing | File:Line | Reason |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Section reveal | Scroll | Fade / settle | Hidden → visible | — | `0s` | `useSectionReveal` | `SectionWritings.tsx` | Consistent entry |

---

### 4.8 Education (`SectionEducation.tsx`)

- **What you see:** On desktop, expanded academic cards beside a scroll-scrubbed curvy vertical timeline (`clip-path: inset(...)`) and stacked-book artwork. On menu-sized screens, an accordion defaulting to `B.E. in Computer Science & Engineering` (`openIdx = 0`).
- **Why:** Education is supporting information, so it sits right before the Footer. On a phone, the timeline felt cramped and only my current degree needs to show first; I tried both and preferred the accordion.

| Light Theme | Dark Theme |
| :---: | :---: |
| ![Education desktop light 1440](images/sec-education-light-1440.webp) *Education desktop (light).* | ![Education desktop dark 1440](images/sec-education-dark-1440.webp) *Education desktop (dark).* |
| ![Education mobile accordion light 390](images/sec-education-light-390.webp) *Education accordion (light, `390×844`).* | ![Education mobile accordion dark 390](images/sec-education-dark-390.webp) *Education accordion (dark, `390×844`).* |

| Close-ups & Timeline Filmstrip |
| :---: |
| ![Desktop Education timeline close-up](images/detail-timeline-desktop.webp) *Desktop timeline (`clip-path` avoids `pathLength` bugs).* |
| ![Mobile Education accordion close-up at 390px](images/detail-education-accordion-390.webp) *Hamburger accordion (`aria-expanded` / `aria-controls`).* |
| ![Four-frame Education timeline scroll strip](images/strip-education-timeline.webp) *Scrubbed timeline progression (`top 78% → bottom 68%`).* |

| Animation | Trigger | Direction | Start → End | Duration | Delay | Easing | File:Line | Reason |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Curvy line reveal | Scroll (`DESKTOP_MQ`) | Top → bottom | `clipPath: inset(0 0 100% 0) → 0%` | Scrub `0.25` | `0s` | `none` | `SectionEducation.tsx:41-55` | Smooth downward trace without SVG scaling bugs |
| Timeline dots | Scroll (`DESKTOP_MQ`) | Scale + fade | `scale 0 → 1`, `opacity 0 → 1` | Scrub `0.25` | `stagger: 0.35` | `power2.out` | `SectionEducation.tsx:60-76` | Land each milestone in order |

---

### 4.9 Footer (`SectionFooter.tsx`, `FooterVine.tsx`)

- **What you see:** Dark contact section (`#141517` light mode / `#100F0E` dark mode), email & social links, *Contact Me* button, bottom bar (`SP`, `Karnataka - 2026`, `Back to Top`, *End of notebook.*), and a scroll-scrubbed botanical vine on desktop (or two lazy watercolor washes on menu-sized screens).
- **Why:** Keeping the footer dark makes the flowers and vine stand out better and clearly marks the contact area. Part of it is also simply leaning on the common convention of a darker footer.

| Light Theme | Dark Theme |
| :---: | :---: |
| ![Footer section light mode 1440](images/sec-footer-light-1440.webp) *Footer (light mode, `#141517` surface).* | ![Footer section dark mode 1440](images/sec-footer-dark-1440.webp) *Footer (dark mode, `#100F0E` surface).* |
| ![Footer section light mode 390](images/sec-footer-light-390.webp) *Footer washes on phone (light, `390×844`).* | ![Footer section dark mode 390](images/sec-footer-dark-390.webp) *Footer washes on phone (dark, `390×844`).* |

![Close-up of right-side footer botanical vine](images/detail-footer-vine-closeup.webp)
*`FooterVine` close-up showing tapered stem, leaves, and flowers anchored to the vine.*

| Animation | Trigger | Direction | Start → End | Duration | Delay | Easing | File:Line | Reason |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Footer content fade | Scroll | Upward + fade | `opacity 0 → 1`, `y: 60 → 0` | Scrubbed | `0s` | `power1.out` | `SectionFooter.tsx:22-36` | Quiet closing arrival |
| `FooterVine` draw | Scroll (`DESKTOP_MQ`) | Root → tip | `progress: 0 → 1` | Scrubbed | `0s` | `easeOut` / `pop` | `FooterVine.tsx` | Signatures the end of the notebook |
| Mobile footer washes | Scroll (`HAMBURGER_MQ`) | Scale + fade | `opacity 0 → target`, `scale 0.8 → 1` | Scrub `1.1` | `0s` | `power1.out` | `SectionFooter.tsx:39-56` | Replaces hidden vine on small screens |

*Honesty note:* This is the one section right at the edge of being too busy.

---

## 5. Behind the Scenes

There is **no server backend**—this is a pure client-side React 19 + Vite 6 static app.

- **Single scroll container (`App.tsx`, `index.css`):** `html`, `body`, and `#root` stay locked; `#portfolio-scroll-container` (`100vw × 100dvh`, scrollbar hidden) is the only vertical scroll surface. `ScrollTrigger.defaults({ scroller: rootRef.current })` passes the DOM ref directly so GSAP never fails to resolve an ancestor selector.
- **Shared WebGL watercolor engine (`src/utils/watercolorEngine.ts`):** Uses **one** offscreen WebGL context running an fBM wet-edge bloom shader (`VERT`/`FRAG`), then blits each frame to lightweight 2D `<canvas>` elements with a **grow-only backing store** and `gl.SCISSOR_TEST` sub-rect. On `webglcontextlost`, washes switch to static `<img>` fallbacks; on `webglcontextrestored`, shaders/buffers/textures rebuild without replaying finished blooms.
- **Adaptive pixel budget (`src/utils/washQuality.ts`):**
  - `high`: `420px` desktop / `320px` mobile, max `176,400 px`, uncapped rAF.
  - `medium`: `320px` / `240px`, max `102,400 px`, uncapped rAF.
  - `constrained`: `240px` / `192px`, max `57,600 px`, `30 fps` cap using elapsed time.
  - Measures **raw `requestAnimationFrame` timestamps** (never the throttled draw gap) so `constrained` can recover automatically. Step-down: `12` slow frames (`>34 ms`) + `3 s` cooldown. Step-up: `30` fast frames (`<20 ms`) + `6 s` cooldown. Ignores samples after load (`1.5 s`), tab return (`1 s`), and resize (`0.8 s`). Finished washes never step down.
- **Pausing & lifecycle:** `IntersectionObserver` (`rootMargin: '25% 0px'`) pauses off-screen blooms; `src/utils/visibility.ts` (`visibilitychange`, `pagehide`/`pageshow`) pauses hidden-tab work; `FooterVine` caches per-theme sprites, skips `< 0.5 px` tip deltas, and debounces resize (`150 ms`).
- **Styling & build:** Build-time Tailwind CSS 3 (`tailwindcss@^3.4.17`, `postcss`, `autoprefixer`, `@tailwindcss/typography@^0.5.16`) via `tailwind.config.cjs`, replacing the old Play CDN. `MarkdownReader` (KaTeX, Mermaid, ReactMarkdown) is code-split via `React.lazy`.
- **GSAP vs. Framer Motion:** GSAP (`ScrollTrigger`, `MotionPathPlugin`) drives scroll choreography, hero entrance, `FooterVine`, and `ThemeTransitionOverlay`. Framer Motion (`framer-motion@^12.35.0`) is bundled in `motion-vendor`.

---

## 6. Accessibility (Verified Items Only)

- **ARIA & semantics:** `aria-label` and `aria-pressed` on the Navbar theme toggle; `aria-expanded` and `aria-controls` on Education accordion buttons; `aria-hidden="true"` on decorative washes, doodles, and botanical artwork.
- **Keyboard:** `Esc` dismisses `PageIntro` and modals; `:focus-visible` shows terracotta/amber outlines (`--focus-ring`).
- **Touch:** `touch-action: manipulation` on interactive controls avoids the 300 ms tap delay.
- **Reduced motion (`prefers-reduced-motion: reduce`):** Disables WebGL bloom, GSAP timelines, and CSS theme transitions, rendering the settled final page immediately.

| Reduced-Motion Light | Reduced-Motion Dark |
| :---: | :---: |
| ![Reduced-motion hero light](images/reduced-hero-light-1440.webp) *Hero under reduced motion (light).* | ![Reduced-motion hero dark](images/reduced-hero-dark-1440.webp) *Hero under reduced motion (dark).* |
| ![Reduced-motion footer light](images/reduced-footer-light-1440.webp) *Footer under reduced motion (light).* | ![Reduced-motion footer dark](images/reduced-footer-dark-1440.webp) *Footer under reduced motion (dark).* |

---

## 7. Performance Story (Lab Data Only)

Measured in **headed Chromium with hardware WebGL** (`ANGLE / Intel(R) UHD Graphics`), `1440×900`, Windows laptop (Intel i3, 4 GB RAM).

- **Problem:** Early scrolling was jittery (`perf/phase0-headed-gpu-baseline.json`: Profile A `scrollMedianMs: 66.8 ms`, `scrollP95Ms: 150 ms`, `scrollOver25Pct: 90.9%`).
- **Investigation:** A source-mapped CDP trace (`perf/phase2-trace-baseline.json`) pinpointed `WatercolorWash.tsx` `tick` as the top cost alongside `UpdateLayoutTree` (`1,836.4 ms`), `FunctionCall` (`3,701.5 ms`), and the Tailwind Play CDN's `MutationObserver` (`61.8 ms`).
- **Fixes & measured results:**

| Milestone | Commit | Metric | Before | After | Source |
| :--- | :--- | :--- | ---: | ---: | :--- |
| Grow-only WebGL blit, off-screen pause, `rAF` scroll throttle, resized art | `ea2008e` | Profile A scroll (10.5s, 3-run median) | `371` frames, p95 `66.8 ms` | `572` frames, p95 `33.3 ms` (`>25ms`: `7.5%`) | `perf/phase2-trace-baseline.json` |
| Play CDN → build-time Tailwind 3 | `ece2b68` | Profile A FCP / LCP (3-run median) | `1,072` / `1,072 ms` | **`440` / `440 ms`** | `perf/tailwind-compare/strict/fcp-lcp.json` |
| Play CDN → build-time Tailwind 3 | `ece2b68` | Profile B (4× CPU) FCP / LCP (3-run median) | `3,368` / `3,368 ms` | **`1,308` / `1,308 ms`** | `perf/tailwind-compare/strict/fcp-lcp.json` |
| Play CDN → build-time Tailwind 3 | `ece2b68` | Play CDN `MutationObserver` | `61.8 ms` | **`0.0 ms`** (`count=0`) | `perf/tailwind-scroll-5run.json` |
| Play CDN → build-time Tailwind 3 | `ece2b68` | Profile A scroll (5-run median) | `572` frames, p95 `33.3 ms` | `579` frames, p95 `33.3 ms` (`>25ms`: `7.1%`) | `perf/tailwind-scroll-5run.json` |
| Uncapped `high`/`medium` rAF, adaptive budget, context recovery | `1c48b03` | Profile A scroll (3-run median) | `579` frames, p95 `33.3 ms` | **`611` frames, p95 `17.0 ms` (`>25ms`: `2.8%`)** | `perf/phase3-shots/phase3-rev-verify.json` |
| Leak check (20 cycles) | Phase 1 | Heap / DOM / Listeners | `13.19 MB` / `939` / `388` | `14.06 MB` / `939` / `390` | `perf/phase1-leak.json` |

### What Did Not Work (Verified in Code / Tests)
1. **Unconditional 30 fps cap on washes:** While `minFrameGap = 1/30` applied globally, Profile A stayed at p95 `33.3 ms` (`perf/tailwind-scroll-5run.json`). After moving the cap strictly to `constrained` (alongside Phase 3's other changes), Profile A p95 dropped to `17.0 ms` (`perf/phase3-shots/phase3-rev-verify.json`). *Note: I did not run a single-variable A/B test on `minFrameGap` alone.*
2. **Early `completedRef` return in `subscribeWashQuality`:** During the first Phase 3 test, finished washes stopped resizing when forced levels stepped from `medium` to `constrained`. Fixed and then superseded by the stricter rule that finished washes keep their settled resolution until theme switch or resize.
3. **`Math.max(0, now - backdateCooldownMs)` in `setAutoWashQualityForTest`:** Clamped `lastChangeAt` to `0` early after load, which `recordWashFrame` treated as uninitialized and blocked the recovery proof inside a 3 s window until the clamp was removed.

---

## 8. Honest Limitations & Lessons

- **Physical devices & browsers:** Only Chromium desktop/emulated viewports (`360–1920px`) on one Windows laptop (Intel i3, 4 GB RAM) have been tested. Real phones, Safari/iOS WebKit, and Firefox remain unverified.
- **Accessibility audit:** Screen-reader testing (NVDA/VoiceOver) and automated WCAG contrast verification across all tags and muted dark-mode labels are still pending.
- **Heavy & inline assets:** `public/projects/hisab-pro/*.gif` (~118.6 MB) should become MP4/WebM; inline base64 artwork inflates `index.js` (~1.6 MB raw); `gs` in `package.json` appears unused.
- **Animation gate gap:** GSAP ambient floats in `App.tsx` and `TracedDoodle.tsx` still run independently of the `.washes-animating` CSS gate.
- **What I learned:** Moving from Tailwind Play CDN to compile-time CSS gave a bigger first-paint win (`-59%` to `-61%`) than almost any micro-optimization, and keeping real browser tests caught bugs I would never have noticed by reading code alone.
