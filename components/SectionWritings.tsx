
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { motion, AnimatePresence } from 'framer-motion';
import { DOODLES } from '../constants';
import { writingLinks, WritingLink } from '../writingLinks';

const ArticlePostcard = ({ title, date, desc, image, index, isMD, onClick }: any) => {
  const cardRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(cardRef.current, 
        { 
          x: index % 2 === 0 ? -60 : 60, 
          opacity: 0 
        },
        {
          x: 0,
          opacity: 1,
          ease: 'power1.out',
          scrollTrigger: {
            trigger: cardRef.current,
            start: 'top 82%',
            end: 'top 60%',
            scrub: true,
            invalidateOnRefresh: true,
          }
        }
      );
    });

    return () => ctx.revert();
  }, [index]);

  return (
    <div 
      ref={cardRef} 
      className="flex flex-col md:flex-row max-md:landscape:flex-row bg-white border-2 border-dashed border-zinc-200 p-6 md:p-8 rounded-sm gap-8 md:gap-12 group hover:border-zinc-800 transition-colors duration-500 max-md:landscape:items-stretch max-md:landscape:text-left"
    >
      <div className="w-full md:w-1/3 max-md:landscape:w-1/3 aspect-square md:aspect-[3/4] max-md:landscape:aspect-[3/4] overflow-hidden bg-zinc-50 border border-zinc-100">
        <img src={image} className="w-full h-full object-cover grayscale transition-transform duration-1000 group-hover:scale-105" alt={title} />
      </div>
      <div className="w-full md:w-2/3 max-md:landscape:w-2/3 flex flex-col justify-center max-md:landscape:items-start">
        <div>
          <span className="text-xs font-bold text-zinc-300 uppercase tracking-widest mb-4 block">{date}</span>
          
          {/* Title with width-preserving hover italic effect */}
          <div className="relative inline-grid grid-cols-1 grid-rows-1 mb-6">
            <h3 className="serif text-2xl sm:text-3xl md:text-4xl leading-tight invisible italic col-start-1 row-start-1 select-none pointer-events-none" aria-hidden="true">
              {title}
            </h3>
            <h3 className="serif text-2xl sm:text-3xl md:text-4xl leading-tight col-start-1 row-start-1 transition-all duration-300 group-hover:italic">
              {title}
            </h3>
          </div>

          <p className="text-zinc-500 text-sm sm:text-base md:text-lg leading-relaxed max-w-lg">{desc}</p>
        </div>
        
        <div className="mt-8 flex items-center gap-4">
          {/* Read/Visit Story: Button on mobile, Hyperlink on desktop */}
          <button 
            onClick={onClick}
            className="md:hidden px-6 py-3 bg-zinc-900 text-white rounded-full text-[10px] font-bold uppercase tracking-widest hover:bg-zinc-800 transition-colors"
          >
            <span>{isMD ? 'Read Note' : 'Visit Note'}</span>
          </button>
          
          <div 
            onClick={onClick}
            className="hidden md:flex items-center gap-4 text-zinc-900 font-bold uppercase tracking-widest text-xs cursor-pointer group/read"
          >
            {/* Width-preserving italic text */}
            <div className="relative inline-grid grid-cols-1 grid-rows-1">
              <span className="invisible italic col-start-1 row-start-1 select-none pointer-events-none" aria-hidden="true">
                {isMD ? 'Read Note' : 'Visit Note'}
              </span>
              <span className="col-start-1 row-start-1 transition-all duration-300 group-hover/read:italic">
                {isMD ? 'Read Note' : 'Visit Note'}
              </span>
              <div className="h-[1px] w-0 bg-zinc-900 absolute -bottom-1 left-0 transition-all duration-500 group-hover/read:w-full" />
            </div>
            
            {/* Fixed-width doodle container to prevent layout shift when doodle moves */}
            <div className="w-16 h-2 relative overflow-visible">
              <DOODLES.Wave className="w-12 h-full absolute left-0 transition-transform duration-500 group-hover/read:translate-x-2" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface SectionWritingsProps {
  onOpenArticle: (art: WritingLink) => void;
}

const SectionWritings: React.FC<SectionWritingsProps> = ({ onOpenArticle }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const buttonContainerRef = useRef<HTMLDivElement>(null);
  const prevExpanded = useRef(false);

  const handleArticleClick = (art: WritingLink) => {
    if (art.isMD) {
      onOpenArticle(art);
    } else {
      window.open(art.link, '_blank');
    }
  };

  useLayoutEffect(() => {
    // Only scroll if we were expanded and now we are not
    if (prevExpanded.current && !isExpanded && buttonContainerRef.current) {
      // Dynamic scroll tracking to follow the button as it moves up
      const targetOffset = window.innerHeight * 0.8;
      
      gsap.to({}, {
        duration: 0.8,
        ease: 'expo.out',
        onUpdate: function() {
          if (buttonContainerRef.current) {
            const rect = buttonContainerRef.current.getBoundingClientRect();
            const absoluteY = window.scrollY + rect.top;
            window.scrollTo({
              top: absoluteY - targetOffset,
              behavior: 'auto'
            });
          }
        }
      });
    }
    prevExpanded.current = isExpanded;
  }, [isExpanded]);

  const visibleWritings = isExpanded ? writingLinks : writingLinks.slice(0, 2);

  return (
    <section id="writings" className="min-h-screen py-24 md:py-32 px-6 sm:px-8 md:px-12 lg:px-24 xl:px-32 bg-[#fafafa] relative scroll-mt-20 max-md:landscape:py-12">
      <div className="max-w-7xl mx-auto space-y-16 relative z-10 max-md:landscape:text-center">
        <div className="flex items-end justify-between mb-12 max-md:landscape:justify-center max-md:landscape:items-center">
          <div>
            <h2 className="serif text-4xl sm:text-5xl md:text-6xl italic text-zinc-900 mb-2">Writings & Stories.</h2>
            <p className="text-zinc-500 text-sm md:text-base">Short stories, poems, essays, and technical notes on engineering decisions.</p>
          </div>
          <DOODLES.Cloud className="w-28 h-20 text-zinc-300 hidden md:block max-md:landscape:hidden z-0" />
        </div>
        
        <div>
          <AnimatePresence initial={false}>
            {visibleWritings.map((art, i) => (
              <motion.div
                key={i}
                initial={i >= 2 ? { height: 0, opacity: 0, marginTop: 0 } : false}
                animate={{ 
                  height: 'auto', 
                  opacity: 1, 
                  marginTop: i === 0 ? 0 : 64 
                }}
                exit={{ height: 0, opacity: 0, marginTop: 0 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="overflow-hidden"
              >
                <ArticlePostcard 
                  title={art.name}
                  date={art.date}
                  desc={art.description}
                  image={art.image}
                  index={i} 
                  isMD={art.isMD}
                  onClick={() => handleArticleClick(art)}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {writingLinks.length > 2 && (
          <div ref={buttonContainerRef} className="flex justify-center mt-20">
            <button 
              onClick={() => setIsExpanded(!isExpanded)}
              className="group flex flex-col items-center gap-4 transition-all duration-500"
            >
              <div className="relative overflow-hidden px-8 py-4 border border-zinc-200 bg-white rounded-full hover:border-zinc-800 transition-colors duration-500">
                <span className="serif text-xl italic text-zinc-900 relative z-10">
                  {isExpanded ? 'See Less' : 'See More'}
                </span>
                <div className="absolute inset-0 bg-zinc-50 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
              </div>
              
              <div className={`transition-transform duration-500 ${isExpanded ? 'rotate-180' : ''} hidden sm:block`}>
                <DOODLES.Wave className="w-12 text-zinc-300 group-hover:text-zinc-800 transition-colors" />
              </div>
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default SectionWritings;
