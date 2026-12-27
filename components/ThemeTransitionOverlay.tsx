import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { useTheme } from '../src/hooks/useTheme';
import { DOODLES } from '../constants';

/**
 * Dedicated, non-reloading, direction-aware theme-switch veil (~920ms).
 * Explicitly tracks `fromTheme`, `toTheme`, and `phase` ('covering' | 'swapping' | 'revealing').
 * Distinct from PageIntro: never triggers on initial load.
 */
const ThemeTransitionOverlay: React.FC = () => {
  const { transition, setTransitionPhase, commitTransitionTheme, finishTransition } = useTheme();
  const veilRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!transition.active) return;
    const veil = veilRef.current;
    const mark = markRef.current;
    const line = lineRef.current;
    if (!veil || !mark || !line) {
      commitTransitionTheme();
      finishTransition();
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        finishTransition();
      },
    });

    // Phase 1: Soft veil of destination paper tone covers current theme
    tl.fromTo(
      veil,
      { opacity: 0 },
      { opacity: 1, duration: 0.28, ease: 'power2.inOut' },
    );

    // Phase 2: SP ink mark & hairline rule settle into view
    tl.fromTo(
      mark,
      { opacity: 0, scale: 0.94, y: 6 },
      { opacity: 1, scale: 1, y: 0, duration: 0.24, ease: 'power2.out' },
      '-=0.12',
    );
    tl.fromTo(
      line,
      { scaleX: 0 },
      { scaleX: 1, duration: 0.26, ease: 'power2.inOut' },
      '-=0.18',
    );

    // Phase 3: Atomically swap authoritative theme while fully covered
    tl.add(() => {
      setTransitionPhase('swapping');
      commitTransitionTheme();
    });

    // Brief settle beat so navbar, surfaces, and assets all paint before lifting
    tl.to({}, { duration: 0.16 });

    // Phase 4: Mark fades, veil lifts to reveal the destination theme
    tl.add(() => {
      setTransitionPhase('revealing');
    });
    tl.to(mark, { opacity: 0, y: -4, duration: 0.18, ease: 'power2.in' });
    tl.to(veil, { opacity: 0, duration: 0.3, ease: 'power2.out' }, '-=0.1');

    return () => {
      tl.kill();
    };
  }, [
    transition.active,
    transition.fromTheme,
    transition.toTheme,
    setTransitionPhase,
    commitTransitionTheme,
    finishTransition,
  ]);

  if (!transition.active) return null;

  const isLightToDark = transition.fromTheme === 'light' && transition.toTheme === 'dark';
  const isToDark = transition.toTheme === 'dark';
  const bgColor = isToDark ? '#181715' : '#FBF9F4';
  const inkColor = isToDark ? '#E9E0D4' : '#1B1C19';
  const accentColor = isToDark ? '#B77B62' : '#8A4F3B';
  const mutedColor = isToDark ? '#BDB1A2' : '#6E6F73';
  const grainUrl = isToDark
    ? "url('/assets/dark/textures/light/ivory-grain.webp')"
    : "url('/assets/textures/ivory-paper-grain.png')";

  return (
    <div
      ref={veilRef}
      data-transition-from={transition.fromTheme}
      data-transition-to={transition.toTheme}
      data-transition-phase={transition.phase}
      aria-hidden="true"
      className="fixed inset-0 z-[9999999] flex flex-col items-center justify-center pointer-events-auto select-none"
      style={{ backgroundColor: bgColor, opacity: 0 }}
    >
      {/* Matching tactile paper grain */}
      <div
        className="absolute inset-0 pointer-events-none select-none"
        style={{
          backgroundImage: grainUrl,
          backgroundSize: '512px 512px',
          backgroundRepeat: 'repeat',
          filter: isToDark ? 'grayscale(1) brightness(0.42) contrast(0.6)' : 'none',
          opacity: isToDark ? 0.06 : 0.22,
          mixBlendMode: isToDark ? 'normal' : 'multiply',
        }}
      />

      <div ref={markRef} className="relative z-10 flex flex-col items-center gap-3.5" style={{ opacity: 0 }}>
        <div className="w-12 h-12" style={{ color: inkColor }}>
          <DOODLES.Logo className="w-full h-full" />
        </div>
        <div
          ref={lineRef}
          className="h-[1.5px] w-16 origin-center"
          style={{ backgroundColor: accentColor, transform: 'scaleX(0)' }}
        />
        <span
          className="font-label text-[11px] uppercase tracking-[0.28em]"
          style={{ color: mutedColor }}
        >
          {isLightToDark ? 'Night paper' : 'Day paper'}
        </span>
      </div>
    </div>
  );
};

export default ThemeTransitionOverlay;
