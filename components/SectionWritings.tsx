import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { writingLinks, WritingLink } from '../writingLinks';

interface SectionWritingsProps {
  onOpenArticle: (art: WritingLink) => void;
}

const SectionWritings: React.FC<SectionWritingsProps> = ({ onOpenArticle }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleArticleClick = (art: WritingLink) => {
    if (art.isMD) {
      onOpenArticle(art);
    } else {
      window.open(art.link, '_blank', 'noopener,noreferrer');
    }
  };

  const visibleWritings = isExpanded ? writingLinks : writingLinks.slice(0, 2);

  return (
    <section id="writings" className="relative py-20 md:py-28 px-page-margin scroll-mt-20 overflow-hidden">
      <div className="max-w-5xl mx-auto flex flex-col gap-12 relative border-t border-light-outline-variant/80 pt-10">
        {/* Warm terracotta wash along left margin */}
        <img
          src="/assets/stitch/washes/faded-terracotta-cloud.webp"
          alt=""
          aria-hidden="true"
          className="hidden md:block absolute -left-24 top-14 w-64 h-auto object-contain opacity-50 pointer-events-none select-none mix-blend-multiply"
        />

        <header className="flex items-end justify-between gap-4 relative z-10">
          <div className="flex flex-col gap-2.5">
            <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
              Writing
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface italic">
              Writings &amp; Stories.
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
              Short stories, poems, essays, and technical notes on engineering decisions.
            </p>
          </div>
          <img
            src="/assets/stitch/illustrations/notebook-pencil.png"
            alt=""
            aria-hidden="true"
            className="hidden sm:block w-14 h-auto object-contain opacity-85 shrink-0 pointer-events-none select-none"
          />
        </header>

        <div className="flex flex-col gap-6 relative z-10">
          <AnimatePresence initial={false}>
            {visibleWritings.map((art, i) => (
              <motion.article
                key={art.name}
                initial={i >= 2 ? { height: 0, opacity: 0 } : false}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className="overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => handleArticleClick(art)}
                  className="w-full text-left group bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 md:p-6 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center transition-colors duration-300 hover:border-light-primary cursor-pointer"
                >
                  <div className="sm:col-span-4 overflow-hidden rounded-sm bg-light-surface-container-low border border-light-outline-variant/60">
                    <img
                      src={art.image}
                      alt={art.name}
                      className="w-full aspect-[4/3] object-cover photo-warm-mono"
                    />
                  </div>
                  <div className="sm:col-span-8 flex flex-col gap-2">
                    <span className="font-label text-label-sm uppercase tracking-wider text-light-tertiary">
                      {art.date}
                    </span>
                    <h3 className="font-title text-title-lg text-light-on-surface group-hover:italic transition-all">
                      {art.name}
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                      {art.description}
                    </p>
                    <span className="inline-flex items-center gap-1.5 pt-1 font-label text-label-sm uppercase tracking-wider text-light-on-surface">
                      <span>{art.isMD ? 'Read Note' : 'Visit Note'}</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                    </span>
                  </div>
                </button>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>

        {writingLinks.length > 2 && (
          <div className="flex justify-center pt-2 relative z-10">
            <button
              type="button"
              onClick={() => setIsExpanded((prev) => !prev)}
              className="px-7 py-3 rounded-full border border-light-outline-variant bg-light-surface-container-lowest font-headline italic text-title-lg text-light-on-surface hover:border-light-primary transition-colors cursor-pointer"
            >
              {isExpanded ? 'See Less' : 'See More'}
            </button>
          </div>
        )}

        <img
          src="/assets/stitch/botanical/curved-sprig.svg"
          alt=""
          aria-hidden="true"
          className="hidden lg:block absolute -right-16 bottom-0 w-28 h-auto opacity-70 pointer-events-none select-none"
        />
      </div>
    </section>
  );
};

export default SectionWritings;
