import React, { useRef } from 'react';
import WatercolorWash from './WatercolorWash';
import { useSectionReveal } from '../hooks/useSectionReveal';
import { PRINCIPLES_CONTENT } from '../src/data/portfolioContent';
import TracedDoodle from './TracedDoodle';
import { useTheme } from '../src/hooks/useTheme';
import { getThemeAsset } from '../src/data/themeAssets';

const SectionPrinciples: React.FC = () => {
  const { theme } = useTheme();
  const sectionRef = useRef<HTMLElement>(null);
  useSectionReveal(sectionRef);

  return (
<section id="principles" ref={sectionRef} className="reveal-section portfolio-section">
        <div className="portfolio-section-inner portfolio-section-rule border-t" style={{ borderTopColor: 'var(--sep-principles)' }}>
          {/* Supplied soft left-edge watercolor wash */}
          <WatercolorWash src={getThemeAsset('edgeWashLeft', theme)} delay={0.1} duration={4.2} seed={29} className="hidden md:block absolute -left-24 top-20 w-72 h-auto object-contain opacity-50 pointer-events-none select-none mix-blend-multiply" />

          <header className="flex items-end justify-between gap-4 relative z-10">
            <div className="flex flex-col gap-2.5">
              <span data-design-text-token="label-sm" className="font-label type-label-sm uppercase tracking-widest text-light-on-surface-variant">
                Engineering Principles
              </span>
              <h2 data-design-text-token="headline-lg" className="font-headline type-headline-lg text-light-on-surface">
                {PRINCIPLES_CONTENT.heading}
              </h2>
              <p data-design-text-token="body-md" className="font-body type-body-md text-light-on-surface-variant max-w-prose">
                {PRINCIPLES_CONTENT.subheading}
              </p>
            </div>
            {/* Hand-drawn terracotta flourish traced along its exact path right-to-left */}
            <TracedDoodle
              name="swirl-flourish"
              reverse
              duration={1.5}
              className="hidden sm:block w-28 md:w-40 lg:w-44 h-auto opacity-85 shrink-0 pointer-events-none select-none"
            />
          </header>

          <div className="relative z-10 divide-y border-t border-b" style={{ borderColor: 'var(--sep-principles-row)' }}>
            {PRINCIPLES_CONTENT.items.map((item) => (
              <div key={item.number} className="principles-row grid grid-cols-1 sm:grid-cols-12 gap-2.5 sm:gap-4 items-baseline">
                <span className="sm:col-span-2 font-headline type-headline-md text-light-tertiary tabular-nums">{item.number}</span>
                <div className="sm:col-span-10 flex flex-col gap-1.5 min-w-0">
                  <h3 data-design-text-token="title-lg" className="font-title type-title-lg text-light-on-surface">
                    {item.title}
                  </h3>
                  <p data-design-text-token="body-md" className="font-body type-body-md text-light-on-surface-variant max-w-prose text-pretty">
                    {item.description}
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
