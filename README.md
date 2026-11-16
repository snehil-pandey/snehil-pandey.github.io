# Engineering Portfolio & Systems Showcase — Production Specification & Architecture

A digital engineering workspace built with mathematical rigor, structural intent, editorial craftsmanship, and operational proof. This project balances high-performance web systems with minimal designer aesthetics, avoiding decorative noise while demonstrating proof of implementation across accessibility, Core Web Vitals, security, supply-chain resilience, CI/CD release gates, and cognitive ergonomics.

---

## 1. High-Level Multi-Tier Application Architecture

```mermaid
graph TD
    subgraph Layer_Input ["1. Multi-Modal Input Layer"]
        Mouse[Mouse / Pointer Coordinates]
        Touch[Capacitive Touch Gestures]
        Key[Keyboard Navigation: Tab / Arrows / Esc]
        AT[Assistive Tech: Screen Readers & ARIA]
    end

    subgraph Layer_Presentation ["2. Presentation & Typography Layer"]
        Layout[Responsive Viewport Grid: Mobile / Tablet / Desktop]
        TypeEngine[Typography System: Instrument Serif + Inter + Monospace]
        SectionView[Editorial Sections: Hero, Projects, Skills, Notes]
    end

    subgraph Layer_Interaction ["3. Interaction & Kinetic Engine Layer"]
        GSAPEngine[GSAP 3: Continuous Timelines & Slide Tracks]
        MotionOrch[Framer Motion: Declarative Component Mount/Exit]
        Lifecycle[State & Lifecycle Management: Zero-Stale Caching]
        Portals[React Portals: Isolated Top-Layer Mounts]
    end

    subgraph Layer_Data ["4. Content & Data Pipeline Layer"]
        SchemaValidation[Content Schema Validation: Zod / Strict Types]
        MarkdownEngine[Dual-Pass Markdown Parser & Local KaTeX Engine]
        Sanitizer[Security Sanitizer & Safe Anchor Parser]
        MediaPipeline[Local Assets: WebP/PNG/GIF Optimized Payloads]
    end

    subgraph Layer_Quality ["5. Quality, Resilience & Security Layer"]
        A11yAudit[WCAG 2.2 AA Conformance Engine]
        CWVMetrics[Core Web Vitals Telemetry: LCP, INP, CLS]
        ResilienceEngine[Error Boundaries & Fallback Degraded States]
        AuditMatrix[E2E & Unit Test Matrices]
    end

    subgraph Layer_Operations ["6. Production Operations & CI/CD Layer"]
        CICD[Automated CI/CD Release Gates]
        SupplyChain[Dependency Audits & Lockfile Integrity]
        RUM[Real-User Monitoring & Privacy Telemetry]
        Rollback[Zero-Downtime Rollback Strategies]
    end

    Layer_Input --> Layer_Presentation
    Layer_Presentation --> Layer_Interaction
    Layer_Interaction --> Layer_Data
    Layer_Data --> Layer_Quality
    Layer_Quality --> Layer_Operations
```

---

## 2. Accessibility Engineering (WCAG 2.2 AA Compliance)

Accessibility is treated as an architectural invariant across mouse, keyboard, and touch interfaces:

### 2.1 Semantic Landmark Hierarchy & Focus Architecture
- **Semantic Structure**: Proper use of `<header>`, `<main>`, `<nav>`, `<section>`, `<article>`, and modal dialog roles (`role="dialog"`, `aria-modal="true"`).
- **Focus Trapping**: Modals capture tab loops internally, preventing background content from receiving focus while modals are mounted.
- **Focus Restoration**: Upon modal closure (`Esc` or `X` trigger), focus returns strictly to the DOM element that initiated the event.
- **Visible Focus States (`:focus-visible`)**: Dedicated 2px high-contrast focus rings (`ring-2 ring-zinc-800 ring-offset-2`) ensure keyboard navigators always know their active viewport position.

