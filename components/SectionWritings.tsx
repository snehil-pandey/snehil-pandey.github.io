import React, { useRef, useState } from 'react';
import WatercolorWash from './WatercolorWash';
import { useSectionReveal } from '../hooks/useSectionReveal';
import { writingLinks, WritingLink } from '../writingLinks';
import TracedDoodle from './TracedDoodle';
import { useTheme } from '../src/hooks/useTheme';
import { getThemeAsset } from '../src/data/themeAssets';

interface SectionWritingsProps {
  onOpenArticle?: (article: WritingLink) => void;
}

const STITCH_WRITING_IMAGES = [
  '/assets/photos/writing-cover-primary.png',
  '/assets/photos/writing-cover-secondary.png',
  '/assets/photos/writing-cover-primary.png',
];

const SectionWritings: React.FC<SectionWritingsProps> = ({ onOpenArticle }) => {
  const { theme, isDark } = useTheme();
  const sectionRef = useRef<HTMLElement>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  useSectionReveal(sectionRef);

  const visibleWritings = isExpanded ? writingLinks : writingLinks.slice(0, 2);

  return (
    <section id="writings" ref={sectionRef} className="reveal-section relative py-12 md:py-16 px-6 sm:px-8 md:px-12 lg:px-24 xl:px-32 scroll-mt-20">
      <div className="max-w-6xl mx-auto w-full flex flex-col gap-12 relative border-t pt-10" style={{ borderTopColor: 'var(--sep-writings)' }}>
        {/* Supplied mixed blue & terracotta watercolor wash along left margin */}
        <WatercolorWash src={getThemeAsset('blueTerracottaOverlap', theme)} delay={0.1} duration={4.2} seed={71} className="hidden md:block absolute -left-24 top-12 w-72 h-auto object-contain opacity-50 pointer-events-none select-none mix-blend-multiply" />
        {/* Supplied tall dusty-blue botanical branch along right margin */}
        <img src={getThemeAsset('footerTallLeaf', theme)} alt="" aria-hidden="true" loading="lazy" decoding="async" className={`hover-float-slow hidden xl:block absolute top-24 h-auto object-contain opacity-70 pointer-events-none select-none z-0 ${isDark ? '-right-40 w-52' : '-right-28 w-24'}`} />

        <header className="flex items-end justify-between gap-4 relative z-10">
          <div className="flex flex-col gap-2.5">
            <span data-design-text-token="label-sm" className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
              Writing
            </span>
            <h2 data-design-text-token="headline-lg" className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
              Writings &amp; Stories.
            </h2>
            <p data-design-text-token="body-md" className="font-body text-body-md text-light-on-surface-variant max-w-prose">
              Short stories, poems, essays, and technical notes on engineering decisions.
            </p>
          </div>
          {/* Supplied hand-drawn curved down arrow traced along its path + notebook accent */}
          <div className="hidden sm:flex items-center gap-3 shrink-0">
            <TracedDoodle
              name="arrow-curved-down"
              duration={1.1}
              className="w-16 md:w-20 h-auto opacity-80 pointer-events-none select-none"
            />
            <img src={getThemeAsset('notebookPencil', theme)} alt="" aria-hidden="true" data-parallax-y="-14" className="hover-float doodle-parallax w-14 h-auto object-contain opacity-85 shrink-0 pointer-events-none select-none" />
          </div>
        </header>

        <div className="flex flex-col gap-6 relative z-10">
          {visibleWritings.map((art, i) => {
            const isExternal = !art.isMD && /^https?:\/\//.test(art.link);
            const cover = art.image || STITCH_WRITING_IMAGES[i % STITCH_WRITING_IMAGES.length];
            const actionLabel = art.actionLabel || (isExternal ? 'Read External' : 'Read Note');
            const actionClass =
              'inline-flex w-fit items-center gap-1.5 pt-1 font-label text-label-sm uppercase tracking-wider text-light-on-surface cursor-pointer rounded-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-terracotta-accent';
            const cardClass =
              'text-left group bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 md:p-6 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center transition-all duration-state-change hover:border-light-primary hover:-translate-y-0.5 hover:shadow-sm';

            return (
              <article
                key={art.name}
                data-component-id="card-interactive"
                data-component-type="card"
                data-component-variant="interactive"
                className={cardClass}
              >
                <div className="sm:col-span-4 overflow-hidden rounded-sm bg-light-surface-container-low">
                  <img
                    src={cover}
                    alt={art.name}
                    loading="lazy"
                    decoding="async"
                    className="writing-cover w-full aspect-[4/3] object-cover transition-all duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="sm:col-span-8 flex flex-col gap-2">
                  <span data-design-text-token="label-sm" className="font-label text-label-sm uppercase tracking-wider text-light-tertiary">
                    {art.date} • {art.category || 'Technical Note'}
                  </span>
                  <h3 data-design-text-token="title-lg" className="font-title text-title-lg text-light-on-surface transition-colors duration-state-change group-hover:text-light-primary">
                    {art.name}
                  </h3>
                  <p data-design-text-token="body-sm" className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                    {art.description}
                  </p>
                  {isExternal ? (
                    <a
                      href={art.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={actionClass}
                    >
                      <span className="hover:underline underline-offset-4">{actionLabel}</span>
                      <span className="material-symbols-outlined text-body-sm transition-transform duration-state-change group-hover:translate-x-1" aria-hidden="true">
                        arrow_outward
                      </span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onOpenArticle?.(art)}
                      className={actionClass}
                    >
                      <span className="hover:underline underline-offset-4">{actionLabel}</span>
                      <span className="material-symbols-outlined text-body-sm transition-transform duration-state-change group-hover:translate-x-1" aria-hidden="true">
                        arrow_forward
                      </span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {writingLinks.length > 2 && (
          <div className="flex justify-center pt-2 relative z-10">
            <button
              type="button"
              onClick={() => setIsExpanded((prev) => !prev)}
              className="inline-flex items-center gap-2 px-7 py-2.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-sm uppercase tracking-wider hover:border-light-primary hover:-translate-y-0.5 hover:shadow-sm transition-all duration-state-change"
            >
              <span>{isExpanded ? 'See Less' : 'See More'}</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default SectionWritings;
