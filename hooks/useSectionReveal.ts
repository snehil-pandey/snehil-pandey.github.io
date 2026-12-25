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
          gsap.from(decor, {
            opacity: 0,
            scale: 0.92,
            y: 16,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: decor,
              start: 'top 92%',
              end: 'top 48%',
              scrub: 0.8,
              invalidateOnRefresh: true,
            },
          });
        });
      }

      const inkUnfolds = el.querySelectorAll('.unfold-ink');
      if (inkUnfolds.length > 0) {
        inkUnfolds.forEach((ink) => {
          gsap.from(ink, {
            opacity: 0,
            scale: 0.95,
            clipPath: 'inset(0% 0% 100% 0%)',
            ease: 'power2.out',
            scrollTrigger: {
              trigger: ink,
              start: 'top 90%',
              end: 'top 45%',
              scrub: 0.75,
              invalidateOnRefresh: true,
            },
          });
        });
      }

      const drawSvgs = el.querySelectorAll('svg.draw-svg');
      if (drawSvgs.length > 0) {
        drawSvgs.forEach((svg) => {
          const geometries = svg.querySelectorAll('path, circle, rect, ellipse, line, polyline, polygon');
          geometries.forEach((geom) => {
            try {
              const shape = geom as SVGGeometryElement;
              if (typeof shape.getTotalLength !== 'function') return;
              const len = shape.getTotalLength();
              if (!len || !Number.isFinite(len)) return;
              gsap.set(shape, { strokeDasharray: len, strokeDashoffset: len });
              gsap.to(shape, {
                strokeDashoffset: 0,
                ease: 'none',
                scrollTrigger: {
                  trigger: svg,
                  start: 'top 88%',
                  end: 'top 45%',
                  scrub: 0.7,
                  invalidateOnRefresh: true,
                },
              });
            } catch {
              // Ignore non-measurable SVG elements
            }
          });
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
