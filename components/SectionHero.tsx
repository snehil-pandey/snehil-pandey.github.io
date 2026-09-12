import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { DOODLES } from '../constants';

interface SectionHeroProps {
  startAnimation?: boolean;
  onHeroAnimationComplete?: () => void;
}

const SectionHero: React.FC<SectionHeroProps> = ({ startAnimation = false, onHeroAnimationComplete }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const mobileTextRef = useRef<HTMLDivElement>(null);
  const mobileTextContentRef = useRef<HTMLDivElement>(null);
  const desktopTextRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!startAnimation) return;

    const introDelay = 0.6;

    const triggerSmoothScrollNudge = () => {
      const originalScrollBehavior = document.documentElement.style.scrollBehavior;
      document.documentElement.style.scrollBehavior = 'auto';

      const scrollState = { y: window.scrollY };
      const startY = scrollState.y;
      const targetY = startY + 60;

      const scrollTl = gsap.timeline({
        delay: 0.0,
        onComplete: () => {
          document.documentElement.style.scrollBehavior = originalScrollBehavior;
        }
      });

      scrollTl
        .to(scrollState, {
          y: targetY,
          duration: 0.4,
          ease: 'sine.inOut',
          onUpdate: () => window.scrollTo(0, scrollState.y)
        })
        .to(scrollState, {
          y: startY,
          duration: 0.3,
          ease: 'sine.inOut',
          onUpdate: () => window.scrollTo(0, scrollState.y)
        });
    };

    const ctx = gsap.context(() => {
      gsap.fromTo(contentRef.current, 
        { opacity: 1 },
        {
          opacity: 0.3,
          ease: 'power1.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
            invalidateOnRefresh: true,
          },
        }
      );

      const mm = gsap.matchMedia();

      mm.add("(orientation: portrait)", () => {
        gsap.set(imageRef.current, { opacity: 1, scale: 1, x: 0 });
        gsap.set(mobileTextRef.current, { opacity: 0 });
        gsap.set(mobileTextContentRef.current, { x: -40, opacity: 0 });

        const tl = gsap.timeline({ 
          delay: introDelay,
          onComplete: () => {
            if (onHeroAnimationComplete) onHeroAnimationComplete();
            triggerSmoothScrollNudge();
          }
        });

        tl.to(mobileTextRef.current, {
          opacity: 1, duration: 0.8, ease: 'none'
        })
        .to(mobileTextContentRef.current, {
          x: 0, opacity: 1, duration: 1, ease: 'power3.out'
        }, "-=0.6");
      });

      mm.add("(orientation: landscape)", () => {
        const getCenterOffset = () => {
          if (!imageRef.current || !sectionRef.current) return 0;
          gsap.set(imageRef.current, { x: 0 });
          const imageRect = imageRef.current.getBoundingClientRect();
          const sectionRect = sectionRef.current.getBoundingClientRect();
          const imageCenter = imageRect.left + imageRect.width / 2;
          const sectionCenter = sectionRect.left + sectionRect.width / 2;
          return sectionCenter - imageCenter;
        };

        const centerOffset = getCenterOffset();

        gsap.set(desktopTextRef.current, { 
          opacity: 0, 
          x: 40,
          scale: 0.95,
          zIndex: 10
        });
        gsap.set(imageRef.current, { 
          opacity: 1, 
          scale: 1, 
          x: centerOffset, 
          zIndex: 20
        });

        const tl = gsap.timeline({ 
          delay: introDelay,
          onComplete: () => {
            if (onHeroAnimationComplete) onHeroAnimationComplete();
            triggerSmoothScrollNudge();
          }
        });

        tl.to(imageRef.current, {
          x: 0,
          duration: 1.2,
          ease: 'power4.inOut'
        })
        .to(desktopTextRef.current, {
          opacity: 1,
          x: 0,
          scale: 1,
          duration: 1.2,
          ease: 'power4.inOut'
        }, "<");
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [startAnimation, onHeroAnimationComplete]);

  return (
    <section id="hero" ref={sectionRef} className="h-screen w-full overflow-hidden relative flex flex-col items-center justify-center pt-12 pb-4">
      <div ref={contentRef} className="max-w-6xl mx-auto w-full flex flex-col landscape:flex-row portrait:items-center landscape:items-center landscape:justify-center items-center px-6 sm:px-8 md:px-12 lg:px-16 xl:px-20 relative z-10 py-4 landscape:py-0 landscape:gap-0">
        
        {/* Image Section */}
        <div className="w-full landscape:w-auto flex justify-center landscape:justify-end relative portrait:w-full shrink-0">
          <div className="relative w-full portrait:max-w-[440px] sm:portrait:max-w-[500px] md:portrait:max-w-[540px] md:landscape:w-[290px] lg:landscape:w-[330px] xl:landscape:w-[370px] max-md:landscape:h-[calc(100vh-100px)] aspect-[4/5] flex items-stretch mx-auto landscape:mx-0">
            <img 
              ref={imageRef}
              src="/snehil-hero-md.jpg"
              srcSet="/snehil-hero-sm.jpg 600w, /snehil-hero-md.jpg 900w, /snehil-hero-lg.jpg 1200w"
              sizes="(max-width: 640px) 600px, (max-width: 1024px) 900px, 1200px"
              alt="Snehil Pandey"
              className="w-full h-full max-md:landscape:w-auto max-md:landscape:h-full object-cover object-center shadow-xl rounded-sm grayscale-[0.75] contrast-[1.06] brightness-[1.02]"
            />
            
            {/* Portrait Text Overlay (Unchanged) */}
            <div ref={mobileTextRef} className="portrait:flex landscape:hidden absolute inset-x-0 bottom-0 max-h-[50%] h-auto z-20 flex-col justify-end text-left pointer-events-none">
              <div className="absolute inset-x-0 bottom-0 h-full bg-gradient-to-t from-black/90 via-black/60 to-transparent -z-10 rounded-b-sm" />
              <div ref={mobileTextContentRef} className="px-5 sm:px-8 md:px-10 pb-5 sm:pb-6 md:pb-8 flex flex-col justify-end pointer-events-auto">
                <h1 className="text-4xl sm:text-6xl md:text-7xl serif mb-1.5 sm:mb-2 leading-[0.85] tracking-tighter text-white">
                  Snehil Pandey
                </h1>
                <p className="text-[10px] sm:text-xs md:text-sm uppercase tracking-[0.3em] text-zinc-200 mb-2 sm:mb-3 font-bold">
                  Software Developer & Designer
                </p>
                <div className="serif text-xs sm:text-base md:text-lg italic text-zinc-200 leading-tight max-w-[95%] border-l border-white/30 pl-3">
                  "I like understanding problems deeply and building software that works in the real world."
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Landscape Text Section */}
        <div 
          ref={desktopTextRef} 
          className="portrait:hidden landscape:flex flex-col justify-center text-left relative z-20 
            aspect-[4/5] landscape:pl-6 sm:landscape:pl-8 lg:landscape:pl-12"
        >
          {/* Mobile Landscape Text Section */}
          <div className="flex max-md:landscape:flex md:landscape:hidden flex-col justify-center gap-3 sm:gap-4 text-zinc-900 w-full max-md:landscape:flex-1">
            <div className="flex items-start justify-between w-full">
              <h1 className="text-4xl sm:text-5xl serif leading-[0.92] tracking-tight">
                Snehil <br /> Pandey
              </h1>
            </div>
            <p className="text-xs uppercase tracking-[0.25em] text-zinc-400 font-bold">
              Software Developer & Designer
            </p>
            <div className="serif text-xs sm:text-base italic text-zinc-800 leading-snug">
              "I like understanding problems deeply and building software that works in the real world."
            </div>
          </div>

          {/* Tablet & Desktop Landscape Text Section */}
          <div className="hidden max-md:landscape:hidden md:landscape:flex flex-col justify-center gap-4 lg:gap-6 text-zinc-900 
            md:landscape:w-[290px] lg:landscape:w-[330px] xl:landscape:w-[370px]">
            <div className="flex items-start justify-between w-full">
              <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl xl:text-9xl serif leading-[0.92] tracking-tight">
                Snehil <br /> Pandey
              </h1>
              <DOODLES.SparkleStar className="w-8 h-8 md:w-10 md:h-10 text-zinc-300 mt-2 shrink-0 hidden lg:block" />
            </div>
            <p className="text-xs md:text-sm lg:text-base uppercase tracking-[0.15em] text-zinc-400 font-bold">
              Software Developer & Designer
            </p>
            <div className="serif text-base md:text-lg lg:text-xl xl:text-3xl italic text-zinc-800 leading-snug">
              "I like understanding problems deeply and building software that works in the real world."
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SectionHero;