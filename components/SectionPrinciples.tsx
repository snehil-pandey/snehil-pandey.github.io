import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

const principles = [
  {
    number: '01',
    title: 'Performance is part of design',
    description:
      "I care about applications running smoothly even on limited or low-cost hardware. Fast load times, low RAM footprints, and smooth frame rates aren't optional extras—they respect the user's time and device.",
  },
  {
    number: '02',
    title: 'Offline-first resilience',
    description:
      "Software shouldn't freeze when internet connection flickers. By structuring local storage and background sync engines, apps stay instant and usable regardless of connectivity.",
  },
  {
    number: '03',
    title: 'Clarity over complex abstraction',
    description:
      'Simple, readable code beats clever over-engineering every time. Clean module boundaries and predictable data flows make systems far easier to debug and extend.',
  },
  {
    number: '04',
    title: 'Solving real workflow friction',
    description:
      'I build software to solve actual day-to-day business or operational headaches, focusing on usability and reliability over adding unneeded feature volume.',
  },
];

const SectionPrinciples: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const rows = sectionRef.current?.querySelectorAll('.principle-row');
      if (rows && rows.length > 0) {
        gsap.fromTo(
          rows,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            stagger: 0.1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 80%',
              once: true,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section id="principles" ref={sectionRef} className="relative py-20 md:py-28 px-page-margin scroll-mt-20 overflow-hidden">
      <div className="max-w-5xl mx-auto flex flex-col gap-12 border-t border-light-outline-variant/80 pt-10 relative">
        <img
          src="/assets/stitch/washes/muted-olive-wash.webp"
          alt=""
          aria-hidden="true"
          className="hidden md:block absolute -left-24 top-24 w-64 h-auto opacity-45 pointer-events-none select-none mix-blend-multiply"
        />
        <img
          src="/assets/stitch/washes/pigment-dab-terracotta.webp"
          alt=""
          aria-hidden="true"
          className="hidden md:block absolute -right-12 top-6 w-48 h-auto opacity-45 pointer-events-none select-none mix-blend-multiply"
        />

        <header className="flex items-end justify-between gap-4 relative z-10">
          <div className="flex flex-col gap-2.5">
            <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
              Engineering Ethos
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface italic">
              How I Build Software.
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
              Grounded engineering choices that prioritize speed, resilience, and real-world utility.
            </p>
          </div>
          <img
            src="/assets/stitch/doodles/star-four-point-filled.svg"
            alt=""
            aria-hidden="true"
            className="hidden sm:block w-7 h-7 opacity-80 shrink-0 pointer-events-none select-none"
          />
        </header>

        <div className="divide-y divide-light-outline-variant/70 relative z-10">
          {principles.map((p) => (
            <div key={p.number} className="principle-row py-7 grid grid-cols-1 sm:grid-cols-12 gap-4 items-baseline">
              <span className="sm:col-span-2 font-headline text-headline-md text-light-tertiary tabular-nums">
                {p.number}
              </span>
              <div className="sm:col-span-10 flex flex-col gap-1.5">
                <h3 className="font-title text-title-lg text-light-on-surface">
                  {p.title}
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant max-w-prose text-pretty">
                  {p.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SectionPrinciples;
