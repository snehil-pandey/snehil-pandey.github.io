import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { FOOTER_CONTENT } from '../src/data/portfolioContent';
import FooterVine from './FooterVine';
import { useTheme } from '../src/hooks/useTheme';
import { getThemeAsset } from '../src/data/themeAssets';

const SectionFooter: React.FC = () => {
  const { theme } = useTheme();
  const footerRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const botanicalRef = useRef<HTMLImageElement>(null);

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

        const footerWashes = footerRef.current?.querySelectorAll('.wash-parallax') || [];
        footerWashes.forEach((wash) => {
          const targetOpacity = parseFloat(window.getComputedStyle(wash).opacity) || 0.35;
          gsap.fromTo(
            wash,
            { opacity: 0, scale: 0.8 },
            {
              opacity: targetOpacity,
              scale: 1,
              ease: 'power1.out',
              scrollTrigger: {
                trigger: footerRef.current,
                start: 'top 95%',
                end: 'bottom 80%',
                scrub: 1.1,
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
    <footer id="footer" ref={footerRef} className="reveal-section h-screen h-[100dvh] min-h-0 max-h-screen max-h-[100dvh] w-full flex flex-col relative overflow-hidden bg-dark-surface text-dark-on-surface px-5 sm:px-8 md:px-12 lg:px-24 xl:px-32 py-8 sm:py-12 md:py-24 max-md:landscape:py-12 [@media(max-height:767px)_and_(min-width:768px)_and_(orientation:landscape)]:!py-8">
      {/* Supplied dark charcoal paper texture */}
      <div className="footer-grain absolute inset-0 pointer-events-none select-none opacity-35" style={{ backgroundImage: `url('${getThemeAsset('charcoalPaperGrain', theme)}')`, backgroundSize: "512px 512px", backgroundRepeat: "repeat" }} aria-hidden="true"></div>
      {/* Scroll-drawn vine growing upward from bottom root across bottom-right to top (hidden on hamburger viewports) */}
      <FooterVine footerRef={footerRef} imageRef={botanicalRef} theme={theme} />
      {/* Watercolor washes visible ONLY on hamburger viewports (where the vine is hidden) */}
      <img
        src={getThemeAsset('mutedOliveWash', theme)}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        className="wash-parallax lg:hidden md:landscape:hidden absolute -left-10 -top-8 w-56 h-auto object-contain opacity-30 pointer-events-none select-none"
      />
      <img
        src={getThemeAsset('darkTerracottaCloud', theme)}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        className="wash-parallax lg:hidden md:landscape:hidden absolute right-0 bottom-6 w-72 h-auto object-contain opacity-35 pointer-events-none select-none"
      />
      {/* Supplied dark botanical composition: anchored directly at the bottom-left corner (no watercolor washes on non-hamburger viewports) */}
      <img ref={botanicalRef} src={getThemeAsset('footerBotanicalDark', theme)} alt="" aria-hidden="true" decoding="async" className="hidden md:block absolute -left-8 -bottom-6 w-[310px] h-auto object-contain opacity-0 motion-reduce:opacity-45 pointer-events-none select-none" />

      <div ref={contentRef} className="max-w-7xl mx-auto w-full flex-1 flex flex-col justify-between relative z-10 gap-8 sm:gap-12">
        <div className="flex-1 flex flex-col justify-center items-center md:items-start text-center md:text-left">
          <h2 data-design-text-token="display-lg" className="font-display text-5xl sm:text-7xl md:text-8xl lg:text-9xl italic leading-tight mb-5 sm:mb-8 md:mb-12 text-dark-on-surface">
            Let’s <span className="text-dark-secondary">connect.</span>
          </h2>

          <div className="flex flex-col md:flex-row gap-6 sm:gap-8 md:gap-12 lg:gap-20 xl:gap-32 w-full justify-between items-center md:items-start text-center md:text-left">
            <div className="space-y-2 sm:space-y-3 md:space-y-5 flex flex-col items-center md:items-start">
              <h4 className="font-label text-xs sm:text-sm font-bold uppercase tracking-[0.3em] text-dark-on-surface-variant">Contact</h4>
              <ul className="space-y-2 flex flex-col items-center md:items-start">
                <li>
                  <a href={`mailto:${FOOTER_CONTENT.email}`} className="font-headline text-lg sm:text-2xl md:text-3xl text-dark-on-surface hover:text-dark-secondary transition-colors duration-300 break-all sm:whitespace-nowrap">
                    {FOOTER_CONTENT.email}
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-2 sm:space-y-3 md:space-y-5 flex flex-col items-center md:items-start">
              <h4 className="font-label text-xs sm:text-sm font-bold uppercase tracking-[0.3em] text-dark-on-surface-variant">Elsewhere</h4>
              <ul className="space-y-1.5 sm:space-y-2 flex flex-col items-center md:items-start">
                {[
                  ['GitHub', FOOTER_CONTENT.github],
                  ['LinkedIn', FOOTER_CONTENT.linkedin],
                  ['Medium', FOOTER_CONTENT.medium],
                  ['SoloLearn', FOOTER_CONTENT.sololearn],
                ].map(([label, href]) => (
                  <li key={label}>
                    <a href={href} target="_blank" rel="noopener noreferrer" className="font-headline text-lg sm:text-xl md:text-2xl lg:text-3xl text-dark-on-surface hover:text-dark-secondary transition-colors duration-300">
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:ml-auto flex items-center justify-center md:justify-end pt-4 md:pt-0 md:self-center">
              <a href={`mailto:${FOOTER_CONTENT.email}`} className="inline-flex items-center gap-2 px-6 md:px-8 lg:px-10 py-3.5 md:py-4 lg:py-5 rounded-full bg-dark-primary text-dark-on-primary font-label text-xs sm:text-sm font-bold uppercase tracking-widest transition-all duration-300 hover:bg-[var(--champagne)] hover:scale-105 whitespace-nowrap">
                <span>Contact Me</span>
                <span className="material-symbols-outlined text-body-sm" aria-hidden="true">arrow_outward</span>
              </a>
            </div>
          </div>
        </div>

        <div className="relative z-20 border-t pt-6 md:pt-10 pb-6 md:pb-8 md:pl-28 lg:pl-32 md:pr-28 lg:pr-36 flex flex-row justify-between items-center gap-3 text-dark-on-surface-variant font-label text-xs uppercase tracking-[0.15em] sm:tracking-[0.25em] lg:tracking-[0.3em]" style={{ borderTopColor: 'var(--sep-footer)' }}>
          <div className="flex items-center gap-2.5 shrink-0">
            <img src="/favicon-white.svg" alt="SP" className="w-5 h-5 object-contain shrink-0" />
            <span className="whitespace-nowrap">{FOOTER_CONTENT.location}</span>
          </div>
          <button
            type="button"
            onClick={() => document.getElementById('portfolio-scroll-container')?.scrollTo({ top: 0, behavior: 'smooth' })}
            className="whitespace-nowrap font-label text-xs uppercase tracking-[0.2em] sm:tracking-[0.25em] text-dark-on-surface-variant hover:text-dark-secondary transition-colors duration-300 cursor-pointer"
          >
            Back to Top
          </button>
          <span className="whitespace-nowrap hidden md:inline-block shrink-0">{FOOTER_CONTENT.signOff}</span>
        </div>
      </div>
    </footer>
  );
};

export default SectionFooter;