### 2.2 Inclusive Modality: Keyboard, Touch & Screen Readers
- **No Hover-Only Functionality**: Every hover preview (slideshows, tooltips, gallery triggers) has an equivalent touch tap and keyboard focus equivalent.
- **Live Screen Reader Announcements (`aria-live="polite"`)**: Dynamic snapshot transitions communicate state (`"Showing slide 2 of 6"`) without spamming audio queues.
- **Icon Buttons**: All icon-only triggers (`X`, `ChevronLeft`, `ExternalLink`, menu toggles) feature unambiguous `aria-label` attributes.
- **Contrast Ratios**: Body copy and interactive states maintain a minimum contrast ratio of **4.5:1** for standard text and **3:1** for large text/graphical boundaries against the `#fafafa` background canvas.
- **Reduced Motion Support (`prefers-reduced-motion: reduce`)**: When enabled at the OS level, GSAP auto-slides and kinetic zooms degrade to instantaneous opacity transitions or static card representations.

---

## 3. Performance Engineering & Core Web Vitals (CWV)

### 3.1 Measurable Performance Budget & Targets

| Metric | Acceptance Threshold (CWV 75th %) | Aspirational Target | Engineering Strategy |
| :--- | :--- | :--- | :--- |
| **LCP (Largest Contentful Paint)** | $\le 2.5\text{s}$ | $< 1.2\text{s}$ | Hero image preloaded with `fetchpriority="high"`, selective responsive `srcset`. |
| **INP (Interaction to Next Paint)** | $\le 200\text{ms}$ | $< 60\text{ms}$ | GSAP `requestAnimationFrame` transforms decoupled from React render loops. |
| **CLS (Cumulative Layout Shift)** | $\le 0.1$ | $< 0.02$ | Explicit `aspect-[16/10]` containers, reserved typography bounding boxes, zero layout bleed. |
| **Initial JS Payload** | $\le 200\text{kB}$ (gzip) | $< 150\text{kB}$ | Dynamic imports for heavy viewers (`MarkdownReader`, local KaTeX math, Mermaid diagrams). |
| **Frame Stability** | $\ge 55\text{ FPS}$ | $60\text{ FPS}$ | Transforms isolated to `transform` and `opacity`, avoiding trigger reflows. |

### 3.2 Compositing Layers & Asset Optimization
- **Measured Hardware Acceleration**: Prevents excessive GPU compositing layer overhead by applying `transform-gpu` only to animated inner slides, not whole document tree nodes.
- **Font Subsetting**: Preloads essential Latin glyphs for `Instrument Serif` and `Inter`, preventing FOIT (Flash of Invisible Text) and layout snaps.
- **Responsive Image Breakpoints**: Sourced in formats matching client DPI scaling with fallback placeholders.
- **Animation Ownership Rule**:
  - **GSAP**: Owns continuous timelines, scrub animations, and multi-frame sliding tracks.
  - **Framer Motion**: Owns declarative component mount/exit transitions (`AnimatePresence`).
  - *Invariant*: Neither library animates the same CSS property on the same element concurrently.

---

## 4. Security Threat Model, Content Sanitization & Data Integrity

### 4.1 Threat Model & Mitigation Matrix

| Threat | Risk Level | Architectural Mitigation |
| :--- | :--- | :--- |
| **Stored XSS** | Critical | Dual-pass Markdown parser strips raw unverified HTML tags, `<iframe>`, and arbitrary `<script>` injections. |
| **DOM-based XSS** | High | Strict URL scheme validation rejecting non-HTTP protocols (`javascript:`, `data:`). |
| **Reverse Tab-nabbing** | Medium | Mandatory `rel="noopener noreferrer"` injected into all outgoing anchor tags. |
| **Supply-Chain Attacks** | Critical | Strict npm lockfile integrity enforcement (`package-lock.json`), automated CVE scanning via `npm audit`. |
| **Credential Exfiltration** | Critical | Zero runtime API keys or private tokens bundled; static client bundle audits. |
| **Clickjacking** | Medium | Content Security Policy enforcing `frame-ancestors 'none'`. |

---

## 5. Error Handling, Resilience & Graceful Degradation

The system enforces the rule: **The interface must remain functional even when individual sub-components fail.**

