import { useEffect, RefObject } from 'react';
import { gsap } from 'gsap';

export function useSectionReveal(sectionRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const header = el.querySelector('header');
      if (header) {
        const headerChildren = header.children;
        if (headerChildren.length > 0) {
          gsap.fromTo(
            headerChildren,
            { opacity: 0, y: 18 },
            {
              opacity: 1,
              y: 0,
              duration: 0.65,
              stagger: 0.07,
              ease: 'power3.out',
              clearProps: 'transform',
              scrollTrigger: {
                trigger: header,
                start: 'top 88%',
                once: true,
              },
            }
          );
        } else {
          gsap.fromTo(
            header,
            { opacity: 0, y: 24 },
            {
              opacity: 1,
              y: 0,
              duration: 0.7,
              ease: 'power3.out',
              clearProps: 'transform',
              scrollTrigger: {
                trigger: header,
                start: 'top 88%',
                once: true,
              },
            }
          );
        }
      }

      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const parallaxWashes = el.querySelectorAll('.wash-parallax');
        if (parallaxWashes.length > 0) {
          parallaxWashes.forEach((wash, idx) => {
            const targetOpacity = parseFloat(window.getComputedStyle(wash).opacity) || 0.6;
            const driftY = idx % 2 === 0 ? 18 : -14;

            gsap.fromTo(
              wash,
              { opacity: 0, scale: 0.96 },
              {
                opacity: targetOpacity,
                scale: 1,
                ease: 'none',
                scrollTrigger: {
                  trigger: el,
                  start: 'top 98%',
                  end: 'center 40%',
                  scrub: 0.6,
                  invalidateOnRefresh: true,
                },
              }
            );

            gsap.fromTo(
              wash,
              { y: driftY },
              {
                y: -driftY,
                ease: 'none',
                scrollTrigger: {
                  trigger: el,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: 0.6,
                  invalidateOnRefresh: true,
                },
              }
            );
          });
        }

        const doodleParallax = el.querySelectorAll('.doodle-parallax');
        if (doodleParallax.length > 0) {
          doodleParallax.forEach((doodle, idx) => {
            const custom = parseFloat((doodle as HTMLElement).dataset.parallaxY || '');
            const range = Number.isFinite(custom) ? custom : idx % 2 === 0 ? 16 : -14;
            gsap.fromTo(
              doodle,
              { y: range },
              {
                y: -range,
                ease: 'none',
                scrollTrigger: {
                  trigger: el,
                  start: 'top 95%',
                  end: 'bottom 5%',
                  scrub: 0.5,
                  invalidateOnRefresh: true,
                },
              }
            );
          });
        }
      });

      const items = el.querySelectorAll('article, .divide-y > div, .grid > div');
      if (items.length > 0) {
        items.forEach((item, idx) => {
          gsap.fromTo(
            item,
            { opacity: 0, y: 26 },
            {
              opacity: 1,
              y: 0,
              duration: 0.72,
              delay: (idx % 3) * 0.08,
              ease: 'power3.out',
              clearProps: 'transform',
              scrollTrigger: {
                trigger: item,
                start: 'top 88%',
                once: true,
              },
            }
          );
        });
      }
    }, el);

    return () => ctx.revert();
  }, [sectionRef]);
}
