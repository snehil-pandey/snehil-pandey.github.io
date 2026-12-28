# Technical Appendix — Field Notebook Portfolio

Companion reference to [`CASE_STUDY.md`](CASE_STUDY.md). Every token, line number, and benchmark comes directly from the repository (`dark-theme`, HEAD `1c48b03`) and files in `perf/`.

---

## 1. Colour Tokens (`index.css`)

| Role | Light (`:root` / `[data-theme="light"]`) | Dark (`[data-theme="dark"]`) | Where Used |
| :--- | :--- | :--- | :--- |
| Main background (`--bg`) | `#FBF9F4` | `#181715` | Page canvas & sections |
| Alternate background (`--bg-alt`) | `#FBF9F4` | `#1C1B19` | Subtle section contrast |
| Surface (`--surface`) | `#F0EEE9` | `#211F1D` | Containers & inline code |
| Raised surface (`--surface-raised`) | `#F5F3EE` | `#292623` | Elevated surfaces & headers |
| Footer (`--footer`) | `#141517` | `#100F0E` | Footer & deep surfaces |
| Primary text (`--text`) | `#1B1C19` | `#E9E0D4` | Headings & primary copy |
| Secondary text (`--text-secondary`) | `#3C3E42` | `#BDB1A2` | Body descriptions |
| Muted text (`--text-muted`) | `#6E6F73` | `#92877B` | Labels, metadata, captions |
| Divider (`--divider`) | `#D5D4CE` | `#35312D` | Default rule colour |
| Primary CTA (`--hero-cta-bg` / `fg`) | `#1B1C1E` / `#FFFFFF` | `#B77B62` / `#100F0E` | Hero & primary buttons |
| Primary hover (`--btn-primary-hover`) | `#303032` | `#D99A76` | Button hover state |
| Focus ring (`--focus-ring`) | `#8A4F3B` | `#D99A76` | `:focus-visible` outlines |
| Hero surname (`--hero-surname-color`) | `#1B1C19` | `#D69BAA` | *Pandey* accent (dark) |
| Navbar pill (`--nav-pill-bg`) | `rgba(251, 249, 244, 0.88)` | `rgba(24, 23, 21, 0.88)` | Scrolled floating navbar |
| Accents | Olive `#6E7861`, Terracotta `#8A4F3B`, Stone `#D2C6B2`, Dusty Blue `#95AEC3` | Terracotta `#B77B62`, Rose `#C18C91`, Pink `#D69BAA`, Amber `#D99A76`, Olive `#849477`, Sage `#A0A78A`, Violet `#A98ACB`, Periwinkle `#9294C7`, Cyan `#75A9B0`, Champagne `#D9C5A5` | Highlights, separators, dark botanicals |

---

## 2. Type Scale (`tailwind.config.cjs`)

- **Display / Headline / Title:** `"Cormorant"`, `"Instrument Serif"`, serif (`display-lg`: `64px / 68px`, mobile `32px / 36px`; `headline-lg`: `40px / 46px`, mobile `28px / 34px`; `headline-md`: `28px / 34px`).
- **Body:** `"Lato"`, `"Inter"`, sans-serif (`body-lg`: `16.5px / 28px`, `body-md`: `15px / 25px`, `body-sm`: `14px / 22px`).
- **Labels / Code:** `"Source Code Pro"`, monospace (`label-lg`: `12px / 16px`, `label-sm`: `12px / 16px`).

---

## 3. Shared Responsive Breakpoints (`src/constants/breakpoints.ts`)

```ts
export const HAMBURGER_MQ =
  '(max-width: 1023px) and (orientation: portrait), (max-width: 767px)';

export const DESKTOP_MQ =
  '(min-width: 1024px), (min-width: 768px) and (orientation: landscape)';
```

---

## 4. Animation Inventory