```mermaid
flowchart TD
    Request[Asset / Documentation Load Request] --> Check{Resource Available?}
    Check -->|Yes| Render[Render Complete Presentation]
    Check -->|Image Fails| FallbackImg[Render SVG Architectural Placeholder & Retain Card Geometry]
    Check -->|Markdown Fails| FallbackMD[Display Context Error Notice with Raw Source Link]
    Check -->|GSAP Unavailable| FallbackCSS[Degrade to Native CSS Transitions]
    Check -->|JS Disabled| FallbackHTML[Semantic HTML & Pure CSS Fallback]
```

- **Skeleton States**: Content overlays indicate ongoing fetch operations using unobtrusive animated skeletons rather than blocking spinners.
- **Image Error Boundaries**: Failed preview images fall back cleanly to system SVG geometry without altering container aspect ratios or inducing CLS.
- **Unmount Protection**: GSAP timelines and intervals automatically clear memory refs (`clearInterval`, `timeline.kill()`) on component unmount, eliminating browser memory leaks.

---

## 6. Comprehensive Cognitive & UX Principles

In addition to Fitts's and Hick's Laws, the portfolio implements classical human-computer interaction principles:

### 6.1 Jakob's Law (Familiarity & Conventions)
- *Users spend most of their time on other websites; they expect your site to work like all the others.*
- Standardized modal controls (`X` in upper right, `Esc` dismiss, arrow-key navigation) and traditional navigation links (`About`, `Projects`, `Writings`, `Contact`) ensure zero learning curve.

### 6.2 Gestalt Principles (Proximity & Common Region)
- Micro-bordered dashed cards group related technical metadata (problem statement $\to$ engineering features $\to$ stack tags $\to$ action buttons) within distinct visual perimeters, enabling rapid cognitive chunking.

### 6.3 Von Restorff Effect (Isolation Effect)
- In a series of similar project items, high-priority engineering work (e.g. **HisabPro** with live offline SQLite WAL engine and Decimal precision GST arithmetic) is highlighted with dedicated badge states and interactive status cues without breaking grid symmetry.

### 6.4 Serial Position Effect (Primacy & Recency)
- Highest-impact engineering solutions are positioned at the beginning of the project matrix (Primacy), while deep contact triggers and actionable repositories anchor the conclusion (Recency).

### 6.5 Aesthetic-Usability Effect
- The restrained monochromatic palette paired with `Instrument Serif` typography elevates perceived credibility and technical rigor, pre-disposing technical reviewers to judge system capabilities favorably.

---

## 7. State Management & Lifecycle Contracts

| State Dimension | Owner Component | Transition Rules | Cleanup Strategy |
| :--- | :--- | :--- | :--- |
| **Slideshow Playback** | `ProjectCard.tsx` | Active when hovered (desktop) or tapped (touch). Pauses when cursor exits. | `clearInterval` executed on unmount and playback pause. |
| **Active Slide Index** | `ProjectCard.tsx` | Loops continuously modulo `images.length`. Interpolated by GSAP `xPercent`. | GSAP timeline overwrite set to `'auto'` preventing competing tweens. |
| **Gallery Modal Lifecycle** | `SectionProjects.tsx` | Opens only on viewports $\ge 768\text{px}$. Synchronizes strictly to current `initialIndex`. | Unmounts completely on close; no stale slide index retained. |
| **Scroll Lock Boundary** | `ProjectGalleryModal.tsx` | Sets `overflow: hidden` on `html` and `body`. | Restores pre-existing overflow settings exactly upon modal dismiss. |
| **Tab Visibility** | Window Event API | Auto-pauses timed carousels when document visibility changes to `hidden`. | Document event listener removed on component destruction. |

---

## 8. Verification, Testing & Measurable Success Criteria

### 8.1 Testing Strategy Matrix

| Testing Layer | Scope of Verification | Tooling / Methodology |
| :--- | :--- | :--- |
| **Unit Tests** | Component props, conditional link suppression, and status badge transitions. | Vitest / React Testing Library |
| **Integration Tests** | Modal portal lifecycle, slide index handoff, and focus trap restoration. | Playwright Component Testing |
| **E2E Tests** | Full user browsing journey across viewports (Mobile, Tablet, Desktop). | Playwright E2E Suite |
| **Accessibility Tests** | Automated WCAG 2.2 AA audit, keyboard-only journey, color contrast checks. | axe-core / Lighthouse A11y |
| **Visual Regression** | Pixel-perfect layout stability across screen sizes and orientations. | Playwright Screenshot Diffing |

