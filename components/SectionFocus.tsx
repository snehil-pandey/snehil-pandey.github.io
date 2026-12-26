import React, { useRef } from 'react';
import { useSectionReveal } from '../hooks/useSectionReveal';
import { FOCUS_CONTENT } from '../src/data/portfolioContent';

const SectionFocus: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  useSectionReveal(sectionRef);

  return (
    <section id="focus" ref={sectionRef} className="reveal-section relative py-12 md:py-16 px-6 sm:px-8 md:px-12 lg:px-24 xl:px-32 scroll-mt-20 overflow-x-clip">
      <div className="max-w-6xl mx-auto w-full flex flex-col gap-12 relative border-t border-light-outline-variant/80 pt-10">
        {/* Supplied soft right-edge watercolor wash behind Focus branch */}
        <img
          src="/assets/washes/edge-wash-right.webp"
          alt=""
          aria-hidden="true"
          className="wash-parallax hidden md:block absolute -right-20 -top-10 w-72 h-auto object-contain opacity-45 pointer-events-none select-none mix-blend-multiply z-0"
        />
        {/* Supplied warm beige botanical branch accent */}
        <img
          src="/assets/illustrations/beige-leaf-branch.png"
          alt=""
          aria-hidden="true"
          className="hidden md:block absolute -right-12 -top-6 w-40 lg:w-48 h-auto object-contain opacity-75 pointer-events-none select-none z-0"
        />
        <header className="flex items-end justify-between gap-4 relative z-10">
          <div className="flex flex-col gap-2.5">
            <span data-design-text-token="label-sm" className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
              Exploring
            </span>
            <h2 data-design-text-token="headline-lg" className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
              {FOCUS_CONTENT.heading}
            </h2>
            <p data-design-text-token="body-md" className="font-body text-body-md text-light-on-surface-variant max-w-prose">
              {FOCUS_CONTENT.subheading}
            </p>
          </div>
          {/* Small hand-drawn 4-point sparkle accent */}
          <svg className="hidden sm:block w-7 h-7 text-light-tertiary opacity-80 shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M12 2C12.4 7.5 16.5 11.6 22 12C16.5 12.4 12.4 16.5 12 22C11.6 16.5 7.5 12.4 2 12C7.5 11.6 11.6 7.5 12 2Z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round"></path>
          </svg>
        </header>

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
          {FOCUS_CONTENT.items.map((item) => (
            <div key={item.title} className="group border-t border-light-outline-variant pt-4 flex flex-col gap-1.5 transition-colors duration-state-change hover:border-light-primary/60">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary">{item.tag}</span>
                <span className="font-label text-label-sm text-light-tertiary">{item.status}</span>
              </div>
              <h3 data-design-text-token="title-lg" className="font-title text-title-lg text-light-on-surface transition-colors duration-state-change group-hover:text-light-primary">
                {item.title}
              </h3>
              <p data-design-text-token="body-sm" className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SectionFocus;
