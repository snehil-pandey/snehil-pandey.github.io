import React, { useId, useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { TRACED_DOODLES } from '../src/data/tracedDoodles';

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
  const svgRef = useRef<SVGSVGElement>(null);
  const maskPathRef = useRef<SVGPathElement>(null);
  const rawId = useId();
  const maskId = `traced-mask-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const data = TRACED_DOODLES[name];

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
          start: 'top 88%',
          once: true,
        },
      });

      tl.to(maskPath, {
        strokeDashoffset: 0,
        duration,
        ease: 'power2.inOut',
      });

      if (extras.length > 0) {
        tl.to(
          extras,
          {
            opacity: 0.92,
            duration: 0.3,
            ease: 'power2.out',
          },
          '-=0.22'
        );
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
        <path d={data.ribbon} fill={data.fill} fillOpacity="0.92" />
      </g>
      {data.extras.map((d, idx) => (
        <path
          key={idx}
          className="traced-extra"
          d={d}
          fill={data.fill}
          fillOpacity="0.92"
        />
      ))}
    </svg>
  );
};

export default TracedDoodle;
