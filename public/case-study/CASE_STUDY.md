# Why My Portfolio Is a Field Notebook

I built this portfolio for recruiters, engineering managers, freelance clients, and other developers. When someone closes the tab five minutes later, I want them to remember two things: I care about design and detail, and I can make a heavy visual site run smoothly on weak hardware.

That led me to an **engineer's field notebook**. Instead of glowing cards, neon dark mode, or terminal clichés, the page borrows from cotton paper, muted watercolor washes, ink doodles, torn masking tape, and editorial typography.

---

## The Two Themes

I wanted dark mode to feel like the **same notebook at night**, not a different website. Earlier dark-theme experiments leaned on blue and plum surfaces. They looked funky and broke the warmth of the page, so I dropped them for a warm near-black base (`#181715`) with several quiet night accents while keeping the botanical artwork colourful.

![Light mode hero on warm ivory paper](images/sec-hero-light-1440.webp)
*Light mode: warm ivory paper (`#FBF9F4`) with terracotta, olive, and dusty blue washes.*

![Dark mode hero on warm near-black paper](images/sec-hero-dark-1440.webp)
*Dark mode: the same composition on warm near-black paper (`#181715`).*

What this cost me is extra care around blending and contrast. Light paper lets washes use `mix-blend-multiply`, which darkens pixels naturally; dark paper needs normal blending and its own active asset map (`src/data/themeAssets.ts`) so inactive theme images never load upfront.

---

## Chrome, Navbar & Theme Switching

I wanted navigation to stay reachable while scrolling without sitting heavily across the top of the page. A full-width bar felt too solid over the paper canvas, so I chose a floating rounded pill that appears after scrolling. I also liked how it looked.

Clicking the theme toggle runs a brief covering veil (`NIGHT PAPER` or `DAY PAPER`) that hides the synchronous theme swap instead of letting colours flicker at different speeds. On phones and portrait tablets, the menu overlay defers its background images until the first time you open it.

![Four-frame theme switch transition from light through night paper veil to dark](images/strip-theme-switch.webp)
*The theme veil covers the page, swaps tokens and assets atomically, and reveals the destination theme.*

What I would change next is checking contrast and focus outlines across every muted dark-mode label with an automated audit, not just by eye.

---

## Hero

I wanted the opening screen to feel calm and clear, even though it carries a portrait, four watercolor washes, a handwritten note, line art, and a flying paper plane. It is hard for a person to take in everything at once, so I split the entrance into stages: washes first, *Build. Create. Explore.* second, portrait glide and text third, and the right-edge blue wash **last**.

Putting the blue wash last also avoids starting a fourth concurrent WebGL bloom shader during the busiest opening frames (`components/SectionHero.tsx`). For the copy, I picked *"Software Developer & Designer"* because I am more than one role, and the quote because it is literally how I like to work.

![Six-frame desktop hero entrance filmstrip](images/strip-hero-entrance-desktop.webp)
*Desktop entrance (`1440×900`): washes → handwriting → portrait glide & text → swoosh/plane → blue edge wash.*

On phones, a side-by-side layout squishes the portrait and copy. I placed the portrait above the text, centered at first and gliding up as the copy fades in below, so the name and both buttons fit above the fold on short screens.

![Five-frame phone hero entrance filmstrip](images/strip-hero-entrance-phone-390.webp)
*Phone entrance (`390×844`): portrait centered first, then gliding up into its resting position.*

The honest trade-off: the full desktop entrance runs about five seconds. Part of it is genuinely there to show off design and motion craft, which sits right alongside my principle of restraint. Visitors can scroll right past it, and `prefers-reduced-motion` skips straight to the settled frame.

---

## About

I wanted the About section to tie the digital work to a real place in my life. Rather than a generic stock setup, I placed a Polaroid snapshot of **Sri Basaveshwara Block at SIT Tumkur** beside a short engineering summary, so visitors know where I study.

![About section Polaroid photo of Sri Basaveshwara Block](images/detail-polaroid-about.webp)
*The cropped Polaroid in `components/SectionAbout.tsx` (`public/assets/photos/about-field-notes.webp`).*

What I would revisit is keeping the Polaroid's visual weight balanced on narrow phones, where it sits below the text and takes up a full screen height.

---

## Featured Projects & Vyxen

Work matters most on a portfolio, so **Projects** comes early—right after About. I wanted each project to read **problem first, then architecture**, because that shows how I think instead of just listing tools.

I led with **HisabPro** because it is real-world work with the most depth. Smaller experiments live under *"See More"* so the main scroll stays scannable. Inside the ivory light-mode page, **Vyxen** sits on a dark charcoal card with botanical art: it is my most ambitious current project, and the contrast signals that it is experimental and unfinished.

![Vyxen experimental dark feature card](images/sec-projects-vyxen-dark-1440.webp)
*Vyxen stands apart visually to signal an in-progress experiment (`components/SectionProjects.tsx`).*

What it cost me is media weight: the GIF demos inside the HisabPro gallery modal add up to ~118.6 MB on disk. They only load when the modal opens, but converting them to MP4/WebM is the biggest asset cleanup left.

