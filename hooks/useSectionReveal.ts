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

      const applyWashReveal = (isMobile: boolean) => {
        const settleAtRest = el.id === 'education';
        const parallaxWashes = el.querySelectorAll('.wash-parallax');
        parallaxWashes.forEach((wash) => {
          const targetOpacity = parseFloat(window.getComputedStyle(wash).opacity) || 0.6;

          if (isMobile) {
            // Lightweight one-shot fade on mobile/low-powered devices for silky scrolling
            gsap.fromTo(
              wash,
              { opacity: 0 },
              {
                opacity: targetOpacity,
                duration: 0.75,
                ease: 'power2.out',
                scrollTrigger: {
                  trigger: el,
                  start: 'top 92%',
                  once: true,
                },
              }
            );
          } else {
            gsap.fromTo(
              wash,
              { opacity: 0, scale: 0.8 },
              {
                opacity: targetOpacity,
                scale: 1,
                ease: 'power1.out',
                scrollTrigger: {
                  trigger: el,
                  start: 'top 95%',
                  end: settleAtRest ? 'bottom 85%' : 'center 25%',
                  scrub: 1.1,
                  invalidateOnRefresh: true,
                },
              }
            );
          }
        });
      };

      const applyDoodleParallax = (doodleScale: number, maxRot: number) => {
        const doodleParallax = el.querySelectorAll('.doodle-parallax');
        doodleParallax.forEach((doodle, idx) => {
          const custom = parseFloat((doodle as HTMLElement).dataset.parallaxY || '');
          const sign = Number.isFinite(custom) ? (custom >= 0 ? 1 : -1) : idx % 2 === 0 ? 1 : -1;
          const useParentTrigger = (doodle as HTMLElement).dataset.parallaxTrigger === 'parent';
          const triggerEl = useParentTrigger && doodle.parentElement ? doodle.parentElement : el;
          const range = sign * (useParentTrigger ? 60 : 90) * doodleScale;
          const rotDelta = maxRot > 0 && !useParentTrigger ? sign * maxRot : 0;

          gsap.fromTo(
            doodle,
            { y: range, rotation: rotDelta ? `-=${rotDelta}` : undefined },
            {
              y: -range,
              rotation: rotDelta ? `+=${rotDelta * 2}` : undefined,
              ease: 'none',
              scrollTrigger: {
                trigger: triggerEl,
                start: useParentTrigger ? 'top 92%' : 'top bottom',
                end: useParentTrigger ? 'bottom 8%' : 'bottom top',
                scrub: 0.35,
                invalidateOnRefresh: true,
              },
            }
          );
        });
      };

      mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
        applyWashReveal(false);
      });
      mm.add('(max-width: 767px) and (prefers-reduced-motion: no-preference)', () => {
        applyWashReveal(true);
      });

      // One-shot ink tracing for hand-drawn SVG doodles when scrolled into view
      const tracedDoodles = el.querySelectorAll('[data-trace]');
      tracedDoodles.forEach((node) => {
        const dir = (node as HTMLElement).dataset.trace || 'ltr';
        const fromInset =
          dir === 'rtl'
            ? 'inset(0% 0% 0% 100%)'
            : dir === 'ttb'
            ? 'inset(0% 0% 100% 0%)'
            : 'inset(0% 100% 0% 0%)';
        gsap.fromTo(
          node,
          { clipPath: fromInset, opacity: 0.9 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            opacity: 1,
            duration: 1.15,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: node,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });

      // Parallax is intentionally limited to Hero and About only
      if (el.id === 'about') {
        mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
          applyDoodleParallax(1.0, 5.0);
        });

        mm.add('(min-width: 768px) and (max-width: 1023px) and (prefers-reduced-motion: no-preference)', () => {
          applyDoodleParallax(0.65, 3.0);
        });

        mm.add('(max-width: 767px) and (prefers-reduced-motion: no-preference)', () => {
          applyDoodleParallax(0.35, 0);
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
