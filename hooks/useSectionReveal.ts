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
        gsap.fromTo(
          header,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: header,
              start: 'top 88%',
              once: true,
            },
          }
        );
      }

      const items = el.querySelectorAll('article, .divide-y > div, .grid > div');
      if (items.length > 0) {
        items.forEach((item, idx) => {
          gsap.fromTo(
            item,
            { opacity: 0, y: 32 },
            {
              opacity: 1,
              y: 0,
              duration: 0.75,
              delay: (idx % 2) * 0.08,
              ease: 'power3.out',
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