---

## Principles, Capabilities & Focus

I placed **Principles** *after* Projects on purpose: ideas about how I build make more sense once you have already seen concrete examples. **Capabilities** follows with four groups tagged by torn masking-tape chips. I wanted them to feel like hand-torn tape stuck into a notebook; the seven colours carry no category meaning and exist purely for visual variety.

![Close-up of torn masking-tape tags in light mode](images/detail-tags-tape-light.webp)
*Seven masking-tape textures cycled for looks and variety (`nth-child(7n+...)`).*

**Focus** closes this middle run as a quiet list of areas I am actively exploring. Looking back, this middle band has the highest risk of feeling repetitive with Projects, so trimming overlapping keywords is a future editorial pass I want to make.

---

## Writings

I write stories as well as technical notes, and that is part of who I am. I wanted a single shelf where CS notes like *Silicon Basics* live beside essays and creative writing, opening inside the built-in `MarkdownReader` so reading feels like turning to another notebook page.

![Writings section in light mode](images/sec-writings-light-1440.webp)
*The Writings shelf (`components/SectionWritings.tsx`), now featuring this case study as the second card.*

The current list is still rough. **I plan to reorder it and keep only one philosophical or especially interesting fiction piece**—that curation is still a plan, not something I have finished yet.

---

## Education

Education is supporting context, so it sits right before the Footer. On desktop, expanded cards sit beside a scroll-scrubbed curvy timeline revealed with `clip-path` (which avoids a browser quirk with SVG `pathLength` and `non-scaling-stroke`).

On phones, the full timeline felt cramped and only my current degree needs to show first. I tried both layouts and preferred an accordion that opens on `B.E. in Computer Science & Engineering`.

![Four-frame Education timeline scroll strip](images/strip-education-timeline.webp)
*Desktop timeline scrubbed on scroll (`components/SectionEducation.tsx`).*

---

## Footer

I wanted the notebook to end on a clear, memorable mark. Keeping the footer dark makes the flowers and scroll-drawn vine stand out better and separates the contact area from the rest of the page. To be honest, I also leaned on the common web habit of a darker footer.

On desktop, a canvas vine grows from root to tip as you scroll (`components/FooterVine.tsx`). On menu-sized screens, where the vine would crowd the layout, it swaps to two soft watercolor washes.

![Five-frame footer vine scroll strip](images/strip-footer-vine.webp)
*Scroll-scrubbed botanical vine ending with the tip flower bloom.*

This is the one place where I know the design is **at its limit**. Like the hero choreography, the vine partly exists to show off design and animation skill. If I simplify one area later, it will be keeping the margins around the contact links calm.

---

## Making It Run Well on Weak Hardware

My main laptop is an Intel i3 with 4 GB of RAM, so performance was not theoretical. Early scrolling was noticeably jittery (`p95 150 ms` in my first headed Chromium baseline). Tracing the page pointed to three big costs: WebGL watercolor redraws, layout/style recalculation during scroll, and the runtime Tailwind Play CDN.

Moving to **build-time Tailwind CSS 3** cut first paint and LCP by roughly **59–61%** in lab tests (`1,072 ms → 440 ms` unthrottled, `3,368 ms → 1,308 ms` under 4× CPU). A grow-only offscreen WebGL backing store, off-screen/hidden-tab pausing, and a `requestAnimationFrame` scroll throttle lifted Profile A scroll from `371` frames (`p95 66.8 ms`) to **`611` frames (`p95 17.0 ms`)**.

The watercolor renderer also runs a three-level pixel budget (`high`, `medium`, `constrained`) using raw `requestAnimationFrame` timestamps so a constrained device can cap drawing to 30 fps and still recover automatically. If WebGL is missing or lost, every wash falls back cleanly to static artwork.

The full animation tables, colour tokens, breakpoint rules, and benchmark numbers live in [`TECHNICAL_APPENDIX.md`](TECHNICAL_APPENDIX.md).

---

## Honest Limitations & What I Learned

- **Real devices:** Everything was tested in Chromium on one Windows laptop (Intel i3, 4 GB RAM, Intel UHD Graphics). Real phones, Safari/iOS WebKit, and Firefox still need physical testing.
- **Accessibility:** Reduced motion, keyboard dismissal (`Esc`), `:focus-visible` outlines, and core ARIA attributes are in place, but I have not yet done a full screen-reader pass or automated WCAG contrast check.
- **Biggest remaining debt:** Convert the ~118.6 MB of HisabPro gallery GIFs to video, extract inline base64 illustrations out of the JS bundle, and remove the unused `gs` dependency.
- **A few unrecorded decisions:** Some smaller choices—the exact crop on the Tumkur photo, why Park Here sits right above Root Analyser, and the placement of Focus—do not have a recorded design reason beyond how they looked when I arranged them.
- **Main lesson:** Dropping the runtime Tailwind Play CDN beat every small animation tweak for first paint, and testing in a real browser caught issues I would never have seen from reading code alone.
