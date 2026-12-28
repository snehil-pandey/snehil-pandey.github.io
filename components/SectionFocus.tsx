import React, { useRef } from 'react';
import WatercolorWash from './WatercolorWash';
import { useSectionReveal } from '../hooks/useSectionReveal';
import { FOCUS_CONTENT } from '../src/data/portfolioContent';
import { useTheme } from '../src/hooks/useTheme';
import { getThemeAsset } from '../src/data/themeAssets';

const SectionFocus: React.FC = () => {
  const { theme, isDark } = useTheme();
  const sectionRef = useRef<HTMLElement>(null);
  useSectionReveal(sectionRef);

  return (
    <section id="focus" ref={sectionRef} className="reveal-section portfolio-section">
      <div className="portfolio-section-inner portfolio-section-rule border-t" style={{ borderTopColor: 'var(--sep-focus)' }}>
        {/* Supplied soft right-edge watercolor wash behind Focus branch */}
        <WatercolorWash
          src={getThemeAsset('edgeWashRight', theme)}
          delay={0.1}
          duration={4.2}
          seed={61}
          className="hidden md:block absolute -right-20 -top-10 w-72 h-auto object-contain opacity-45 pointer-events-none select-none mix-blend-multiply z-0"
        />
        {/* Supplied warm beige botanical branch accent */}
        <img
          src={getThemeAsset('beigeLeafBranch', theme)}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className={`hover-float-slow hidden md:block absolute -right-10 lg:-right-12 -top-6 w-32 lg:w-44 h-auto object-contain opacity-75 pointer-events-none select-none z-0 ${isDark ? 'scale-[1.32] lg:scale-[1.42]' : ''}`}
        />
        <header className="flex items-end justify-between gap-4 relative z-10">
          <div className="flex flex-col gap-2.5 min-w-0 md:max-w-[78%]">
            <span data-design-text-token="label-sm" className="font-label type-label-sm uppercase tracking-widest text-light-on-surface-variant">
              Exploring
            </span>
            <h2 data-design-text-token="headline-lg" className="font-headline type-headline-lg text-light-on-surface">
              {FOCUS_CONTENT.heading}
            </h2>
            <p data-design-text-token="body-md" className="font-body type-body-md text-light-on-surface-variant max-w-prose">
              {FOCUS_CONTENT.subheading}
            </p>
          </div>
        </header>

        <div className="focus-grid relative z-10 grid grid-cols-1 md:grid-cols-2">
          {FOCUS_CONTENT.items.map((item) => (
            <div key={item.title} className="group border-t pt-4 flex flex-col gap-1.5 min-w-0 transition-colors duration-state-change hover:border-light-primary/60" style={{ borderTopColor: 'var(--sep-focus-item)' }}>
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                <span className="font-label type-label-sm uppercase tracking-wider text-light-secondary">{item.tag}</span>
                <span className="font-label type-label-sm text-light-tertiary">{item.status}</span>
              </div>
              <h3 data-design-text-token="title-lg" className="font-title type-title-lg text-light-on-surface transition-colors duration-state-change group-hover:text-light-primary">
                {item.title}
              </h3>
              <p data-design-text-token="body-sm" className="font-body type-body-sm text-light-on-surface-variant text-pretty">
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
