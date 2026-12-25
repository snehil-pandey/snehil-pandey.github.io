import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

interface SectionHeroProps {
  startAnimation?: boolean;
  onHeroAnimationComplete?: () => void;
}

const SectionHero: React.FC<SectionHeroProps> = ({ startAnimation = false, onHeroAnimationComplete }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const textRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!startAnimation) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      if (onHeroAnimationComplete) onHeroAnimationComplete();
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        contentRef.current,
        { opacity: 1 },
        {
          opacity: 0.35,
          ease: 'power1.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
            invalidateOnRefresh: true,
          },
        }
      );

      gsap.fromTo(
        imageRef.current,
        { opacity: 0, y: 18, scale: 0.98 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.9,
          delay: 0.25,
          ease: 'power3.out',
        }
      );

      gsap.fromTo(
        textRef.current,
        { opacity: 0, x: 24 },
        {
          opacity: 1,
          x: 0,
          duration: 0.9,
          delay: 0.35,
          ease: 'power3.out',
          onComplete: () => {
            if (onHeroAnimationComplete) onHeroAnimationComplete();
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [startAnimation, onHeroAnimationComplete]);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative overflow-hidden min-h-[calc(100dvh-24px)] flex items-center py-20 md:py-24 px-page-margin pt-24 md:pt-28"
    >
      <div ref={contentRef} className="max-w-4xl mx-auto w-full relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-8 items-center">
          {/* Portrait with Organic Watercolor Pigment Wash (Left Half, Centered) */}
          <div className="flex items-center justify-center relative md:h-[410px]">
            <div className="relative flex items-center justify-center">
              {/* Multi-layered watercolor pigment behind portrait */}
              <img
                src="/assets/stitch/washes/dusty-blue-cloud.webp"
                alt=""
                aria-hidden="true"
                className="absolute -inset-12 w-[420px] max-w-none h-auto object-contain opacity-75 pointer-events-none select-none mix-blend-multiply"
              />
              <img
                src="/assets/stitch/washes/faded-terracotta-cloud.webp"
                alt=""
                aria-hidden="true"
                className="absolute -right-10 bottom-2 w-72 h-auto object-contain opacity-55 pointer-events-none select-none mix-blend-multiply"
              />
              <img
                src="/assets/stitch/washes/warm-beige-wash.webp"
                alt=""
                aria-hidden="true"
                className="absolute -left-10 bottom-6 w-52 h-auto object-contain opacity-45 pointer-events-none select-none mix-blend-multiply"
              />

              {/* Hand-drawn ink swoosh behind/around portrait */}
              <img
                src="/assets/stitch/hero/swoosh-line.svg"
                alt=""
                aria-hidden="true"
                className="hidden sm:block absolute -top-4 -left-14 w-[430px] max-w-none h-auto pointer-events-none select-none opacity-65"
              />

              {/* Delicate hand-drawn ink 4-point star near portrait corner */}
              <img
                src="/assets/stitch/doodles/star-four-point-outline.svg"
                alt=""
                aria-hidden="true"
                className="hidden sm:block absolute -top-4 left-0 md:-left-2 w-9 h-9 pointer-events-none select-none opacity-85"
              />

              {/* Editorial handwritten margin note */}
              <img
                src="/assets/stitch/hero/build-create-explore.webp"
                alt=""
                aria-hidden="true"
                className="hidden sm:block absolute -top-7 -right-8 md:-right-12 w-36 h-auto pointer-events-none select-none opacity-85 mix-blend-multiply"
              />

              {/* Portrait */}
              <img
                ref={imageRef}
                src="/snehil-hero-md.jpg"
                srcSet="/snehil-hero-sm.jpg 600w, /snehil-hero-md.jpg 900w, /snehil-hero-lg.jpg 1200w"
                sizes="(max-width: 640px) 240px, (max-width: 1024px) 270px, 300px"
                alt="Snehil Pandey"
                className="relative z-10 w-[235px] sm:w-[270px] md:w-[300px] aspect-[4/5] object-cover object-top rounded-sm shadow-sm photo-warm-mono"
              />
            </div>
          </div>

          {/* Editorial Typography & Intro (Right Half) */}
          <div ref={textRef} className="flex flex-col gap-5 text-center md:text-left items-center md:items-start relative">
            <span className="font-label text-label-sm uppercase tracking-[0.2em] text-light-tertiary">
              Software Developer &amp; Designer
            </span>

            <h1 className="font-display text-display-lg-mobile sm:text-[48px] sm:leading-[52px] md:text-display-lg text-light-on-surface tracking-tight">
              Snehil <br className="hidden md:inline" />
              <span className="italic">Pandey</span>
            </h1>

            <blockquote className="font-body text-body-lg text-light-on-surface-variant italic border-l-2 border-light-tertiary/40 pl-4 max-w-md text-left text-pretty">
              &ldquo;I like understanding problems deeply and building software that works in the real world.&rdquo;
            </blockquote>

            <div className="flex items-center gap-4 pt-2">
              <a
                href="#projects"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm uppercase tracking-wider hover:bg-light-primary-container transition-colors"
              >
                <span>Selected Work</span>
              </a>
              <img
                src="/assets/stitch/illustrations/paper-plane.svg"
                alt=""
                aria-hidden="true"
                className="hidden sm:block w-14 h-auto opacity-75 pointer-events-none select-none"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SectionHero;
