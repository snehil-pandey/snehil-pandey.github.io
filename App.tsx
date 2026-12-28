import React, { useEffect, useLayoutEffect, useRef, useState, useCallback, lazy, Suspense } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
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
import ThemeTransitionOverlay from './components/ThemeTransitionOverlay';
import { WritingLink } from './writingLinks';
import { subscribeVisibility } from './src/utils/visibility';

// Code-split heavy MarkdownReader (brings KaTeX, Mermaid, ReactMarkdown) to isolate initial bundle
const MarkdownReader = lazy(() => import('./components/MarkdownReader'));

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const App: React.FC = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const mainContentRef = useRef<HTMLDivElement>(null);
  const doodlesRef = useRef<HTMLDivElement>(null);

  const [introFinished, setIntroFinished] = useState(false);
  const [heroFinished, setHeroFinished] = useState(false);
  // Mount all sections immediately so content is present and interactive without waiting for decorative intros
  const [contentMounted, setContentMounted] = useState(true);
  const [selectedArticle, setSelectedArticle] = useState<WritingLink | null>(null);

  const handleIntroComplete = useCallback(() => {
    setIntroFinished(true);
  }, []);

  const handleHeroComplete = useCallback(() => {
    setHeroFinished(true);
  }, []);

  // Register root scroll container DOM element as default scroller before child ScrollTrigger effects run
  useLayoutEffect(() => {
    if (rootRef.current) {
      ScrollTrigger.defaults({ scroller: rootRef.current });
    }
    return () => {
      ScrollTrigger.defaults({ scroller: undefined });
    };
  }, []);

  // Mount main content immediately when Intro animation completes
  useEffect(() => {
    if (introFinished && !contentMounted) {
      setContentMounted(true);
    }
  }, [introFinished, contentMounted]);

  // ScrollTriggers and background doodle animations setup after content is mounted
  useEffect(() => {
    if (!contentMounted) return;

    const ambientTweens: gsap.core.Tween[] = [];
    const ctx = gsap.context(() => {
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      // Only animate doodles that are actually rendered at the current viewport size
      // (avoids 24 wasted infinite tweens on hidden min-[2000px]:block corner doodles)
      const isRendered = (el: Element) => getComputedStyle(el).display !== 'none';

      const doodles = doodlesRef.current?.querySelectorAll('.floating-doodle');
      if (!prefersReduced && doodles) {
        doodles.forEach((doodle, i) => {
          if (!isRendered(doodle)) return;
          const tw = gsap.to(doodle, {
            y: i % 2 === 0 ? '-20px' : '20px',
            duration: 3 + (i % 5) * 0.7,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
          });
          ambientTweens.push(tw);
        });
      }

      if (!prefersReduced && mainContentRef.current && doodlesRef.current) {
        const leftEls = Array.from(doodlesRef.current.querySelectorAll('.parallax-left')).filter(isRendered);
        const rightEls = Array.from(doodlesRef.current.querySelectorAll('.parallax-right')).filter(isRendered);

        if (leftEls.length > 0) {
          gsap.to(leftEls, {
            x: '-60px',
            ease: 'none',
            scrollTrigger: {
              trigger: mainContentRef.current,
              start: 'top top',
              end: 'bottom bottom',
              scrub: true,
              invalidateOnRefresh: true,
            },
          });
        }

        if (rightEls.length > 0) {
          gsap.to(rightEls, {
            x: '60px',
            ease: 'none',
            scrollTrigger: {
              trigger: mainContentRef.current,
              start: 'top top',
              end: 'bottom bottom',
              scrub: true,
              invalidateOnRefresh: true,
            },
          });
        }
      }
    }, rootRef);

    // Pause infinite ambient doodle tweens while tab is hidden
    const unsubVis = subscribeVisibility((visible) => {
      ambientTweens.forEach((tw) => {
        if (visible) tw.resume();
        else tw.pause();
      });
    });

    return () => {
      unsubVis();
      ctx.revert();
    };
  }, [contentMounted]);

  return (
    <div ref={rootRef} id="portfolio-scroll-container" className="portfolio-scroll-container relative bg-light-surface text-light-on-surface font-body antialiased selection:bg-light-secondary-container selection:text-light-on-secondary-container">
      {/* Subtle tactile cotton-paper grain overlay */}
      <div className="paper-grain fixed inset-0 pointer-events-none z-40" aria-hidden="true" />
      <PageIntro onIntroComplete={handleIntroComplete} />
      <ThemeTransitionOverlay />

      <Navbar isHidden={!!selectedArticle} />

      {/* Background Fixed Layer */}
      <div ref={doodlesRef} className={`fixed inset-0 overflow-hidden pointer-events-none z-[-1] ${selectedArticle ? 'invisible' : ''}`}>
        {/* Base doodles (visible on all screens with fixed subtle sizing) */}
        <DOODLES.Star className="bg-doodle-star floating-doodle parallax-left absolute top-[16%] left-[5%] w-10 sm:w-12 text-warm-stone/60" />
        <DOODLES.Wave className="bg-doodle-wave floating-doodle parallax-right absolute top-[42%] right-[5%] w-20 sm:w-24 text-warm-stone/60 rotate-12" />
        <DOODLES.Cloud className="bg-doodle-cloud floating-doodle parallax-left absolute top-[72%] left-[5%] w-16 sm:w-20 text-warm-stone/60" />
        <DOODLES.DotCluster className="bg-doodle-dots floating-doodle parallax-right absolute bottom-[8%] right-[5%] w-14 sm:w-16 text-warm-stone/60" />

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

    </div>
  );
};

export default App;
