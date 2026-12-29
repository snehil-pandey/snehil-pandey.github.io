import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { useThemeTransition } from '../src/hooks/useTheme';
import { createReadinessScope } from '../src/utils/readinessCoordinator';
import { waitForThemeReadiness } from '../src/utils/themeReadiness';
import { loadImageCached } from '../src/utils/imageCache';
import { DOODLES } from '../constants';

/**
 * Dedicated, readiness-gated, direction-aware theme-switch veil.
 *
 * Explicit lifecycle per monotonic `operationId`:
 *   covering -> applying -> waiting-for-readiness -> revealing -> complete/idle
 *
 * Rapid repeated theme switches cancel the obsolete readiness scope immediately
 * so a stale theme can never commit or reveal out of order.
 */
const ThemeTransitionOverlay: React.FC = () => {
  const { transition, setTransitionPhase, commitTransitionTheme, finishTransition } = useThemeTransition();
  const veilRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!transition.active) return;

    const myOpId = transition.operationId;
    const targetTheme = transition.toTheme;
    const scope = createReadinessScope(`theme:${targetTheme}`);
    let cancelled = false;
    const isStale = () => cancelled || scope.isCancelled();

    const veil = veilRef.current;
    const mark = markRef.current;
    const line = lineRef.current;
    if (!veil || !mark || !line) {
      if (commitTransitionTheme(myOpId)) {
        finishTransition(myOpId);
      }
      scope.cancel('missing-overlay-refs');
      return;
    }

    // Warm the destination veil grain texture immediately while covering
    const veilGrainPath =
      targetTheme === 'dark'
        ? '/assets/dark/textures/light/ivory-grain.webp'
        : '/assets/textures/ivory-paper-grain.png';
    void loadImageCached(veilGrainPath, { timeoutMs: 10000, signal: scope.signal });

    let revealTl: gsap.core.Timeline | null = null;

    const coverTl = gsap.timeline({
      onComplete: async () => {
        if (isStale()) return;

        // Stage C — Apply destination theme atomically while veil covers the viewport
        setTransitionPhase('applying', myOpId, 'pending');
        const committed = commitTransitionTheme(myOpId);
        if (!committed || isStale()) return;

        // Stage D — Wait for genuine destination readiness (root tokens, theme-matched <img>/<picture>, CSS textures, rendered WatercolorWash canvases & FooterVine)
        setTransitionPhase('waiting-for-readiness', myOpId, 'pending');
        const result = await waitForThemeReadiness(targetTheme, 10000, scope);

        if (isStale()) return;

        const finalized = scope.finalize();
        const readinessTag =
          finalized.state === 'failed'
            ? 'failed'
            : finalized.state === 'degraded-ready' || result.degraded
              ? 'degraded-ready'
              : 'ready';

        // Stage E — Reveal destination theme only after both covering & readiness resolve
        setTransitionPhase('revealing', myOpId, readinessTag);
        revealTl = gsap.timeline({
          onComplete: () => {
            if (isStale()) return;
            setTransitionPhase('complete', myOpId, readinessTag);
            finishTransition(myOpId);
          },
        });
        revealTl.to(mark, { opacity: 0, y: -4, duration: 0.18, ease: 'power2.in' });
        revealTl.to(veil, { opacity: 0, duration: 0.28, ease: 'power2.out' }, '-=0.1');
      },
    });

    // Stage B — Covering choreography
    coverTl.fromTo(
      veil,
      { opacity: 0 },
      { opacity: 1, duration: 0.26, ease: 'power2.inOut' },
    );
    coverTl.fromTo(
      mark,
      { opacity: 0, scale: 0.94, y: 6 },
      { opacity: 1, scale: 1, y: 0, duration: 0.22, ease: 'power2.out' },
      '-=0.1',
    );
    coverTl.fromTo(
      line,
      { scaleX: 0 },
      { scaleX: 1, duration: 0.24, ease: 'power2.inOut' },
      '-=0.16',
    );

    return () => {
      cancelled = true;
      scope.cancel('superseded-or-unmounted');
      coverTl.kill();
      revealTl?.kill();
    };
  }, [
    transition.active,
    transition.operationId,
    transition.fromTheme,
    transition.toTheme,
    setTransitionPhase,
    commitTransitionTheme,
    finishTransition,
  ]);

  if (!transition.active) return null;

  const isLightToDark = transition.fromTheme === 'light' && transition.toTheme === 'dark';
  const isToDark = transition.toTheme === 'dark';
  const isWaiting = transition.phase === 'waiting-for-readiness';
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
          className={`h-[1.5px] w-16 origin-center ${isWaiting ? 'theme-veil-loading' : ''}`}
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
