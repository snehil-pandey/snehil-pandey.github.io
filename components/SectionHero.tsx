import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import WatercolorWash from './WatercolorWash';
import { gsap } from 'gsap';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { useTheme } from '../src/hooks/useTheme';
import { getThemeAsset, getThemeGlow } from '../src/data/themeAssets';
import { HERO_STACKED_MQ, HERO_SIDE_BY_SIDE_MQ } from '../src/constants/breakpoints';

gsap.registerPlugin(MotionPathPlugin);

interface SectionHeroProps {
  startAnimation?: boolean;
  onHeroAnimationComplete?: () => void;
}

/** Compute vertical starting offset on stacked layouts so portrait starts centered lower in its container and glides upward to y: 0 without overflowing short viewports. */
function computeStackedPortraitOffsetY(sectionEl: HTMLElement, portraitEl: HTMLElement): number {
  gsap.set(portraitEl, { x: 0, y: 0 });
  const sectionRect = sectionEl.getBoundingClientRect();
  const portraitRect = portraitEl.getBoundingClientRect();
  const viewportH = window.innerHeight || sectionRect.height;
  const visibleSectionH = Math.min(sectionRect.height, viewportH);
  const desiredCenterY = sectionRect.top + visibleSectionH * 0.54;
  const restingCenterY = portraitRect.top + portraitRect.height / 2;
  const rawOffsetY = desiredCenterY - restingCenterY;
  // Never push the portrait below the visible viewport bottom on short or zoomed screens
  const maxSafeOffsetY = Math.max(0, Math.min(140, viewportH - portraitRect.bottom - 8));
  if (maxSafeOffsetY < 16) return 0;
  return Math.round(Math.min(maxSafeOffsetY, Math.max(0, rawOffsetY)));
}

