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

      const decors = el.querySelectorAll('.reveal-decor');
      if (decors.length > 0) {
        decors.forEach((decor) => {
          gsap.fromTo(
            decor,
            { opacity: 0, scale: 0.95 },
            {
              opacity: 1,
              scale: 1,
              duration: 0.95,
              ease: 'power2.out',
              clearProps: 'transform',
              scrollTrigger: {
                trigger: decor,
                start: 'top 90%',
                once: true,
              },
            }
          );
        });
      }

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
