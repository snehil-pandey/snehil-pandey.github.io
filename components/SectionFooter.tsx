import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

const SectionFooter: React.FC = () => {
  const footerRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      if (contentRef.current && footerRef.current) {
        gsap.fromTo(
          contentRef.current,
          { opacity: 0, y: 60 },
          {
            opacity: 1,
            y: 0,
            ease: 'power1.out',
            scrollTrigger: {
              trigger: footerRef.current,
              start: 'top 85%',
              end: 'top 40%',
              scrub: true,
              invalidateOnRefresh: true,
            },
          }
        );
      }
    }, footerRef);

    return () => ctx.revert();
  }, []);

  return (
<footer id="footer" ref={footerRef} className="reveal-section min-h-screen max-md:landscape:h-auto w-full flex flex-col relative overflow-hidden bg-dark-surface text-dark-on-surface px-6 sm:px-8 md:px-12 lg:px-24 xl:px-32 py-12 md:py-24 max-md:landscape:py-12">
      {/* Supplied dark charcoal paper texture */}
      <div className="absolute inset-0 pointer-events-none select-none opacity-35" style={{ backgroundImage: "url('/assets/stitch/images/image_24.png')", backgroundSize: "512px 512px", backgroundRepeat: "repeat" }} aria-hidden="true"></div>
      {/* Supplied dark botanical composition on left */}
      <img src="/assets/stitch/images/image_22.png" alt="" aria-hidden="true" className="hidden md:block absolute -left-8 -bottom-6 w-72 h-auto object-contain opacity-45 pointer-events-none select-none" />
      {/* Supplied warm terracotta dark pigment cloud on right */}
      <img src="/assets/stitch/images/image_12.png" alt="" aria-hidden="true" className="absolute -right-12 -bottom-10 w-80 h-auto object-contain opacity-45 pointer-events-none select-none" />

      <div ref={contentRef} className="max-w-7xl mx-auto w-full flex-1 flex flex-col justify-between relative z-10 gap-12">
        <div className="flex-1 flex flex-col justify-center">
          <div className="flex flex-wrap items-end justify-between gap-6 w-full">
          <div className="flex flex-col gap-2.5">
            <h2 data-design-text-token="display-lg" className="font-display text-display-lg-mobile md:text-display-lg text-dark-on-surface">
              Let’s <span className="italic text-[#D99B82]">connect.</span>
            </h2>
            <p data-design-text-token="body-md" className="font-body text-body-md text-dark-on-surface-variant">
              Open to systems engineering internships, offline-first tooling, and thoughtful collaborations.
            </p>
          </div>

          <a href="mailto:snehil@example.dev" className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-dark-primary text-dark-on-primary font-label text-label-sm uppercase tracking-wider transition-colors duration-state-change hover:bg-[#EFE6D8]">
            <span>Contact Me</span>
            <span className="material-symbols-outlined text-body-sm" aria-hidden="true">arrow_outward</span>
          </a>
          </div>
        </div>

        <div className="border-t border-dark-outline-variant pt-8 flex flex-wrap items-center justify-between gap-6 font-body text-body-sm text-dark-on-surface-variant">
          <span>snehil.pandey@engineering.local</span>

          <div className="flex items-center gap-5">
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" aria-label="GitHub" title="GitHub" className="p-1.5 text-dark-on-surface-variant hover:text-dark-on-surface transition-colors duration-state-change">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"></path>
              </svg>
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn" className="p-1.5 text-dark-on-surface-variant hover:text-dark-on-surface transition-colors duration-state-change">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"></path>
              </svg>
            </a>
            <a href="https://medium.com" target="_blank" rel="noopener noreferrer" aria-label="Medium" title="Medium" className="p-1.5 text-dark-on-surface-variant hover:text-dark-on-surface transition-colors duration-state-change">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M13.54 12a6.8 6.8 0 01-6.77 6.82A6.8 6.8 0 010 12a6.8 6.8 0 016.77-6.82A6.8 6.8 0 0113.54 12zM20.96 12c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75C23.47 6.25 24 8.83 24 12z"></path>
              </svg>
            </a>
            <a href="https://www.sololearn.com" target="_blank" rel="noopener noreferrer" aria-label="SoloLearn" title="SoloLearn" className="p-1.5 text-dark-on-surface-variant hover:text-dark-on-surface transition-colors duration-state-change">
              <svg className="w-5 h-5" viewBox="0 0 48 48" fill="currentColor" aria-hidden="true">
                <path d="M20.7143,30.3722c0-3.2261-6.3709-3.6715-6.3709-11.7725S18.8446,9.6954,18.8446,6.55,6.38,7.23,6.38,19.2922,20.7143,33.5983,20.7143,30.3722Z"></path>
                <path d="M30.3042,27.2168c-3.2261,0-3.6715,6.371-11.7724,6.371S9.6274,29.0865,6.4823,29.0865s.68,12.465,12.742,12.465S33.53,27.2168,30.3042,27.2168Z"></path>
                <path d="M17.6958,20.8178c3.2261,0,3.6714-6.371,11.7724-6.371s8.9044,4.5013,12.0495,4.5013-.68-12.465-12.742-12.465S14.47,20.8178,17.6958,20.8178Z"></path>
                <path d="M27.2864,17.6278c0,3.2261,6.371,3.6715,6.371,11.7725s-4.5012,8.9043-4.5012,12.05,12.465-.68,12.465-12.742S27.2864,14.4017,27.2864,17.6278Z"></path>
              </svg>
            </a>
          </div>

          <div className="flex items-baseline gap-2.5 text-dark-on-surface-variant">
            <span className="font-headline italic text-title-md text-dark-on-surface">SP.</span>
            <span className="font-label text-label-sm">End of notebook.</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default SectionFooter;
