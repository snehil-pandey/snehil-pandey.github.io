
import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { DOODLES } from '../constants';

const FooterLink = ({ href, children }: { href: string; children: string }) => (
  <li>
    <a 
      href={href} 
      className="serif text-lg sm:text-xl md:text-2xl lg:text-3xl group relative inline-grid grid-cols-1 grid-rows-1 transition-all"
    >
      {/* Phantom text to preserve width when italicized */}
      <span className="invisible italic col-start-1 row-start-1 select-none pointer-events-none whitespace-nowrap" aria-hidden="true">
        {children}
      </span>
      {/* Visible text that animates */}
      <span className="col-start-1 row-start-1 transition-all duration-300 group-hover:italic whitespace-nowrap">
        {children}
      </span>
    </a>
  </li>
);

const SectionFooter: React.FC = () => {
  const footerRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(contentRef.current, 
        { 
          opacity: 0, 
          y: 60 
        },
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
          }
        }
      );
    }, footerRef);

    return () => ctx.revert();
  }, []);

  return (
    <footer id="footer" ref={footerRef} className="min-h-screen max-md:landscape:h-auto bg-[#111111] text-white flex flex-col px-6 sm:px-8 md:px-12 lg:px-24 xl:px-32 py-12 md:py-24 max-md:landscape:py-12 relative overflow-hidden w-full">
      <div ref={contentRef} className="max-w-7xl mx-auto w-full flex-1 flex flex-col relative z-10">
        {/* Main Content Area - Centered vertically in the available space on mobile */}
        <div className="flex-1 flex flex-col justify-center items-center md:items-start max-md:landscape:items-center text-center md:text-left max-md:landscape:text-center">
          <h2 className="serif text-5xl sm:text-7xl md:text-8xl lg:text-9xl italic mb-8 md:mb-12 opacity-80 leading-tight max-md:landscape:text-5xl">Let’s connect.</h2>
          
          <div className="flex flex-col md:flex-row max-md:landscape:flex-row gap-8 md:gap-8 lg:gap-16 xl:gap-32 max-md:landscape:gap-12 w-full justify-between items-center md:items-start max-md:landscape:items-center text-center md:text-left max-md:landscape:text-center">
            <div className="space-y-3 md:space-y-6 flex flex-col items-center md:items-start">
              <h4 className="text-xs sm:text-sm font-bold uppercase tracking-[0.3em] text-zinc-500">Contact</h4>
              <ul className="space-y-2 flex flex-col items-center md:items-start">
                <FooterLink href="mailto:panfam.snehil@gmail.com">panfam.snehil@gmail.com</FooterLink>
              </ul>
            </div>
 
            <div className="space-y-3 md:space-y-6 flex flex-col items-center md:items-start">
              <h4 className="text-xs sm:text-sm font-bold uppercase tracking-[0.3em] text-zinc-500">Elsewhere</h4>
              <ul className="space-y-2 flex flex-col items-center md:items-start">
                <FooterLink href="https://github.com">GitHub</FooterLink>
                <FooterLink href="https://linkedin.com">LinkedIn</FooterLink>
                <FooterLink href="https://medium.com">Medium</FooterLink>
              </ul>
            </div>
 
            <div className="md:ml-auto flex items-center justify-center md:justify-end max-md:landscape:justify-center pt-4 md:pt-0">
              <button className="bg-white text-black px-6 md:px-8 lg:px-12 py-3.5 md:py-5 lg:py-6 rounded-full font-bold uppercase tracking-widest text-xs sm:text-sm hover:scale-105 transition-transform duration-500 whitespace-nowrap">
                Contact Me
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Bar - Centered on mobile, spread on desktop */}
        <div className="mt-8 md:mt-32 w-full pt-5 md:pt-12 border-t border-zinc-800 flex flex-row justify-center md:justify-between items-center gap-2 text-zinc-600 text-[10px] sm:text-xs uppercase tracking-[0.15em] sm:tracking-[0.5em] font-bold">
          <div className="flex items-center justify-center gap-2.5">
            <DOODLES.LogoWhite className="w-5 h-5 text-zinc-400 opacity-80" />
            <span className="whitespace-nowrap">Karnataka - 2026</span>
          </div>
          <span className="whitespace-nowrap hidden md:inline-block">End of notebook.</span>
        </div>
      </div>

      {/* Final Corner Flourish */}
      <DOODLES.Scribble className="absolute bottom-[-50px] right-[-50px] w-64 md:w-96 text-zinc-800 opacity-30 rotate-45 pointer-events-none z-0" />
    </footer>
  );
};

export default SectionFooter;
