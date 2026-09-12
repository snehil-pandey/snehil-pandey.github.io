# Snehil Pandey - Engineering Portfolio

A digital workspace designed with technical rigor, structural intent, and an editorial aesthetic. This project balances high-performance web architecture with human-centered interaction design, avoiding decorative noise in favor of functional clarity.

---

## Design and Architectural Philosophy

The core architectural principle behind this portfolio is Somatic Utility and Intentional Rhythm. Rather than relying on generic dashboard templates or trend-chasing visual clutter, every layout decision is rooted in classical typography, cognitive ergonomics, and fluid kinetic feedback.

### Key Philosophical Pillars

1. **Function-Driven Aesthetics**: Clarity precedes decoration. High-contrast typography pairs Instrument Serif with Inter to establish clean visual hierarchy, maximum legibility, and effortless scannability.
2. **Context-Preserving Depth**: Deep-dive project documentation and engineering notebooks open in an overlay reader ([`MarkdownReader.tsx`](./components/MarkdownReader.tsx)) with zero context loss, preventing unnecessary external site transitions.
3. **Kinetic Feedback Without Distraction**: Micro-animations powered by GSAP and Framer Motion use physical easing curves (`power2.out`, `sine.inOut`) to acknowledge user input without inducing motion fatigue.

---

## Applied Laws of UI/UX

This application explicitly incorporates foundational UI/UX laws and cognitive interaction principles throughout its codebase:

### Fitts's Law
*Target acquisition speed is a function of distance and size.*
Implemented in [`Navbar.tsx`](./components/Navbar.tsx) and the Back-to-Top trigger. The floating navbar morphs into a fixed, high-contrast blurred bar with generous touch and click targets across breakpoints, minimizing cursor travel distance.

### Hick's Law
*Decision time increases logarithmically with the number and complexity of choices.*
Implemented in [`SectionProjects.tsx`](./components/SectionProjects.tsx) and [`SectionWritings.tsx`](./components/SectionWritings.tsx). Progressive disclosure limits initial project and article views to three items, eliminating choice paralysis while enabling complete expansion on demand.

### Miller's Law and Chunking
*The average person can hold 7 (plus or minus 2) items in working memory.*
Implemented in [`SectionSkills.tsx`](./components/SectionSkills.tsx). Technical skill sets and project specifications are grouped into small, structured bullet points and distinct domain buckets (Languages, Frameworks, Core CS).

### Doherty Threshold
*System responsiveness under 400ms keeps user attention and increases productivity.*
Implemented in [`MarkdownReader.tsx`](./components/MarkdownReader.tsx) and [`PageIntro.tsx`](./components/PageIntro.tsx). Raw Markdown and KaTeX math render asynchronously with immediate loading indicators and zero-blocking layout calculations using `requestAnimationFrame`.

### Law of Proximity and Common Region
*Elements positioned near each other or sharing a defined boundary are perceived as a single group.*
Implemented in [`SectionFocus.tsx`](./components/SectionFocus.tsx) and [`SectionEducation.tsx`](./components/SectionEducation.tsx). Clear visual containers with subtle borders explicitly separate engineering principles, timeline events, and academic background.

### Serial Position Effect
*Users best remember the first and last items in a series.*
Implemented in [`App.tsx`](./App.tsx). Primary identity and capability statements are positioned at the top in the Hero and About sections, while primary contact actions land at the bottom in the Footer.

---

## Technology Stack

- **Core Framework**: React 19, TypeScript, Vite 6
- **Animation Systems**: GSAP 3 (ScrollTrigger, matchMedia), Framer Motion (AnimatePresence)
- **Rendering Engine**: react-markdown, remark-gfm, remark-math, rehype-katex (KaTeX), mermaid.js
- **Styling**: Tailwind CSS, lucide-react, Custom SVG Vectors ([`constants.tsx`](./constants.tsx))
