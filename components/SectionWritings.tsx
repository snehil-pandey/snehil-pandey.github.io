import React, { useRef } from 'react';
import { useSectionReveal } from '../hooks/useSectionReveal';

interface SectionWritingsProps {
  onOpenNote?: (noteKey: string) => void;
}

const SectionWritings: React.FC<SectionWritingsProps> = ({ onOpenNote }) => {
  const sectionRef = useRef<HTMLElement>(null);
  useSectionReveal(sectionRef);

  return (
<section id="writings" ref={sectionRef} className="reveal-section relative py-24 md:py-32 px-6 sm:px-8 md:px-12 lg:px-24 xl:px-32 scroll-mt-20">
        <div className="max-w-6xl mx-auto w-full flex flex-col gap-12 relative border-t border-light-outline-variant/80 pt-10">
          {/* Supplied warm terracotta pigment wash along left margin */}
          <img src="/assets/stitch/images/image_2.png" alt="" aria-hidden="true" className="hidden md:block absolute -left-24 top-14 w-64 h-auto object-contain opacity-50 pointer-events-none select-none mix-blend-multiply" />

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
            {/* Supplied hand-drawn notebook & pencil asset */}
            <img src="/assets/stitch/images/image_17.png" alt="" aria-hidden="true" className="hidden sm:block w-14 h-auto object-contain opacity-85 shrink-0 pointer-events-none select-none" />
          </header>

          <div className="flex flex-col gap-6 relative z-10">
            {/* Writing 1 */}
            <a href="#writing-sqlite" data-component-id="card-interactive" data-component-type="card" data-component-variant="interactive" data-note-target="sqlite-essay" onClick={(e) => { e.preventDefault(); onOpenNote?.('sqlite-essay'); }} className="open-note-btn group bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 md:p-6 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center transition-colors duration-state-change hover:border-light-primary">
              <div className="sm:col-span-4 overflow-hidden rounded-sm bg-light-surface-container-low">
                <img src="/assets/stitch/images/image_18.png" alt="Monochrome railway tracks representing deterministic data pipelines" className="w-full aspect-[4/3] object-cover photo-warm-mono" />
              </div>
              <div className="sm:col-span-8 flex flex-col gap-2">
                <span data-design-text-token="label-sm" className="font-label text-label-sm uppercase tracking-wider text-light-tertiary">
                  Technical Note • 6 Min Read
                </span>
                <h3 data-design-text-token="title-lg" className="font-title text-title-lg text-light-on-surface">
                  Why I Chose SQLite for an Offline Retail ERP
                </h3>
                <p data-design-text-token="body-sm" className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                  An analysis of ACID compliance, zero-configuration local persistence, and background sync strategies for kirana-shop checkout systems.
                </p>
                <span className="inline-flex items-center gap-1.5 pt-1 font-label text-label-sm uppercase tracking-wider text-light-on-surface">
                  <span>Read Note</span>
                  <span className="material-symbols-outlined text-body-sm" aria-hidden="true">arrow_forward</span>
                </span>
              </div>
            </a>

            {/* Writing 2 */}
            <a href="#writing-ai-ram" data-component-id="card-interactive" data-component-type="card" data-component-variant="interactive" data-note-target="local-ai-essay" onClick={(e) => { e.preventDefault(); onOpenNote?.('local-ai-essay'); }} className="open-note-btn group bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 md:p-6 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center transition-colors duration-state-change hover:border-light-primary">
              <div className="sm:col-span-4 overflow-hidden rounded-sm bg-light-surface-container-low">
                <img src="/assets/stitch/images/image_19.png" alt="Minimalist coffee mug on dark desk" className="w-full aspect-[4/3] object-cover photo-warm-mono" />
              </div>
              <div className="sm:col-span-8 flex flex-col gap-2">
                <span data-design-text-token="label-sm" className="font-label text-label-sm uppercase tracking-wider text-light-tertiary">
                  Engineering Essay • 5 Min Read
                </span>
                <h3 data-design-text-token="title-lg" className="font-title text-title-lg text-light-on-surface">
                  Lessons Building a Local AI Assistant on 8GB RAM
                </h3>
                <p data-design-text-token="body-sm" className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                  How ONNX model quantization and local vector indexing enable fast semantic document search without GPU hardware or external API calls.
                </p>
                <span className="inline-flex items-center gap-1.5 pt-1 font-label text-label-sm uppercase tracking-wider text-light-on-surface">
                  <span>Read Note</span>
                  <span className="material-symbols-outlined text-body-sm" aria-hidden="true">arrow_forward</span>
                </span>
              </div>
            </a>
          </div>
        </div>
      </section>
  );
};

export default SectionWritings;