const SectionHero: React.FC<SectionHeroProps> = ({ startAnimation = true, onHeroAnimationComplete }) => {
  const { theme, isDark } = useTheme();
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const arrowRef = useRef<HTMLDivElement>(null);
  const [portraitWashesDone, setPortraitWashesDone] = useState(false);
  const [heroChoreoDone, setHeroChoreoDone] = useState(false);
  const heroChoreoDoneRef = useRef(false);
  const finishedPortraitWashesRef = useRef(0);

  const handlePortraitWashComplete = useCallback(() => {
    finishedPortraitWashesRef.current += 1;
    if (finishedPortraitWashesRef.current >= 3) {
      setPortraitWashesDone(true);
    }
  }, []);

  // Sync actual live Navbar height to CSS custom property --hero-nav-h (zero React re-renders)
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || typeof ResizeObserver === 'undefined') return;
    const navBar = document.querySelector('nav');
    if (!navBar) return;

    const syncHeight = () => {
      // Only measure resting Navbar height near scroll top so the scrolled pill margin never shifts Hero padding
      const scroller = document.getElementById('portfolio-scroll-container');
      const scrollY = scroller ? scroller.scrollTop : window.scrollY;
      if (scrollY > 10) return;
      const h = Math.round(navBar.getBoundingClientRect().height);
      if (h > 0 && h < 180) {
        section.style.setProperty('--hero-nav-h', `${h}px`);
      }
    };

    syncHeight();
    const ro = new ResizeObserver(syncHeight);
    ro.observe(navBar);
    return () => {
      ro.disconnect();
      section.style.removeProperty('--hero-nav-h');
    };
  }, []);

  // Align the Hero doodle arrow tip directly with the "S" of "Snehil" (never below it).
  // Uses transform-free offsetTop measurements so GSAP entrance/parallax motion never skews placement.
  useLayoutEffect(() => {
    const section = sectionRef.current;
    const arrow = arrowRef.current;
    if (!section || !arrow || typeof window === 'undefined') return;
    const h1 = section.querySelector('.hero-h1') as HTMLElement | null;
    if (!h1) return;

    let alive = true;
    const offsetInSection = (el: HTMLElement): { x: number; y: number } => {
      let x = 0;
      let y = 0;
      let cur: HTMLElement | null = el;
      while (cur && cur !== section && section.contains(cur)) {
        x += cur.offsetLeft;
        y += cur.offsetTop;
        cur = cur.offsetParent as HTMLElement | null;
      }
      return { x, y };
    };

    const align = () => {
      if (!alive) return;
      const arrowRect = arrow.getBoundingClientRect();
      const stage = arrow.offsetParent as HTMLElement | null;
      if (!stage || arrowRect.height <= 0 || window.getComputedStyle(arrow).display === 'none') {
        arrow.style.removeProperty('top');
        arrow.style.removeProperty('right');
        return;
      }

      const h1Rect = h1.getBoundingClientRect();
      let sTopOffsetInH1 = h1Rect.height * 0.24;
      let sLeftOffsetInH1 = 0;
      const firstNode = h1.firstChild;
      if (firstNode && firstNode.nodeType === Node.TEXT_NODE && (firstNode.textContent?.length ?? 0) > 0) {
        const range = document.createRange();
        range.setStart(firstNode, 0);
        range.setEnd(firstNode, 1);
        const sRect = range.getBoundingClientRect();
        if (sRect.height > 0) {
          // Aim right at the upper-middle body of capital "S" so the tip never drops below it
          sTopOffsetInH1 = sRect.top - h1Rect.top + sRect.height * 0.42;
          sLeftOffsetInH1 = sRect.left - h1Rect.left;
        }
      }

      const h1Pos = offsetInSection(h1);
      const stagePos = offsetInSection(stage);

      // Raw SVG arrowhead tip is at (550..552.5, 165) in viewBox="0 0 600 400" flipped vertically (-scale-y-100),
      // so the visible tip sits at (400 - 165) / 400 = 58.75% down from the top and 552.5 / 600 across from the left.
      const tipOffsetY = arrowRect.height * (235 / 400);
      const targetTipYInStage = h1Pos.y + sTopOffsetInH1 - stagePos.y;
      const nextTop = targetTipYInStage - tipOffsetY;
      arrow.style.top = `${nextTop.toFixed(1)}px`;

      // Never let the arrowhead tip poke into or touch the left edge of "S"
      const tipMarginRight = arrowRect.width * ((600 - 552.5) / 600);
      const minGapPx = Math.max(8, Math.min(18, arrowRect.width * 0.14));
      const sLeftInStage = h1Pos.x + sLeftOffsetInH1 - stagePos.x;
      const maxArrowTipX = sLeftInStage - minGapPx;
      const minRightPx = stage.offsetWidth - (maxArrowTipX + tipMarginRight);

      // Temporarily read the stylesheet's default right offset before overriding
      arrow.style.removeProperty('right');
      const cssRightPx = parseFloat(window.getComputedStyle(arrow).right) || 0;
      if (cssRightPx < minRightPx) {
        arrow.style.right = `${minRightPx.toFixed(1)}px`;
      }
    };

    align();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(align) : null;
    ro?.observe(section);
    ro?.observe(h1);
    const arrowStage = arrow.offsetParent as HTMLElement | null;
    if (arrowStage) ro?.observe(arrowStage);
    window.addEventListener('resize', align, { passive: true });
    document.fonts?.ready.then(() => {
      if (alive) align();
    });

    return () => {
      alive = false;
      ro?.disconnect();
      window.removeEventListener('resize', align);
      arrow.style.removeProperty('top');
      arrow.style.removeProperty('right');
    };
  }, []);

  // Pre-position hero portrait BEFORE Stage 1 washes paint so it never teleports
  useLayoutEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    if (typeof window === 'undefined' || !portraitRef.current || !sectionRef.current || !textRef.current) return;

    const isStacked = window.matchMedia(HERO_STACKED_MQ).matches;

    // Pre-hide all decorative overlays so rotating between portrait/landscape mid-bloom never flashes them
    const buildLines = sectionRef.current.querySelectorAll('.hero-build-line-1, .hero-build-line-2, .hero-build-line-3');
    if (buildLines.length > 0) {
      gsap.set(buildLines, { clipPath: 'inset(0% 0% 100% 0%)' });
    }
    const swooshMaskPath = sectionRef.current.querySelector('.hero-swoosh-mask-path') as SVGPathElement | null;
    if (swooshMaskPath && typeof swooshMaskPath.getTotalLength === 'function') {
      const len = swooshMaskPath.getTotalLength();
      gsap.set(swooshMaskPath, { strokeDasharray: len, strokeDashoffset: -len });
    }
    const arrowMaskPath = arrowRef.current?.querySelector('.hero-arrow-mask-path') as SVGPathElement | null;
    if (arrowMaskPath && typeof arrowMaskPath.getTotalLength === 'function') {
      const len = arrowMaskPath.getTotalLength();
      gsap.set(arrowMaskPath, { strokeDasharray: len, strokeDashoffset: len });
    }
    const arrowHeads = arrowRef.current?.querySelectorAll('.hero-arrow-head');
    if (arrowHeads && arrowHeads.length > 0) {
      gsap.set(arrowHeads, { opacity: 0 });
    }
    const starEl = sectionRef.current.querySelector('.hero-star');
    if (starEl) {
      gsap.set(starEl, { opacity: 0, scale: 0.92, rotation: -6 });
    }
    const planeBody = sectionRef.current.querySelector('.hero-plane-body');
    if (planeBody) {
      gsap.set(planeBody, { opacity: 0 });
    }
    const planeDashes = sectionRef.current.querySelectorAll('.hero-plane-dash');
    if (planeDashes.length > 0) {
      gsap.set(planeDashes, { opacity: 0 });
    }

    if (isStacked) {
      // Stacked layout: portrait centered, then glides upward as text fades in below
      const offsetY = computeStackedPortraitOffsetY(sectionRef.current, portraitRef.current);
      gsap.set(portraitRef.current, { opacity: 1, x: 0, y: offsetY, scale: 0.97 });
      gsap.set(textRef.current, { opacity: 0, y: 16 });
      return;
    }

    // Side-by-side layout: preserve exact approved horizontal centering before Stage 1 washes
    gsap.set(portraitRef.current, { x: 0, y: 0 });
    const stageEl = portraitRef.current.querySelector('.hero-portrait-stage') ?? portraitRef.current;
    const portraitRect = stageEl.getBoundingClientRect();
    const sectionRect = sectionRef.current.getBoundingClientRect();
    const centerOffset =
      sectionRect.left + sectionRect.width / 2 - (portraitRect.left + portraitRect.width / 2);

    gsap.set(portraitRef.current, { opacity: 1, x: centerOffset, y: 0, scale: 0.97 });
    gsap.set(textRef.current, { opacity: 0, x: 20 });
  }, []);

  useEffect(() => {
    if (!startAnimation || !portraitWashesDone) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      heroChoreoDoneRef.current = true;
      setHeroChoreoDone(true);
      onHeroAnimationComplete?.();
      return;
    }

    const introDelay = 0.25;
    let mm: gsap.MatchMedia | undefined;

    const ctx = gsap.context(() => {
      if (contentRef.current && sectionRef.current) {
        const scrollOutTl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.75,
            invalidateOnRefresh: true,
          },
        });

        scrollOutTl.fromTo(
          contentRef.current,
          { opacity: 1, y: 0 },
          { opacity: 0.3, y: -24, ease: 'power1.out' },
          0
        );

        const planeOnScroll = sectionRef.current.querySelector('.hero-plane');
        if (planeOnScroll) {
          scrollOutTl.to(
            planeOnScroll,
            { x: 28, y: -22, rotation: 6, opacity: 0.35, ease: 'power1.out' },
            0
          );
        }

        const washesOnScroll = sectionRef.current.querySelectorAll('.hero-wash');
        if (washesOnScroll.length > 0) {
          scrollOutTl.to(
            washesOnScroll,
            { y: -26, scale: 1.03, opacity: 0.3, ease: 'power1.out' },
            0
          );
        }
      }

      mm = gsap.matchMedia();
      const starEl = sectionRef.current?.querySelector('.hero-star');
      const planeEl = sectionRef.current?.querySelector('.hero-plane');
      const staggerEls = textRef.current?.querySelectorAll('.hero-stagger');

      const swooshMaskPath = sectionRef.current?.querySelector('.hero-swoosh-mask-path') as SVGPathElement | null;
      const swooshMaskLen = swooshMaskPath && typeof swooshMaskPath.getTotalLength === 'function'
        ? swooshMaskPath.getTotalLength()
        : 0;
      const buildLine1 = sectionRef.current?.querySelector('.hero-build-line-1');
      const buildLine2 = sectionRef.current?.querySelector('.hero-build-line-2');
      const buildLine3 = sectionRef.current?.querySelector('.hero-build-line-3');
      const planeDashes = sectionRef.current?.querySelectorAll('.hero-plane-dash');
      const planeFlightPath = sectionRef.current?.querySelector('.hero-plane-flight-path') as SVGPathElement | null;
      const planeBodyEl = sectionRef.current?.querySelector('.hero-plane-body');

      // Shared helper to settle all hero elements immediately (used on breakpoint resize after intro completes)
      const settleHeroImmediate = () => {
        if (portraitRef.current) {
          gsap.set(portraitRef.current, { opacity: 1, x: 0, y: 0, scale: 1, clearProps: 'transform' });
        }
        if (textRef.current) {
          gsap.set(textRef.current, { opacity: 1, x: 0, y: 0, clearProps: 'transform' });
        }
        if (staggerEls && staggerEls.length > 0) {
          gsap.set(staggerEls, { opacity: 1, x: 0, y: 0, clearProps: 'transform' });
        }
        if (buildLine1) gsap.set(buildLine1, { clipPath: 'inset(0% 0% 70% 0%)', opacity: 1 });
        if (buildLine2) gsap.set(buildLine2, { clipPath: 'inset(30% 0% 42% 0%)', opacity: 1 });
        if (buildLine3) gsap.set(buildLine3, { clipPath: 'inset(58% 0% 0% 0%)', opacity: 1 });
        if (swooshMaskPath && swooshMaskLen > 0) gsap.set(swooshMaskPath, { strokeDashoffset: 0 });
        const arrowMaskPath = arrowRef.current?.querySelector('.hero-arrow-mask-path') as SVGPathElement | null;
        if (arrowMaskPath) gsap.set(arrowMaskPath, { strokeDashoffset: 0 });
        const arrowHeads = arrowRef.current?.querySelectorAll('.hero-arrow-head');
        if (arrowHeads && arrowHeads.length > 0) gsap.set(arrowHeads, { opacity: 0.92 });
        if (starEl) gsap.set(starEl, { opacity: 0.9, scale: 1, rotation: 0 });
        if (planeBodyEl) gsap.set(planeBodyEl, { opacity: 1 });
        if (planeDashes && planeDashes.length > 0) gsap.set(planeDashes, { opacity: 1 });
      };

      // Stacked viewports: narrow mobile & portrait tablets
      mm.add(HERO_STACKED_MQ, () => {
        if (!textRef.current || !portraitRef.current || !sectionRef.current) return;

        // If resizing from side-by-side after choreography completed, settle immediately without replaying
        if (heroChoreoDoneRef.current) {
          settleHeroImmediate();
          return;
        }

        const startOffsetY = computeStackedPortraitOffsetY(sectionRef.current, portraitRef.current);

        // Ensure portrait starts vertically centered and text waits cleanly below
        gsap.set(textRef.current, { opacity: 0, y: 16, x: 0 });
        if (staggerEls && staggerEls.length > 0) {
          gsap.set(staggerEls, { opacity: 1, y: 10 });
        }
        gsap.set(portraitRef.current, { opacity: 1, x: 0, y: startOffsetY, scale: 0.97 });

        const tl = gsap.timeline({
          delay: introDelay,
          onComplete: () => {
            heroChoreoDoneRef.current = true;
            setHeroChoreoDone(true);
            onHeroAnimationComplete?.();
          },
        });

        // 1. Portrait completes initial centered appearance
        tl.to(portraitRef.current, {
          scale: 1,
          duration: 0.45,
          ease: 'power2.out',
        });

        // 2. Portrait smoothly moves upward into its resting position above the text
        tl.to(
          portraitRef.current,
          {
            y: 0,
            duration: 0.9,
            ease: 'power3.inOut',
            clearProps: 'transform',
          },
          '+=0.1'
        );

        // 3. Text & primary CTA enter cleanly below the settled portrait
        tl.to(
          textRef.current,
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            ease: 'power3.out',
            clearProps: 'transform',
          },
          '-=0.45'
        );

        if (staggerEls && staggerEls.length > 0) {
          tl.to(
            staggerEls,
            {
              y: 0,
              duration: 0.45,
              stagger: 0.06,
              ease: 'power3.out',
              clearProps: 'transform',
            },
            '-=0.4'
          );
        }

        // Tablet portrait shows Build note & starburst accents; reveal them cleanly
        if (buildLine1) {
          tl.to(buildLine1, { clipPath: 'inset(0% 0% 70% 0%)', duration: 0.42, ease: 'power1.inOut' }, '-=0.35');
        }
        if (buildLine2) {
          tl.to(buildLine2, { clipPath: 'inset(30% 0% 42% 0%)', duration: 0.42, ease: 'power1.inOut' }, '-=0.1');
        }
        if (buildLine3) {
          tl.to(buildLine3, { clipPath: 'inset(58% 0% 0% 0%)', duration: 0.45, ease: 'power1.inOut' }, '-=0.1');
        }
        if (starEl) {
          tl.to(starEl, { opacity: 0.9, scale: 1, rotation: 0, duration: 0.45, ease: 'power2.out' }, '<');
        }

        return () => {
          tl.kill();
        };
      });

      // Side-by-side viewports: mobile landscape >=480px, tablet landscape, laptops, desktops & ultrawides
      mm.add(HERO_SIDE_BY_SIDE_MQ, () => {
        if (!portraitRef.current || !sectionRef.current || !textRef.current) return;

        // If resizing from stacked after choreography completed, settle immediately without replaying
        if (heroChoreoDoneRef.current) {
          settleHeroImmediate();
          return;
        }

        if (swooshMaskPath && swooshMaskLen > 0) {
          gsap.set(swooshMaskPath, { strokeDasharray: swooshMaskLen, strokeDashoffset: -swooshMaskLen });
        }
        if (buildLine1) {
          gsap.set(buildLine1, { clipPath: 'inset(0% 100% 70% 0%)', opacity: 1 });
        }
        if (buildLine2) {
          gsap.set(buildLine2, { clipPath: 'inset(30% 100% 42% 0%)', opacity: 1 });
        }
        if (buildLine3) {
          gsap.set(buildLine3, { clipPath: 'inset(58% 100% 0% 0%)', opacity: 1 });
        }
        if (planeDashes && planeDashes.length > 0) {
          gsap.set(planeDashes, { opacity: 0 });
        }
        if (planeBodyEl) {
          gsap.set(planeBodyEl, { opacity: 0 });
        }

        gsap.set(portraitRef.current, { x: 0, y: 0 });
        const stageEl = portraitRef.current.querySelector('.hero-portrait-stage') ?? portraitRef.current;
        const portraitRect = stageEl.getBoundingClientRect();
        const sectionRect = sectionRef.current.getBoundingClientRect();
        const centerOffset =
          sectionRect.left + sectionRect.width / 2 - (portraitRect.left + portraitRect.width / 2);

        gsap.set(textRef.current, { opacity: 0, x: 20, y: 0 });
        gsap.set(portraitRef.current, { opacity: 1, x: centerOffset, y: 0, scale: 0.97 });
        if (staggerEls && staggerEls.length > 0) {
          gsap.set(staggerEls, { opacity: 1, y: 8 });
        }
        const arrowMaskPath = arrowRef.current?.querySelector('.hero-arrow-mask-path') as SVGPathElement | null;
        const arrowHeads = arrowRef.current?.querySelectorAll('.hero-arrow-head');
        const arrowMaskLen = arrowMaskPath && typeof arrowMaskPath.getTotalLength === 'function'
          ? arrowMaskPath.getTotalLength()
          : 0;
        if (arrowMaskPath && arrowMaskLen > 0) {
          gsap.set(arrowMaskPath, { strokeDasharray: arrowMaskLen, strokeDashoffset: arrowMaskLen });
        }
        if (arrowHeads && arrowHeads.length > 0) {
          gsap.set(arrowHeads, { opacity: 0 });
        }
        if (arrowRef.current) {
          gsap.set(arrowRef.current, { opacity: 0.85, scale: 1 });
        }
        if (starEl) {
          gsap.set(starEl, { opacity: 0.9, scale: 0.92, rotation: -6 });
        }
        if (planeEl) {
          gsap.set(planeEl, { opacity: 1, x: 0, y: 0 });
        }

        const tl = gsap.timeline({
          delay: introDelay,
          onComplete: () => {
            heroChoreoDoneRef.current = true;
            setHeroChoreoDone(true);
            onHeroAnimationComplete?.();
          },
        });

        // 1. Portrait settles centered while washes fade in and Build note traces
        tl.to(portraitRef.current, {
          scale: 1,
          duration: 0.65,
          ease: 'power2.out',
        });

        if (buildLine1) {
          tl.to(buildLine1, { clipPath: 'inset(0% 0% 70% 0%)', duration: 0.48, ease: 'power1.inOut' }, '-=0.15');
        }
        if (buildLine2) {
          tl.to(buildLine2, { clipPath: 'inset(30% 0% 42% 0%)', duration: 0.5, ease: 'power1.inOut' }, '+=0.04');
        }
        if (buildLine3) {
          tl.to(buildLine3, { clipPath: 'inset(58% 0% 0% 0%)', duration: 0.52, ease: 'power1.inOut' }, '+=0.04');
        }

        // 2. Pause briefly, then slide portrait left to reveal text column
        tl.to(
          portraitRef.current,
          {
            x: 0,
            duration: 1.2,
            ease: 'power3.inOut',
            clearProps: 'transform',
          },
          '+=0.2'
        ).to(
          textRef.current,
          {
            opacity: 1,
            x: 0,
            duration: 0.95,
            ease: 'power3.out',
            clearProps: 'transform',
          },
          '-=0.7'
        );

        if (staggerEls && staggerEls.length > 0) {
          tl.to(
            staggerEls,
            {
              y: 0,
              duration: 0.65,
              stagger: 0.08,
              ease: 'power3.out',
              clearProps: 'transform',
            },
            '-=0.65'
          );
        }

        // 3. Draw swoosh behind portrait from bottom to top after sliding
        if (swooshMaskPath && swooshMaskLen > 0) {
          tl.to(
            swooshMaskPath,
            { strokeDashoffset: 0, duration: 1.35, ease: 'power2.inOut' },
            '+=0.05'
          );
        }

        // 4. After swoosh completes, draw spiral arrow calmly, then fly paper plane tracing its dotted trail
        if (arrowMaskPath && arrowMaskLen > 0) {
          tl.to(
            arrowMaskPath,
            {
              strokeDashoffset: 0,
              duration: 1.35,
              ease: 'power2.inOut',
            },
            '+=0.05'
          );
          if (arrowHeads && arrowHeads.length > 0) {
            tl.to(
              arrowHeads,
              {
                opacity: 0.92,
                duration: 0.35,
                ease: 'power2.out',
              },
              '-=0.25'
            );
          }
        }

        if (starEl) {
          tl.to(
            starEl,
            {
              opacity: 0.9,
              scale: 1,
              rotation: 0,
              duration: 0.55,
              ease: 'power2.out',
            },
            '<'
          );
        }

        if (planeBodyEl && planeFlightPath) {
          const flightDuration = 1.65;
          tl.to(
            planeBodyEl,
            {
              opacity: 1,
              duration: 0.12,
              ease: 'power1.out',
            },
            '-=0.55'
          ).to(
            planeBodyEl,
            {
              motionPath: {
                path: planeFlightPath,
                align: planeFlightPath,
                alignOrigin: [0.32, 0.72],
                autoRotate: 42,
              },
              duration: flightDuration,
              ease: 'power1.inOut',
            },
            '<'
          );
          if (planeDashes && planeDashes.length > 0) {
            tl.to(
              planeDashes,
              {
                opacity: 1,
                duration: 0.12,
                stagger: flightDuration / (planeDashes.length + 2),
                ease: 'power1.out',
              },
              '<'
            );
          }
        }

        return () => {
          tl.kill();
        };
      });
    }, sectionRef);

    return () => {
      mm?.revert();
      ctx.revert();
    };
  }, [startAnimation, portraitWashesDone, onHeroAnimationComplete]);

  return (
<section id="hero" ref={sectionRef} className="hero-section">
        {/* Stage 4: Very light blue watercolor wash on the right edge blooms LAST, after all hero animations finish */}
        <WatercolorWash
          src={getThemeAsset('heroLightBlueWash', theme)}
          immediate
          active={heroChoreoDone}
          delay={0.1}
          duration={2.4}
          seed={23}
          spread={3.4}
          className="hero-blue-wash absolute object-contain opacity-85 md:opacity-95 pointer-events-none select-none mix-blend-multiply z-0"
        />
        {getThemeGlow('heroLightBlueWash', theme) && (
          <img
            src={getThemeGlow('heroLightBlueWash', theme)}
            alt=""
            aria-hidden="true"
            className="glow-layer hero-blue-glow absolute object-contain z-0" decoding="async"
          />
        )}

        <div ref={contentRef} className="hero-content">
          <div className="hero-layout">
            {/* Portrait with Organic Watercolor Pigment Wash (Above text on stacked devices, Left Half on side-by-side) */}
            <div ref={portraitRef} className="hero-portrait-col">
              <div className="hero-portrait-stage">
                {/* Stage 1: Portrait washes bloom first before Build note traces and portrait settles */}
                <WatercolorWash src={getThemeAsset('warmBeigeWash', theme)} immediate active={startAnimation} delay={0.2} duration={2.0} seed={3} spread={3.4} onComplete={handlePortraitWashComplete} className="hero-wash hero-wash-beige hero-wash-drift-a object-contain opacity-75 pointer-events-none select-none mix-blend-multiply" />
                <WatercolorWash src={getThemeAsset('fadedTerracottaWash', theme)} immediate active={startAnimation} delay={0.0} duration={2.0} seed={11} spread={3.4} onComplete={handlePortraitWashComplete} className="hero-wash hero-wash-terracotta hero-wash-drift-b object-contain opacity-55 pointer-events-none select-none mix-blend-multiply" />
                <WatercolorWash src={getThemeAsset('mutedOliveWash', theme)} immediate active={startAnimation} delay={0.4} duration={2.0} seed={37} spread={3.4} onComplete={handlePortraitWashComplete} className="hero-wash hero-wash-olive object-contain opacity-45 pointer-events-none select-none mix-blend-multiply" />

                {/* Hand-drawn ink swoosh from image set behind/around portrait (side-by-side) */}
                <svg viewBox="0 0 900 800" className="hero-ink-svg hero-swoosh-svg" aria-hidden="true">
                  <defs>
                    <mask id="hero-swoosh-draw-mask" maskUnits="userSpaceOnUse">
                      <path className="hero-swoosh-mask-path" d="M310.0 70.0L293.9 72.0L277.7 73.4L261.5 74.6L245.2 76.1L229.2 78.3L213.2 81.7L197.6 86.5L183.0 92.7L168.8 99.9L154.4 108.3L139.9 117.4L125.8 127.3L112.3 137.6L100.0 148.3L89.3 159.4L80.2 170.2L69.9 184.9L61.0 199.7L54.0 215.1L49.0 230.7L46.1 246.1L45.5 261.2L47.0 276.1L50.7 291.1L56.2 306.1L63.8 320.9L73.0 335.2L83.9 348.8L94.8 360.1L105.5 369.8L117.2 378.8L130.1 387.1L144.1 395.2L159.5 403.0L176.4 410.8L195.0 418.3L209.2 423.6L222.6 427.8L236.6 431.9L251.2 435.9L266.4 440.0L282.1 444.6L298.0 449.1L314.4 453.4L331.3 456.9L348.4 460.3L365.6 463.5L382.8 466.9L399.9 470.2L414.8 473.0L430.1 475.2L445.6 477.0L461.6 478.5L477.7 479.8L494.0 481.2L510.5 482.4L527.0 483.6L543.5 484.6L560.0 485.5L576.4 486.3L592.6 487.1L608.6 488.1L624.5 489.2L640.0 490.4L656.6 491.4L673.0 492.4L689.3 493.2L705.5 493.9L721.5 494.5L737.4 495.0L753.2 495.5L769.0 496.1L784.8 496.7L800.5 497.2L816.3 497.9L832.2 498.6L848.0 499.4L860.0 500.7" fill="none" stroke="#ffffff" strokeWidth="26" strokeLinecap="round" strokeLinejoin="round" />
                    </mask>
                  </defs>
                  <g mask="url(#hero-swoosh-draw-mask)">
                    <path d="M309.9 69.5L305.9 70.0L301.9 70.5L297.9 70.9L293.8 71.3L289.8 71.6L285.7 71.9L281.7 72.2L277.6 72.4L273.6 72.7L269.5 72.9L265.5 73.1L261.4 73.4L257.3 73.6L253.2 73.9L249.2 74.3L245.1 74.7L241.0 75.1L237.0 75.6L232.9 76.1L228.9 76.7L224.8 77.3L220.8 78.1L216.8 78.9L212.8 79.8L208.7 80.8L204.7 81.9L200.8 83.1L196.8 84.4L192.8 85.8L188.9 87.4L185.4 88.9L181.9 90.4L178.3 92.1L174.8 93.9L171.2 95.7L167.6 97.6L163.9 99.6L160.3 101.7L156.6 103.8L153.0 106.0L149.3 108.2L145.7 110.5L142.0 112.8L138.4 115.1L134.8 117.5L131.2 120.0L127.6 122.4L124.1 125.0L120.6 127.5L117.2 130.1L113.8 132.7L110.5 135.3L107.2 137.9L104.0 140.6L100.9 143.4L98.0 146.2L95.2 149.1L92.4 151.9L89.7 154.7L87.2 157.4L84.7 160.2L82.3 163.0L80.1 165.7L78.0 168.4L75.2 172.1L72.5 175.8L70.0 179.5L67.5 183.3L65.1 187.0L62.8 190.8L60.6 194.6L58.5 198.4L56.6 202.3L54.7 206.2L53.0 210.2L51.4 214.1L50.0 218.1L48.6 222.0L47.4 226.0L46.3 230.0L45.4 233.9L44.6 237.9L43.9 241.9L43.4 245.8L43.1 249.7L42.8 253.6L42.7 257.5L42.8 261.3L42.9 265.1L43.2 268.9L43.7 272.7L44.3 276.5L45.1 280.4L46.0 284.2L47.0 288.0L48.1 291.8L49.3 295.7L50.7 299.5L52.2 303.3L53.8 307.1L55.5 310.9L57.4 314.7L59.4 318.5L61.5 322.2L63.7 325.9L66.0 329.5L68.4 333.2L70.9 336.7L73.5 340.3L76.2 343.7L79.0 347.1L81.9 350.5L84.9 353.8L87.9 357.0L90.5 359.6L93.0 362.1L95.6 364.6L98.3 367.0L101.0 369.4L103.8 371.8L106.6 374.2L109.6 376.5L112.6 378.8L115.7 381.0L118.8 383.1L122.0 385.3L125.3 387.4L128.6 389.5L132.1 391.5L135.6 393.6L139.2 395.6L142.8 397.6L146.6 399.6L150.4 401.6L154.3 403.5L158.3 405.5L162.4 407.4L166.6 409.4L170.9 411.3L175.3 413.3L179.8 415.2L184.4 417.1L189.1 419.0L194.0 420.9L198.9 422.8L202.0 424.0L205.1 425.1L208.3 426.3L211.6 427.4L215.0 428.5L218.3 429.5L221.7 430.5L225.2 431.6L228.7 432.6L232.2 433.6L235.8 434.6L239.4 435.6L243.1 436.6L246.8 437.6L250.5 438.6L254.3 439.5L258.1 440.5L261.8 441.6L265.6 442.7L269.5 443.9L273.4 445.0L277.3 446.1L281.3 447.3L285.2 448.4L289.2 449.5L293.3 450.6L297.3 451.7L301.4 452.8L305.5 453.8L309.7 454.9L313.8 455.9L318.1 456.8L322.3 457.7L326.5 458.6L330.8 459.5L335.0 460.3L339.3 461.2L343.6 462.0L347.9 462.8L352.2 463.7L356.5 464.5L360.8 465.2L365.1 466.0L369.4 466.7L373.7 467.6L378.0 468.5L382.3 469.3L386.6 470.2L390.9 471.0L395.2 471.9L399.5 472.7L403.2 473.3L406.9 474.0L410.6 474.7L414.4 475.3L418.2 476.0L422.0 476.6L425.8 477.2L429.8 477.6L433.6 478.0L437.6 478.5L441.5 478.9L445.4 479.3L449.4 479.6L453.4 480.0L457.4 480.4L461.4 480.8L465.4 481.1L469.4 481.4L473.5 481.8L477.5 482.1L481.6 482.4L485.7 482.8L489.8 483.1L493.9 483.5L498.0 483.8L502.1 484.1L506.2 484.4L510.3 484.7L514.4 485.0L518.5 485.3L522.7 485.6L526.8 485.9L530.9 486.2L535.1 486.4L539.2 486.6L543.4 486.9L547.5 487.1L551.6 487.3L555.8 487.5L559.9 487.7L564.0 487.9L568.1 488.1L572.2 488.3L576.3 488.5L580.4 488.7L584.4 488.9L588.5 489.1L592.5 489.3L596.5 489.5L600.5 489.8L604.6 490.1L608.5 490.3L612.5 490.6L616.5 490.9L620.4 491.1L624.3 491.4L628.2 491.7L632.1 491.9L636.0 492.2L639.8 492.5L644.0 492.8L648.2 493.0L652.3 493.3L656.5 493.5L660.6 493.8L664.7 494.1L668.8 494.3L672.9 494.5L677.0 494.8L681.1 495.0L685.1 495.2L689.2 495.5L693.2 495.7L697.3 495.9L701.3 496.1L705.4 496.2L709.4 496.4L713.4 496.6L717.4 496.7L721.4 496.8L725.4 497.0L729.4 497.1L733.3 497.3L737.3 497.4L741.3 497.4L745.3 497.5L749.2 497.6L753.2 497.7L757.1 497.8L761.1 497.9L765.0 498.0L769.0 498.1L772.9 498.2L776.8 498.3L780.8 498.4L784.7 498.5L788.7 498.6L792.6 498.7L796.6 498.8L800.5 498.8L804.4 498.9L808.4 499.1L812.3 499.2L816.3 499.3L820.2 499.4L824.2 499.5L828.1 499.7L832.1 499.8L836.1 499.9L840.0 500.0L844.0 500.2L848.0 500.3L852.0 500.4L856.0 500.6L860.0 500.7L860.0 499.2L856.0 498.9L852.1 498.6L848.1 498.4L844.1 498.2L840.1 497.9L836.2 497.7L832.2 497.4L828.2 497.2L824.3 497.0L820.3 496.7L816.4 496.5L812.4 496.3L808.5 496.1L804.6 495.9L800.6 495.7L796.7 495.5L792.7 495.3L788.8 495.1L784.9 494.9L780.9 494.7L777.0 494.5L773.0 494.3L769.1 494.1L765.2 493.9L761.2 493.7L757.3 493.5L753.3 493.3L749.3 493.2L745.4 493.0L741.4 492.9L737.5 492.7L733.5 492.5L729.5 492.4L725.5 492.3L721.5 492.2L717.5 492.1L713.6 491.9L709.5 491.8L705.5 491.7L701.5 491.6L697.5 491.4L693.5 491.2L689.4 491.0L685.4 490.8L681.3 490.6L677.2 490.4L673.2 490.2L669.1 490.0L665.0 489.7L660.9 489.5L656.7 489.3L652.6 489.0L648.4 488.8L644.3 488.5L640.1 488.2L636.3 487.9L632.4 487.6L628.5 487.4L624.6 487.1L620.7 486.8L616.8 486.5L612.8 486.3L608.8 486.0L604.8 485.7L600.8 485.5L596.8 485.2L592.8 484.9L588.7 484.7L584.6 484.5L580.6 484.3L576.5 484.1L572.4 483.9L568.3 483.7L564.2 483.5L560.1 483.3L556.0 483.1L551.9 482.8L547.7 482.6L543.6 482.4L539.5 482.2L535.4 482.0L531.2 481.7L527.1 481.4L523.0 481.1L518.9 480.8L514.8 480.5L510.6 480.2L506.5 479.9L502.4 479.6L498.3 479.2L494.2 478.9L490.1 478.6L486.1 478.2L482.0 477.9L477.9 477.5L473.9 477.2L469.8 476.8L465.8 476.5L461.8 476.1L457.8 475.8L453.8 475.4L449.8 475.0L445.9 474.6L442.0 474.2L438.1 473.8L434.2 473.4L430.3 472.9L426.5 472.5L422.7 471.9L418.9 471.2L415.2 470.6L411.5 469.9L407.7 469.2L404.1 468.5L400.4 467.8L396.1 467.0L391.8 466.2L387.5 465.3L383.3 464.5L379.0 463.6L374.7 462.7L370.3 461.8L366.0 461.0L361.7 460.2L357.4 459.4L353.1 458.6L348.8 457.8L344.6 457.0L340.3 456.1L336.0 455.3L331.8 454.4L327.6 453.5L323.4 452.6L319.2 451.7L315.0 450.8L311.0 449.7L306.9 448.7L302.8 447.6L298.7 446.5L294.7 445.4L290.7 444.3L286.7 443.1L282.8 442.0L278.8 440.9L274.9 439.7L271.1 438.6L267.2 437.4L263.4 436.3L259.6 435.1L255.7 434.1L252.0 433.1L248.3 432.1L244.6 431.1L240.9 430.1L237.3 429.1L233.8 428.1L230.3 427.1L226.8 426.1L223.4 425.1L220.0 424.1L216.6 423.1L213.4 422.1L210.2 421.0L207.1 419.9L204.0 418.7L200.9 417.6L196.0 415.7L191.2 413.8L186.5 412.0L182.0 410.1L177.5 408.2L173.2 406.3L168.9 404.4L164.8 402.4L160.7 400.5L156.8 398.5L152.9 396.6L149.1 394.7L145.4 392.8L141.8 390.8L138.3 388.8L134.8 386.9L131.5 384.8L128.2 382.8L125.0 380.7L121.8 378.6L118.8 376.5L115.8 374.4L112.8 372.2L110.0 370.0L107.2 367.7L104.5 365.4L101.9 363.0L99.3 360.7L96.7 358.2L94.2 355.8L91.7 353.3L88.8 350.2L85.9 347.0L83.0 343.7L80.3 340.4L77.7 337.1L75.1 333.7L72.7 330.2L70.4 326.7L68.1 323.2L66.0 319.6L64.0 316.0L62.1 312.4L60.3 308.7L58.6 305.0L57.1 301.4L55.7 297.7L54.4 294.0L53.2 290.3L52.1 286.6L51.2 282.9L50.3 279.2L49.6 275.6L49.0 272.0L48.6 268.4L48.3 264.8L48.2 261.2L48.1 257.6L48.2 253.9L48.5 250.2L48.9 246.4L49.3 242.7L50.0 238.9L50.7 235.1L51.6 231.3L52.7 227.5L53.9 223.7L55.2 219.9L56.6 216.1L58.1 212.3L59.8 208.5L61.6 204.8L63.5 201.0L65.5 197.3L67.6 193.6L69.9 190.0L72.3 186.4L74.7 182.7L77.2 179.0L79.8 175.5L82.5 171.9L84.5 169.3L86.7 166.7L89.0 164.0L91.4 161.3L93.9 158.6L96.5 155.9L99.2 153.2L102.0 150.4L104.9 147.7L107.8 145.0L110.9 142.4L114.1 139.8L117.4 137.2L120.7 134.7L124.1 132.1L127.5 129.6L130.9 127.1L134.4 124.6L137.9 122.2L141.5 119.8L145.0 117.4L148.6 115.1L152.2 112.8L155.8 110.6L159.4 108.4L163.0 106.3L166.5 104.2L170.1 102.3L173.6 100.3L177.1 98.5L180.6 96.7L184.1 95.0L187.4 93.4L190.8 91.8L194.5 90.1L198.3 88.6L202.1 87.2L206.0 85.9L209.8 84.7L213.7 83.6L217.6 82.6L221.6 81.7L225.5 80.8L229.5 80.0L233.4 79.3L237.4 78.7L241.4 78.1L245.4 77.5L249.5 77.0L253.5 76.5L257.5 76.1L261.6 75.8L265.6 75.4L269.7 75.1L273.7 74.7L277.8 74.4L281.8 74.0L285.9 73.6L289.9 73.2L294.0 72.8L298.0 72.3L302.0 71.8L306.1 71.2L310.1 70.5Z" fill="#3d4550" fillOpacity="0.92" />
                  </g>
                </svg>

                {/* Delicate hand-drawn ink 4-point star & tiny sparkle near portrait corner */}
                <img src={isDark ? getThemeAsset('starOutlineDark', 'dark') : 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MDAiIGhlaWdodD0iNDAwIiB2aWV3Qm94PSIwIDAgNDAwIDQwMCI+PHBhdGggZD0iTTE5OS4xIDMwLjFMMTk5LjAgMzQuMUwxOTguOCAzOC4yTDE5OC42IDQyLjVMMTk4LjMgNDYuN0wxOTguMCA1MS4wTDE5Ny42IDU1LjRMMTk3LjQgNTkuOUwxOTcuMyA2NC4zTDE5Ny4zIDY4LjlMMTk3LjIgNzMuNEwxOTcuMCA3OC4wTDE5Ni43IDgyLjZMMTk2LjUgODcuMkwxOTYuNCA5MS45TDE5Ni4yIDk2LjVMMTk2LjEgMTAxLjFMMTk2LjAgMTA1LjZMMTk1LjkgMTEwLjJMMTk1LjggMTE0LjdMMTk1LjggMTE5LjJMMTk1LjcgMTIzLjdMMTk1LjkgMTI4LjFMMTk2LjEgMTMyLjRMMTk2LjQgMTM2LjdMMTk2LjggMTQwLjlMMTk3LjMgMTQ1LjFMMTk3LjkgMTQ5LjJMMTk4LjUgMTUzLjFMMTk5LjIgMTU3LjBMMjAwLjAgMTYwLjdMMjAwLjkgMTY0LjNMMjAxLjkgMTY3LjhMMjAyLjkgMTcxLjFMMjA0LjEgMTc0LjNMMjA1LjMgMTc3LjRMMjA2LjcgMTgwLjNMMjA4LjEgMTgzLjBMMjA5LjcgMTg1LjVMMjExLjMgMTg3LjlMMjE0LjAgMTkxLjNMMjE3LjAgMTk0LjNMMjIwLjIgMTk2LjlMMjIzLjcgMTk5LjFMMjI3LjQgMjAwLjlMMjMxLjMgMjAyLjRMMjM1LjMgMjAzLjVMMjM5LjUgMjA0LjNMMjQzLjggMjA0LjlMMjQ4LjEgMjA1LjNMMjUyLjYgMjA1LjVMMjU3LjEgMjA1LjVMMjYxLjggMjA1LjRMMjY2LjQgMjA1LjFMMjcxLjAgMjA0LjhMMjc1LjcgMjA0LjRMMjgwLjMgMjA0LjFMMjg1LjAgMjAzLjdMMjg5LjUgMjAzLjFMMjk0LjAgMjAyLjRMMjk4LjUgMjAxLjhMMzAyLjkgMjAxLjJMMzA3LjIgMjAwLjlMMzExLjQgMjAwLjdMMzE1LjUgMjAwLjZMMzE1LjggMTk4LjNMMzExLjYgMTk3LjRMMzA3LjMgMTk2LjdMMzAyLjggMTk2LjJMMjk4LjMgMTk1LjlMMjkzLjcgMTk1LjdMMjg5LjAgMTk1LjZMMjg0LjMgMTk1LjdMMjc5LjcgMTk2LjFMMjc1LjAgMTk2LjVMMjcwLjQgMTk2LjlMMjY1LjkgMTk3LjNMMjYxLjQgMTk3LjZMMjU3LjAgMTk3LjhMMjUyLjcgMTk3LjhMMjQ4LjYgMTk3LjdMMjQ0LjUgMTk3LjRMMjQwLjcgMTk2LjlMMjM3LjAgMTk2LjJMMjMzLjYgMTk1LjNMMjMwLjMgMTk0LjFMMjI3LjMgMTkyLjdMMjI0LjUgMTkwLjlMMjIyLjAgMTg4LjhMMjE5LjcgMTg2LjRMMjE3LjUgMTgzLjVMMjE2LjIgMTgxLjVMMjE1LjAgMTc5LjJMMjEzLjggMTc2LjlMMjEyLjcgMTc0LjNMMjExLjYgMTcxLjZMMjEwLjcgMTY4LjZMMjA5LjggMTY1LjZMMjA5LjAgMTYyLjNMMjA4LjMgMTU4LjlMMjA3LjcgMTU1LjRMMjA3LjEgMTUxLjdMMjA2LjYgMTQ4LjBMMjA2LjEgMTQ0LjFMMjA1LjggMTQwLjJMMjA1LjUgMTM2LjFMMjA1LjQgMTMyLjBMMjA1LjIgMTI3LjdMMjA1LjEgMTIzLjRMMjA0LjggMTE5LjBMMjA0LjYgMTE0LjZMMjA0LjQgMTEwLjFMMjA0LjIgMTA1LjZMMjA0LjAgMTAxLjBMMjAzLjkgOTYuNUwyMDMuOCA5MS45TDIwMy42IDg3LjNMMjAzLjYgODIuN0wyMDMuNiA3OC4xTDIwMy42IDczLjVMMjAzLjcgNjkuMEwyMDMuOCA2NC40TDIwMy44IDU5LjlMMjAzLjYgNTUuNEwyMDMuMiA1MS4wTDIwMi44IDQ2LjdMMjAyLjQgNDIuNEwyMDEuOSAzOC4xTDIwMS40IDM0LjBMMjAwLjggMzAuMFoiIGZpbGw9IiNiOTZhNGMiIGZpbGwtb3BhY2l0eT0iMC45MiIvPjxwYXRoIGQ9Ik0zMTUuNSAxOTkuMEwzMTEuMyAxOTkuMEwzMDcuMSAxOTguOEwzMDIuOCAxOTguNEwyOTguNSAxOTcuOUwyOTQuMCAxOTcuMkwyODkuNSAxOTYuNEwyODUuMCAxOTUuN0wyODAuNCAxOTUuM0wyNzUuNyAxOTQuOEwyNzEuMSAxOTQuNEwyNjYuNCAxOTQuMUwyNjEuOCAxOTQuMEwyNTcuMiAxOTQuMEwyNTIuNyAxOTQuMEwyNDguMiAxOTQuMkwyNDMuOCAxOTQuNkwyMzkuNSAxOTUuMkwyMzUuMyAxOTYuMUwyMzEuMyAxOTcuMkwyMjcuNCAxOTguN0wyMjMuNiAyMDAuNkwyMjAuMSAyMDIuN0wyMTYuNyAyMDUuMkwyMTMuNiAyMDguMkwyMTAuOCAyMTEuNkwyMDkuMCAyMTQuMkwyMDcuNSAyMTYuOEwyMDYuMSAyMTkuNkwyMDQuOCAyMjIuNkwyMDMuNyAyMjUuN0wyMDIuNiAyMjguOUwyMDEuNyAyMzIuM0wyMDAuOSAyMzUuOEwyMDAuMiAyMzkuNUwxOTkuNiAyNDMuMkwxOTkuMCAyNDcuMUwxOTguNSAyNTEuMEwxOTguMSAyNTUuMUwxOTcuOCAyNTkuMkwxOTcuNiAyNjMuNUwxOTcuNSAyNjcuN0wxOTcuNCAyNzIuMUwxOTcuNCAyNzYuNEwxOTcuNCAyODAuOUwxOTcuNCAyODUuNEwxOTcuNCAyODkuOUwxOTcuNSAyOTQuNEwxOTcuNiAyOTkuMEwxOTcuNyAzMDMuNkwxOTcuOCAzMDguMkwxOTcuOSAzMTIuOEwxOTguMCAzMTcuNEwxOTguMCAzMjEuOUwxOTguMCAzMjYuNUwxOTcuOSAzMzEuMUwxOTcuOCAzMzUuNkwxOTcuOCAzNDAuMUwxOTcuOSAzNDQuNUwxOTguMSAzNDguOUwxOTguNCAzNTMuMkwxOTguNiAzNTcuNUwxOTguOCAzNjEuN0wxOTguOSAzNjUuOEwxOTkuMCAzNjkuOUwyMDEuMyAzNzAuMUwyMDIuMCAzNjYuMUwyMDIuOCAzNjIuMEwyMDMuNCAzNTcuN0wyMDQuMCAzNTMuNEwyMDQuNSAzNDkuMUwyMDUuMCAzNDQuN0wyMDUuMyAzNDAuMkwyMDUuMyAzMzUuN0wyMDUuMyAzMzEuMUwyMDUuMyAzMjYuNUwyMDUuMyAzMjEuOUwyMDUuMyAzMTcuM0wyMDUuMyAzMTIuN0wyMDUuMiAzMDguMUwyMDUuMiAzMDMuNUwyMDUuMSAyOTguOUwyMDUuMCAyOTQuM0wyMDUuMCAyODkuOEwyMDUuMCAyODUuM0wyMDUuMCAyODAuOUwyMDUuMSAyNzYuNUwyMDUuMiAyNzIuMkwyMDUuMyAyNjguMEwyMDUuNCAyNjMuOEwyMDUuNiAyNTkuN0wyMDUuOSAyNTUuOEwyMDYuNCAyNTEuOUwyMDYuOCAyNDguMUwyMDcuNCAyNDQuNEwyMDguMCAyNDAuOUwyMDguNyAyMzcuNUwyMDkuNCAyMzQuMkwyMTAuMiAyMzEuMUwyMTEuMSAyMjguMUwyMTIuMCAyMjUuM0wyMTMuMCAyMjIuNkwyMTQuMSAyMjAuMkwyMTUuMyAyMTcuOUwyMTYuNSAyMTUuOUwyMTguOCAyMTIuOUwyMjEuMiAyMTAuNUwyMjMuOSAyMDguNEwyMjYuOCAyMDYuNkwyMzAuMCAyMDUuM0wyMzMuNCAyMDQuM0wyMzYuOSAyMDMuNUwyNDAuNiAyMDMuMEwyNDQuNSAyMDIuN0wyNDguNSAyMDIuNkwyNTIuNyAyMDIuN0wyNTcuMCAyMDIuOUwyNjEuNCAyMDMuMkwyNjUuOSAyMDMuNUwyNzAuNCAyMDMuOEwyNzUuMCAyMDQuMUwyNzkuNyAyMDQuNEwyODQuMyAyMDQuN0wyODkuMCAyMDQuNkwyOTMuNyAyMDQuNEwyOTguMyAyMDQuMEwzMDIuOSAyMDMuNUwzMDcuMyAyMDIuOUwzMTEuNiAyMDIuMkwzMTUuNyAyMDEuMloiIGZpbGw9IiNiOTZhNGMiIGZpbGwtb3BhY2l0eT0iMC45MiIvPjxwYXRoIGQ9Ik0yMDAuNCAzNzAuMEwyMDAuNCAzNjUuOUwyMDAuNSAzNjEuN0wyMDAuNyAzNTcuNUwyMDAuOSAzNTMuMkwyMDEuMyAzNDguOUwyMDEuNiAzNDQuNUwyMDEuOSAzNDAuMEwyMDEuOSAzMzUuNUwyMDIuMCAzMzEuMEwyMDIuMCAzMjYuNUwyMDIuMCAzMjEuOUwyMDEuOSAzMTcuM0wyMDEuOCAzMTIuN0wyMDEuNyAzMDguMUwyMDEuNiAzMDMuNUwyMDEuNSAyOTguOUwyMDEuNCAyOTQuNEwyMDEuMyAyODkuOEwyMDEuMSAyODUuM0wyMDAuOSAyODAuOEwyMDAuNyAyNzYuNEwyMDAuNSAyNzIuMEwyMDAuMyAyNjcuN0wyMDAuMCAyNjMuNUwxOTkuNiAyNTkuNEwxOTkuMyAyNTUuNEwxOTguOSAyNTEuNEwxOTguNiAyNDcuNUwxOTguMSAyNDMuN0wxOTcuNiAyNDAuMEwxOTcuMCAyMzYuNEwxOTYuMyAyMzIuOUwxOTUuNyAyMjkuNkwxOTQuOSAyMjYuM0wxOTQuMSAyMjMuMkwxOTMuMSAyMjAuMkwxOTIuMCAyMTcuM0wxOTAuOCAyMTQuNUwxODkuMyAyMTEuOEwxODYuNyAyMDguMkwxODMuNyAyMDQuOUwxODAuNSAyMDIuMUwxNzYuOSAxOTkuOEwxNzMuMSAxOTguMEwxNjkuMSAxOTYuNUwxNjUuMCAxOTUuNEwxNjAuNyAxOTQuNkwxNTYuNCAxOTQuMEwxNTIuMCAxOTMuN0wxNDcuNSAxOTMuNkwxNDIuOCAxOTMuNkwxMzguMiAxOTMuOUwxMzMuNSAxOTQuM0wxMjguOSAxOTQuN0wxMjQuMiAxOTUuMEwxMTkuNiAxOTUuNEwxMTQuOSAxOTUuN0wxMTAuNCAxOTYuM0wxMDUuOSAxOTcuMEwxMDEuNSAxOTcuNkw5Ny4xIDE5OC4yTDkyLjggMTk4LjZMODguNiAxOTguOEw4NC41IDE5OC45TDg0LjMgMjAxLjVMODguNCAyMDIuM0w5Mi43IDIwMi45TDk3LjIgMjAzLjNMMTAxLjcgMjAzLjZMMTA2LjMgMjAzLjZMMTExLjAgMjAzLjZMMTE1LjcgMjAzLjNMMTIwLjMgMjAyLjdMMTI0LjkgMjAyLjFMMTI5LjUgMjAxLjZMMTM0LjEgMjAxLjFMMTM4LjYgMjAwLjlMMTQzLjAgMjAwLjdMMTQ3LjIgMjAwLjlMMTUxLjUgMjAxLjFMMTU1LjUgMjAxLjZMMTU5LjQgMjAyLjJMMTYzLjEgMjAzLjFMMTY2LjYgMjA0LjJMMTY5LjggMjA1LjVMMTcyLjggMjA3LjFMMTc1LjYgMjA4LjhMMTc4LjIgMjEwLjlMMTgwLjYgMjEzLjNMMTgyLjggMjE2LjFMMTg0LjEgMjE4LjFMMTg1LjIgMjIwLjNMMTg2LjMgMjIyLjdMMTg3LjMgMjI1LjRMMTg4LjMgMjI4LjFMMTg5LjEgMjMxLjFMMTg5LjkgMjM0LjJMMTkwLjUgMjM3LjVMMTkwLjkgMjQwLjlMMTkxLjMgMjQ0LjVMMTkxLjcgMjQ4LjJMMTkyLjAgMjUxLjlMMTkyLjIgMjU1LjlMMTkyLjQgMjU5LjlMMTkyLjcgMjY0LjBMMTkyLjkgMjY4LjFMMTkzLjAgMjcyLjRMMTkzLjEgMjc2LjdMMTkzLjIgMjgxLjBMMTkzLjIgMjg1LjVMMTkzLjIgMjg5LjlMMTkzLjIgMjk0LjRMMTkzLjEgMjk5LjBMMTkzLjEgMzAzLjZMMTkzLjAgMzA4LjFMMTkzLjAgMzEyLjhMMTkyLjkgMzE3LjRMMTkyLjkgMzIyLjBMMTkzLjAgMzI2LjZMMTkzLjIgMzMxLjJMMTkzLjQgMzM1LjdMMTkzLjcgMzQwLjJMMTk0LjIgMzQ0LjdMMTk0LjkgMzQ5LjFMMTk1LjYgMzUzLjVMMTk2LjQgMzU3LjhMMTk3LjEgMzYyLjBMMTk3LjkgMzY2LjFMMTk4LjcgMzcwLjFaIiBmaWxsPSIjYjk2YTRjIiBmaWxsLW9wYWNpdHk9IjAuOTIiLz48cGF0aCBkPSJNODQuNCAyMDAuNEw4OC42IDIwMC41TDkyLjggMjAwLjdMOTcuMSAyMDEuMkwxMDEuNSAyMDEuN0wxMDUuOSAyMDIuNEwxMTAuNCAyMDMuMUwxMTUuMCAyMDMuN0wxMTkuNiAyMDQuMUwxMjQuMiAyMDQuNUwxMjguOSAyMDQuOUwxMzMuNSAyMDUuM0wxMzguMiAyMDUuNkwxNDIuOCAyMDUuOEwxNDcuNCAyMDUuN0wxNTEuOSAyMDUuNUwxNTYuMyAyMDUuMUwxNjAuNSAyMDQuNUwxNjQuNyAyMDMuN0wxNjguNyAyMDIuNUwxNzIuNiAyMDEuMEwxNzYuMyAxOTkuMkwxNzkuOCAxOTcuMEwxODMuMSAxOTQuNEwxODYuMSAxOTEuNEwxODguNyAxODguMEwxOTAuNCAxODUuNUwxOTEuOCAxODIuOUwxOTMuMiAxODAuMUwxOTQuNSAxNzcuMkwxOTUuNiAxNzQuMUwxOTYuNyAxNzAuOUwxOTcuNiAxNjcuNkwxOTguNiAxNjQuMUwxOTkuNSAxNjAuNUwyMDAuMyAxNTYuOEwyMDEuMSAxNTMuMEwyMDEuNyAxNDkuMUwyMDIuMyAxNDUuMEwyMDIuNyAxNDAuN0wyMDMuMCAxMzYuNUwyMDMuMiAxMzIuMkwyMDMuMyAxMjcuOEwyMDMuMyAxMjMuNEwyMDMuMiAxMTkuMEwyMDMuMCAxMTQuNUwyMDIuNyAxMTAuMEwyMDIuNSAxMDUuNEwyMDIuMiAxMDAuOUwyMDEuOSA5Ni4zTDIwMS43IDkxLjdMMjAxLjQgODcuMkwyMDEuMyA4Mi43TDIwMS4yIDc4LjFMMjAxLjMgNzMuNUwyMDEuNCA2OS4wTDIwMS41IDY0LjRMMjAxLjYgNjAuMEwyMDEuNSA1NS41TDIwMS4zIDUxLjFMMjAxLjEgNDYuOEwyMDAuOSA0Mi41TDIwMC43IDM4LjNMMjAwLjYgMzQuMUwyMDAuNSAzMC4xTDE5OC4yIDI5LjhMMTk3LjMgMzMuOUwxOTYuNiAzOC4wTDE5NS45IDQyLjJMMTk1LjIgNDYuNUwxOTQuNiA1MC45TDE5NC4wIDU1LjNMMTkzLjcgNTkuOEwxOTMuNiA2NC4zTDE5My42IDY4LjhMMTkzLjYgNzMuNEwxOTMuNSA3OC4wTDE5My40IDgyLjZMMTkzLjMgODcuNEwxOTMuNCA5Mi4wTDE5My41IDk2LjZMMTkzLjYgMTAxLjJMMTkzLjcgMTA1LjhMMTkzLjggMTEwLjNMMTkzLjggMTE0LjhMMTkzLjggMTE5LjJMMTkzLjggMTIzLjZMMTkzLjkgMTI3LjlMMTk0LjAgMTMyLjFMMTk0LjEgMTM2LjNMMTk0LjIgMTQwLjRMMTk0LjEgMTQ0LjNMMTkzLjggMTQ4LjFMMTkzLjQgMTUxLjlMMTkzLjAgMTU1LjZMMTkyLjUgMTU5LjJMMTkxLjkgMTYyLjZMMTkxLjMgMTY1LjlMMTkwLjQgMTY5LjFMMTg5LjUgMTcyLjBMMTg4LjUgMTc0LjlMMTg3LjQgMTc3LjVMMTg2LjIgMTgwLjBMMTg1LjAgMTgyLjJMMTgzLjcgMTg0LjNMMTgxLjQgMTg3LjNMMTc5LjAgMTg5LjhMMTc2LjMgMTkyLjBMMTczLjQgMTkzLjhMMTcwLjIgMTk1LjNMMTY2LjggMTk2LjVMMTYzLjIgMTk3LjRMMTU5LjUgMTk4LjFMMTU1LjYgMTk4LjVMMTUxLjUgMTk4LjhMMTQ3LjMgMTk4LjlMMTQzLjAgMTk4LjhMMTM4LjYgMTk4LjVMMTM0LjEgMTk4LjFMMTI5LjYgMTk3LjdMMTI1LjAgMTk3LjJMMTIwLjQgMTk2LjZMMTE1LjcgMTk2LjFMMTExLjAgMTk1LjhMMTA2LjQgMTk1LjlMMTAxLjcgMTk2LjBMOTcuMiAxOTYuMkw5Mi43IDE5Ni42TDg4LjQgMTk3LjJMODQuMiAxOTguMFoiIGZpbGw9IiNiOTZhNGMiIGZpbGwtb3BhY2l0eT0iMC45MiIvPjwvc3ZnPg=='} alt="" aria-hidden="true" className="hover-float-alt hero-star-corner" decoding="async" />

                {/* Editorial handwritten margin note: Build. Create. Explore. */}
                <div className="hero-build-note" aria-hidden="true">
                  <img src={getThemeAsset('buildCreateExplore', theme)} alt="Build. Create. Explore." className="hero-build-line-1 absolute inset-0 w-full h-full object-contain" decoding="async" />
                  <img src={getThemeAsset('buildCreateExplore', theme)} alt="" className="hero-build-line-2 absolute inset-0 w-full h-full object-contain" decoding="async" />
                  <img src={getThemeAsset('buildCreateExplore', theme)} alt="" className="hero-build-line-3 absolute inset-0 w-full h-full object-contain" decoding="async" />
                </div>

                <figure className="hero-portrait-figure" style={{ WebkitMaskImage: "linear-gradient(to bottom, #000 86%, transparent 100%)", maskImage: "linear-gradient(to bottom, #000 86%, transparent 100%)" }}>
                  <picture className="block w-full h-full">
                    <source
                      type="image/webp"
                      srcSet={`${isDark ? '/assets/dark/hero' : '/assets/hero'}/snehil-portrait-sm.webp 550w, ${isDark ? '/assets/dark/hero' : '/assets/hero'}/snehil-portrait-md.webp 825w, ${isDark ? '/assets/dark/hero' : '/assets/hero'}/snehil-portrait-lg.webp 1100w`}
                      sizes="(max-width: 479px) 60vw, (max-height: 540px) and (orientation: landscape) 36vw, (max-width: 1023px) 44vw, 460px"
                    />
                    <img
                      src={`${isDark ? '/assets/dark/hero' : '/assets/hero'}/snehil-portrait-md.png`}
                      srcSet={`${isDark ? '/assets/dark/hero' : '/assets/hero'}/snehil-portrait-sm.png 550w, ${isDark ? '/assets/dark/hero' : '/assets/hero'}/snehil-portrait-md.png 825w, ${isDark ? '/assets/dark/hero' : '/assets/hero'}/snehil-portrait-lg.png 1100w`}
                      sizes="(max-width: 479px) 60vw, (max-height: 540px) and (orientation: landscape) 36vw, (max-width: 1023px) 44vw, 460px"
                      width={825}
                      height={1380}
                      alt="Portrait of Snehil Pandey"
                      fetchPriority="high"
                      decoding="sync"
                      className="portrait w-full h-full object-contain object-top scale-[1.14] origin-top pointer-events-none"
                    />
                  </picture>
                </figure>

                {/* Round spring-like arrow from hero portrait to text on the right (side-by-side) */}
                <div ref={arrowRef} className="hero-arrow-wrap">
                  <svg
                    viewBox="0 0 600 400"
                    className="hero-ink-svg w-full h-auto -scale-y-100"
                    aria-hidden="true"
                  >
                    <defs>
                      <mask id="hero-arrow-draw-mask" maskUnits="userSpaceOnUse">
                        <path
                          className="hero-arrow-mask-path"
                          d="M40.0 299.7L51.9 297.7L63.8 296.1L75.8 294.8L87.8 293.6L99.8 292.2L111.6 290.2L123.5 288.1L135.2 285.7L146.9 282.8L158.6 280.0L170.2 276.4L181.8 272.2L192.8 267.4L203.3 262.0L214.3 255.9L225.8 249.2L237.4 241.8L249.1 234.0L260.6 225.8L271.8 217.3L282.5 208.8L292.6 200.2L301.9 191.8L310.5 183.8L318.0 176.1L324.4 169.0L329.2 162.3L334.0 151.0L333.8 136.8L328.5 123.0L319.9 110.7L309.6 100.4L299.1 93.2L290.1 89.6L280.2 90.3L268.0 94.8L255.3 102.4L243.8 112.4L235.3 123.9L231.4 135.9L232.4 145.1L234.8 154.3L238.1 165.1L242.9 176.8L248.8 189.1L255.7 201.6L263.6 213.4L272.3 224.6L281.4 234.7L290.6 243.2L300.1 249.9L310.0 255.0L320.9 259.2L332.7 262.6L345.1 265.0L357.9 266.9L371.0 268.0L384.1 268.2L397.2 267.6L410.1 266.0L422.5 263.1L433.6 259.6L443.8 255.0L453.7 249.4L463.4 242.7L472.9 235.1L482.2 226.9L491.6 218.3L500.8 209.4L510.1 200.5L519.4 191.6L528.8 182.9L538.2 174.6L545.1 170.1"
                          fill="none"
                          stroke="#ffffff"
                          strokeWidth="28"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </mask>
                    </defs>
                    <g mask="url(#hero-arrow-draw-mask)">
                      <path d="M40.1 300.6L44.1 299.9L48.0 299.4L52.0 298.9L56.0 298.4L60.0 298.0L64.0 297.6L68.0 297.2L71.9 296.9L75.9 296.5L79.9 296.2L83.9 295.9L87.9 295.6L92.0 295.3L96.0 295.0L100.1 294.4L104.1 293.9L108.0 293.3L112.0 292.7L116.0 292.1L120.0 291.5L124.0 290.8L128.0 290.1L131.9 289.3L135.9 288.5L139.8 287.5L143.7 286.5L147.6 285.5L151.5 284.5L155.4 283.6L159.3 282.6L163.2 281.5L167.2 280.3L171.1 279.0L175.0 277.7L178.9 276.3L182.8 274.7L186.7 273.1L190.6 271.3L194.0 269.8L197.5 268.1L201.0 266.3L204.6 264.4L208.3 262.5L212.0 260.4L215.7 258.3L219.5 256.1L223.4 253.8L227.2 251.5L231.1 249.1L235.0 246.6L238.9 244.1L242.8 241.6L246.7 239.0L250.7 236.3L254.6 233.6L258.4 230.9L262.3 228.1L266.0 225.3L269.8 222.4L273.5 219.6L277.2 216.7L280.8 213.9L284.3 211.0L287.8 208.1L291.2 205.3L294.5 202.4L297.7 199.6L300.9 196.8L303.9 194.0L306.9 191.3L309.8 188.6L312.6 185.9L315.3 183.3L317.8 180.8L320.2 178.2L322.5 175.7L324.7 173.3L326.7 170.9L328.5 168.5L330.2 166.3L331.7 164.0L333.2 161.7L335.5 156.7L337.0 151.6L337.6 146.4L337.5 141.2L336.7 136.1L335.4 131.1L333.5 126.3L331.2 121.6L328.5 117.1L325.5 112.8L322.2 108.7L318.8 104.9L315.2 101.3L311.5 98.1L307.8 95.1L304.1 92.6L300.5 90.5L297.1 88.7L293.8 87.4L290.6 86.6L287.1 86.3L283.4 86.6L279.5 87.4L275.4 88.5L271.1 90.1L266.7 92.1L262.3 94.3L257.9 97.0L253.5 99.9L249.3 103.1L245.3 106.6L241.5 110.3L238.1 114.2L235.1 118.2L232.5 122.4L230.5 126.8L229.1 131.2L228.3 135.7L228.4 140.2L228.8 143.0L229.3 145.8L230.1 148.7L230.8 151.8L231.6 155.2L232.6 158.8L233.8 162.4L235.1 166.2L236.6 170.1L238.2 174.1L239.9 178.2L241.8 182.3L243.8 186.5L245.9 190.6L248.1 194.8L250.4 199.0L252.8 203.3L255.5 207.4L258.2 211.4L260.9 215.4L263.8 219.3L266.7 223.1L269.7 226.8L272.7 230.3L275.8 233.8L278.9 237.1L282.1 240.2L285.3 243.1L288.5 245.9L291.7 248.4L295.0 250.8L298.3 252.8L301.7 254.7L305.1 256.5L308.6 258.1L312.3 259.6L316.1 261.1L319.9 262.4L323.8 263.7L327.9 264.8L331.9 265.8L336.1 266.7L340.3 267.6L344.6 268.3L348.8 269.0L353.1 269.6L357.5 270.2L361.9 270.7L366.3 271.0L370.8 271.3L375.2 271.5L379.7 271.5L384.2 271.5L388.6 271.4L393.1 271.2L397.5 270.8L401.9 270.4L406.3 269.9L410.7 269.2L414.9 268.3L419.1 267.4L423.3 266.3L427.3 265.2L431.3 263.9L434.8 262.6L438.3 261.2L441.8 259.6L445.3 257.9L448.7 256.1L452.0 254.2L455.4 252.1L458.7 249.9L462.0 247.6L465.3 245.2L468.5 242.8L471.7 240.2L474.9 237.6L478.0 234.8L481.1 232.0L484.2 229.1L487.2 226.2L490.3 223.2L493.3 220.2L496.3 217.2L499.4 214.1L502.4 211.1L505.4 208.0L508.4 205.0L511.5 201.9L514.5 198.8L517.5 195.8L520.5 192.8L523.6 189.8L526.6 186.8L529.7 183.9L532.7 181.0L535.8 178.2L538.9 175.4L542.0 172.7L545.1 170.1L544.0 168.7L540.7 171.2L537.5 173.8L534.3 176.5L531.1 179.1L527.9 181.9L524.7 184.7L521.5 187.5L518.3 190.4L515.1 193.3L511.9 196.2L508.8 199.1L505.6 202.0L502.4 204.9L499.2 207.8L496.1 210.7L492.9 213.6L489.8 216.5L486.6 219.3L483.5 222.1L480.3 224.8L477.2 227.5L474.0 230.1L470.8 232.7L467.7 235.3L464.6 237.8L461.4 240.2L458.3 242.5L455.2 244.6L452.0 246.7L448.8 248.7L445.5 250.5L442.3 252.2L439.1 253.8L435.8 255.3L432.5 256.6L429.2 257.7L425.4 258.9L421.6 260.0L417.6 261.0L413.6 262.0L409.5 262.8L405.4 263.4L401.2 263.9L396.9 264.3L392.7 264.6L388.4 264.8L384.1 264.9L379.7 264.9L375.4 264.9L371.1 264.7L366.8 264.4L362.5 264.1L358.3 263.6L354.0 263.0L349.8 262.4L345.6 261.7L341.5 261.0L337.5 260.2L333.5 259.3L329.6 258.3L325.8 257.2L322.0 256.0L318.4 254.7L314.8 253.4L311.4 251.9L308.1 250.4L304.9 248.7L301.8 247.0L298.8 245.1L295.8 243.0L292.8 240.6L289.8 238.0L286.8 235.2L283.8 232.3L280.8 229.1L277.8 225.9L274.9 222.4L272.0 218.9L269.2 215.2L266.4 211.4L263.7 207.6L261.0 203.7L258.5 199.8L256.2 195.8L253.9 191.7L251.7 187.6L249.7 183.5L247.7 179.5L245.9 175.5L244.2 171.6L242.7 167.8L241.2 164.0L240.0 160.4L238.8 156.9L237.9 153.5L237.1 150.3L236.3 147.2L235.6 144.4L235.0 141.8L234.7 139.8L234.6 136.2L235.2 132.7L236.4 129.1L238.1 125.4L240.3 121.7L243.0 118.1L246.1 114.6L249.5 111.1L253.2 107.9L257.1 104.9L261.1 102.1L265.3 99.7L269.4 97.6L273.4 95.8L277.3 94.4L281.0 93.3L284.3 92.7L287.2 92.5L289.6 92.6L291.9 93.2L294.6 94.3L297.6 95.8L300.8 97.7L304.2 100.1L307.6 102.7L311.0 105.8L314.4 109.1L317.6 112.6L320.6 116.4L323.4 120.4L325.8 124.5L327.9 128.7L329.6 133.0L330.8 137.4L331.5 141.7L331.6 146.1L331.0 150.4L329.9 154.6L327.8 158.9L326.7 160.7L325.3 162.7L323.7 164.9L322.0 167.1L320.1 169.4L318.0 171.7L315.8 174.1L313.5 176.6L311.0 179.1L308.4 181.6L305.7 184.3L302.9 186.9L299.9 189.6L296.9 192.4L293.8 195.2L290.6 198.0L287.4 200.8L284.0 203.7L280.6 206.5L277.1 209.4L273.6 212.2L270.0 215.1L266.3 217.9L262.6 220.7L258.9 223.5L255.1 226.3L251.3 229.0L247.5 231.7L243.6 234.3L239.8 236.9L235.9 239.5L232.0 242.0L228.2 244.4L224.3 246.8L220.5 249.1L216.8 251.4L213.0 253.6L209.3 255.7L205.7 257.8L202.1 259.7L198.6 261.6L195.1 263.3L191.7 265.0L188.4 266.6L184.6 268.3L180.8 269.8L177.1 271.3L173.2 272.7L169.4 273.9L165.6 275.1L161.8 276.2L157.9 277.3L154.1 278.2L150.1 279.1L146.2 280.1L142.4 281.1L138.5 282.1L134.6 282.9L130.7 283.8L126.9 284.6L123.0 285.5L119.0 286.3L115.1 287.1L111.2 287.8L107.3 288.6L103.3 289.3L99.4 290.0L95.5 290.7L91.5 291.2L87.6 291.7L83.6 292.1L79.6 292.6L75.6 293.1L71.6 293.6L67.6 294.1L63.6 294.7L59.6 295.3L55.7 295.9L51.7 296.5L47.7 297.2L43.7 298.0L39.8 298.8Z" fill="#2b2826" fillOpacity="0.92" />
                    </g>
                    <path className="hero-arrow-head" d="M538.6 204.5L541.9 200.7L543.8 196.4L546.2 192.1L546.7 187.2L547.7 182.7L549.3 178.4L550.8 174.1L552.3 169.7L552.0 164.6L550.5 164.1L547.0 167.8L545.3 172.1L543.6 176.6L542.8 181.4L541.5 185.9L539.7 190.1L538.7 194.5L537.3 199.0L537.3 204.0Z" fill="#2b2826" fillOpacity="0.92" />
                    <path className="hero-arrow-head" d="M508.6 170.8L513.6 171.4L518.2 170.4L522.5 169.5L526.9 169.9L531.6 169.7L536.6 168.9L541.5 168.2L546.1 167.2L550.1 163.7L549.7 162.1L544.5 160.9L540.0 162.1L535.8 163.7L531.4 163.3L526.7 163.5L521.8 164.2L517.0 165.5L512.4 166.7L508.3 169.5Z" fill="#2b2826" fillOpacity="0.92" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Hero Typography (Below portrait on stacked devices, Right Half on side-by-side) */}
            <div ref={textRef} className="hero-text-col">
              <div className="hero-text-inner">
                <span className="hero-stagger hero-eyebrow font-headline italic text-light-on-surface-variant">
                  Hi, I’m
                </span>

                <div className="hero-stagger relative inline-block">
                  <h1 data-component-id="typography-display" data-component-type="typography" data-component-variant="display" data-design-text-token="display-lg" className="hero-h1 font-display text-light-on-surface tracking-tight text-balance">
                    Snehil<br className="hero-name-break" /> <span className="text-[var(--hero-surname-color)] italic font-normal">Pandey</span>
                  </h1>
                  {/* Hand-drawn starburst accent */}
                  <img src={isDark ? getThemeAsset('starburstDark', 'dark') : 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MDAiIGhlaWdodD0iNDAwIiB2aWV3Qm94PSIwIDAgNDAwIDQwMCI+PHBhdGggZD0iTTIwMS41IDIwMC4yTDIwMi43IDE5Ni4yTDIwMy44IDE5Mi4yTDIwNC44IDE4OC4yTDIwNS43IDE4NC4yTDIwNi4zIDE4MC4xTDIwNi41IDE3Ni4wTDIwNi43IDE3MS45TDIwNy4xIDE2Ny44TDIwNy42IDE2My44TDIwOC4wIDE1OS43TDIwOC41IDE1NS42TDIwOC44IDE1MS41TDIwOS4yIDE0Ny40TDIwOS41IDE0My4zTDIwOS45IDEzOS4yTDIxMC41IDEzNS4yTDIxMS4wIDEzMS4xTDIxMS41IDEyNy4wTDIxMi4xIDEyMy4wTDIxMi42IDExOC45TDIxMy4yIDExNC45TDIxMy43IDExMC43TDIxMy44IDEwNi41TDIxMy45IDEwMi40TDIxMy45IDk4LjNMMjE0LjAgOTQuMkwyMTQuMSA5MC4xTDIxNC4yIDg2LjBMMjE0LjMgODEuOUwyMTQuNCA3Ny45TDIxNC41IDczLjhMMjE0LjYgNjkuN0wyMTQuNiA2NS43TDIxNC45IDYxLjdMMjE1LjIgNTcuNkwyMTUuNSA1My41TDIxNS44IDQ5LjRMMjE2LjIgNDUuNEwyMTYuNiA0MS4zTDIxNi42IDM3LjJMMjE2LjMgMzMuMUwyMTYuMCAyOC45TDIxNS43IDI0LjhMMjE1LjMgMjAuN0wyMTIuOSAyMC40TDIxMS44IDI0LjVMMjEwLjggMjguNUwyMDkuOCAzMi41TDIwOC44IDM2LjVMMjA4LjIgNDAuNkwyMDcuOSA0NC43TDIwNy41IDQ4LjdMMjA3LjIgNTIuOEwyMDYuNyA1Ni45TDIwNi4zIDYxLjBMMjA1LjkgNjUuMUwyMDUuNyA2OS4zTDIwNS40IDczLjRMMjA1LjIgNzcuNUwyMDQuOSA4MS42TDIwNC43IDg1LjZMMjA0LjQgODkuN0wyMDQuMiA5My44TDIwMy45IDk3LjlMMjAzLjYgMTAyLjBMMjAzLjQgMTA2LjFMMjAzLjEgMTEwLjFMMjAzLjAgMTE0LjFMMjAzLjAgMTE4LjJMMjAyLjkgMTIyLjNMMjAyLjggMTI2LjRMMjAyLjcgMTMwLjVMMjAyLjYgMTM0LjZMMjAyLjUgMTM4LjdMMjAyLjMgMTQyLjdMMjAyLjAgMTQ2LjhMMjAxLjcgMTUwLjlMMjAxLjQgMTU0LjlMMjAxLjAgMTU4LjlMMjAwLjUgMTYzLjBMMjAwLjEgMTY3LjFMMTk5LjYgMTcxLjFMMTk4LjkgMTc1LjJMMTk4LjIgMTc5LjJMMTk3LjkgMTgzLjNMMTk4LjAgMTg3LjRMMTk4LjEgMTkxLjZMMTk4LjMgMTk1LjdMMTk4LjYgMTk5LjhaIiBmaWxsPSIjYzA3MDRmIiBmaWxsLW9wYWNpdHk9IjAuOTIiLz48cGF0aCBkPSJNMjAxLjMgMjAxLjVMMjA1LjUgMTk5LjhMMjA5LjcgMTk4LjBMMjEzLjAgMTk1LjJMMjE2LjIgMTkyLjRMMjE5LjUgMTg5LjdMMjIyLjggMTg2LjlMMjI2LjEgMTg0LjJMMjI5LjIgMTgxLjNMMjMyLjMgMTc4LjRMMjM1LjUgMTc1LjVMMjM4LjcgMTcyLjdMMjQyLjEgMTcwLjFMMjQ1LjUgMTY3LjVMMjQ4LjkgMTY0LjlMMjUxLjkgMTYyLjBMMjU0LjkgMTU4LjlMMjU4LjAgMTU1LjlMMjYxLjIgMTUzLjFMMjY0LjYgMTUwLjRMMjY3LjEgMTQ2LjdMMjY5LjYgMTQzLjBMMjY4LjAgMTQxLjBMMjYzLjggMTQyLjZMMjU5LjcgMTQ0LjRMMjU2LjQgMTQ3LjBMMjUyLjkgMTQ5LjZMMjQ5LjMgMTUyLjBMMjQ1LjcgMTU0LjNMMjQyLjAgMTU2LjdMMjM4LjggMTU5LjhMMjM1LjggMTYyLjdMMjMyLjcgMTY1LjdMMjI5LjUgMTY4LjZMMjI2LjEgMTcxLjNMMjIyLjggMTc0LjBMMjE5LjQgMTc2LjdMMjE2LjMgMTc5LjdMMjEzLjIgMTgyLjdMMjEwLjIgMTg1LjdMMjA3LjAgMTg4LjZMMjAzLjkgMTkxLjZMMjAxLjcgMTk1LjVMMTk5LjYgMTk5LjVaIiBmaWxsPSIjYzA3MDRmIiBmaWxsLW9wYWNpdHk9IjAuOTIiLz48cGF0aCBkPSJNMjAwLjAgMjAwLjdMMjA0LjAgMjAyLjBMMjA4LjEgMjAzLjJMMjEyLjEgMjA0LjVMMjE2LjIgMjA1LjNMMjIwLjMgMjA1LjVMMjI0LjQgMjA1LjdMMjI4LjYgMjA1LjdMMjMyLjcgMjA1LjdMMjM2LjggMjA1LjZMMjQwLjkgMjA1LjZMMjQ1LjAgMjA1LjZMMjQ5LjAgMjA1LjdMMjUzLjEgMjA2LjNMMjU3LjEgMjA2LjhMMjYxLjIgMjA3LjNMMjY1LjMgMjA3LjlMMjY5LjQgMjA4LjRMMjczLjUgMjA4LjlMMjc3LjYgMjA5LjJMMjgxLjcgMjA5LjZMMjg1LjggMjA5LjlMMjg5LjkgMjEwLjNMMjk0LjAgMjEwLjdMMjk4LjEgMjExLjBMMzAyLjMgMjExLjNMMzA2LjQgMjExLjZMMzEwLjUgMjExLjhMMzE0LjYgMjEyLjFMMzE4LjcgMjEyLjRMMzIyLjggMjEzLjBMMzI2LjggMjEzLjdMMzMwLjkgMjEzLjhMMzM1LjEgMjEzLjVMMzM5LjMgMjEzLjBMMzQzLjUgMjEyLjVMMzQzLjcgMjA5LjZMMzM5LjcgMjA4LjNMMzM1LjcgMjA3LjJMMzMxLjYgMjA2LjJMMzI3LjUgMjA1LjZMMzIzLjQgMjA1LjVMMzE5LjMgMjA1LjRMMzE1LjIgMjA0LjlMMzExLjEgMjA0LjVMMzA3LjAgMjA0LjFMMzAyLjkgMjAzLjZMMjk4LjggMjAzLjJMMjk0LjggMjAyLjhMMjkwLjcgMjAyLjNMMjg2LjYgMjAxLjhMMjgyLjUgMjAxLjNMMjc4LjUgMjAwLjhMMjc0LjQgMjAwLjNMMjcwLjMgMTk5LjlMMjY2LjIgMTk5LjZMMjYyLjEgMTk5LjNMMjU4LjAgMTk5LjBMMjUzLjggMTk4LjdMMjQ5LjcgMTk4LjRMMjQ1LjUgMTk4LjBMMjQxLjQgMTk3LjVMMjM3LjMgMTk3LjBMMjMzLjIgMTk2LjVMMjI5LjEgMTk2LjFMMjI1LjAgMTk1LjZMMjIwLjkgMTk1LjNMMjE2LjggMTk1LjFMMjEyLjYgMTk1LjVMMjA4LjUgMTk2LjRMMjA0LjMgMTk3LjFMMjAwLjEgMTk3LjlaIiBmaWxsPSIjYzA3MDRmIiBmaWxsLW9wYWNpdHk9IjAuOTIiLz48cGF0aCBkPSJNMTk4LjQgMjAxLjRMMjAwLjMgMjA1LjZMMjAyLjMgMjA5LjVMMjA1LjEgMjEyLjhMMjA4LjIgMjE1LjhMMjExLjIgMjE4LjlMMjE0LjEgMjIyLjBMMjE3LjEgMjI1LjFMMjE5LjkgMjI4LjNMMjIyLjUgMjMxLjZMMjI1LjEgMjM1LjBMMjI3LjcgMjM4LjRMMjMwLjQgMjQxLjhMMjMzLjAgMjQ1LjJMMjM1LjcgMjQ4LjZMMjM4LjMgMjUyLjBMMjQxLjAgMjU1LjRMMjQzLjcgMjU4LjhMMjQ2LjQgMjYyLjJMMjQ5LjEgMjY1LjVMMjUxLjcgMjY5LjBMMjU0LjcgMjcyLjFMMjU4LjQgMjc0LjZMMjYyLjMgMjc3LjBMMjY0LjUgMjc1LjFMMjYyLjkgMjcwLjlMMjYxLjIgMjY2LjdMMjU4LjcgMjYzLjJMMjU1LjggMjYwLjBMMjUzLjAgMjU2LjdMMjUwLjIgMjUzLjVMMjQ3LjQgMjUwLjJMMjQ0LjYgMjQ2LjlMMjQxLjkgMjQzLjZMMjM5LjEgMjQwLjNMMjM2LjMgMjM3LjBMMjMzLjYgMjMzLjdMMjMwLjggMjMwLjRMMjI4LjAgMjI3LjJMMjI1LjIgMjIzLjhMMjIyLjMgMjIwLjVMMjE5LjUgMjE3LjJMMjE2LjcgMjEzLjlMMjEzLjggMjEwLjdMMjExLjIgMjA3LjNMMjA4LjIgMjA0LjJMMjA0LjQgMjAxLjhMMjAwLjUgMTk5LjVaIiBmaWxsPSIjYzA3MDRmIiBmaWxsLW9wYWNpdHk9IjAuOTIiLz48cGF0aCBkPSJNMTk5LjYgMjAwLjBMMTk4LjYgMjA0LjFMMTk3LjYgMjA4LjJMMTk2LjUgMjEyLjNMMTk1LjQgMjE2LjVMMTk1LjAgMjIwLjZMMTk0LjYgMjI0LjhMMTk0LjQgMjI4LjlMMTk0LjMgMjMzLjFMMTk0LjMgMjM3LjNMMTk0LjIgMjQxLjRMMTk0LjAgMjQ1LjRMMTkzLjYgMjQ5LjVMMTkzLjMgMjUzLjdMMTkyLjkgMjU3LjlMMTkyLjQgMjYyLjBMMTkxLjkgMjY2LjFMMTkxLjQgMjcwLjNMMTkwLjkgMjc0LjRMMTkwLjQgMjc4LjZMMTg5LjkgMjgyLjdMMTg5LjMgMjg2LjlMMTg4LjcgMjkxLjFMMTg4LjEgMjk1LjJMMTg3LjUgMjk5LjRMMTg2LjkgMzAzLjVMMTg2LjIgMzA3LjZMMTg1LjYgMzExLjhMMTg1LjIgMzE1LjlMMTg0LjkgMzIwLjFMMTg0LjYgMzI0LjNMMTg0LjQgMzI4LjVMMTg0LjIgMzMyLjhMMTg0LjEgMzM2LjlMMTg0LjAgMzQxLjFMMTgzLjggMzQ1LjNMMTgzLjcgMzQ5LjVMMTgzLjcgMzUzLjZMMTg0LjMgMzU3LjhMMTg0LjkgMzYyLjBMMTg1LjQgMzY2LjNMMTg2LjAgMzcwLjVMMTg4LjIgMzcwLjZMMTg5LjEgMzY2LjRMMTkwLjEgMzYyLjNMMTkxLjEgMzU4LjJMMTkyLjEgMzU0LjFMMTkyLjUgMzQ5LjlMMTkyLjggMzQ1LjdMMTkzLjEgMzQxLjZMMTkzLjQgMzM3LjRMMTkzLjcgMzMzLjJMMTk0LjAgMzI5LjJMMTk0LjQgMzI1LjFMMTk0LjggMzIxLjBMMTk1LjMgMzE2LjhMMTk1LjYgMzEyLjdMMTk1LjcgMzA4LjVMMTk1LjkgMzA0LjNMMTk2LjAgMzAwLjFMMTk2LjEgMjk2LjBMMTk2LjMgMjkxLjhMMTk2LjQgMjg3LjZMMTk2LjcgMjgzLjVMMTk3LjIgMjc5LjRMMTk3LjggMjc1LjNMMTk4LjMgMjcxLjFMMTk4LjggMjY3LjBMMTk5LjMgMjYyLjlMMTk5LjggMjU4LjdMMjAwLjUgMjU0LjZMMjAxLjIgMjUwLjVMMjAxLjkgMjQ2LjNMMjAyLjUgMjQyLjFMMjAzLjAgMjM3LjhMMjAzLjQgMjMzLjdMMjAzLjggMjI5LjVMMjA0LjEgMjI1LjNMMjA0LjIgMjIxLjJMMjA0LjMgMjE3LjBMMjAzLjcgMjEyLjhMMjAzLjEgMjA4LjZMMjAyLjYgMjA0LjNMMjAyLjAgMjAwLjFaIiBmaWxsPSIjYzA3MDRmIiBmaWxsLW9wYWNpdHk9IjAuOTIiLz48cGF0aCBkPSJNMTk4LjYgMTk4LjVMMTk0LjUgMjAwLjVMMTkwLjQgMjAyLjVMMTg3LjQgMjA1LjVMMTg0LjUgMjA4LjdMMTgxLjUgMjExLjlMMTc4LjYgMjE1LjBMMTc1LjkgMjE4LjBMMTcyLjUgMjIwLjFMMTY4LjggMjIyLjRMMTY1LjEgMjI0LjdMMTYxLjcgMjI3LjJMMTU4LjQgMjMwLjBMMTU1LjEgMjMyLjhMMTUxLjcgMjM1LjdMMTQ4LjQgMjM4LjdMMTQ1LjMgMjQxLjZMMTQyLjEgMjQ0LjVMMTM4LjggMjQ3LjNMMTM1LjYgMjUwLjBMMTMzLjEgMjUzLjdMMTMwLjggMjU3LjZMMTMyLjUgMjU5LjVMMTM2LjYgMjU3LjdMMTQwLjUgMjU1LjdMMTQzLjcgMjUyLjdMMTQ2LjggMjQ5LjhMMTUwLjEgMjQ3LjBMMTUzLjMgMjQ0LjJMMTU2LjUgMjQxLjZMMTYwLjAgMjM5LjRMMTYzLjYgMjM3LjFMMTY3LjMgMjM0LjhMMTcwLjcgMjMyLjJMMTc0LjAgMjI5LjRMMTc3LjIgMjI2LjZMMTgwLjcgMjIzLjZMMTg0LjEgMjIwLjVMMTg3LjIgMjE3LjZMMTkwLjQgMjE0LjdMMTkzLjYgMjExLjhMMTk2LjYgMjA4LjdMMTk4LjcgMjA0LjdMMjAwLjYgMjAwLjVaIiBmaWxsPSIjYzA3MDRmIiBmaWxsLW9wYWNpdHk9IjAuOTIiLz48cGF0aCBkPSJNMjAwLjEgMTk5LjFMMTk2LjAgMTk4LjBMMTkxLjggMTk2LjhMMTg3LjcgMTk1LjdMMTgzLjUgMTk1LjFMMTc5LjMgMTk0LjdMMTc1LjEgMTk0LjNMMTcwLjkgMTkzLjhMMTY2LjcgMTkzLjNMMTYyLjUgMTkyLjhMMTU4LjMgMTkyLjNMMTU0LjEgMTkxLjhMMTQ5LjggMTkxLjRMMTQ1LjYgMTkxLjBMMTQxLjQgMTkwLjZMMTM3LjIgMTkwLjJMMTMzLjAgMTg5LjhMMTI4LjggMTg5LjZMMTI0LjYgMTg5LjVMMTIwLjMgMTg5LjNMMTE2LjEgMTg5LjJMMTEyLjAgMTg5LjBMMTA3LjkgMTg4LjZMMTAzLjggMTg3LjlMOTkuNiAxODcuM0w5NS40IDE4Ni43TDkxLjMgMTg2LjFMODcuMSAxODUuNkw4Mi44IDE4NS4zTDc4LjYgMTg1LjRMNzQuMyAxODYuMEw2OS45IDE4Ni42TDY1LjYgMTg3LjFMNjUuNCAxODkuMkw2OS41IDE5MC42TDczLjUgMTkyLjJMNzcuNiAxOTMuOEw4MS43IDE5NC44TDg1LjkgMTk1LjZMOTAuMSAxOTYuMEw5NC4zIDE5Ni40TDk4LjUgMTk2LjdMMTAyLjcgMTk3LjFMMTA3LjAgMTk3LjRMMTExLjMgMTk3LjhMMTE1LjYgMTk4LjFMMTE5LjggMTk4LjVMMTI0LjAgMTk4LjhMMTI4LjIgMTk5LjFMMTMyLjQgMTk5LjVMMTM2LjcgMTk5LjVMMTQwLjkgMTk5LjZMMTQ1LjEgMTk5LjdMMTQ5LjMgMTk5LjhMMTUzLjUgMTk5LjhMMTU3LjYgMjAwLjFMMTYxLjggMjAwLjNMMTY2LjAgMjAwLjZMMTcwLjMgMjAwLjlMMTc0LjUgMjAxLjJMMTc4LjcgMjAxLjVMMTgyLjkgMjAyLjBMMTg3LjEgMjAyLjJMMTkxLjQgMjAxLjhMMTk1LjYgMjAxLjVMMTk5LjkgMjAxLjFaIiBmaWxsPSIjYzA3MDRmIiBmaWxsLW9wYWNpdHk9IjAuOTIiLz48cGF0aCBkPSJNMjAxLjIgMTk4LjlMMTk5LjQgMTk0LjhMMTk3LjYgMTkwLjdMMTk1LjAgMTg3LjNMMTkyLjIgMTg0LjFMMTg5LjMgMTgwLjlMMTg2LjQgMTc3LjdMMTgzLjUgMTc0LjVMMTgwLjggMTcxLjJMMTc4LjEgMTY3LjhMMTc1LjQgMTY0LjVMMTcyLjQgMTYxLjRMMTY5LjMgMTU4LjVMMTY2LjEgMTU1LjZMMTYzLjAgMTUyLjhMMTYwLjYgMTQ5LjVMMTU4LjEgMTQ2LjBMMTU1LjYgMTQyLjVMMTUzLjEgMTM5LjBMMTUwLjYgMTM1LjVMMTQ3LjEgMTMyLjdMMTQzLjYgMTMwLjBMMTQxLjcgMTMxLjRMMTQzLjIgMTM1LjZMMTQ0LjggMTM5LjdMMTQ3LjMgMTQzLjJMMTQ5LjkgMTQ2LjZMMTUyLjUgMTUwLjFMMTU1LjAgMTUzLjVMMTU3LjcgMTU3LjJMMTYwLjMgMTYwLjdMMTYyLjkgMTY0LjJMMTY1LjUgMTY3LjZMMTY4LjMgMTcwLjlMMTcxLjQgMTczLjlMMTc0LjQgMTc2LjlMMTc3LjUgMTc5LjlMMTgwLjMgMTgzLjFMMTgzLjAgMTg2LjRMMTg1LjggMTg5LjdMMTg4LjcgMTkyLjlMMTkxLjcgMTk1LjlMMTk1LjYgMTk4LjJMMTk5LjUgMjAwLjVaIiBmaWxsPSIjYzA3MDRmIiBmaWxsLW9wYWNpdHk9IjAuOTIiLz48L3N2Zz4='} alt="" aria-hidden="true" className="hero-star hover-float" decoding="async" />
                </div>

                <p data-design-text-token="label-sm" className="hero-stagger hero-role font-label uppercase text-light-on-surface-variant">
                  Software Developer &amp; Designer
                </p>

                <blockquote className="hero-stagger mt-0.5 max-w-full">
                  <p data-design-text-token="title-lg" className="hero-quote font-headline italic text-light-on-surface-variant text-pretty">
                    “I like understanding problems deeply and building software that works in the real world.”
                  </p>
                </blockquote>

                <div className="hero-stagger hero-cta-row">
                  <a href="#footer" className="hero-cta-btn inline-flex items-center justify-center rounded-full border border-transparent bg-[var(--hero-cta-bg)] text-[var(--hero-cta-fg)] font-label uppercase transition-all duration-state-change hover:opacity-90 hover:-translate-y-0.5 hover:shadow-sm whitespace-nowrap">
                    <span>Let’s Connect</span>
                  </a>
                  <a href="#projects" className="hero-cta-btn group inline-flex items-center justify-center rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label uppercase transition-all duration-state-change hover:border-light-primary hover:-translate-y-0.5 hover:shadow-sm whitespace-nowrap">
                    <span>Explore Work</span>
                    <span className="material-symbols-outlined hero-cta-arrow transition-transform duration-state-change group-hover:translate-x-1" aria-hidden="true">arrow_forward</span>
                  </a>
                </div>
              </div>

              {/* Crisp vector paper-plane illustration (side-by-side / desktop) */}
              <div className="hero-plane hover-float-alt" aria-hidden="true">
                <svg viewBox="0 0 890 660" className="hero-ink-svg w-full h-auto overflow-visible" aria-hidden="true">
                  <path
                    className="hero-plane-flight-path"
                    d="M 180.0 590.4 L 211.2 538.2 L 211.8 480.6 L 170.6 436.1 L 112.1 442.0 L 73.6 488.9 L 85.0 547.8 L 128.3 590.2 L 185.6 614.3 L 244.3 619.1 L 304.4 609.4 L 360.1 585.3 L 412.4 552.0 L 458.2 510.5 L 498.9 465.3 L 530.1 415.5 L 585.0 345.0"
                    fill="none"
                    stroke="none"
                  />
                  <g className="hero-plane-trail">
                      <path className="hero-plane-dash" d="M189.0 576.0L184.6 578.2L182.7 581.9L180.7 585.5L178.4 589.0L175.2 591.8L172.5 595.0L169.7 598.3L167.9 602.9L169.3 604.3L173.8 602.5L177.3 599.6L180.7 596.3L182.7 592.2L185.5 588.9L188.1 585.5L190.7 582.1L190.9 577.2Z" fill="#33353c" fillOpacity="0.75"/>
                      <path className="hero-plane-dash" d="M216.0 521.6L212.4 524.8L210.7 528.7L209.1 532.8L208.3 537.1L207.8 541.4L205.8 545.2L203.2 549.0L203.1 554.3L204.7 555.2L209.2 552.4L211.2 548.1L213.3 543.6L215.5 539.2L216.9 535.0L217.7 531.0L218.7 526.9L217.9 522.2Z" fill="#33353c" fillOpacity="0.75"/>
                      <path className="hero-plane-dash" d="M204.0 465.2L202.6 470.3L204.2 474.7L206.5 479.1L209.5 482.5L211.9 485.5L213.1 488.9L214.0 492.7L217.2 496.2L218.7 495.9L219.9 491.3L219.0 487.1L217.3 482.7L214.8 478.6L212.3 475.4L211.0 472.1L209.9 468.0L206.0 464.6Z" fill="#33353c" fillOpacity="0.75"/>
                      <path className="hero-plane-dash" d="M154.5 431.5L158.2 434.7L162.3 435.1L166.0 435.9L169.3 437.9L172.6 440.6L176.3 443.0L180.0 445.3L185.1 445.4L186.3 443.5L184.0 439.0L180.4 436.6L176.7 434.3L172.7 432.2L168.4 430.0L163.7 428.5L159.4 427.5L154.8 429.4Z" fill="#33353c" fillOpacity="0.75"/>
                      <path className="hero-plane-dash" d="M100.6 454.8L105.5 453.0L107.6 449.2L110.0 445.9L113.7 444.2L116.8 441.6L120.3 439.5L124.2 437.5L126.9 433.2L125.9 431.3L120.9 431.0L116.9 432.9L112.7 435.2L108.7 437.8L105.8 441.7L102.5 445.1L99.3 448.3L98.9 453.5Z" fill="#33353c" fillOpacity="0.75"/>
                      <path className="hero-plane-dash" d="M71.7 505.2L73.6 500.1L74.3 495.3L74.9 490.9L76.3 487.6L78.6 483.7L80.1 479.3L79.2 474.4L77.3 473.8L73.7 477.2L72.4 481.2L70.8 484.9L68.7 488.9L67.2 494.7L68.0 500.1L70.1 505.2Z" fill="#33353c" fillOpacity="0.75"/>
                      <path className="hero-plane-dash" d="M96.1 561.1L95.2 556.1L92.1 553.1L88.9 550.1L86.2 546.8L84.2 543.3L83.0 539.7L81.7 535.6L78.2 531.9L76.5 532.4L75.2 537.3L76.3 541.9L78.3 546.6L81.7 550.3L84.7 553.7L87.3 557.3L89.9 560.8L94.7 562.3Z" fill="#33353c" fillOpacity="0.75"/>
                      <path className="hero-plane-dash" d="M143.4 598.0L141.3 593.7L137.6 591.2L133.7 588.7L129.6 586.6L125.9 585.5L123.0 583.3L120.0 580.6L114.9 580.3L113.5 582.0L114.9 586.9L118.3 589.6L122.4 592.1L126.6 594.3L130.6 595.2L134.1 596.8L137.4 599.2L142.2 599.8Z" fill="#33353c" fillOpacity="0.75"/>
                      <path className="hero-plane-dash" d="M200.7 616.0L197.0 612.4L192.7 612.5L188.4 612.7L184.7 612.2L180.4 610.6L176.0 608.3L170.1 607.5L169.0 609.2L172.4 614.1L177.4 617.7L183.6 618.8L188.2 618.7L192.1 619.3L195.9 620.5L200.4 618.0Z" fill="#33353c" fillOpacity="0.75"/>
                      <path className="hero-plane-dash" d="M260.8 617.4L255.6 615.3L250.4 614.7L245.1 615.5L241.3 616.0L237.5 616.2L233.5 617.0L229.4 618.8L229.4 620.5L233.4 622.5L237.6 623.5L241.9 623.2L246.0 622.7L250.9 622.4L255.9 621.4L260.8 618.8Z" fill="#33353c" fillOpacity="0.75"/>
                      <path className="hero-plane-dash" d="M319.9 603.2L315.3 602.7L311.3 604.0L307.3 605.2L303.6 606.9L299.5 607.5L295.5 608.8L291.6 610.1L288.3 613.2L288.9 615.2L293.4 616.0L297.4 615.0L301.4 614.0L305.2 612.3L309.4 611.5L313.4 609.9L317.3 608.4L320.6 605.0Z" fill="#33353c" fillOpacity="0.75"/>
                      <path className="hero-plane-dash" d="M373.0 575.2L368.1 575.9L365.1 578.7L362.2 581.1L358.7 582.8L354.9 584.6L351.2 586.8L347.8 589.2L346.1 593.6L347.0 594.9L351.8 594.5L354.9 592.2L358.0 590.0L361.4 588.1L365.2 586.0L369.0 583.7L372.5 581.3L374.1 576.7Z" fill="#33353c" fillOpacity="0.75"/>
                      <path className="hero-plane-dash" d="M424.1 540.6L419.6 541.7L416.4 544.0L413.1 546.4L410.1 549.1L407.2 552.1L403.9 554.7L400.5 557.2L399.2 562.1L400.4 563.4L405.4 562.8L408.4 559.9L411.4 557.1L414.9 554.8L418.1 552.2L420.9 549.2L423.6 546.2L425.3 541.9Z" fill="#33353c" fillOpacity="0.75"/>
                      <path className="hero-plane-dash" d="M469.4 498.4L464.9 499.6L462.1 502.6L459.2 505.6L456.3 508.5L453.1 511.2L449.7 513.7L446.5 516.3L445.5 521.4L446.9 522.8L451.9 522.1L454.8 519.0L457.4 515.7L460.3 512.6L463.2 509.6L466.3 506.9L469.4 504.2L470.7 499.7Z" fill="#33353c" fillOpacity="0.75"/>
                      <path className="hero-plane-dash" d="M508.2 452.6L503.4 454.3L501.0 458.1L498.0 461.4L495.7 464.6L492.8 468.4L488.9 471.3L486.1 476.4L487.1 477.7L492.7 476.7L497.3 473.5L501.6 469.5L504.1 465.8L506.3 462.1L509.3 459.0L510.0 454.0Z" fill="#33353c" fillOpacity="0.75"/>
                      <path className="hero-plane-dash" d="M537.8 401.9L532.4 404.8L530.2 409.5L527.6 414.0L524.8 418.1L521.8 422.1L520.4 427.6L521.8 428.7L526.9 426.1L530.3 422.0L533.0 417.5L536.2 413.2L539.3 408.8L539.2 402.7Z" fill="#33353c" fillOpacity="0.75"/>
                  </g>
                  <g className="hero-plane-body">
                      <path d="M465.0 222.0L472.3 218.4L479.6 214.9L486.8 211.3L494.1 207.7L501.4 204.1L508.7 200.6L516.0 197.0L523.3 193.4L530.5 189.8L537.8 186.3L545.1 182.7L552.4 179.1L559.7 175.6L566.9 172.0L574.2 168.4L581.5 164.8L588.8 161.3L596.1 157.7L603.3 154.1L610.6 150.5L617.9 147.0L625.2 143.4L632.5 139.8L639.8 136.3L647.0 132.7L654.3 129.1L661.6 125.5L668.9 122.0L676.2 118.4L683.4 114.8L690.7 111.2L698.0 107.7L705.3 104.1L712.6 100.5L719.9 97.0L727.1 93.4L734.4 89.8L741.7 86.2L749.0 82.7L756.3 79.1L763.5 75.5L770.8 71.9L778.1 68.4L785.4 64.8L792.7 61.2L800.0 57.7L807.2 54.1L814.5 50.5L821.8 46.9L829.1 43.4L836.4 39.8L840.0 38.0L837.0 45.5L833.9 53.1L830.9 60.6L827.8 68.2L824.8 75.7L821.7 83.3L818.7 90.8L815.6 98.4L812.6 105.9L809.5 113.5L806.5 121.0L803.4 128.6L800.4 136.1L797.3 143.7L794.3 151.2L791.2 158.8L788.2 166.3L785.1 173.9L782.1 181.4L779.0 189.0L776.0 196.5L773.0 204.0L769.9 211.6L766.9 219.1L763.8 226.7L760.8 234.2L757.7 241.8L754.7 249.3L751.6 256.9L748.6 264.4L745.5 272.0L742.5 279.5L739.4 287.1L736.4 294.6L733.3 302.2L730.3 309.7L727.2 317.3L724.2 324.8L721.1 332.4L718.1 339.9L715.0 347.5L712.0 355.0L708.4 352.6L701.1 347.9L693.9 343.1L686.7 338.3L679.4 333.6L672.2 328.8L665.0 324.0L657.7 319.3L650.5 314.5L643.2 309.8L636.0 305.0L633.1 308.2L627.3 314.6L621.5 321.0L615.7 327.3L609.9 333.7L604.0 340.1L598.2 346.5L592.4 352.9L586.6 359.2L580.8 365.6L575.0 372.0L574.2 367.8L572.7 359.3L571.2 350.8L569.6 342.4L568.1 333.9L566.5 325.5L565.0 317.0L563.5 308.5L561.9 300.1L560.4 291.6L558.8 283.2L557.3 274.7L555.8 266.2L555.0 262.0L547.2 258.5L539.3 255.0L531.5 251.6L523.7 248.1L515.9 244.6L508.0 241.1L500.2 237.7L492.4 234.2L484.6 230.7L476.7 227.2L468.9 223.7Z" fill="#f8f1e3" fillOpacity="1.00"/>
                      <path d="M464.3 220.5L471.6 217.0L478.9 213.5L486.2 210.0L493.5 206.5L500.9 203.0L508.2 199.5L515.5 196.0L522.8 192.4L530.0 188.8L537.3 185.3L544.6 181.7L551.9 178.1L559.1 174.5L566.5 171.0L573.9 167.7L581.2 164.3L588.6 160.9L596.0 157.6L603.4 154.2L610.8 150.9L618.0 147.2L625.3 143.6L632.5 139.9L639.7 136.2L647.0 132.5L654.2 128.9L661.4 125.2L668.8 121.7L676.1 118.2L683.4 114.7L690.7 111.2L698.0 107.7L705.3 104.2L712.7 100.7L720.0 97.3L727.4 93.9L734.7 90.5L742.1 87.0L749.4 83.6L756.8 80.2L764.1 76.7L771.4 73.1L778.7 69.5L786.0 65.9L793.2 62.4L800.5 58.8L807.8 55.2L815.1 51.6L822.3 47.9L829.5 44.3L836.8 40.6L839.2 37.7L836.2 45.3L833.3 52.8L830.4 60.5L827.5 68.1L824.7 75.7L821.8 83.3L819.0 91.0L816.1 98.6L813.2 106.2L810.2 113.8L807.3 121.3L804.3 128.9L801.3 136.5L798.3 144.1L795.3 151.6L792.3 159.2L789.3 166.7L786.2 174.3L783.2 181.8L780.2 189.4L777.1 197.0L774.1 204.5L771.0 212.0L767.8 219.5L764.7 227.0L761.5 234.5L758.4 242.1L755.2 249.6L752.1 257.1L749.0 264.6L745.9 272.1L742.8 279.6L739.7 287.2L736.5 294.7L733.4 302.2L730.4 309.8L727.6 317.4L724.7 325.0L721.9 332.6L719.0 340.3L716.1 347.9L713.3 355.5L707.6 353.9L700.3 349.1L693.1 344.4L685.8 339.7L678.5 334.9L671.3 330.2L664.0 325.5L656.9 320.5L649.9 315.4L642.8 310.4L635.8 305.4L633.2 308.3L627.1 314.4L621.2 320.7L615.8 327.4L610.3 334.1L604.8 340.8L599.4 347.5L593.9 354.2L588.5 360.9L582.7 367.4L576.7 373.5L572.4 368.1L571.2 359.6L570.1 351.0L568.9 342.5L567.7 334.0L566.4 325.5L565.0 317.0L563.6 308.5L562.2 300.0L560.7 291.5L559.3 283.1L557.9 274.6L556.1 266.2L555.0 262.0L547.1 258.8L539.1 255.6L531.1 252.4L523.2 249.2L515.3 246.0L507.4 242.5L499.6 239.1L491.8 235.6L483.9 232.2L476.1 228.7L468.2 225.3Z" fill="#c9c5bd" fillOpacity="0.18"/>
                      <path d="M554.3 261.1L560.9 256.3L567.5 251.5L574.1 246.8L580.7 242.0L587.3 237.2L593.9 232.4L600.4 227.5L606.7 222.3L613.0 217.1L619.3 211.9L625.6 206.8L631.9 201.6L638.2 196.4L644.3 191.1L650.5 185.8L656.6 180.4L662.8 175.1L669.0 169.7L675.1 164.4L681.4 159.2L688.0 154.4L694.6 149.7L701.2 144.9L707.9 140.1L714.5 135.3L721.1 130.6L727.7 125.8L734.3 121.0L740.9 116.2L747.5 111.5L754.1 106.7L760.7 101.9L767.3 97.1L773.7 92.0L780.1 87.0L786.5 82.0L792.9 76.9L799.3 71.9L805.7 66.8L812.1 61.8L818.4 56.7L824.8 51.6L831.1 46.5L837.5 41.4L839.3 37.3L833.8 43.3L828.4 49.4L823.0 55.4L817.6 61.5L812.3 67.6L806.9 73.6L801.5 79.7L796.2 85.8L790.9 92.0L785.6 98.2L780.4 104.4L775.1 110.5L769.9 116.7L764.6 122.9L758.8 128.5L752.9 134.1L747.0 139.8L741.2 145.4L735.3 151.0L729.4 156.6L723.7 162.4L718.2 168.3L712.8 174.3L707.3 180.3L701.8 186.3L696.4 192.3L690.9 198.3L685.3 204.2L679.8 210.1L674.2 215.9L668.6 221.8L663.0 227.7L657.5 233.6L651.8 239.5L646.1 245.2L640.3 250.9L634.5 256.6L628.7 262.3L623.0 268.0L617.2 273.7L611.8 279.7L606.5 285.8L603.6 289.5L600.9 297.8L598.2 306.1L595.5 314.4L592.7 322.7L589.7 330.9L586.7 339.1L583.7 347.3L580.7 355.5L577.6 363.7L574.6 371.9L574.7 367.7L573.2 359.2L571.8 350.7L570.3 342.3L568.8 333.8L567.4 325.3L565.9 316.8L564.1 308.4L562.4 300.0L560.7 291.6L559.0 283.1L557.2 274.7L555.5 266.3Z" fill="#8f969f" fillOpacity="0.35"/>
                      <path d="M465.2 222.4L468.9 220.8L472.7 219.3L476.5 217.7L480.2 216.2L484.0 214.6L487.7 213.1L491.5 211.6L495.3 210.0L499.0 208.5L502.8 207.0L506.5 205.3L510.2 203.6L513.8 201.8L517.4 200.2L521.1 198.5L524.8 196.9L528.5 195.2L532.2 193.5L535.9 191.8L539.6 190.1L543.3 188.4L546.9 186.7L550.6 185.0L554.3 183.3L558.0 181.6L561.7 179.9L565.4 178.0L569.0 176.2L572.7 174.4L576.3 172.6L579.9 170.8L583.5 168.9L587.2 167.1L590.8 165.3L594.4 163.5L598.1 161.7L601.7 159.9L605.3 158.1L609.0 156.2L612.6 154.4L616.2 152.5L619.8 150.7L623.4 148.8L627.0 147.0L630.6 145.1L634.2 143.3L637.9 141.4L641.5 139.6L645.1 137.7L648.7 135.9L652.2 134.0L655.8 132.3L659.5 130.6L663.2 129.0L666.8 127.3L670.5 125.6L674.2 123.9L677.9 122.3L681.6 120.6L685.3 118.9L689.0 117.2L692.7 115.6L696.4 113.9L700.2 112.2L703.9 110.4L707.5 108.5L711.1 106.6L714.7 104.8L718.3 102.9L721.9 101.0L725.5 99.1L729.1 97.3L732.7 95.4L736.3 93.5L739.9 91.6L743.5 89.7L747.1 87.8L750.7 85.9L754.3 84.0L757.8 82.1L761.4 80.2L765.0 78.2L768.6 76.3L772.1 74.4L775.7 72.5L779.3 70.6L782.9 68.7L786.5 66.8L790.1 65.0L793.6 63.1L797.2 61.5L800.9 59.9L804.6 58.1L808.2 56.3L811.8 54.4L815.4 52.6L819.0 50.7L822.7 48.9L826.3 47.0L829.9 45.1L833.5 43.3L837.1 41.4L840.7 39.5L839.8 37.6L836.0 39.0L832.2 40.4L828.4 41.9L824.6 43.3L820.8 44.7L817.0 46.2L813.2 47.6L809.4 49.1L805.6 50.5L801.8 52.0L798.1 53.5L794.4 55.2L790.6 56.9L786.9 58.9L783.3 60.8L779.7 62.7L776.2 64.6L772.6 66.5L769.0 68.4L765.4 70.2L761.8 72.1L758.2 74.0L754.6 75.8L751.0 77.7L747.4 79.6L743.8 81.4L740.2 83.2L736.5 85.1L732.9 86.9L729.3 88.7L725.7 90.5L722.0 92.4L718.4 94.2L714.8 96.0L711.2 97.9L707.6 99.7L704.0 101.6L700.4 103.4L696.8 105.1L693.2 106.8L689.5 108.4L685.8 110.1L682.1 111.8L678.4 113.4L674.7 115.1L671.0 116.8L667.3 118.5L663.6 120.1L659.9 121.8L656.2 123.5L652.5 125.1L648.7 127.0L645.1 128.8L641.5 130.7L637.9 132.6L634.3 134.4L630.6 136.3L627.0 138.1L623.4 140.0L619.8 141.8L616.2 143.7L612.6 145.6L609.0 147.4L605.4 149.3L601.8 151.1L598.2 152.9L594.6 154.7L590.9 156.5L587.3 158.3L583.7 160.1L580.0 161.9L576.4 163.7L572.8 165.5L569.1 167.3L565.5 169.0L561.8 170.8L558.2 172.6L554.6 174.3L550.9 175.9L547.2 177.6L543.5 179.3L539.8 180.9L536.1 182.6L532.4 184.3L528.7 185.9L525.0 187.6L521.4 189.3L517.7 191.0L514.0 192.7L510.3 194.4L506.6 196.2L502.9 198.1L499.4 200.0L495.9 202.1L492.4 204.1L488.8 206.2L485.3 208.2L481.8 210.3L478.3 212.3L474.8 214.3L471.3 216.4L467.8 218.4L464.2 220.4Z" fill="#33353c" fillOpacity="0.92"/>
                      <path d="M465.2 221.5L468.6 224.3L472.0 227.2L475.6 229.7L479.3 231.7L483.2 233.6L487.0 235.5L490.9 237.3L494.8 239.1L498.7 240.8L502.7 242.4L506.7 244.1L510.5 245.9L514.3 247.9L518.2 249.8L522.0 251.8L526.1 253.5L530.1 254.9L534.2 256.4L538.2 257.8L542.2 259.5L546.2 260.8L550.6 261.6L554.9 262.3L555.6 260.5L552.1 257.9L548.5 255.4L544.6 253.5L540.6 251.9L536.8 250.1L532.9 248.3L529.0 246.5L525.2 244.7L521.3 243.1L517.4 241.4L513.4 239.8L509.5 237.9L505.7 236.0L501.9 234.0L498.1 232.0L494.3 230.1L490.4 228.3L486.6 226.5L482.7 224.7L478.7 223.1L474.5 221.8L470.2 221.1L465.8 220.1Z" fill="#33353c" fillOpacity="0.92"/>
                      <path d="M555.4 262.4L558.7 260.1L562.0 257.7L565.4 255.4L568.7 253.1L572.1 250.7L575.4 248.4L578.8 246.0L582.1 243.7L585.5 241.4L588.7 238.9L591.8 236.3L595.0 233.8L598.2 231.3L601.4 228.9L604.7 226.5L607.9 224.1L611.2 221.6L614.5 219.2L617.7 216.7L621.0 214.3L624.3 211.9L627.5 209.4L630.8 207.0L634.1 204.6L637.3 202.1L640.6 199.6L643.8 197.1L647.0 194.5L650.2 192.0L653.4 189.5L656.6 187.0L659.8 184.5L663.0 181.9L666.2 179.4L669.4 176.9L672.6 174.4L675.8 171.9L679.1 169.3L682.2 166.7L685.4 164.1L688.5 161.5L691.6 158.9L694.7 156.2L697.9 153.6L701.0 151.0L704.1 148.4L707.3 145.8L710.4 143.3L713.6 140.7L716.7 138.1L719.8 135.5L723.0 133.1L726.2 130.6L729.5 128.1L732.7 125.6L735.9 123.1L739.1 120.6L742.4 118.1L745.6 115.6L748.8 113.1L752.0 110.7L755.3 108.2L758.5 105.7L761.7 103.3L765.0 100.8L768.3 98.4L771.5 96.0L774.8 93.6L778.1 91.1L781.3 88.7L784.6 86.3L787.9 83.8L791.1 81.4L794.4 79.0L797.6 76.5L800.9 73.9L804.1 71.3L807.2 68.7L810.3 66.0L813.4 63.4L816.4 60.6L819.3 57.7L822.3 54.9L825.3 52.1L828.2 49.3L831.2 46.6L834.2 43.8L837.2 41.0L840.2 38.3L839.3 37.1L835.9 39.5L832.6 41.9L829.3 44.2L826.0 46.6L822.7 49.0L819.3 51.3L816.0 53.7L812.7 56.0L809.3 58.4L806.1 60.9L802.9 63.4L799.7 65.9L796.5 68.4L793.3 70.7L790.0 73.2L786.8 75.7L783.6 78.2L780.3 80.6L777.1 83.1L773.9 85.6L770.7 88.1L767.4 90.6L764.2 93.1L761.0 95.6L757.8 98.1L754.5 100.6L751.3 103.1L748.2 105.7L745.0 108.2L741.8 110.7L738.6 113.2L735.4 115.8L732.2 118.3L729.0 120.8L725.7 123.3L722.5 125.8L719.3 128.3L716.1 130.9L712.9 133.5L709.8 136.1L706.7 138.7L703.5 141.3L700.4 143.9L697.3 146.6L694.2 149.2L691.0 151.7L687.9 154.3L684.7 156.9L681.6 159.5L678.4 162.1L675.3 164.6L672.1 167.1L668.9 169.6L665.7 172.1L662.4 174.6L659.2 177.1L656.0 179.6L652.8 182.1L649.6 184.6L646.3 187.1L643.1 189.5L639.9 192.0L636.7 194.5L633.5 196.9L630.2 199.3L626.9 201.7L623.6 204.1L620.3 206.6L617.0 209.0L613.8 211.4L610.5 213.8L607.2 216.2L603.9 218.6L600.6 221.0L597.3 223.4L594.0 225.9L590.8 228.4L587.6 231.0L584.4 233.6L581.3 236.1L578.2 238.9L575.2 241.7L572.2 244.4L569.2 247.2L566.2 249.9L563.2 252.7L560.2 255.5L557.2 258.2L554.2 261.0Z" fill="#33353c" fillOpacity="0.92"/>
                      <path d="M839.4 37.8L837.7 41.5L836.0 45.2L834.2 48.9L832.5 52.5L830.7 56.2L829.0 59.9L827.2 63.6L825.4 67.3L823.7 71.0L822.2 74.7L820.6 78.5L819.1 82.2L817.5 86.0L816.0 89.8L814.5 93.6L813.0 97.4L811.6 101.2L810.1 105.0L808.7 108.8L807.2 112.6L805.8 116.4L804.3 120.2L802.9 124.0L801.4 127.7L799.8 131.3L798.1 135.0L796.4 138.7L794.7 142.4L792.9 146.1L791.2 149.8L789.4 153.5L787.7 157.1L785.9 160.8L784.2 164.5L782.4 168.2L780.6 172.0L779.1 175.8L777.6 179.6L776.1 183.4L774.6 187.2L773.1 191.0L771.6 194.8L770.1 198.6L768.6 202.3L767.1 206.1L765.6 209.9L764.0 213.7L762.5 217.5L761.1 221.4L759.8 225.3L758.4 229.1L757.0 232.9L755.7 236.8L754.3 240.6L753.0 244.5L751.6 248.3L750.3 252.2L749.0 256.0L747.7 259.9L746.5 263.7L745.0 267.3L743.4 271.1L741.9 274.9L740.4 278.6L738.8 282.4L737.3 286.2L735.8 290.0L734.2 293.7L732.7 297.5L731.2 301.3L729.7 305.0L728.2 308.8L726.6 312.5L725.0 316.2L723.4 320.0L722.0 323.8L720.6 327.7L719.2 331.5L717.8 335.3L716.4 339.2L715.0 343.0L713.6 346.8L712.2 350.7L710.8 354.5L712.1 355.1L714.0 351.5L715.9 347.8L717.8 344.2L719.7 340.6L721.6 337.0L723.5 333.4L725.4 329.8L727.4 326.2L729.2 322.6L730.9 318.9L732.6 315.2L734.3 311.4L736.0 307.7L737.6 303.9L739.2 300.2L740.7 296.4L742.3 292.7L743.9 288.9L745.5 285.2L747.1 281.4L748.7 277.7L750.3 273.9L751.8 270.2L753.5 266.3L754.9 262.4L756.2 258.5L757.6 254.7L758.9 250.8L760.2 247.0L761.5 243.1L762.8 239.2L764.0 235.4L765.3 231.5L766.6 227.6L767.9 223.7L769.2 219.9L770.6 216.2L772.0 212.4L773.4 208.6L774.9 204.8L776.3 201.0L777.8 197.2L779.2 193.4L780.7 189.6L782.1 185.8L783.6 182.0L785.1 178.2L786.5 174.5L788.1 170.9L789.9 167.2L791.6 163.5L793.3 159.8L795.0 156.1L796.7 152.4L798.4 148.7L800.2 145.0L801.9 141.3L803.7 137.6L805.5 134.0L807.3 130.2L808.9 126.3L810.4 122.6L811.9 118.8L813.5 115.0L815.0 111.3L816.5 107.5L818.1 103.7L819.6 100.0L821.1 96.2L822.7 92.4L824.1 88.6L825.5 84.8L827.0 81.0L828.4 77.2L829.8 73.4L831.1 69.5L832.3 65.6L833.5 61.7L834.7 57.8L835.9 53.9L837.1 50.0L838.3 46.1L839.6 42.2L840.8 38.3Z" fill="#33353c" fillOpacity="0.92"/>
                      <path d="M712.2 354.6L709.1 351.8L705.9 349.0L702.7 346.3L699.1 344.1L695.5 342.0L692.1 339.6L688.7 337.2L685.2 334.8L681.8 332.5L678.3 330.1L674.7 328.0L671.1 325.9L667.5 323.8L663.9 321.7L660.3 319.6L656.7 317.4L653.2 315.2L649.6 313.0L646.1 310.8L642.6 308.6L639.1 306.4L635.6 304.2L632.1 301.9L628.6 299.6L625.0 297.4L621.6 295.0L618.2 292.6L614.4 290.8L610.5 289.2L606.5 287.6L605.3 289.4L608.3 292.4L611.4 295.3L614.6 298.1L618.1 300.3L621.7 302.5L625.2 304.8L628.7 307.1L632.2 309.4L635.6 311.7L639.2 314.0L642.7 316.3L646.3 318.5L649.8 320.7L653.3 322.9L656.9 325.1L660.3 327.4L663.8 329.8L667.3 332.1L670.8 334.4L674.2 336.7L677.9 338.7L681.5 340.8L685.2 342.8L688.9 344.8L692.5 346.8L696.0 349.1L699.5 351.3L703.4 353.0L707.3 354.6L711.3 356.2Z" fill="#33353c" fillOpacity="0.92"/>
                      <path d="M554.8 262.0L554.6 266.4L554.4 270.8L554.4 275.1L555.0 279.4L555.5 283.6L556.0 287.9L556.5 292.2L557.0 296.5L557.6 300.9L558.4 305.2L559.1 309.5L559.9 313.7L560.6 317.9L561.8 322.1L562.9 326.2L564.1 330.4L565.2 334.5L566.1 338.7L566.7 342.9L567.4 347.1L568.1 351.4L568.7 355.6L569.4 359.9L570.7 364.0L572.3 368.1L574.0 372.2L576.0 371.8L576.2 367.4L576.3 363.0L576.1 358.7L575.4 354.5L574.6 350.3L573.8 346.0L573.0 341.8L572.2 337.6L571.4 333.3L570.7 329.0L570.1 324.7L569.4 320.4L568.7 316.2L567.7 312.0L566.6 307.8L565.6 303.7L564.5 299.6L563.7 295.5L563.0 291.3L562.3 287.0L561.6 282.8L560.9 278.5L560.3 274.3L559.2 270.1L557.8 265.9L556.4 261.8Z" fill="#33353c" fillOpacity="0.92"/>
                      <path d="M575.2 372.1L578.0 368.6L580.7 365.0L582.4 361.0L584.4 357.1L586.6 353.3L588.7 349.4L590.7 345.1L592.0 340.8L593.3 336.6L594.6 332.4L595.6 328.1L596.6 323.9L597.5 319.7L599.1 315.9L601.0 312.0L602.9 308.1L604.7 304.1L606.4 300.1L607.0 295.5L607.5 291.0L605.6 290.1L602.6 293.6L599.6 297.1L597.8 301.1L596.2 305.1L594.6 309.2L592.9 313.3L591.3 317.6L589.8 321.9L588.3 326.0L586.8 330.1L585.6 334.3L584.4 338.5L583.2 342.5L581.9 346.4L580.4 350.5L578.9 354.6L577.2 358.6L575.3 362.6L574.4 366.9L573.5 371.4Z" fill="#33353c" fillOpacity="0.92"/>
                      <path d="M604.8 289.8L607.7 287.0L610.7 284.2L613.7 281.5L616.6 278.7L619.6 275.9L622.5 273.1L625.5 270.3L628.4 267.5L631.3 264.7L634.1 261.7L636.8 258.7L639.6 255.7L642.3 252.7L645.1 249.7L647.8 246.8L650.6 243.8L653.4 240.9L656.2 237.9L659.0 235.0L661.8 232.0L664.5 229.1L667.3 226.1L670.1 223.2L672.9 220.2L675.7 217.3L678.5 214.4L681.3 211.5L684.1 208.6L686.9 205.6L689.6 202.6L692.4 199.7L695.1 196.7L697.9 193.7L700.7 190.7L703.4 187.7L706.1 184.8L708.9 181.9L711.7 178.9L714.5 176.0L717.3 173.0L720.1 170.1L722.9 167.2L725.6 164.2L728.4 161.3L731.2 158.3L733.9 155.3L736.7 152.4L739.5 149.4L742.2 146.4L745.0 143.4L747.7 140.5L750.5 137.5L753.3 134.5L756.0 131.5L758.8 128.6L761.5 125.6L764.3 122.6L767.1 119.7L769.9 116.8L772.7 113.9L775.5 111.0L778.4 108.1L781.2 105.2L784.0 102.2L786.8 99.3L789.7 96.4L792.5 93.5L795.3 90.6L798.1 87.7L801.0 84.8L803.8 81.9L806.5 78.9L809.3 75.9L812.0 72.8L814.7 69.8L817.4 66.7L819.9 63.5L822.4 60.3L824.8 57.1L827.3 53.8L829.8 50.6L832.3 47.4L834.8 44.2L837.3 41.0L839.8 37.8L838.4 36.6L835.5 39.4L832.6 42.2L829.6 45.0L826.7 47.8L823.7 50.6L820.8 53.4L817.8 56.1L814.8 58.9L811.9 61.7L809.1 64.7L806.4 67.7L803.6 70.6L800.8 73.5L798.0 76.4L795.2 79.3L792.5 82.3L789.7 85.3L786.9 88.2L784.2 91.2L781.4 94.2L778.6 97.1L775.9 100.1L773.1 103.1L770.3 106.0L767.6 109.0L764.8 112.0L762.1 115.0L759.3 117.9L756.5 120.9L753.7 123.8L750.9 126.7L748.1 129.6L745.3 132.6L742.5 135.5L739.7 138.4L736.8 141.3L734.0 144.2L731.2 147.1L728.4 150.0L725.5 152.9L722.7 155.8L719.9 158.7L717.1 161.7L714.3 164.6L711.5 167.5L708.7 170.5L705.9 173.4L703.1 176.3L700.3 179.3L697.5 182.3L694.7 185.2L692.0 188.2L689.2 191.2L686.5 194.1L683.7 197.1L680.9 200.1L678.2 203.1L675.5 206.1L672.8 209.1L670.1 212.1L667.4 215.2L664.7 218.2L662.0 221.3L659.3 224.3L656.6 227.3L653.9 230.4L651.3 233.4L648.6 236.5L645.9 239.5L643.2 242.5L640.5 245.6L637.8 248.5L635.0 251.5L632.3 254.4L629.5 257.4L626.7 260.3L624.0 263.4L621.4 266.5L618.8 269.6L616.2 272.8L613.7 275.9L611.1 279.0L608.5 282.2L605.9 285.3L603.4 288.5Z" fill="#33353c" fillOpacity="0.92"/>
                      <path d="M575.9 372.8L579.4 370.1L582.9 367.4L585.9 364.2L588.8 361.1L591.8 357.9L594.8 354.8L597.7 351.7L600.3 348.2L602.9 344.8L605.5 341.3L608.3 338.0L611.1 334.7L613.9 331.4L616.6 328.2L619.8 325.5L623.1 322.6L626.4 319.8L629.4 316.7L632.1 313.3L634.1 309.2L636.3 305.4L635.2 304.3L631.4 306.5L627.3 308.6L623.9 311.3L620.8 314.3L618.0 317.6L615.2 320.9L612.3 324.2L609.4 327.6L606.6 330.9L603.8 334.2L600.9 337.4L597.9 340.5L594.9 343.6L591.9 346.7L589.3 350.2L586.7 353.6L584.1 357.1L581.4 360.5L578.8 364.0L576.8 367.9L574.7 371.8Z" fill="#33353c" fillOpacity="0.92"/>
                  </g>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </section>
  );
};

export default SectionHero;
