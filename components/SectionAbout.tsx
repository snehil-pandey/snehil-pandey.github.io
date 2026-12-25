import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

const SectionAbout: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const polaroidRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      if (polaroidRef.current) {
        gsap.fromTo(
          polaroidRef.current,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: polaroidRef.current,
              start: 'top 85%',
              once: true,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section id="about" ref={sectionRef} className="relative py-20 md:py-28 px-page-margin scroll-mt-20 overflow-hidden">
      <div className="max-w-5xl mx-auto flex flex-col gap-16 relative">
        <div className="border-t border-light-outline-variant/80 pt-10">
          {/* Top Split: Narrative + Tilted Polaroid */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
            <div className="md:col-span-7 flex flex-col gap-5 text-center md:text-left">
              <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
                About
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface italic">
                Engineering for reality.
              </h2>
              <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose mx-auto md:mx-0 text-pretty">
                I am a computer science student engineering software for real-world constraints. Rather than following transient trends, I focus on practical systems, ranging from offline-first local databases for small businesses to software optimization for resource-constrained hardware.
              </p>
            </div>

            <div className="md:col-span-5 flex justify-center md:justify-end relative">
              {/* Warm pigment washes behind Polaroid */}
              <img
                src="/assets/stitch/washes/faded-terracotta-cloud.webp"
                alt=""
                aria-hidden="true"
                className="absolute -inset-10 w-[330px] max-w-none h-auto object-contain opacity-60 pointer-events-none select-none mix-blend-multiply"
              />
              <img
                src="/assets/stitch/washes/warm-beige-wash.webp"
                alt=""
                aria-hidden="true"
                className="absolute -right-4 -bottom-6 w-52 h-auto object-contain opacity-50 pointer-events-none select-none mix-blend-multiply"
              />

              <figure
                ref={polaroidRef}
                className="group relative z-10 bg-light-surface-container-lowest p-3.5 pb-7 border border-light-outline-variant rounded-sm shadow-sm rotate-2 transition-transform duration-500 hover:rotate-0 max-w-[250px] w-full"
              >
                {/* Warm beige masking tape detail */}
                <img
                  src="/assets/stitch/textures/masking-tape-beige.png"
                  alt=""
                  aria-hidden="true"
                  className="absolute -top-3.5 left-1/2 -translate-x-1/2 w-24 h-auto pointer-events-none select-none opacity-90"
                />
                <div className="overflow-hidden bg-light-surface-container-low">
                  <img
                    src="/assets/stitch/illustrations/about-field-notes.png"
                    alt="Field notes photograph from Tumkur"
                    className="w-full aspect-[4/3] object-cover photo-warm-mono"
                  />
                </div>
                <figcaption className="mt-3 text-center font-headline italic text-title-md text-light-on-surface-variant">
                  Karnataka, 2026
                </figcaption>
              </figure>
            </div>
          </div>
        </div>

        {/* What I build & Where I focus */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-14 border-t border-light-outline-variant/60 pt-10 relative">
          <div className="flex flex-col gap-3">
            <span className="font-label text-label-sm uppercase tracking-widest text-light-tertiary">
              01 / Practice
            </span>
            <h3 className="font-headline text-headline-md text-light-on-surface italic">
              What I build
            </h3>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty leading-relaxed">
              I craft reliable desktop &amp; web applications that run fast, work offline, and solve immediate workflow friction for real users.
            </p>
          </div>

          <div className="flex flex-col gap-3 relative">
            <span className="font-label text-label-sm uppercase tracking-widest text-light-tertiary">
              02 / Direction
            </span>
            <h3 className="font-headline text-headline-md text-light-on-surface italic">
              Where I focus
            </h3>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty leading-relaxed">
              Low-resource optimization, clean API design, and offline local state management. I build software that feels instant on standard hardware without relying on constant cloud connectivity.
            </p>
          </div>
        </div>
      </div>

      {/* Botanical corner arrangement */}
      <img
        src="/assets/stitch/botanical/corner-arrangement.svg"
        alt=""
        aria-hidden="true"
        className="hidden lg:block absolute -bottom-8 -right-6 w-52 h-auto opacity-75 pointer-events-none select-none"
      />
    </section>
  );
};

export default SectionAbout;
