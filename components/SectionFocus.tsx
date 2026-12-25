import React from 'react';

const focuses = [
  {
    title: 'Low-Spec Hardware Benchmarking',
    description:
      'Testing application memory footprints and UI thread rendering on budget $100 POS devices and low-spec laptops.',
    status: 'Active',
    tag: 'Systems',
  },
  {
    title: 'Local AI & Quantized Embeddings',
    description:
      'Running lightweight vector search & ONNX models locally without requiring cloud GPUs or external network calls.',
    status: 'Exploring',
    tag: 'On-Device AI',
  },
  {
    title: 'Conflict-Free Offline Storage',
    description:
      'Designing resilient local SQLite database schemas with background sync for intermittent network connectivity.',
    status: 'In Progress',
    tag: 'Architecture',
  },
  {
    title: 'High-Density POS Interfaces',
    description:
      'Structuring keyboard-first, zero-click checkout interactions for high-volume retail environments.',
    status: 'Continuous',
    tag: 'UX Engineering',
  },
];

const SectionFocus: React.FC = () => {
  return (
    <section id="focus" className="relative py-20 md:py-28 px-page-margin scroll-mt-20">
      <div className="max-w-5xl mx-auto flex flex-col gap-12 border-t border-light-outline-variant/80 pt-10">
        <header className="flex items-end justify-between gap-4">
          <div className="flex flex-col gap-2.5">
            <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
              Exploring
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface italic">
              On My Radar.
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
              What I&apos;m currently learning, building, and exploring in the world of technology.
            </p>
          </div>
          <img
            src="/assets/stitch/doodles/sparkle-cluster-three.svg"
            alt=""
            aria-hidden="true"
            className="hidden sm:block w-8 h-8 opacity-80 shrink-0 pointer-events-none select-none"
          />
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
          {focuses.map((focus, idx) => (
            <div key={idx} className="border-t border-light-outline-variant pt-4 flex flex-col gap-2">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-label text-label-sm text-light-tertiary uppercase">
                  {focus.tag}
                </span>
                <span className="font-label text-[11px] uppercase tracking-wider px-2 py-0.5 rounded-sm bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant">
                  {focus.status}
                </span>
              </div>
              <h3 className="font-body text-title-md text-light-on-surface">
                {focus.title}
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                {focus.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SectionFocus;
