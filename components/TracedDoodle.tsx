import React, { useId, useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { TRACED_DOODLES } from '../src/data/tracedDoodles';
import { useTheme } from '../src/hooks/useTheme';

interface TracedDoodleProps {
  name: keyof typeof TRACED_DOODLES;
  className?: string;
  duration?: number;
  reverse?: boolean;
}

const TracedDoodle: React.FC<TracedDoodleProps> = ({
  name,
  className = '',
  duration = 1.4,
  reverse = false,
}) => {
  const { isDark } = useTheme();
  const svgRef = useRef<SVGSVGElement>(null);
  const maskPathRef = useRef<SVGPathElement>(null);
  const rawId = useId();
  const maskId = `traced-mask-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const data = TRACED_DOODLES[name];
  const resolvedFill = data ? (isDark ? data.darkFill : data.fill) : 'currentColor';

  useLayoutEffect(() => {
    const svg = svgRef.current;
    const maskPath = maskPathRef.current;
    if (!svg || !maskPath || !data) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const length = maskPath.getTotalLength();
      const extras = svg.querySelectorAll('.traced-extra');

      gsap.set(maskPath, {
        strokeDasharray: length,
        strokeDashoffset: reverse ? -length : length,
      });
      if (extras.length > 0) {
        gsap.set(extras, { opacity: 0 });
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: svg,
          start: 'top 90%',
          end: 'top 35%',
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });

      tl.to(maskPath, {
        strokeDashoffset: 0,
        duration,
        ease: 'none',
      });

      if (extras.length > 0) {
        tl.to(
          extras,
          {
            opacity: 0.92,
            duration: 0.2,
            ease: 'power2.out',
          },
          '-=0.2'
        );
      }

      // Gentle ambient floating drift for line doodles (only while visible on screen)
      const isRendered =
        typeof window !== 'undefined' && window.getComputedStyle(svg).display !== 'none';
      if (isRendered) {
        const floatTween = gsap.to(svg, {
          y: -6,
          rotation: reverse ? -1.5 : 1.5,
          duration: 3.4,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          paused: true,
        });
        gsap.timeline({
          scrollTrigger: {
            trigger: svg,
            start: 'top bottom',
            end: 'bottom top',
            onToggle: (self) => {
              if (self.isActive) floatTween.play();
              else floatTween.pause();
            },
          },
        });
      }
    }, svgRef);

    return () => ctx.revert();
  }, [data, duration, reverse]);

  if (!data) return null;

  return (
    <svg
      ref={svgRef}
      viewBox={data.viewBox}
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse">
          <path
            ref={maskPathRef}
            d={data.maskD}
            fill="none"
            stroke="#ffffff"
            strokeWidth={data.maskWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </mask>
      </defs>
      <g mask={`url(#${maskId})`}>
        <path d={data.ribbon} fill={resolvedFill} fillOpacity="0.92" />
      </g>
      {data.extras.map((d, idx) => (
        <path
          key={idx}
          className="traced-extra"
          d={d}
          fill={resolvedFill}
          fillOpacity="0.92"
        />
      ))}
    </svg>
  );
};

export default TracedDoodle;
