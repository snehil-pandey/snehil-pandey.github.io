# Case Study — Open Questions (Waiting for Answers)

I checked `README.md`, your design direction, the source code, and `git log`. The reasons below were **not recorded**, so rather than inventing them, I am asking here before writing the chapters that depend on them.

Ordered by importance (most central to the story first):

1. **Opening & Audience:** Who is the single primary reader you picture landing on this page (recruiter, engineering manager, freelance client, or peer developer), and what is the **one thing** you want them to remember five minutes after closing the tab?
2. **Hero Quote & Tagline:** What made you pick the exact quote (*"I like understanding problems deeply and building software that works in the real world."*) and *"Software Developer & Designer"* instead of *"Computer Science Undergraduate"* or *"Full-Stack Developer"*?
3. **Hero Entrance Order:** You chose washes → *Build. Create. Explore.* → portrait glide + text + swoosh/plane → blue edge wash last. Why did the right-edge **blue wash** specifically have to arrive **last**, after the portrait and text?
4. **Navbar Pill Transition:** When scrolling down, the desktop Navbar shifts into a floating rounded pill (`--nav-pill-bg` / `--nav-pill-shadow`). Why keep a floating pill instead of a full-width bar or auto-hiding header?
5. **About Polaroid Choice:** Why use a photo of **Sri Basaveshwara Block (SIT Tumkur)** in the About section instead of a desk setup, portrait, or event photo? And why crop out the bus and right-side poles rather than replacing the photo?
6. **Section Order:** `App.tsx` renders: Hero → About → Projects → Principles → Skills → Focus → Writings → Education → Footer. Why place **Education** right before the Footer and **Principles** *after* Projects?
7. **Vyxen Dark Feature Card:** Inside the ivory light-mode page, **Vyxen** (`In Development`) is the only project on a dark charcoal card with botanical art. Why give an in-development experiment the strongest visual contrast in the Projects section?
8. **Project Selection & Ordering:** Why lead Featured Projects with **HisabPro**, followed by **Park Here** and **Root Analyser**, and group the rest under *"See More"*?
9. **Torn Masking-Tape Tags:** There are 7 distinct pastel/dark torn masking-tape textures cycled across tags (`nth-child(7n+...)`). Are those colours purely visual variety, or do they carry any category meaning?
10. **Writings Mix:** The Writings section mixes technical CS notes (*Silicon Basics*), essays, and fiction (*Dreamy Destiny*, *The Null*). Why include fiction alongside engineering notes on a portfolio?
11. **Education Accordion on Mobile:** On hamburger viewports, Education collapses to an accordion defaulting to item 0 (`B.E. in CSE`), hiding the vertical timeline SVG completely. Why hide the timeline on phones instead of drawing a simpler vertical line?
12. **Footer Vine Flip & Bottom Padding:** `FooterVine` grows from top-left to bottom-right via a CSS `scale(-1, -1)` flip, and hamburger viewports swap it for two watercolor washes. Why keep the dark surface in **light mode** too (rather than ivory)?
13. **Dark Mode Palette Pivot:** Earlier dark-theme work used a blue/plum night palette before moving to warm near-black (`#181715`) while keeping colourful botanical artwork. What made the blue/plum version feel wrong to you?
14. **Intentional Busyness vs. Restraint:** Your stated principle is restraint, yet some sections carry layered washes, doodles, botanicals, *and* tape chips together. Which section(s) do you personally feel are right at the limit—or slightly too busy—and which ones feel just right?
