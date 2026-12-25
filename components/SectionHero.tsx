import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ArrowRight } from 'lucide-react';

interface SectionHeroProps {
  startAnimation?: boolean;
  onHeroAnimationComplete?: () => void;
}

const SectionHero: React.FC<SectionHeroProps> = ({ startAnimation = false, onHeroAnimationComplete }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const portraitRef = useRef<HTMLElement>(null);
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
        portraitRef.current,
        { opacity: 0, y: 18, scale: 0.98 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.9,
          delay: 0.2,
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
          delay: 0.3,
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-6 items-center">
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
                className="hidden sm:block absolute -top-1 -left-14 w-[450px] max-w-none h-auto pointer-events-none select-none opacity-65"
              />

              {/* Delicate hand-drawn ink 4-point star near portrait corner */}
              <img
                src="/assets/stitch/doodles/star-four-point-outline.svg"
                alt=""
                aria-hidden="true"
                className="hidden sm:block absolute -top-4 left-2 md:left-4 w-9 h-9 pointer-events-none select-none opacity-85"
              />

              {/* Editorial handwritten margin note: Build. Create. Explore. */}
              <img
                src="/assets/stitch/hero/build-create-explore.webp"
                alt=""
                aria-hidden="true"
                className="hidden sm:block absolute bottom-4 -left-12 md:-left-16 w-36 h-auto pointer-events-none select-none opacity-85 mix-blend-multiply z-20"
              />

              {/* Cutout Portrait matching Stitch design */}
              <figure
                ref={portraitRef}
                className="relative z-10 w-[320px] sm:w-[370px] h-[360px] sm:h-[410px] overflow-hidden select-none"
                style={{
                  WebkitMaskImage: 'linear-gradient(to bottom, #000 86%, transparent 100%)',
                  maskImage: 'linear-gradient(to bottom, #000 86%, transparent 100%)',
                }}
              >
                <img
                  src="/assets/stitch/hero/snehil-cutout.png"
                  alt="Portrait of Snehil Pandey"
                  className="absolute -top-[334px] sm:-top-[376px] left-1/2 -translate-x-[43.8%] w-[1080px] sm:w-[1210px] max-w-none h-auto pointer-events-none"
                />
              </figure>
            </div>
          </div>

          {/* Hero Typography (Right Half) */}
          <div ref={textRef} className="flex items-center justify-center relative md:h-[410px]">
            <div className="flex flex-col items-start text-left gap-4 max-w-md w-full">
              <span className="font-headline italic text-title-md text-light-on-surface-variant">
                Hi, I&rsquo;m
              </span>

              <div className="relative inline-block">
                <h1 className="font-display text-display-lg-mobile sm:text-[48px] sm:leading-[52px] md:text-display-lg text-light-on-surface tracking-tight text-balance">
                  Snehil
                  <br className="hidden md:inline" />{' '}
                  <span className="text-light-on-surface-variant italic font-normal">Pandey</span>
                </h1>
                <img
                  src="/assets/stitch/hero/starburst.svg"
                  alt=""
                  aria-hidden="true"
                  className="hidden md:block absolute top-3 -right-10 w-6 h-6 pointer-events-none select-none opacity-85"
                />
              </div>

              <p className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
                Software Developer &amp; Designer
              </p>

              <blockquote className="mt-1 max-w-md">
                <p className="font-headline italic text-title-lg text-light-on-surface-variant text-pretty">
                  &ldquo;I like understanding problems deeply and building software that works in the real world.&rdquo;
                </p>
              </blockquote>

              <div className="flex flex-wrap items-center justify-start gap-3 pt-2">
                <a
                  href="#footer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm uppercase tracking-wider transition-colors hover:bg-light-primary-container"
                >
                  <span>Let&rsquo;s Connect</span>
                </a>
                <a
                  href="#projects"
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-sm uppercase tracking-wider transition-colors hover:border-light-primary"
                >
                  <span>Explore Work</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Crisp vector paper-plane illustration */}
            <img
              src="/assets/stitch/illustrations/paper-plane.svg"
              alt=""
              aria-hidden="true"
              className="hidden md:block absolute -right-4 bottom-2 w-24 h-auto pointer-events-none select-none opacity-80"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default SectionHero;
