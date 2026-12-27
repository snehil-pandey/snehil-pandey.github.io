import React, { useEffect, useRef, useState } from 'react';
import { isWatercolorSupported, renderWatercolorFrame } from '../src/utils/watercolorEngine';
import { registerWash, setWashState, unregisterWash } from '../src/utils/washCoordinator';
import { isPageVisible, subscribeVisibility } from '../src/utils/visibility';
import { useTheme } from '../src/hooks/useTheme';

interface WatercolorWashProps {
  src: string;
  className?: string;
  /** Seconds to wait after entering view (or hero start) before blooming */
  delay?: number;
  /** Total bloom duration in seconds after delay */
  duration?: number;
  /** Noise seed so each wash creeps with a distinct organic shape */
  seed?: number;
  /** Distance multiplier controlling creep speed across the wash */
  spread?: number;
  /** If true, blooms immediately (controlled by `active`) instead of waiting for IntersectionObserver */
  immediate?: boolean;
  /** Gate for immediate mode (e.g. hero waits until intro / previous stage completes) */
  active?: boolean;
  /** Optional callback fired once this wash finishes blooming */
  onComplete?: () => void;
  style?: React.CSSProperties;
}

const WatercolorWash: React.FC<WatercolorWashProps> = ({
  src,
  className = '',
  delay = 0,
  duration = 4.2,
  seed = 11,
  spread = 3.2,
  immediate = false,
  active = true,
  onComplete,
  style,
}) => {
  const { isDark } = useTheme();
  const edgeSign = isDark ? 0.55 : -1.0;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fallback, setFallback] = useState(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const completedRef = useRef(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || !isWatercolorSupported()) {
      setFallback(true);
      if (!completedRef.current) {
        completedRef.current = true;
        onCompleteRef.current?.();
      }
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx2d = canvas.getContext('2d');
    if (!ctx2d) {
      setFallback(true);
      if (!completedRef.current) {
        completedRef.current = true;
        onCompleteRef.current?.();
      }
      return;
    }

    let alive = true;
    let raf = 0;
    let started = false;
    let loaded = false;
    let img: HTMLImageElement | null = null;
    let io: IntersectionObserver | null = null;
    let unsubVis: (() => void) | null = null;
    let docVisible = isPageVisible();
    let inView = immediate;
    let activeStart = 0;
    let accumulatedMs = 0;
    let lastDraw = -1;
    let washId: string | null = null;

    const shouldRun = () => docVisible && (immediate || inView);

    const stopLoop = () => {
      if (started && activeStart > 0) {
        accumulatedMs += performance.now() - activeStart;
        activeStart = 0;
      }
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    const renderAt = (elapsed: number) => {
      if (!img || !img.naturalWidth || !alive) return;
      // Adaptive cap for fast blitting while preserving soft watercolor edges
      const maxDim = window.innerWidth < 768 ? 320 : 420;
      const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.max(1, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      const ok = renderWatercolorFrame(ctx2d, w, h, src, img, elapsed, seed, spread, edgeSign);
      if (!ok) {
        setFallback(true);
        if (!completedRef.current) {
          completedRef.current = true;
          io?.disconnect();
          io = null;
          if (washId !== null) setWashState(washId, 'completed');
          onCompleteRef.current?.();
        }
      }
    };

    // If this wash already finished blooming once (e.g. theme changed or scrolled back),
    // swap the texture immediately in its settled state — NEVER replay the entrance bloom!
    if (completedRef.current) {
      const image = new Image();
      image.decoding = 'async';
      image.onload = () => {
        if (!alive) return;
        img = image;
        renderAt(duration);
      };
      image.onerror = () => {
        if (alive) setFallback(true);
      };
      image.src = src;
      return () => {
        alive = false;
      };
    }

    washId = registerWash(canvas, 'pending');

    const markComplete = () => {
      if (completedRef.current) return;
      completedRef.current = true;
      stopLoop();
      io?.disconnect();
      io = null;
      if (washId !== null) setWashState(washId, 'completed');
      onCompleteRef.current?.();
    };

    const minFrameGap = 1 / 30;
    const totalTime = delay + duration;

    const tick = (now: number) => {
      raf = 0;
      if (!alive || !shouldRun() || completedRef.current) return;
      if (activeStart === 0) activeStart = now;
      const t = (accumulatedMs + (now - activeStart)) / 1000;
      const elapsed = t - delay;
      if (elapsed >= 0 && (lastDraw < 0 || t - lastDraw >= minFrameGap)) {
        lastDraw = t;
        renderAt(elapsed);
      }
      if (t < totalTime) {
        raf = requestAnimationFrame(tick);
      } else {
        renderAt(duration);
        markComplete();
      }
    };

    const startBloom = () => {
      if (completedRef.current || !alive || !img || !img.complete || !img.naturalWidth) return;
      if (!started) {
        started = true;
        if (washId !== null) setWashState(washId, 'running');
      }
      if (shouldRun() && !raf) {
        activeStart = 0;
        raf = requestAnimationFrame(tick);
      }
    };

    unsubVis = subscribeVisibility((vis) => {
      if (!alive || completedRef.current) return;
      docVisible = vis;
      if (!vis) {
        stopLoop();
      } else if (started && shouldRun() && !raf) {
        activeStart = 0;
        raf = requestAnimationFrame(tick);
      }
    });

    const loadImage = () => {
      if (loaded || !alive) return;
      loaded = true;
      const image = new Image();
      image.decoding = 'async';
      image.onload = () => {
        if (!alive) return;
        img = image;
        if (immediate) {
          if (active) startBloom();
        } else if (inView) {
          startBloom();
        }
      };
      image.onerror = () => {
        if (alive) {
          setFallback(true);
          markComplete();
        }
      };
      image.src = src;
    };

    const rect = canvas.getBoundingClientRect();
    const nearViewport = rect.top < window.innerHeight * 1.4 && rect.bottom > -window.innerHeight * 0.4;
    if (immediate) {
      loadImage();
    } else {
      if (nearViewport) {
        inView = true;
        loadImage();
      }
      // Keep observing until bloom completes so off-screen washes stop redrawing immediately
      const scroller = document.getElementById('portfolio-scroll-container');
      io = new IntersectionObserver(
        (entries) => {
          if (!alive || completedRef.current) return;
          const visibleNow = entries.some((e) => e.isIntersecting);
          inView = visibleNow;
          if (visibleNow) {
            if (!loaded) loadImage();
            else startBloom();
          } else {
            stopLoop();
          }
        },
        { root: scroller ?? null, threshold: 0.01, rootMargin: '25% 0px 25% 0px' },
      );
      io.observe(canvas);
    }

    return () => {
      alive = false;
      stopLoop();
      io?.disconnect();
      unsubVis?.();
      if (washId !== null) unregisterWash(washId);
    };
  }, [src, delay, duration, seed, spread, immediate, active, edgeSign]);

  if (fallback) {
    return (
      <img
        src={src}
        alt=""
        aria-hidden="true"
        loading={immediate ? 'eager' : 'lazy'}
        decoding="async"
        className={className}
        style={style}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
      style={style}
    />
  );
};

export default WatercolorWash;