| Section / Component | Animation | Trigger | Direction | Start → End | Duration | Delay | Easing | File:Line |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `PageIntro` | `S` outline draw | Mount | Along path | `strokeDashoffset: len → 0` | `1.3s` | `0s` | `power2.inOut` | `PageIntro.tsx:86` |
| `PageIntro` | `S` fill fade | Timeline | Opacity | `0 → 1` | `0.7s` | `-=0.25` | `power2.out` | `PageIntro.tsx:94` |
| `PageIntro` | `P` slide-in | Timeline | Right → left | `x: 12 → 0`, `opacity: 0 → 1` | `0.85s` | `+=0.1` | `power2.out` | `PageIntro.tsx:106` |
| `ThemeTransitionOverlay` | Veil cover | Click toggle | Opacity + scale | `veil 0 → 1`, `mark 0.94 → 1` | `0.26s` / `0.22s` | `0s` / `-=0.1` | `power2.inOut` / `power2.out` | `ThemeTransitionOverlay.tsx:73` |
| `ThemeTransitionOverlay` | Veil reveal | After readiness | Opacity + up | `mark y: 0 → -4`, `veil 1 → 0` | `0.18s` / `0.28s` | `0s` / `-=0.1` | `power2.in` / `power2.out` | `ThemeTransitionOverlay.tsx:66` |
| `SectionHero` | Portrait washes (×3) | `startAnimation` | Radial + fBM | `age < 0 → settled` | `2.0s` each | `0 / 0.2 / 0.4s` | Shader `smoothstep` | `SectionHero.tsx:535-537` |
| `SectionHero` | Hamburger portrait | Stage 1 done | Scale + up | `scale 0.97 → 1`, `y: offset → 0` | `0.45s` / `0.9s` | `0.25s` / `+=0.1` | `power2.out` / `power3.inOut` | `SectionHero.tsx:236-247` |
| `SectionHero` | Hamburger text | Timeline | Up + fade | `opacity 0 → 1`, `y: 16 → 0` | `0.55s` | `-=0.45` | `power3.out` | `SectionHero.tsx:257-266` |
| `SectionHero` | Blue edge wash | `heroChoreoDone` | Radial + fBM | `age < 0 → settled` | `2.4s` | `0.1s` | Shader `smoothstep` | `SectionHero.tsx:510-519` |
| `SectionHero` | Scroll-out parallax | Scroll | Up + fade | `opacity 1 → 0.3`, `y: 0 → -24` | Scrubbed | `0s` | `power1.out` | `SectionHero.tsx:131-165` |
| `SectionEducation` | Curvy line reveal | Scroll (`DESKTOP_MQ`) | Top → bottom | `clipPath: inset(0 0 100% 0) → 0%` | Scrub `0.25` | `0s` | `none` | `SectionEducation.tsx:41-55` |
| `SectionEducation` | Timeline dots | Scroll (`DESKTOP_MQ`) | Scale + fade | `scale 0 → 1`, `opacity 0 → 1` | Scrub `0.25` | `stagger: 0.35` | `power2.out` | `SectionEducation.tsx:60-76` |
| `SectionFooter` | Footer content | Scroll | Up + fade | `opacity 0 → 1`, `y: 60 → 0` | Scrubbed | `0s` | `power1.out` | `SectionFooter.tsx:22-36` |
| `FooterVine` | Vine stem & bloom | Scroll (`DESKTOP_MQ`) | Root → tip | `progress: 0 → 1` | Scrubbed | `0s` | `easeOut` / `pop` | `FooterVine.tsx` |
| `SectionFooter` | Mobile washes | Scroll (`HAMBURGER_MQ`) | Scale + fade | `opacity 0 → target`, `scale 0.8 → 1` | Scrub `1.1` | `0s` | `power1.out` | `SectionFooter.tsx:39-56` |

---

## 5. Watercolor Quality & WebGL Details (`src/utils/washQuality.ts`, `src/utils/watercolorEngine.ts`)

| Level | Desktop `maxDim` | Mobile `maxDim` | `maxPixels` | `fpsCap` |
| :--- | ---: | ---: | ---: | ---: |
| `high` | `420 px` | `320 px` | `176,400 px` | `0` (uncapped rAF) |
| `medium` | `320 px` | `240 px` | `102,400 px` | `0` (uncapped rAF) |
| `constrained` | `240 px` | `192 px` | `57,600 px` | `30 fps` (elapsed time) |

- **Measurement:** `recordWashFrame(now - lastTickNow, now)` runs on **every raw `requestAnimationFrame` callback**, before the `minFrameGap` draw-throttle check, so `constrained` can still observe `~16.7 ms` frames and recover automatically.
- **Hysteresis:** Step down after `12` slow frames (`> 34 ms`) + `3,000 ms` cooldown; step up after `30` fast frames (`< 20 ms`) + `6,000 ms` cooldown.
- **Suppression:** Ignores samples after page load (`1,500 ms`), tab return (`1,000 ms`), and window resize (`800 ms`).
- **Finished washes:** `settledSizeRef` prevents step-downs from redrawing settled washes at lower resolution. Theme switch or debounced resize (`150 ms`) redraws at the current level or higher.
- **WebGL fallback:** Single shared offscreen WebGL context with a grow-only backing store and `gl.SCISSOR_TEST` sub-rect blit. `webglcontextlost` swaps washes to static `<img>` fallbacks; `webglcontextrestored` rebuilds resources and redraws without replaying completed blooms. Missing WebGL falls straight back to `<img>`.

