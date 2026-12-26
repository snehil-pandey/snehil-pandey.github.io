import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { FOOTER_CONTENT } from '../src/data/portfolioContent';

const SectionFooter: React.FC = () => {
  const footerRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const arcPathRef = useRef<SVGPathElement>(null);
  const branchSvgRef = useRef<SVGSVGElement>(null);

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

        if (arcPathRef.current && branchSvgRef.current) {
          const leaves = branchSvgRef.current.querySelectorAll('.footer-branch-leaf');
          gsap.set(arcPathRef.current, { strokeDasharray: 1, strokeDashoffset: 1 });
          if (leaves.length > 0) {
            gsap.set(leaves, { scale: 0, opacity: 0, transformOrigin: 'center center' });
          }

          const branchTl = gsap.timeline({
            scrollTrigger: {
              trigger: footerRef.current,
              start: 'top 90%',
              end: 'bottom 85%',
              scrub: 0.6,
              invalidateOnRefresh: true,
            },
          });

          branchTl.to(arcPathRef.current, {
            strokeDashoffset: 0,
            duration: 1,
            ease: 'none',
          });

          if (leaves.length > 0) {
            branchTl.to(
              leaves,
              {
                scale: 1,
                opacity: 0.8,
                duration: 0.28,
                stagger: 0.1,
                ease: 'back.out(1.2)',
              },
              0.12
            );
          }

          // Gentle ambient breeze sway anchored at the top-right corner
          gsap.to(branchSvgRef.current, {
            rotation: -0.9,
            transformOrigin: '100% 0%',
            duration: 4.8,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
          });
        }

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
<footer id="footer" ref={footerRef} className="reveal-section min-h-screen max-md:landscape:h-auto w-full flex flex-col relative overflow-hidden bg-dark-surface text-dark-on-surface px-6 sm:px-8 md:px-12 lg:px-24 xl:px-32 py-12 md:py-24 max-md:landscape:py-12">
      {/* Supplied dark charcoal paper texture */}
      <div className="absolute inset-0 pointer-events-none select-none opacity-35" style={{ backgroundImage: "url('/assets/textures/charcoal-paper-grain.png')", backgroundSize: "512px 512px", backgroundRepeat: "repeat" }} aria-hidden="true"></div>
      {/* Growing botanical branch sweeping outward from top-right corner to bottom edge */}
      <svg
        ref={branchSvgRef}
        viewBox="0 0 1000 1000"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
        className="absolute right-0 top-0 w-[62%] md:w-[52%] h-full pointer-events-none select-none z-[1] opacity-45"
      >
        <path
          ref={arcPathRef}
          pathLength={1}
          d="M1000,0 Q260,120 0,1000"
          stroke="#A8A49B"
          strokeWidth="1.4"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
        {/* Delicate sprouting leaves unfurling sequentially along Q(1000,0 -> 260,120 -> 0,1000) */}
        <g className="footer-branch-leaf" transform="translate(860 40) rotate(-32)">
          <path d="M0,0 C18,-26 48,-24 62,-4 C46,16 18,16 0,0 Z" fill="#8FA3B5" fillOpacity="0.32" stroke="#A8A49B" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <path d="M4,0 L56,-3" stroke="#A8A49B" strokeWidth="0.8" vectorEffect="non-scaling-stroke" />
        </g>
        <g className="footer-branch-leaf" transform="translate(720 82) rotate(138)">
          <path d="M0,0 C18,-24 46,-22 58,-3 C44,14 16,14 0,0 Z" fill="#D99B82" fillOpacity="0.22" stroke="#A8A49B" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <path d="M4,0 L52,-2" stroke="#A8A49B" strokeWidth="0.8" vectorEffect="non-scaling-stroke" />
        </g>
        <g className="footer-branch-leaf" transform="translate(595 138) rotate(-48)">
          <path d="M0,0 C20,-28 52,-26 68,-4 C50,18 20,18 0,0 Z" fill="#8FA3B5" fillOpacity="0.3" stroke="#A8A49B" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <path d="M4,0 L62,-3" stroke="#A8A49B" strokeWidth="0.8" vectorEffect="non-scaling-stroke" />
        </g>
        <g className="footer-branch-leaf" transform="translate(472 220) rotate(120)">
          <path d="M0,0 C18,-24 46,-22 60,-3 C44,14 16,14 0,0 Z" fill="#8FA3B5" fillOpacity="0.26" stroke="#A8A49B" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <path d="M4,0 L54,-2" stroke="#A8A49B" strokeWidth="0.8" vectorEffect="non-scaling-stroke" />
        </g>
        <g className="footer-branch-leaf" transform="translate(362 325) rotate(-62)">
          <path d="M0,0 C20,-28 54,-24 68,-4 C50,18 20,16 0,0 Z" fill="#D99B82" fillOpacity="0.22" stroke="#A8A49B" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <path d="M4,0 L62,-3" stroke="#A8A49B" strokeWidth="0.8" vectorEffect="non-scaling-stroke" />
        </g>
        <g className="footer-branch-leaf" transform="translate(260 458) rotate(112)">
          <path d="M0,0 C18,-24 48,-22 60,-4 C44,16 18,14 0,0 Z" fill="#8FA3B5" fillOpacity="0.28" stroke="#A8A49B" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <path d="M4,0 L54,-3" stroke="#A8A49B" strokeWidth="0.8" vectorEffect="non-scaling-stroke" />
        </g>
        <g className="footer-branch-leaf" transform="translate(170 618) rotate(-72)">
          <path d="M0,0 C18,-24 48,-22 62,-4 C44,16 18,14 0,0 Z" fill="#8FA3B5" fillOpacity="0.25" stroke="#A8A49B" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <path d="M4,0 L56,-3" stroke="#A8A49B" strokeWidth="0.8" vectorEffect="non-scaling-stroke" />
        </g>
        <g className="footer-branch-leaf" transform="translate(90 792) rotate(102)">
          <path d="M0,0 C16,-20 40,-18 52,-3 C38,12 14,12 0,0 Z" fill="#D99B82" fillOpacity="0.2" stroke="#A8A49B" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <path d="M3,0 L46,-2" stroke="#A8A49B" strokeWidth="0.8" vectorEffect="non-scaling-stroke" />
        </g>
      </svg>
      {/* Mobile/tablet muted olive wash at top-left when dark botanical is hidden */}
      <img src="/assets/washes/muted-olive-wash.png" alt="" aria-hidden="true" loading="lazy" decoding="async" className="wash-parallax md:hidden absolute -left-10 -top-8 w-56 h-auto object-contain opacity-30 pointer-events-none select-none" />
      {/* Supplied dark botanical composition on left */}
      <img src="/assets/illustrations/footer-botanical-dark.png" alt="" aria-hidden="true" loading="lazy" decoding="async" data-parallax-y="16" className="doodle-parallax hidden md:block absolute -left-16 -bottom-16 w-[380px] lg:w-[440px] h-auto object-contain opacity-35 pointer-events-none select-none" />
      {/* Supplied warm terracotta dark pigment cloud on right — sits above bottom bar line */}
      <img src="/assets/washes/dark-terracotta-cloud.png" alt="" aria-hidden="true" loading="lazy" decoding="async" className="wash-parallax absolute right-4 md:right-8 bottom-2 md:bottom-4 w-80 h-auto object-contain opacity-35 pointer-events-none select-none" />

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
