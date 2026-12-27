/**
 * Shared, bounded readiness utilities for initial loading (PageIntro)
 * and direction-aware theme switching (ThemeTransitionOverlay).
 *
 * Guarantees:
 * - Never rejects or deadlocks a loader (bounded timeouts + error fallbacks).
 * - Only waits for critical / currently visible viewport assets, never offscreen lazy images.
 * - Uses browser-native `document.fonts.ready`, `img.decode()`, and `requestAnimationFrame`.
 */

export interface ReadinessResult {
  ready: boolean;
  timedOut: boolean;
  failed: string[];
}

export function waitForFrames(count = 2): Promise<void> {
  if (typeof window === 'undefined' || typeof requestAnimationFrame !== 'function') {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    let remaining = Math.max(1, count);
    const tick = () => {
      remaining -= 1;
      if (remaining <= 0) {
        resolve();
      } else {
        requestAnimationFrame(tick);
      }
    };
    requestAnimationFrame(tick);
  });
}

function isInViewport(el: Element): boolean {
  const rect = el.getBoundingClientRect();
  return (
    rect.width > 0 &&
    rect.height > 0 &&
    rect.bottom > 0 &&
    rect.top < window.innerHeight &&
    rect.right > 0 &&
    rect.left < window.innerWidth
  );
}

function waitForImage(img: HTMLImageElement, timeoutMs: number): Promise<string | null> {
  const label = img.currentSrc || img.src || img.alt || 'image';

  // Already loaded & decoded
  if (img.complete && img.naturalWidth > 0) {
    if (typeof img.decode === 'function') {
      return Promise.race([
        img.decode().then(() => null).catch(() => null),
        new Promise<null>((r) => window.setTimeout(() => r(null), Math.min(timeoutMs, 350))),
      ]);
    }
    return Promise.resolve(null);
  }

  return new Promise((resolve) => {
    let settled = false;
    const done = (failedSrc: string | null) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      img.removeEventListener('load', onLoad);
      img.removeEventListener('error', onError);
      resolve(failedSrc);
    };

    const onLoad = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(() => done(null)).catch(() => done(null));
      } else {
        done(null);
      }
    };
    const onError = () => done(label);

    const timer = window.setTimeout(() => done(null), timeoutMs);
    img.addEventListener('load', onLoad, { once: true });
    img.addEventListener('error', onError, { once: true });
  });
}

/**
 * Waits for visible viewport images and browser layout/paint commit
 * after a theme change (`data-theme` swap).
 */
export async function waitForThemeReadiness(timeoutMs = 1200): Promise<ReadinessResult> {
  const failed: string[] = [];
  let timedOut = false;

  // Let React commit updated asset URLs and CSS custom properties
  await waitForFrames(2);

  const visibleImgs = Array.from(document.querySelectorAll('img')).filter((img) => {
    if (!isInViewport(img)) return false;
    const src = img.getAttribute('src') || '';
    if (!src) return false;
    // Skip inline data URIs (already in memory)
    if (src.startsWith('data:')) return false;
    return true;
  });

  const timeoutPromise = new Promise<'timeout'>((resolve) =>
    window.setTimeout(() => resolve('timeout'), timeoutMs),
  );

  const checksPromise = Promise.all(
    visibleImgs.map((img) => waitForImage(img, timeoutMs)),
  ).then((results) => {
    results.forEach((f) => {
      if (f) failed.push(f);
    });
    return 'ok' as const;
  });

  const outcome = await Promise.race([checksPromise, timeoutPromise]);
  if (outcome === 'timeout') {
    timedOut = true;
  }

  // One final paint frame so styles/assets are composited before lifting veil
  await waitForFrames(1);

  return { ready: !timedOut, timedOut, failed };
}

/**
 * Waits for critical initial resources needed for the first usable Hero view:
 * - Required webfonts (`document.fonts.ready`)
 * - Hero portrait LCP image (`#hero img.portrait`)
 * - Initial browser layout & paint frames
 * Bounded by `timeoutMs` so a slow/failed resource never blocks entry forever.
 */
export async function waitForInitialReadiness(timeoutMs = 2500): Promise<ReadinessResult> {
  const failed: string[] = [];
  let timedOut = false;

  const fontsTask =
    typeof document !== 'undefined' && document.fonts?.ready
      ? document.fonts.ready.then(() => null).catch(() => null)
      : Promise.resolve(null);

  const heroImg =
    typeof document !== 'undefined'
      ? (document.querySelector('#hero img.portrait') as HTMLImageElement | null)
      : null;
  const heroTask = heroImg ? waitForImage(heroImg, timeoutMs) : Promise.resolve(null);

  const timeoutPromise = new Promise<'timeout'>((resolve) =>
    window.setTimeout(() => resolve('timeout'), timeoutMs),
  );

  const outcome = await Promise.race([
    Promise.all([fontsTask, heroTask]).then(([, heroErr]) => {
      if (heroErr) failed.push(heroErr);
      return 'ok' as const;
    }),
    timeoutPromise,
  ]);

  if (outcome === 'timeout') {
    timedOut = true;
  }

  await waitForFrames(2);

  return { ready: !timedOut, timedOut, failed };
}
