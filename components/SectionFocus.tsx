import React, { useRef } from 'react';
import { useSectionReveal } from '../hooks/useSectionReveal';

const SectionFocus: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  useSectionReveal(sectionRef);

  return (
<section id="focus" ref={sectionRef} className="reveal-section py-24 md:py-32 px-6 sm:px-8 md:px-12 lg:px-24 xl:px-32 scroll-mt-20">
        <div className="max-w-6xl mx-auto w-full flex flex-col gap-12 border-t border-light-outline-variant/80 pt-10">
          <header className="flex items-end justify-between gap-4">
            <div className="flex flex-col gap-2.5">
              <span data-design-text-token="label-sm" className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
                Exploring
              </span>
              <h2 data-design-text-token="headline-lg" className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
                On My Radar.
              </h2>
              <p data-design-text-token="body-md" className="font-body text-body-md text-light-on-surface-variant max-w-prose">
                What I’m currently learning, building, and exploring in the world of technology.
              </p>
            </div>
            {/* Small hand-drawn 4-point sparkle accent */}
            <svg className="hidden sm:block w-7 h-7 text-light-tertiary opacity-80 shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 2C12.4 7.5 16.5 11.6 22 12C16.5 12.4 12.4 16.5 12 22C11.6 16.5 7.5 12.4 2 12C7.5 11.6 11.6 7.5 12 2Z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round"></path>
            </svg>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
            <div className="border-t border-light-outline-variant pt-4 flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <h3 data-design-text-token="title-md" className="font-body text-title-md text-light-on-surface">Low-Spec Hardware Benchmarking</h3>
                <span className="font-label text-label-sm text-light-tertiary uppercase">Systems</span>
              </div>
              <p data-design-text-token="body-sm" className="font-body text-body-sm text-light-on-surface-variant">
                Testing application memory footprints and UI thread rendering on budget 4GB POS devices and low-spec laptops.
              </p>
            </div>

            <div className="border-t border-light-outline-variant pt-4 flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <h3 data-design-text-token="title-md" className="font-body text-title-md text-light-on-surface">Local AI &amp; Quantized Embeddings</h3>
                <span className="font-label text-label-sm text-light-tertiary uppercase">AI / ML</span>
              </div>
              <p data-design-text-token="body-sm" className="font-body text-body-sm text-light-on-surface-variant">
                Running lightweight vector search &amp; ONNX models locally without requiring cloud GPUs or external API calls.
              </p>
            </div>

            <div className="border-t border-light-outline-variant pt-4 flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <h3 data-design-text-token="title-md" className="font-body text-title-md text-light-on-surface">Conflict-Free Offline Storage</h3>
                <span className="font-label text-label-sm text-light-tertiary uppercase">Databases</span>
              </div>
              <p data-design-text-token="body-sm" className="font-body text-body-sm text-light-on-surface-variant">
                Designing resilient local SQLite database schemas with background sync for intermittent network connectivity.
              </p>
            </div>

            <div className="border-t border-light-outline-variant pt-4 flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <h3 data-design-text-token="title-md" className="font-body text-title-md text-light-on-surface">High-Density POS Interfaces</h3>
                <span className="font-label text-label-sm text-light-tertiary uppercase">UI / UX</span>
              </div>
              <p data-design-text-token="body-sm" className="font-body text-body-sm text-light-on-surface-variant">
                Structuring keyboard-first, zero-click checkout interactions for high-volume retail environments.
              </p>
            </div>
          </div>
        </div>
      </section>
  );
};

export default SectionFocus;
