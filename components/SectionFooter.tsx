import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { FOOTER_CONTENT } from '../src/data/portfolioContent';

const SectionFooter: React.FC = () => {
  const footerRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const arcPathRef = useRef<SVGPathElement>(null);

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

        if (arcPathRef.current) {
          gsap.set(arcPathRef.current, { strokeDasharray: 1, strokeDashoffset: 1 });
          gsap.to(arcPathRef.current, {
            strokeDashoffset: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: footerRef.current,
              start: 'top 90%',
              end: 'bottom 85%',
              scrub: 0.4,
              invalidateOnRefresh: true,
            },
          });
        }

        const footerWashes = footerRef.current?.querySelectorAll('.wash-parallax') || [];
        footerWashes.forEach((wash) => {
          const targetOpacity = parseFloat(window.getComputedStyle(wash).opacity) || 0.35;
          gsap.fromTo(
            wash,
            { opacity: 0, scale: 0.94 },
            {
              opacity: targetOpacity,
              scale: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: footerRef.current,
                start: 'top 95%',
                end: 'bottom bottom',
                scrub: 0.4,
                invalidateOnRefresh: true,
              },
            }
          );
        });
      }
    }, footerRef);

    return () => ctx.revert();
  }, []);

  return (
<footer id="footer" ref={footerRef} className="reveal-section min-h-screen max-md:landscape:h-auto w-full flex flex-col relative overflow-hidden bg-dark-surface text-dark-on-surface px-6 sm:px-8 md:px-12 lg:px-24 xl:px-32 py-12 md:py-24 max-md:landscape:py-12">
      {/* Supplied dark charcoal paper texture */}
      <div className="absolute inset-0 pointer-events-none select-none opacity-35" style={{ backgroundImage: "url('/assets/textures/charcoal-paper-grain.png')", backgroundSize: "512px 512px", backgroundRepeat: "repeat" }} aria-hidden="true"></div>
      {/* Traced sweeping arc from right corner curving toward the center */}
      <svg
        viewBox="0 0 1000 1000"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
        className="absolute right-0 bottom-0 w-[62%] md:w-[52%] h-[58%] md:h-[65%] -scale-x-100 pointer-events-none select-none z-[1] opacity-40"
      >
        <path
          ref={arcPathRef}
          pathLength={1}
          d="M0.0,980.9 L25.0,910.8 L50.0,838.2 L75.0,778.2 L100.0,727.2 L125.0,682.2 L150.0,641.0 L175.0,601.2 L200.0,566.0 L225.0,532.7 L250.0,500.3 L275.0,472.4 L300.0,447.1 L325.0,423.3 L350.0,400.2 L375.0,378.9 L400.0,358.7 L425.0,339.1 L450.0,320.8 L475.0,301.7 L500.0,283.4 L525.0,266.0 L550.0,249.6 L575.0,233.8 L600.0,217.9 L625.0,202.7 L650.0,188.5 L675.0,174.8 L700.0,161.8 L725.0,148.7 L750.0,136.1 L775.0,124.1 L800.0,112.9 L825.0,102.3 L850.0,91.4 L875.0,81.6 L900.0,72.3 L925.0,62.5 L950.0,52.4 L975.0,43.1"
          stroke="#A8A49B"
          strokeWidth="1.2"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {/* Mobile/tablet muted olive wash at top-left when dark botanical is hidden */}
      <img src="/assets/washes/muted-olive-wash.png" alt="" aria-hidden="true" className="wash-parallax md:hidden absolute -left-10 -top-8 w-56 h-auto object-contain opacity-30 pointer-events-none select-none" />
      {/* Supplied dark botanical composition on left */}
      <img src="/assets/illustrations/footer-botanical-dark.png" alt="" aria-hidden="true" data-parallax-y="16" className="doodle-parallax hidden md:block absolute -left-16 -bottom-16 w-[380px] lg:w-[440px] h-auto object-contain opacity-35 pointer-events-none select-none" />
      {/* Supplied tall leafy branch on right (footer only) */}
      <img src="/assets/illustrations/footer-tall-leaf.png" alt="" aria-hidden="true" className="hidden md:block absolute right-8 lg:right-16 bottom-36 lg:bottom-44 w-20 lg:w-24 h-auto object-contain opacity-75 pointer-events-none select-none" />
      {/* Supplied warm terracotta dark pigment cloud on right — sits above bottom bar line */}
      <img src="/assets/washes/dark-terracotta-cloud.png" alt="" aria-hidden="true" className="wash-parallax absolute right-4 md:right-8 bottom-2 md:bottom-4 w-80 h-auto object-contain opacity-35 pointer-events-none select-none" />

      <div ref={contentRef} className="max-w-7xl mx-auto w-full flex-1 flex flex-col justify-between relative z-10 gap-12">
        <div className="flex-1 flex flex-col justify-center items-center md:items-start text-center md:text-left">
          <h2 data-design-text-token="display-lg" className="font-display text-5xl sm:text-7xl md:text-8xl lg:text-9xl italic leading-tight mb-8 md:mb-12 text-dark-on-surface">
            Let’s <span className="text-[#D99B82]">connect.</span>
          </h2>

          <div className="flex flex-col md:flex-row gap-8 md:gap-12 lg:gap-20 xl:gap-32 w-full justify-between items-center md:items-start text-center md:text-left">
            <div className="space-y-3 md:space-y-5 flex flex-col items-center md:items-start">
              <h4 className="font-label text-xs sm:text-sm font-bold uppercase tracking-[0.3em] text-dark-on-surface-variant">
                Contact
              </h4>
              <ul className="space-y-2 flex flex-col items-center md:items-start">
                <li>
                  <a
                    href={`mailto:${FOOTER_CONTENT.email}`}
                    className="font-headline text-xl sm:text-2xl md:text-3xl text-dark-on-surface hover:text-[#D99B82] transition-colors duration-300 whitespace-nowrap"
                  >
                    {FOOTER_CONTENT.email}
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-3 md:space-y-5 flex flex-col items-center md:items-start">
              <h4 className="font-label text-xs sm:text-sm font-bold uppercase tracking-[0.3em] text-dark-on-surface-variant">
                Elsewhere
              </h4>
              <ul className="space-y-2 flex flex-col items-center md:items-start">
                <li>
                  <a
                    href={FOOTER_CONTENT.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-headline text-lg sm:text-xl md:text-2xl lg:text-3xl text-dark-on-surface hover:text-[#D99B82] transition-colors duration-300"
                  >
                    GitHub
                  </a>
                </li>
                <li>
                  <a
                    href={FOOTER_CONTENT.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-headline text-lg sm:text-xl md:text-2xl lg:text-3xl text-dark-on-surface hover:text-[#D99B82] transition-colors duration-300"
                  >
                    LinkedIn
                  </a>
                </li>
                <li>
                  <a
                    href={FOOTER_CONTENT.medium}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-headline text-lg sm:text-xl md:text-2xl lg:text-3xl text-dark-on-surface hover:text-[#D99B82] transition-colors duration-300"
                  >
                    Medium
                  </a>
                </li>
                <li>
                  <a
                    href={FOOTER_CONTENT.sololearn}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-headline text-lg sm:text-xl md:text-2xl lg:text-3xl text-dark-on-surface hover:text-[#D99B82] transition-colors duration-300"
                  >
                    SoloLearn
                  </a>
                </li>
              </ul>
            </div>

            <div className="md:ml-auto flex items-center justify-center md:justify-end pt-4 md:pt-0 md:self-center">
              <a
                href={`mailto:${FOOTER_CONTENT.email}`}
                className="inline-flex items-center gap-2 px-6 md:px-8 lg:px-10 py-3.5 md:py-4 lg:py-5 rounded-full bg-dark-primary text-dark-on-primary font-label text-xs sm:text-sm font-bold uppercase tracking-widest transition-all duration-300 hover:bg-[#EFE6D8] hover:scale-105 whitespace-nowrap"
              >
                <span>Contact Me</span>
                <span className="material-symbols-outlined text-body-sm" aria-hidden="true">arrow_outward</span>
              </a>
            </div>
          </div>
        </div>

        <div className="relative z-20 border-t border-dark-outline-variant pt-6 md:pt-10 flex flex-row justify-center md:justify-between items-center gap-4 text-dark-on-surface-variant font-label text-xs uppercase tracking-[0.2em] sm:tracking-[0.35em]">
          <div className="flex items-center gap-2.5">
            <img src="/favicon-white.svg" alt="SP" className="w-5 h-5 object-contain shrink-0" />
            <span className="whitespace-nowrap">{FOOTER_CONTENT.location}</span>
          </div>

          <span className="whitespace-nowrap hidden md:inline-block">{FOOTER_CONTENT.signOff}</span>
        </div>
      </div>
    </footer>
  );
};

export default SectionFooter;
