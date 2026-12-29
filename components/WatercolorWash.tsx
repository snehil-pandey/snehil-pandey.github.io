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
import { loadImageCached } from '../src/utils/imageCache';
import {
  registerWashTarget,
  unregisterWashTarget,
  updateWashTarget,
} from '../src/utils/readinessCoordinator';
import { isPageVisible, subscribeVisibility } from '../src/utils/visibility';
import { useTheme } from '../src/hooks/useTheme';

// Shared module-level debounced resize listener so 15–20 washes never register duplicate window listeners
const resizeSubscribers = new Set<() => void>();
let sharedResizeBound = false;
let sharedResizeTimer: number | null = null;

function subscribeSharedResize(cb: () => void): () => void {
  resizeSubscribers.add(cb);
  if (!sharedResizeBound && typeof window !== 'undefined') {
    sharedResizeBound = true;
    window.addEventListener(
      'resize',
      () => {
        if (sharedResizeTimer !== null) window.clearTimeout(sharedResizeTimer);
        sharedResizeTimer = window.setTimeout(() => {
          sharedResizeTimer = null;
          resizeSubscribers.forEach((fn) => fn());
        }, 150);
      },
      { passive: true },
    );
  }
  return () => {
    resizeSubscribers.delete(cb);
  };
}

let nextWashTargetId = 1;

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
  const targetIdRef = useRef<string>(`wash-${nextWashTargetId++}`);
  // Track the highest settled canvas resolution so finished washes never step down
  // on a later quality drop, theme switch, or resize.
  const settledSizeRef = useRef<{ w: number; h: number } | null>(null);

  // Listen for WebGL context loss / restore across the single shared context.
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
    const targetId = targetIdRef.current;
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

    // Register this wash target so initial/theme readiness loaders track visible washes accurately
    registerWashTarget(targetId, canvas, src, immediate);

    const abortController = new AbortController();
    let alive = true;
    let raf = 0;
    let started = false;
    let loaded = false;
    let img: HTMLImageElement | null = null;
    let io: IntersectionObserver | null = null;
    let unsubVis: (() => void) | null = null;
    let unsubQuality: (() => void) | null = null;
    let unsubResize: (() => void) | null = null;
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

    const renderAt = (elapsed: number, preserveSettledFloor = false): boolean => {
      if (!img || !img.naturalWidth || !alive) return false;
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
      return ok;
    };

    // If this wash already finished blooming once (e.g. theme changed, context restored),
    // redraw immediately in its settled state — and DEFER offscreen washes until scrolled near view.
    if (completedRef.current) {
      let settledLoaded = false;

      const loadSettled = () => {
        if (settledLoaded || !alive) return;
        settledLoaded = true;
        loadImageCached(src, { signal: abortController.signal, timeoutMs: 10000 }).then((res) => {
          if (!alive || res.status === 'aborted') return;
          if (res.ok && res.img) {
            img = res.img;
            const rendered = renderAt(duration, true);
            updateWashTarget(targetId, src, rendered, !rendered, rendered);
          } else {
            updateWashTarget(targetId, src, false, true, false);
            setFallback(true);
          }
        });
      };

      const rect = canvas.getBoundingClientRect();
      const nearViewport = immediate || (rect.top < window.innerHeight * 1.4 && rect.bottom > -window.innerHeight * 0.4);
      if (nearViewport) {
        loadSettled();
      } else {
        const scroller = document.getElementById('portfolio-scroll-container');
        io = new IntersectionObserver(
          (entries) => {
            if (!alive || settledLoaded) return;
            if (entries.some((e) => e.isIntersecting)) {
              io?.disconnect();
              io = null;
              loadSettled();
            }
          },
          { root: scroller ?? null, threshold: 0.01, rootMargin: '25% 0px 25% 0px' },
        );
        io.observe(canvas);
      }

      unsubResize = subscribeSharedResize(() => {
        if (!alive || !img) return;
        renderAt(duration, true);
      });

      return () => {
        alive = false;
        abortController.abort();
        io?.disconnect();
        unsubResize?.();
        unregisterWashTarget(targetId);
      };
    }

    // Clear stale pixels from a previous theme while an uncompleted wash reloads
    if (canvas.width > 0 && canvas.height > 0) {
      ctx2d.clearRect(0, 0, canvas.width, canvas.height);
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
      loadImageCached(src, { signal: abortController.signal, timeoutMs: 10000 }).then((res) => {
        if (!alive || res.status === 'aborted') return;
        if (res.ok && res.img) {
          img = res.img;
          if (immediate) {
            if (active) startBloom();
            updateWashTarget(targetId, src, true, false, true);
          } else if (inView) {
            startBloom();
            updateWashTarget(targetId, src, true, false, true);
          } else {
            updateWashTarget(targetId, src, true, false, false);
          }
        } else {
          updateWashTarget(targetId, src, false, true, false);
          setFallback(true);
          markComplete();
        }
      });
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
      abortController.abort();
      stopLoop();
      io?.disconnect();
      unsubVis?.();
      unsubQuality?.();
      unsubResize?.();
      unregisterWashTarget(targetId);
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