### 8.2 The 30-Second Recruiter Simulation Test
An information architecture audit ensuring non-assisted answers within 30 seconds:
1. **What does this engineer build?** $\to$ *High-concurrency, offline-first systems, local persistence, and low-latency client software.*
2. **What is their flagship project?** $\to$ *HisabPro (Offline ERP & POS with ACID SQLite and Decimal math).*
3. **What real-world engineering problems did they solve?** $\to$ *Air-gapped transactions, zero round-trip checkout latencies, statutory tax splits.*
4. **Where can their code/architecture be audited?** $\to$ *In-app architectural notes reader and repository links.*
5. **How can they be contacted?** $\to$ *Direct, single-click footer communications.*

---

## 9. Production Operations, Deployment & Continuous Verification

True engineering quality is proven at runtime through automated pipelines and resilient operations.

```mermaid
flowchart LR
    A[Code Push / PR] --> B[Static Analysis: tsc + ESLint]
    B --> C[Unit & Component Tests: Vitest]
    C --> D[A11y & E2E: Playwright + axe]
    D --> E[Vite Production Build & Budget Check]
    E --> F[Lighthouse CI & CSP Verification]
    F --> G[Atomic Preview / Production Release]
    G --> H[Smoke Tests & Instant Rollback Gate]
```

### 9.1 CI/CD Pipeline & Automated Release Gates
Every code push to feature branches and `main` must pass automated release gates:
1. **Static Analysis & Type Verification**: `tsc --noEmit` verifies strict zero-error TypeScript contracts.
2. **Unit & Logic Matrix**: Ensures conditional link hiding, status badges, and data schemas pass before bundling.
3. **Automated Bundle Size Budget Gate**: Build fails if initial compressed bundle size exceeds $200\text{kB}$.
4. **Automated Accessibility Gate**: Zero critical or serious axe-core violations permitted.
5. **Atomic Production Deployment**: Static hosting on edge infrastructure with instant atomic rollback capability in under 30 seconds.

### 9.2 Browser Support Matrix & Progressive Enhancement

| Browser Engine | Support Scope | Verification Criteria |
| :--- | :--- | :--- |
| **Chromium (Chrome, Edge, Brave)** | Current & Previous Major | Verified with hardware-accelerated GSAP transforms and DevTools CWV traces. |
| **Gecko (Firefox)** | Current & Previous Major | Custom scrollbar CSS fallbacks and SVG filter rendering verified. |
| **WebKit (Safari macOS & iOS)** | Current & Previous Major (iOS 16+) | Dual overflow body-scroll locking and viewport dynamic unit (`100dvh`) validated. |

- **Progressive Feature Detection**: Employs `window.matchMedia()` and `CSS.supports()` to selectively enhance interfaces rather than assuming browser capabilities based on viewport width alone.

### 9.3 Observability, Real-User Monitoring (RUM) & Privacy
- **Synthetic vs. Field Telemetry**:
  - *Synthetic Monitoring*: Automated Lighthouse CI runs on staging environments.
  - *Real-User Monitoring (RUM)*: Uses the lightweight `web-vitals` library to report real-world LCP, INP, and CLS percentiles from real user interactions.
- **Privacy-First Architecture**: Zero cookies, zero personal fingerprinting, zero session recordings. RUM aggregates anonymous timing metrics only.

### 9.4 Content Schema Validation (Build-Time Contract Invariants)
All projects must satisfy structural schema contracts validated at compile time:
- **Unique Project Identifiers**: Project `id` strings must be globally distinct.
- **Gallery Invariant**: Projects with `enableGallery: true` must supply an array of valid snapshot URIs (`snapshots.length > 0`).
- **Safe Protocol Invariant**: URLs must start strictly with `https://` or valid local absolute paths (`/docs/...`).
- **Conditional Link Suppression**: Empty or omitted `repoLink` / `projectUrl` values automatically suppress their respective UI action elements, preventing dead buttons or broken links.
