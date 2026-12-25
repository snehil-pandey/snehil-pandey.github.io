import React, { useEffect, useRef, useState, useCallback, lazy, Suspense } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUp } from 'lucide-react';
import { DOODLES } from './constants';

import SectionHero from './components/SectionHero';
import SectionAbout from './components/SectionAbout';
import SectionSkills from './components/SectionSkills';
import SectionPrinciples from './components/SectionPrinciples';
import SectionFocus from './components/SectionFocus';
import SectionProjects from './components/SectionProjects';
import SectionEducation from './components/SectionEducation';
import SectionWritings from './components/SectionWritings';
import SectionFooter from './components/SectionFooter';
import Navbar from './components/Navbar';
import PageIntro from './components/PageIntro';
import { WritingLink } from './writingLinks';

// Code-split heavy MarkdownReader (brings KaTeX, Mermaid, ReactMarkdown) to isolate initial bundle
const MarkdownReader = lazy(() => import('./components/MarkdownReader'));

gsap.registerPlugin(ScrollTrigger);

const App: React.FC = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const mainContentRef = useRef<HTMLDivElement>(null);
  const doodlesRef = useRef<HTMLDivElement>(null);

  const [introFinished, setIntroFinished] = useState(false);
  const [heroFinished, setHeroFinished] = useState(false);
  const [contentMounted, setContentMounted] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState<WritingLink | null>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [isPastSkills, setIsPastSkills] = useState(false);

  const handleIntroComplete = useCallback(() => {
    setIntroFinished(true);
  }, []);

  const handleHeroComplete = useCallback(() => {
    setHeroFinished(true);
  }, []);

  // Mount main content immediately when Intro animation completes
  useEffect(() => {
    if (introFinished && !contentMounted) {
      setContentMounted(true);
    }
  }, [introFinished, contentMounted]);

  // Handle scroll lock during intro and smooth scroll unlock after main content is mounted
  useEffect(() => {
    if (!contentMounted) {
      const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
      if (scrollbarWidth > 0) {
        document.body.style.paddingRight = `${scrollbarWidth}px`;
      }
      document.body.style.overflow = 'hidden';
    } else {
      // Wait until React has committed DOM update and browser calculated layout
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          document.body.style.overflow = '';
          document.body.style.paddingRight = '';

          const prefersReduced =
            typeof window !== 'undefined' &&
            window.matchMedia &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;

          const sections = mainContentRef.current?.children;
          if (!prefersReduced && sections && sections.length > 0) {
            gsap.fromTo(
              sections,
              { opacity: 0, y: 40 },
              {
                opacity: 1,
                y: 0,
                duration: 0.8,
                stagger: 0.08,
                ease: 'power3.out',
                onComplete: () => {
                  ScrollTrigger.refresh();
                }
              }
            );
          } else {
            ScrollTrigger.refresh();
          }
        });
      });
    }
  }, [contentMounted]);

  // ScrollTriggers and background doodle animations setup after content is mounted
  useEffect(() => {
    if (!contentMounted) return;

    const ctx = gsap.context(() => {
      // Show/Hide Back to Top button based on About section
      ScrollTrigger.create({
        trigger: "#about",
        start: "bottom center",
        onToggle: (self) => setShowScrollTop(self.isActive || self.progress > 0),
        onUpdate: (self) => {
          setShowScrollTop(self.scroll() > self.start);
        }
      });

      ScrollTrigger.create({
        trigger: "#projects",
        start: "bottom center",
        onUpdate: (self) => {
          setIsPastSkills(self.scroll() > self.start);
        }
      });

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      // Persistent floating shapes logic (disabled under prefers-reduced-motion)
      const doodles = doodlesRef.current?.querySelectorAll('.floating-doodle');
      if (!prefersReduced && doodles) {
        doodles.forEach((doodle, i) => {
          gsap.to(doodle, {
            y: i % 2 === 0 ? '-20px' : '20px',
            duration: 3 + (i % 5) * 0.7,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut'
          });
        });
      }

      if (!prefersReduced) {
        // Horizontal parallax for edge shapes
        gsap.to('.parallax-left', {
          x: '-60px',
          ease: 'none',
          scrollTrigger: {
            trigger: 'body',
            start: 'top top',
            end: 'bottom bottom',
            scrub: true,
            invalidateOnRefresh: true,
          }
        });

        gsap.to('.parallax-right', {
          x: '60px',
          ease: 'none',
          scrollTrigger: {
            trigger: 'body',
            start: 'top top',
            end: 'bottom bottom',
            scrub: true,
            invalidateOnRefresh: true,
          }
        });
      }
    }, rootRef);

    return () => {
      ctx.revert();
    };
  }, [contentMounted]);

  return (
    <div ref={rootRef} className="relative min-h-screen bg-light-surface text-light-on-surface font-body antialiased selection:bg-light-secondary-container selection:text-light-on-secondary-container">
      {/* Subtle tactile cotton-paper grain overlay */}
      <div className="paper-grain fixed inset-0 pointer-events-none z-40" aria-hidden="true" />
      <PageIntro onIntroComplete={handleIntroComplete} />

      <Navbar isHidden={!!selectedArticle} />

      {/* Background Fixed Layer */}
      <div ref={doodlesRef} className={`fixed inset-0 pointer-events-none z-[-1] ${selectedArticle ? 'invisible' : ''}`}>
        {/* Base doodles (visible on all screens with fixed subtle sizing) */}
        <DOODLES.Star className="floating-doodle parallax-left absolute top-[16%] left-[5%] w-10 sm:w-12 text-warm-stone/60" />
        <DOODLES.Wave className="floating-doodle parallax-right absolute top-[42%] right-[5%] w-20 sm:w-24 text-warm-stone/60 rotate-12" />
        <DOODLES.Cloud className="floating-doodle parallax-left absolute top-[72%] left-[5%] w-16 sm:w-20 text-warm-stone/60" />
        <DOODLES.DotCluster className="floating-doodle parallax-right absolute bottom-[8%] right-[5%] w-14 sm:w-16 text-warm-stone/60" />

        {/* High COUNT of subtle/small doodles ONLY for ultra-wide / 4K screens (>= 2000px) tightly clustered around 4 CORNERS */}
        {/* TOP-LEFT CORNER CLUSTER */}
        <DOODLES.DotCluster className="hidden min-[2000px]:block floating-doodle parallax-left absolute top-[3%] left-[3%] w-10 text-zinc-200" />
        <DOODLES.Scribble className="hidden min-[2000px]:block floating-doodle parallax-left absolute top-[4%] left-[8%] w-12 text-zinc-200 -rotate-12" />
        <DOODLES.SparkleStar className="hidden min-[2000px]:block floating-doodle parallax-left absolute top-[8%] left-[4%] w-12 text-zinc-200 rotate-12" />
        <DOODLES.BurstStar className="hidden min-[2000px]:block floating-doodle parallax-left absolute top-[10%] left-[10%] w-12 text-zinc-200 -rotate-45" />
        <DOODLES.WobbleStar className="hidden min-[2000px]:block floating-doodle parallax-left absolute top-[14%] left-[2%] w-10 text-zinc-200" />
        <DOODLES.Wave className="hidden min-[2000px]:block floating-doodle parallax-left absolute top-[2%] left-[13%] w-16 text-zinc-200 rotate-6" />

        {/* TOP-RIGHT CORNER CLUSTER */}
        <DOODLES.BurstStar className="hidden min-[2000px]:block floating-doodle parallax-right absolute top-[3%] right-[3%] w-12 text-zinc-200" />
        <DOODLES.SparkleStar className="hidden min-[2000px]:block floating-doodle parallax-right absolute top-[4%] right-[8%] w-12 text-zinc-200 rotate-12" />
        <DOODLES.WobbleStar className="hidden min-[2000px]:block floating-doodle parallax-right absolute top-[8%] right-[4%] w-12 text-zinc-200 -rotate-12" />
        <DOODLES.DotCluster className="hidden min-[2000px]:block floating-doodle parallax-right absolute top-[10%] right-[10%] w-10 text-zinc-200" />
        <DOODLES.Scribble className="hidden min-[2000px]:block floating-doodle parallax-right absolute top-[14%] right-[2%] w-12 text-zinc-200 rotate-12" />
        <DOODLES.Star className="hidden min-[2000px]:block floating-doodle parallax-right absolute top-[2%] right-[13%] w-10 text-zinc-200 -rotate-12" />

        {/* BOTTOM-LEFT CORNER CLUSTER */}
        <DOODLES.WobbleStar className="hidden min-[2000px]:block floating-doodle parallax-left absolute bottom-[3%] left-[3%] w-10 text-zinc-200" />
        <DOODLES.Cloud className="hidden min-[2000px]:block floating-doodle parallax-left absolute bottom-[4%] left-[8%] w-14 text-zinc-200" />
        <DOODLES.Star className="hidden min-[2000px]:block floating-doodle parallax-left absolute bottom-[8%] left-[4%] w-10 text-zinc-200 rotate-12" />
        <DOODLES.DotCluster className="hidden min-[2000px]:block floating-doodle parallax-left absolute bottom-[10%] left-[10%] w-10 text-zinc-200" />
        <DOODLES.SparkleStar className="hidden min-[2000px]:block floating-doodle parallax-left absolute bottom-[14%] left-[2%] w-12 text-zinc-200 -rotate-12" />
        <DOODLES.Scribble className="hidden min-[2000px]:block floating-doodle parallax-left absolute bottom-[2%] left-[13%] w-12 text-zinc-200 rotate-45" />

        {/* BOTTOM-RIGHT CORNER CLUSTER */}
        <DOODLES.DotCluster className="hidden min-[2000px]:block floating-doodle parallax-right absolute bottom-[3%] right-[3%] w-10 text-zinc-200" />
        <DOODLES.Scribble className="hidden min-[2000px]:block floating-doodle parallax-right absolute bottom-[4%] right-[8%] w-12 text-zinc-200 -rotate-6" />
        <DOODLES.BurstStar className="hidden min-[2000px]:block floating-doodle parallax-right absolute bottom-[8%] right-[4%] w-12 text-zinc-200 rotate-45" />
        <DOODLES.WobbleStar className="hidden min-[2000px]:block floating-doodle parallax-right absolute bottom-[10%] right-[10%] w-10 text-zinc-200 -rotate-12" />
        <DOODLES.Cloud className="hidden min-[2000px]:block floating-doodle parallax-right absolute bottom-[14%] right-[2%] w-14 text-zinc-200" />
        <DOODLES.SparkleStar className="hidden min-[2000px]:block floating-doodle parallax-right absolute bottom-[2%] right-[13%] w-12 text-zinc-200 rotate-12" />
      </div>

      <main className={`relative z-10 ${selectedArticle ? 'invisible' : ''}`}>
        <SectionHero startAnimation={introFinished} onHeroAnimationComplete={handleHeroComplete} />

        {contentMounted && (
          <div ref={mainContentRef}>
            <SectionAbout />
            <SectionProjects onOpenProject={setSelectedArticle} />
            <SectionPrinciples />
            <SectionSkills />
            <SectionFocus />
            <SectionWritings onOpenArticle={setSelectedArticle} />
            <SectionEducation />
            <SectionFooter />
          </div>
        )}
      </main>

      {selectedArticle && (
        <Suspense
          fallback={
            <div className="fixed inset-0 z-[200] bg-light-surface text-light-on-surface-variant flex items-center justify-center font-headline italic text-xl">
              Opening notebook...
            </div>
          }
        >
          <MarkdownReader 
            isOpen={!!selectedArticle}
            onClose={() => setSelectedArticle(null)}
            url={selectedArticle?.link || ''}
            repoUrl={selectedArticle?.repoLink}
            projectUrl={selectedArticle?.projectUrl}
            isLiveAvail={selectedArticle?.isLiveAvail}
            type={selectedArticle?.type}
            isBunch={selectedArticle?.isBunch}
            structure={selectedArticle?.structure}
            title={selectedArticle?.name || ''}
          />
        </Suspense>
      )}

      {/* Floating Back to Top Button */}
      <div 
        className={`fixed bottom-6 right-6 sm:bottom-8 sm:right-8 z-[90] transition-all duration-700 transform ${
          showScrollTop && !selectedArticle ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10 pointer-events-none'
        }`}
      >
        <button 
          type="button"
          aria-label="Back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="bg-dark-surface-container text-dark-on-surface border border-dark-outline-variant p-2.5 rounded-full flex items-center shadow-2xl hover:bg-light-primary hover:border-terracotta-accent hover:scale-105 active:scale-95 transition-all group overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-terracotta-accent"
        >
          <div 
            className={`flex items-center transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              !isPastSkills ? 'max-w-[140px] opacity-100 pl-4 pr-2 translate-x-0' : 'max-w-0 opacity-0 px-0 translate-x-4'
            }`}
          >
            <span className="font-label text-[10px] font-medium uppercase tracking-[0.2em] whitespace-nowrap">
              Back to Top
            </span>
          </div>
          <div className="bg-dark-on-surface/10 p-2 rounded-full group-hover:-translate-y-1 transition-transform duration-300">
            <ArrowUp size={16} />
          </div>
        </button>
      </div>
    </div>
  );
};

export default App;