---

## 6. Lab Performance Numbers (`perf/`)

Environment: **headed Chromium with hardware WebGL** (`ANGLE / Intel(R) UHD Graphics`), `1440×900`, Windows laptop (Intel i3, 4 GB RAM).

| Milestone | Commit | Metric | Before | After | Source |
| :--- | :--- | :--- | ---: | ---: | :--- |
| Grow-only WebGL blit, off-screen pause, `rAF` scroll throttle, resized art | `ea2008e` | Profile A scroll (`10.5 s`, 3-run median) | `371` frames, p95 `66.8 ms` | `572` frames, p95 `33.3 ms` (`>25 ms`: `7.5%`) | `perf/phase2-trace-baseline.json` |
| Play CDN → build-time Tailwind 3 | `ece2b68` | Profile A FCP / LCP (3-run median) | `1,072` / `1,072 ms` | **`440` / `440 ms`** | `perf/tailwind-compare/strict/fcp-lcp.json` |
| Play CDN → build-time Tailwind 3 | `ece2b68` | Profile B (4× CPU) FCP / LCP (3-run median) | `3,368` / `3,368 ms` | **`1,308` / `1,308 ms`** | `perf/tailwind-compare/strict/fcp-lcp.json` |
| Play CDN → build-time Tailwind 3 | `ece2b68` | Play CDN `MutationObserver` | `61.8 ms` | **`0.0 ms`** (`count=0`) | `perf/tailwind-scroll-5run.json` |
| Play CDN → build-time Tailwind 3 | `ece2b68` | Profile A scroll (5-run median) | `572` frames, p95 `33.3 ms` | `579` frames, p95 `33.3 ms` (`>25 ms`: `7.1%`) | `perf/tailwind-scroll-5run.json` |
| Uncapped `high`/`medium` rAF, adaptive budget, context recovery | `1c48b03` | Profile A scroll (3-run median) | `579` frames, p95 `33.3 ms` | **`611` frames, p95 `17.0 ms` (`>25 ms`: `2.8%`)** | `perf/phase3-shots/phase3-rev-verify.json` |
| Leak check (20 cycles) | Phase 1 | Heap / DOM / Listeners | `13.19 MB` / `939` / `388` | `14.06 MB` / `939` / `390` | `perf/phase1-leak.json` |

### What Did Not Work
- **Global 30 fps wash cap:** While `minFrameGap = 1/30` applied to every level, Profile A stayed at p95 `33.3 ms`. Moving the cap solely to `constrained` (alongside Phase 3's other changes) correlated with p95 dropping to `17.0 ms`. No isolated single-variable A/B test was run on `minFrameGap` alone.
- **Early `completedRef` return in `subscribeWashQuality`:** Stopped finished washes from resizing during forced-level tests before being superseded by the rule that settled washes keep their resolution on step-down.
- **`Math.max(0, now - backdateCooldownMs)` in `setAutoWashQualityForTest`:** Clamped `lastChangeAt` to `0` right after load, which `recordWashFrame` treated as uninitialized until the clamp was removed.

---

## 7. Complete Gallery Index

- **Section pairs (`1440×900` & `390×844`):** `sec-{hero,about,projects-top,projects-vyxen,principles,skills,focus,writings,education,footer}-{light,dark}-{1440,390}.webp` plus `sec-projects-more-{light,dark}-1440.webp`.
- **Details:** `detail-{buttons-hover,buttons-focus,toggle-focus,navbar-top,navbar-scrolled,divider-projects,tags-tape,doodles-skills,reader}-{light,dark}.webp`, `detail-polaroid-about.webp`, `detail-card-project.webp`, `detail-cards-writing.webp`, `detail-timeline-desktop.webp`, `detail-education-accordion-390.webp`, `detail-mobile-menu-dark-390.webp`, `detail-modal-gallery.webp`, `detail-footer-vine-closeup.webp`.
- **Reduced motion:** `reduced-{hero,footer}-{light,dark}-1440.webp`.
- **Filmstrips:** `strip-{page-intro,hero-entrance-desktop,hero-entrance-phone-390,mobile-menu-open-close,theme-switch,watercolor-bloom,section-scroll-reveal,doodle-trace,paper-plane-path,gallery-modal-open,reader-open,hover-states,education-timeline,footer-vine}.webp`.
