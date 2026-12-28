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
              start: 'top 90%',
              end: 'bottom 100%',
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
                end: 'bottom 95%',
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
    <footer id="footer" ref={footerRef} className="reveal-section footer-section bg-dark-surface text-dark-on-surface">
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
        className="wash-parallax footer-wash-olive lg:hidden md:landscape:hidden absolute -left-8 -top-6 object-contain opacity-30 pointer-events-none select-none"
      />
      <img
        src={getThemeAsset('darkTerracottaCloud', theme)}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        className="wash-parallax footer-wash-terracotta lg:hidden md:landscape:hidden absolute right-0 bottom-4 object-contain opacity-35 pointer-events-none select-none"
      />
      {/* Supplied dark botanical composition: anchored directly at the bottom-left corner */}
      <img ref={botanicalRef} src={getThemeAsset('footerBotanicalDark', theme)} alt="" aria-hidden="true" decoding="async" className="footer-botanical-art hidden md:block absolute object-contain opacity-0 motion-reduce:opacity-45 pointer-events-none select-none" />

      <div ref={contentRef} className="footer-content">
        <div className="footer-main">
          <h2 data-design-text-token="display-lg" className="footer-h2 font-display italic text-dark-on-surface">
            Let’s <span className="text-dark-secondary">connect.</span>
          </h2>

          <div className="footer-cols">
            <div className="footer-col">
              <h4 className="footer-col-label font-label font-bold uppercase tracking-[0.26em] text-dark-on-surface-variant">Contact</h4>
              <ul className="space-y-1.5 flex flex-col items-center md:items-start max-md:landscape:items-start">
                <li>
                  <a href={`mailto:${FOOTER_CONTENT.email}`} className="footer-email font-headline text-dark-on-surface hover:text-dark-secondary transition-colors duration-300">
                    {FOOTER_CONTENT.email}
                  </a>
                </li>
              </ul>
            </div>

            <div className="footer-col">
              <h4 className="footer-col-label font-label font-bold uppercase tracking-[0.26em] text-dark-on-surface-variant">Elsewhere</h4>
              <ul className="footer-elsewhere-list">
                {[
                  ['GitHub', FOOTER_CONTENT.github],
                  ['LinkedIn', FOOTER_CONTENT.linkedin],
                  ['Medium', FOOTER_CONTENT.medium],
                  ['SoloLearn', FOOTER_CONTENT.sololearn],
                ].map(([label, href]) => (
                  <li key={label}>
                    <a href={href} target="_blank" rel="noopener noreferrer" className="footer-link font-headline text-dark-on-surface hover:text-dark-secondary transition-colors duration-300 whitespace-nowrap">
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="footer-cta-wrap">
              <a href={`mailto:${FOOTER_CONTENT.email}`} className="footer-cta-btn inline-flex items-center gap-2 rounded-full bg-dark-primary text-dark-on-primary font-label font-bold uppercase tracking-widest transition-all duration-300 hover:bg-[var(--champagne)] hover:scale-105 whitespace-nowrap">
                <span>Contact Me</span>
                <span className="material-symbols-outlined text-body-sm" aria-hidden="true">arrow_outward</span>
              </a>
            </div>
          </div>
        </div>

        <div className="footer-bottom text-dark-on-surface-variant font-label text-xs uppercase tracking-[0.14em] sm:tracking-[0.22em] lg:tracking-[0.3em]" style={{ borderTopColor: 'var(--sep-footer)' }}>
          <div className="flex items-center gap-2 shrink-0">
            <img src="/favicon-white.svg" alt="SP" className="w-4 h-4 sm:w-5 sm:h-5 object-contain shrink-0" loading="lazy" decoding="async" />
            <span className="whitespace-nowrap">{FOOTER_CONTENT.location}</span>
          </div>
          <button
            type="button"
            onClick={() => document.getElementById('portfolio-scroll-container')?.scrollTo({ top: 0, behavior: 'smooth' })}
            className="whitespace-nowrap font-label text-xs uppercase tracking-[0.16em] sm:tracking-[0.22em] text-dark-on-surface-variant hover:text-dark-secondary transition-colors duration-300 cursor-pointer"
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
