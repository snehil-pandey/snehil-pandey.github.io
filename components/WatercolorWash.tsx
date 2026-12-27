import React, { useEffect, useRef, useState } from 'react';
import {
  isWatercolorSupported,
  renderWatercolorFrame,
  subscribeWatercolorContext,
} from '../src/utils/watercolorEngine';
import {
  getWashDimensions,
  getWashFrameGapSec,
  recordWashFrame,
  subscribeWashQuality,
} from '../src/utils/washQuality';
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
  const [contextEpoch, setContextEpoch] = useState(0);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const completedRef = useRef(false);
  // Track the highest settled canvas resolution so finished washes never step down
  // on a later quality drop, theme switch, or resize.
  const settledSizeRef = useRef<{ w: number; h: number } | null>(null);

  // Listen for WebGL context loss / restore across the single shared context.
  // On loss -> show static <img> fallback immediately (no blank wash).
  // On restore -> bump epoch so canvas re-mounts and redraws without replaying completed blooms.
  useEffect(() => {
    return subscribeWatercolorContext((event) => {
      if (event === 'lost') {
        setFallback(true);
      } else {
        setFallback(false);
        setContextEpoch((n) => n + 1);
      }
    });
  }, []);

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
    let unsubQuality: (() => void) | null = null;
    let docVisible = isPageVisible();
    let inView = immediate;
    let activeStart = 0;
    let accumulatedMs = 0;
    let lastDraw = -1;
    let lastTickNow = 0;
    let washId: string | null = null;

    const shouldRun = () => docVisible && (immediate || inView);

    const stopLoop = () => {
      if (started && activeStart > 0) {
        accumulatedMs += performance.now() - activeStart;
        activeStart = 0;
      }
      lastTickNow = 0;
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    const renderAt = (elapsed: number, preserveSettledFloor = false) => {
      if (!img || !img.naturalWidth || !alive) return;
      let { w, h } = getWashDimensions(img.naturalWidth, img.naturalHeight, window.innerWidth);
      if (preserveSettledFloor && settledSizeRef.current) {
        w = Math.min(img.naturalWidth, Math.max(w, settledSizeRef.current.w));
        h = Math.min(img.naturalHeight, Math.max(h, settledSizeRef.current.h));
      }
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      const ok = renderWatercolorFrame(ctx2d, w, h, src, img, elapsed, seed, spread, edgeSign);
      if (ok && elapsed >= duration) {
        settledSizeRef.current = { w, h };
      }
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

    // If this wash already finished blooming once (e.g. theme changed, context restored, or scrolled back),
    // redraw immediately in its settled state at the current level or higher — NEVER replay the bloom
    // and NEVER downgrade below its settled resolution.
    if (completedRef.current) {
      const image = new Image();
      image.decoding = 'async';
      image.onload = () => {
        if (!alive) return;
        img = image;
        renderAt(duration, true);
      };
      image.onerror = () => {
        if (alive) setFallback(true);
      };
      image.src = src;

      let resizeTimer: number | null = null;
      const onResize = () => {
        if (resizeTimer !== null) window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(() => {
          resizeTimer = null;
          if (!alive || !img) return;
          renderAt(duration, true);
        }, 150);
      };
      window.addEventListener('resize', onResize, { passive: true });

      return () => {
        alive = false;
        if (resizeTimer !== null) window.clearTimeout(resizeTimer);
        window.removeEventListener('resize', onResize);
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

    const totalTime = delay + duration;

    const tick = (now: number) => {
      raf = 0;
      if (!alive || !shouldRun() || completedRef.current) return;
      if (activeStart === 0) activeStart = now;
      if (lastTickNow > 0) {
        recordWashFrame(now - lastTickNow, now);
      }
      lastTickNow = now;
      const t = (accumulatedMs + (now - activeStart)) / 1000;
      const elapsed = t - delay;
      const minFrameGap = getWashFrameGapSec();
      if (elapsed >= 0 && (lastDraw < 0 || minFrameGap === 0 || t - lastDraw >= minFrameGap)) {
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
        lastTickNow = 0;
        raf = requestAnimationFrame(tick);
      }
    };

    // Quality changes apply ONLY to washes that are still animating or not yet started.
    // Finished washes keep their settled resolution until a theme switch or resize.
    unsubQuality = subscribeWashQuality(() => {
      if (!alive || !img || completedRef.current) return;
      lastDraw = -1;
      const currentT = (accumulatedMs + (activeStart > 0 ? performance.now() - activeStart : 0)) / 1000;
      if (currentT >= delay) {
        renderAt(Math.min(duration, currentT - delay));
      }
    });

    unsubVis = subscribeVisibility((vis) => {
      if (!alive || completedRef.current) return;
      docVisible = vis;
      if (!vis) {
        stopLoop();
      } else if (started && shouldRun() && !raf) {
        activeStart = 0;
        lastTickNow = 0;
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
      unsubQuality?.();
      if (washId !== null) unregisterWash(washId);
    };
  }, [src, delay, duration, seed, spread, immediate, active, edgeSign, contextEpoch]);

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
