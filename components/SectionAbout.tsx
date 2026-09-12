
import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { DOODLES } from '../constants';

const SectionAbout: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Scribble draw animation
      gsap.fromTo(
        '.draw-scribble',
        { strokeDasharray: 500, strokeDashoffset: 500 },
        {
          strokeDashoffset: 0,
          ease: 'power1.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 70%',
            end: 'bottom 80%',
            scrub: true,
            invalidateOnRefresh: true,
          }
        }
      );

      // Pin rotation animation
      gsap.fromTo(pinRef.current, 
        { rotate: 0 },
        {
          rotate: 3,
          ease: 'power1.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
            invalidateOnRefresh: true,
          }
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section id="about" ref={sectionRef} className="min-h-screen w-full bg-[#fdfdfd] flex flex-col justify-center px-6 sm:px-8 md:px-12 lg:px-24 xl:px-32 py-24 max-md:landscape:py-12 relative overflow-hidden scroll-mt-20">
      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 md:grid-cols-2 max-md:landscape:grid-cols-2 gap-8 md:gap-16 lg:gap-20 items-center relative z-10">
        {/* Text Block 1 */}
        <div className="space-y-6 text-center md:text-left max-md:landscape:text-left">
          <h2 className="serif text-4xl sm:text-5xl md:text-5xl max-md:landscape:text-3xl italic">Engineering for reality.</h2>
          <p className="text-base sm:text-lg md:text-lg max-md:landscape:text-sm leading-relaxed text-zinc-700 max-w-md mx-auto md:mx-0 max-md:landscape:mx-0">
            I am a computer science student engineering software for real-world constraints. Rather than following transient trends, I focus on practical systems, ranging from offline-first local databases for small businesses to software optimization for resource-constrained hardware.
          </p>
        </div>

        {/* Image Block 1 - Polaroid Look */}
        <div className="relative flex justify-center max-md:landscape:justify-center">
          <div className="bg-white p-4 max-md:landscape:p-2 shadow-xl rotate-3 transform relative transition-transform hover:rotate-0 duration-700 group">
            <DOODLES.Pin ref={pinRef} className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 text-zinc-800 z-20" />
            <img 
              src="https://picsum.photos/seed/about/400/500" 
              alt="Pasted Photo" 
              className="w-48 md:w-64 max-md:landscape:w-36 grayscale group-hover:grayscale-0 transition-all duration-1000"
            />
            <p className="mt-4 max-md:landscape:mt-2 text-center serif text-lg sm:text-xl md:text-xl max-md:landscape:text-sm italic text-zinc-400">Karnataka, 2026</p>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto w-full mt-24 md:mt-32 space-y-12 text-center md:text-left relative z-10">
        <div>
          <h2 className="serif text-4xl sm:text-5xl md:text-5xl italic mb-6">What I build</h2>
          <p className="text-xl sm:text-2xl md:text-2xl leading-relaxed text-zinc-800">
            I craft reliable desktop & web applications that run fast, work offline, and solve immediate workflow friction for real users.
          </p>
          <DOODLES.DotCluster className="w-10 md:w-12 mt-8 text-zinc-300 mx-auto md:mx-0" />
        </div>

        <div className="relative">
          <h2 className="serif text-4xl sm:text-5xl md:text-5xl italic mb-6">Where I focus</h2>
          <p className="text-base sm:text-lg md:text-lg leading-relaxed text-zinc-600">
            Low-resource optimization, clean API design, and offline local state management. I build software that feels instant on standard hardware without relying on constant cloud connectivity.
          </p>
          <div className="absolute top-0 right-0 hidden md:block">
            <DOODLES.SparkleStar className="w-8 h-8 text-zinc-300" />
          </div>
        </div>
      </div>

      {/* Decorative Scribbles */}
      <DOODLES.Scribble className="absolute bottom-8 right-8 w-32 md:w-48 text-zinc-100 draw-scribble opacity-50 md:opacity-100 z-0" />
    </section>
  );
};

export default SectionAbout;
