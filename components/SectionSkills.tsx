import React from 'react';

const clusters = [
  {
    number: '01 / Interface',
    title: 'Frontend Systems',
    description:
      'Building responsive, instant interfaces, desktop views, and component systems that remain smooth under heavy interaction.',
    tools: ['React', 'TypeScript', 'Flutter', 'Tailwind CSS', 'HTML/CSS'],
    icon: (
      <svg className="w-7 h-7 text-light-tertiary shrink-0" viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <rect x="3" y="5" width="22" height="18" rx="2" fill="#EFE6D8" fillOpacity="0.65" stroke="currentColor" strokeWidth="1.15" />
        <path d="M3 10H25M9 10V23" stroke="currentColor" strokeWidth="1.1" />
        <path d="M13 15H21M13 18.5H18" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    number: '02 / Persistence',
    title: 'Backend & Local Data',
    description:
      'Designing REST APIs, offline-first local databases, and reliable schema models for zero checkout latency.',
    tools: ['FastAPI', 'Python', 'Node.js', 'SQLite', 'SQL', 'Express'],
    icon: (
      <svg className="w-7 h-7 text-light-tertiary shrink-0" viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <ellipse cx="14" cy="7.5" rx="8" ry="3" fill="#F3DDD4" fillOpacity="0.7" stroke="currentColor" strokeWidth="1.15" />
        <path d="M6 7.5V20.5C6 22.15 9.58 23.5 14 23.5C18.42 23.5 22 22.15 22 20.5V7.5" stroke="currentColor" strokeWidth="1.15" />
        <path d="M6 14C6 15.65 9.58 17 14 17C18.42 17 22 15.65 22 14" stroke="currentColor" strokeWidth="1.1" />
      </svg>
    ),
  },
  {
    number: '03 / Efficiency',
    title: 'Low-Resource Systems',
    description:
      'Optimizing memory footprints, local vector execution, and CPU performance for low-spec hardware and budget devices.',
    tools: ['C++', 'Python', 'ONNX Runtime', 'Performance Profiling'],
    icon: (
      <svg className="w-7 h-7 text-olive-accent shrink-0" viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <rect x="7" y="7" width="14" height="14" rx="2" fill="#E4E9DC" fillOpacity="0.7" stroke="currentColor" strokeWidth="1.15" />
        <rect x="11" y="11" width="6" height="6" rx="0.5" stroke="currentColor" strokeWidth="1" />
        <path d="M11 4V7M17 4V7M11 21V24M17 21V24M4 11H7M4 17H7M21 11H24M21 17H24" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    number: '04 / Craft',
    title: 'Engineering Workflow',
    description:
      'Maintainable architecture, clean git commits, system debugging, and thorough technical documentation.',
    tools: ['Git & GitHub', 'Linux / Bash', 'REST Architecture', 'Unit Testing'],
    icon: (
      <svg className="w-7 h-7 text-light-on-surface-variant shrink-0" viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <circle cx="7.5" cy="8.5" r="2.5" fill="#EFE6D8" stroke="currentColor" strokeWidth="1.15" />
        <circle cx="20.5" cy="8.5" r="2.5" fill="#EFE6D8" stroke="currentColor" strokeWidth="1.15" />
        <circle cx="14" cy="20.5" r="2.5" fill="#F3DDD4" stroke="currentColor" strokeWidth="1.15" />
        <path d="M10 8.5H18M9 10.5L12.5 18M19 10.5L15.5 18" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
      </svg>
    ),
  },
];

const SectionSkills: React.FC = () => {
  return (
    <section id="skills" className="relative py-20 md:py-28 px-page-margin scroll-mt-20 overflow-hidden">
      <div className="max-w-5xl mx-auto flex flex-col gap-12 relative border-t border-light-outline-variant/80 pt-10">
        {/* Headphones + blue watercolor wash in right margin */}
        <img
          src="/assets/stitch/washes/blue-capabilities.webp"
          alt=""
          aria-hidden="true"
          className="hidden xl:block absolute -right-28 top-6 w-56 h-auto object-contain opacity-55 pointer-events-none select-none mix-blend-multiply"
        />
        <img
          src="/assets/stitch/illustrations/headphones.svg"
          alt=""
          aria-hidden="true"
          className="hidden xl:block absolute -right-20 top-10 w-24 h-auto object-contain opacity-80 pointer-events-none select-none"
        />

        <header className="flex flex-col gap-2.5 relative z-10">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
            Capabilities
          </span>
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface italic">
            Technical Capabilities.
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
            How I translate theoretical fundamentals into practical software, low-end hardware optimization, and offline reliability.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
          {clusters.map((cluster, idx) => (
            <article
              key={idx}
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-7 flex flex-col justify-between gap-5 transition-colors duration-300 hover:border-light-primary"
            >
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                    {cluster.number}
                  </span>
                  {cluster.icon}
                </div>
                <h3 className="font-title text-title-lg text-light-on-surface">
                  {cluster.title}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                  {cluster.description}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-3 border-t border-light-outline-variant/60">
                {cluster.tools.map((tool, tIdx) => (
                  <span key={tIdx} className="highlighter-chip font-label text-label-sm">
                    {tool}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SectionSkills;
