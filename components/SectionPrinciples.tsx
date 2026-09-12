
import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { DOODLES } from '../constants';

const PrincipleItem = ({ number, title, description, index }: { number: string, title: string, description: string, index: number }) => {
  const itemRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(itemRef.current, 
        { 
          opacity: 0, 
          y: 40,
          rotate: index % 2 === 0 ? -1 : 1
        },
        {
          opacity: 1,
          y: 0,
          rotate: 0,
          duration: 0.8,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: itemRef.current,
            start: 'top 85%',
            toggleActions: 'play none none reverse'
          }
        }
      );
    });
    return () => ctx.revert();
  }, [index]);

  return (
    <div ref={itemRef} className="group relative py-12 border-b border-zinc-100 last:border-0 max-md:landscape:py-6">
      <div className="flex flex-col md:flex-row md:items-start gap-6 md:gap-16 max-md:landscape:gap-8">
        <span className="serif text-4xl md:text-6xl text-zinc-300 group-hover:text-zinc-500 transition-colors duration-500 select-none">
          {number}
        </span>
        <div className="flex-1 pt-2">
          <h3 className="serif text-2xl md:text-4xl mb-4 text-zinc-900 transition-all duration-300">
            {title}
          </h3>
          <p className="text-zinc-500 text-sm md:text-base max-w-2xl leading-relaxed whitespace-pre-line">
            {description}
          </p>
        </div>
      </div>
      {index === 1 && (
        <DOODLES.BurstStar className="absolute right-0 top-1/2 -translate-y-1/2 w-12 h-12 text-zinc-200 opacity-0 group-hover:opacity-100 transition-all duration-700 rotate-12 group-hover:rotate-0 scale-50 group-hover:scale-100 hidden md:block" />
      )}
    </div>
  );
};

const SectionPrinciples: React.FC = () => {
  const principles = [
    {
      number: "01",
      title: "Performance is part of design",
      description: "I care about applications running smoothly even on limited or low-cost hardware.\nFast load times, low RAM footprints, and smooth frame rates aren't optional extras—they respect the user's time and device."
    },
    {
      number: "02",
      title: "Offline-first resilience",
      description: "Software shouldn't freeze when internet connection flickers.\nBy structuring local storage and background sync engines, apps stay instant and usable regardless of connectivity."
    },
    {
      number: "03",
      title: "Clarity over complex abstraction",
      description: "Simple, readable code beats clever over-engineering every time.\nClean module boundaries and predictable data flows make systems far easier to debug and extend."
    },
    {
      number: "04",
      title: "Solving real workflow friction",
      description: "I build software to solve actual day-to-day business or operational headaches,\nfocusing on usability and reliability over adding unneeded feature volume."
    }
  ];

  return (
    <section id="principles" className="py-16 md:py-20 px-6 sm:px-8 md:px-12 lg:px-24 xl:px-32 bg-white relative overflow-hidden scroll-mt-20 max-md:landscape:py-8">
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="mb-16 md:mb-24 max-md:landscape:mb-10">
          <h2 className="serif text-5xl sm:text-6xl italic mb-6">How I Build Software.</h2>
          <p className="text-zinc-400 text-[10px] md:text-xs font-bold uppercase tracking-[0.3em] max-w-md">
            Grounded engineering choices that prioritize speed, resilience, and real-world utility.
          </p>
        </div>

        <div className="flex flex-col">
          {principles.map((p, i) => (
            <PrincipleItem key={i} {...p} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default SectionPrinciples;
