import React, { useRef } from 'react';
import { useSectionReveal } from '../hooks/useSectionReveal';

const SectionPrinciples: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  useSectionReveal(sectionRef);

  return (
<section id="principles" ref={sectionRef} className="reveal-section relative py-24 md:py-32 px-6 sm:px-8 md:px-12 lg:px-24 xl:px-32 scroll-mt-20">
        <div className="max-w-6xl mx-auto w-full flex flex-col gap-12 relative border-t border-light-outline-variant/80 pt-10">
          {/* Supplied organic olive pigment wash in left margin */}
          <img src="/assets/stitch/images/image_3.png" alt="" aria-hidden="true" className="hidden md:block absolute -left-24 top-24 w-64 h-auto object-contain opacity-45 pointer-events-none select-none mix-blend-multiply" />

          <header className="flex items-end justify-between gap-4 relative z-10">
            <div className="flex flex-col gap-2.5">
              <span data-design-text-token="label-sm" className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
                Engineering Principles
              </span>
              <h2 data-design-text-token="headline-lg" className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
                How I Build Software.
              </h2>
              <p data-design-text-token="body-md" className="font-body text-body-md text-light-on-surface-variant max-w-prose">
                Guiding engineering principles that keep my codebases predictable, resilient, and useful.
              </p>
            </div>
            {/* Small hand-drawn 4-point star ink mark */}
            <svg className="hidden sm:block w-7 h-7 text-light-tertiary opacity-80 shrink-0" viewBox="0 0 28 28" fill="none" aria-hidden="true">
              <path d="M14 4C14.4 9.5 18.5 13.6 24 14C18.5 14.4 14.4 18.5 14 24C13.6 18.5 9.5 14.4 4 14C9.5 13.6 13.6 9.5 14 4Z" stroke="currentColor" strokeWidth="1.15" strokeLinejoin="round"></path>
            </svg>
          </header>

          <div className="relative z-10 divide-y divide-light-outline-variant border-t border-b border-light-outline-variant">
            <div className="py-7 grid grid-cols-1 sm:grid-cols-12 gap-4 items-baseline">
              <span className="sm:col-span-2 font-headline text-headline-md text-light-tertiary tabular-nums">01</span>
              <div className="sm:col-span-10 flex flex-col gap-1.5">
                <h3 data-design-text-token="title-lg" className="font-title text-title-lg text-light-on-surface">
                  Performance is part of design
                </h3>
                <p data-design-text-token="body-md" className="font-body text-body-md text-light-on-surface-variant max-w-prose text-pretty">
                  I care about applications running smoothly even on limited or low-cost hardware. Fast start times, low RAM footprints, and smooth frame rates aren’t optional extras—they respect the user’s time and device.
                </p>
              </div>
            </div>

            <div className="py-7 grid grid-cols-1 sm:grid-cols-12 gap-4 items-baseline">
              <span className="sm:col-span-2 font-headline text-headline-md text-light-tertiary tabular-nums">02</span>
              <div className="sm:col-span-10 flex flex-col gap-1.5">
                <h3 data-design-text-token="title-lg" className="font-title text-title-lg text-light-on-surface">
                  Offline-first resilience
                </h3>
                <p data-design-text-token="body-md" className="font-body text-body-md text-light-on-surface-variant max-w-prose text-pretty">
                  Software shouldn’t freeze when internet connection flickers. By prioritizing local storage and background sync engines, apps stay instant and usable regardless of connectivity.
                </p>
              </div>
            </div>

            <div className="py-7 grid grid-cols-1 sm:grid-cols-12 gap-4 items-baseline">
              <span className="sm:col-span-2 font-headline text-headline-md text-light-tertiary tabular-nums">03</span>
              <div className="sm:col-span-10 flex flex-col gap-1.5">
                <h3 data-design-text-token="title-lg" className="font-title text-title-lg text-light-on-surface">
                  Clarity over complex abstraction
                </h3>
                <p data-design-text-token="body-md" className="font-body text-body-md text-light-on-surface-variant max-w-prose text-pretty">
                  Simple, readable code beats clever over-engineering every time. Clean module boundaries and predictable data flows make systems far easier to debug and extend.
                </p>
              </div>
            </div>

            <div className="py-7 grid grid-cols-1 sm:grid-cols-12 gap-4 items-baseline">
              <span className="sm:col-span-2 font-headline text-headline-md text-light-tertiary tabular-nums">04</span>
              <div className="sm:col-span-10 flex flex-col gap-1.5">
                <h3 data-design-text-token="title-lg" className="font-title text-title-lg text-light-on-surface">
                  Solving real workflow friction
                </h3>
                <p data-design-text-token="body-md" className="font-body text-body-md text-light-on-surface-variant max-w-prose text-pretty">
                  I build software to solve actual day-to-day bottlenecks or operational headaches, focusing on usability and reliability over adding unneeded feature volume.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
  );
};

export default SectionPrinciples;
