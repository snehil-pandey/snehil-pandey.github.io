/**
 * Genuine readiness utilities for initial loading (PageIntro) and
 * direction-aware theme switching (ThemeTransitionOverlay).
 *
 * Guarantees:
 * - Tracks explicit named tasks via `readinessCoordinator` (never fake timers).
 * - Only waits for genuinely critical / currently visible viewport assets & washes.
 * - Uses shared bounded `imageCache` to deduplicate image fetches & `img.decode()`.
 * - Never silently treats failed or timed-out images as succeeded.
 * - Honours cancellation/supersession cleanly for rapid theme switches.
 */

import type { ThemeMode } from '../data/themeAssets';
import { loadImageCached } from './imageCache';
import {
  createReadinessScope,
  getCriticalHeroWashUrls,
  getVisibleWashUrls,
  type ReadinessScope,
  type ReadinessSnapshot,
  type ReadinessState,
} from './readinessCoordinator';

export interface ReadinessResult {
  ready: boolean;
  degraded: boolean;
  cancelled: boolean;
  timedOut: boolean;
  state: ReadinessState;
  failed: string[];
  degradedTasks: string[];
  snapshot: ReadinessSnapshot;
}

const CRITICAL_FONT_FAMILIES = ['Cormorant', 'Lato', 'Source Code Pro'];

export function waitForFrames(count = 2, signal?: AbortSignal): Promise<void> {
  if (typeof window === 'undefined' || typeof requestAnimationFrame !== 'function') {
    return Promise.resolve();
  }
  if (signal?.aborted) return Promise.resolve();

  return new Promise((resolve) => {
    let remaining = Math.max(1, count);
    let rafId = 0;

    const cleanup = () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (signal) signal.removeEventListener('abort', onAbort);
    };

    const onAbort = () => {
      cleanup();
      resolve();
    };

    if (signal) {
      signal.addEventListener('abort', onAbort, { once: true });
    }

    const tick = () => {
      remaining -= 1;
      if (remaining <= 0) {
        cleanup();
        resolve();
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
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

function getExpectedThemeTokensResolved(targetTheme?: ThemeMode): boolean {
  if (typeof document === 'undefined') return true;
  const root = document.documentElement;
  const active = root.dataset.theme;
  if (targetTheme && active !== targetTheme) return false;
  if (!targetTheme && active !== 'light' && active !== 'dark') return false;
  const bg = getComputedStyle(root).getPropertyValue('--bg').trim();
  return bg.length > 0;
}

async function waitForImgElement(
  img: HTMLImageElement,
  timeoutMs: number,
  signal?: AbortSignal,
): Promise<{ ok: boolean; status: 'loaded' | 'failed' | 'timeout' | 'aborted'; label: string }> {
  const label = img.currentSrc || img.src || img.alt || 'image';

  if (signal?.aborted) {
    return { ok: false, status: 'aborted', label };
  }

  // Already loaded & has valid dimensions
  if (img.complete && img.naturalWidth > 0) {
    if (typeof img.decode === 'function') {
      try {
        await Promise.race([
          img.decode(),
          new Promise<void>((resolve) => window.setTimeout(resolve, Math.min(timeoutMs, 350))),
        ]);
      } catch {
        // decode() can reject on already-decoded or SVG images even when naturalWidth > 0
      }
    }
    return { ok: true, status: 'loaded', label };
  }

  // Already finished loading with broken naturalWidth
  if (img.complete && img.naturalWidth === 0 && (img.currentSrc || img.getAttribute('src'))) {
    return { ok: false, status: 'failed', label };
  }

  return new Promise((resolve) => {
    let settled = false;
    let timer: number | undefined;

    const cleanup = () => {
      if (timer !== undefined) window.clearTimeout(timer);
      img.removeEventListener('load', onLoad);
      img.removeEventListener('error', onError);
      signal?.removeEventListener('abort', onAbort);
    };

    const done = (ok: boolean, status: 'loaded' | 'failed' | 'timeout' | 'aborted') => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve({ ok, status, label });
    };

    const onLoad = () => {
      if (img.naturalWidth === 0) {
        done(false, 'failed');
        return;
      }
      if (typeof img.decode === 'function') {
        img
          .decode()
          .then(() => done(true, 'loaded'))
          .catch(() => done(img.complete && img.naturalWidth > 0, img.naturalWidth > 0 ? 'loaded' : 'failed'));
      } else {
        done(true, 'loaded');
      }
    };
    const onError = () => done(false, 'failed');
    const onAbort = () => done(false, 'aborted');

    timer = window.setTimeout(() => done(false, 'timeout'), timeoutMs);
    img.addEventListener('load', onLoad, { once: true });
    img.addEventListener('error', onError, { once: true });
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

async function checkFontsTask(scope: ReadinessScope, timeoutMs: number): Promise<void> {
  const taskId = 'fonts:critical';
  scope.registerTask(taskId, false); // Degrade gracefully to fallback fonts rather than hard-failing

  if (typeof document === 'undefined' || !document.fonts?.ready) {
    scope.resolveTask(taskId, 'ready', 'Font Loading API unavailable');
    return;
  }

  let timer: number | undefined;
  const onAbort = () => {
    if (timer !== undefined) window.clearTimeout(timer);
  };
  scope.signal.addEventListener('abort', onAbort, { once: true });

  const outcome = await Promise.race([
    document.fonts.ready.then(() => 'ready' as const).catch(() => 'error' as const),
    new Promise<'timeout'>((resolve) => {
      timer = window.setTimeout(() => resolve('timeout'), Math.min(timeoutMs, 1800));
    }),
  ]);
  onAbort();
  scope.signal.removeEventListener('abort', onAbort);

  if (scope.isCancelled()) {
    scope.resolveTask(taskId, 'cancelled');
    return;
  }

  if (outcome === 'timeout') {
    scope.resolveTask(taskId, 'degraded', 'Font loading timed out; continuing with fallback metrics');
    return;
  }
  if (outcome === 'error') {
    scope.resolveTask(taskId, 'degraded', 'document.fonts.ready rejected');
    return;
  }

  const missing: string[] = [];
  CRITICAL_FONT_FAMILIES.forEach((family) => {
    const loaded = Array.from(document.fonts).some(
      (f) => f.family.replace(/["']/g, '').toLowerCase().includes(family.toLowerCase()) && f.status === 'loaded',
    );
    if (!loaded) missing.push(family);
  });

  if (missing.length > 0) {
    scope.resolveTask(taskId, 'degraded', `Missing/fallback font families: ${missing.join(', ')}`);
  } else {
    scope.resolveTask(taskId, 'ready');
  }
}

function toResult(snapshot: ReadinessSnapshot, timedOut: boolean): ReadinessResult {
  return {
    ready: !snapshot.cancelled && snapshot.state === 'ready',
    degraded: snapshot.state === 'degraded-ready' || snapshot.degradedTasks.length > 0,
    cancelled: snapshot.cancelled,
    timedOut,
    state: snapshot.state,
    failed: snapshot.failedCritical,
    degradedTasks: snapshot.degradedTasks,
    snapshot,
  };
}

/**
 * Waits for genuine critical resources needed for the first usable Hero view:
 * 1. Resolved `data-theme` attribute & CSS theme tokens.
 * 2. Critical webfonts (degrades cleanly if a font fails or times out).
 * 3. Hero portrait LCP image (`#hero img.portrait`) loaded & decoded.
 * 4. Critical visible Hero `WatercolorWash` images loaded & decoded via shared cache.
 * 5. Initial browser layout & paint commit frames.
 */
export async function waitForInitialReadiness(
  timeoutMs = 2800,
  externalScope?: ReadinessScope,
): Promise<ReadinessResult> {
  const scope = externalScope ?? createReadinessScope('initial-load');
  const ownsScope = !externalScope;
  let timedOut = false;

  scope.setState('preparing');
  scope.registerTask('theme:root', true);
  const themeOk = getExpectedThemeTokensResolved();
  scope.resolveTask('theme:root', themeOk ? 'ready' : 'degraded', themeOk ? undefined : 'Theme tokens not yet resolved');

  // Allow initial React tree & wash registrations to commit for 1 frame
  await waitForFrames(1, scope.signal);
  if (scope.isCancelled()) {
    return toResult(ownsScope ? scope.finalize() : scope.getSnapshot(), false);
  }

  scope.setState('waiting-for-critical');

  const fontsPromise = checkFontsTask(scope, timeoutMs);

  const heroImg =
    typeof document !== 'undefined'
      ? (document.querySelector('#hero img.portrait') as HTMLImageElement | null)
      : null;
  let heroImgPromise: Promise<void> = Promise.resolve();
  if (heroImg) {
    scope.registerTask('hero:portrait', true);
    heroImgPromise = waitForImgElement(heroImg, timeoutMs, scope.signal).then((res) => {
      if (scope.isCancelled() || res.status === 'aborted') {
        scope.resolveTask('hero:portrait', 'cancelled');
      } else if (res.ok) {
        scope.resolveTask('hero:portrait', 'ready');
      } else if (res.status === 'timeout') {
        timedOut = true;
        scope.resolveTask('hero:portrait', 'degraded', `Timed out loading ${res.label}`);
      } else {
        scope.resolveTask('hero:portrait', 'failed', `Failed loading ${res.label}`);
      }
    });
  }

  const washUrls = getCriticalHeroWashUrls().filter((u) => !u.startsWith('data:'));
  const washPromises = washUrls.map((url, idx) => {
    const taskId = `hero:wash:${idx}`;
    scope.registerTask(taskId, false); // Washes have static fallback if one fails
    return loadImageCached(url, { timeoutMs, signal: scope.signal }).then((res) => {
      if (scope.isCancelled() || res.status === 'aborted') {
        scope.resolveTask(taskId, 'cancelled');
      } else if (res.ok) {
        scope.resolveTask(taskId, 'ready');
      } else if (res.status === 'timeout') {
        timedOut = true;
        scope.resolveTask(taskId, 'degraded', `Timed out loading ${url}`);
      } else {
        scope.resolveTask(taskId, 'failed', res.error || `Failed loading ${url}`);
      }
    });
  });

  await Promise.all([fontsPromise, heroImgPromise, ...washPromises]);
  if (scope.isCancelled()) {
    return toResult(ownsScope ? scope.finalize() : scope.getSnapshot(), timedOut);
  }

  scope.setState('rendering');
  await waitForFrames(2, scope.signal);

  const snapshot = ownsScope ? scope.finalize() : scope.getSnapshot();
  return toResult(snapshot, timedOut);
}

/**
 * Waits for genuine destination-theme readiness after committing `data-theme`:
 * 1. Verifies `document.documentElement.dataset.theme === targetTheme` & CSS vars resolved.
 * 2. Waits for currently visible viewport non-`data:` `<img>` elements to load & decode.
 * 3. Waits for currently visible `WatercolorWash` canvases' target-theme assets via `imageCache`.
 * 4. Confirms paint commit via `requestAnimationFrame`.
 * Never waits for offscreen lazy sections, and cancels immediately if superseded.
 */
export async function waitForThemeReadiness(
  targetTheme: ThemeMode,
  timeoutMs = 1800,
  externalScope?: ReadinessScope,
): Promise<ReadinessResult> {
  const scope = externalScope ?? createReadinessScope(`theme:${targetTheme}`);
  const ownsScope = !externalScope;
  let timedOut = false;

  scope.setState('preparing');

  // Let React commit updated `data-theme`, CSS vars, `<img>` srcs, and wash targets
  await waitForFrames(2, scope.signal);
  if (scope.isCancelled()) {
    return toResult(ownsScope ? scope.finalize() : scope.getSnapshot(), false);
  }

  scope.registerTask('theme:commit', true);
  const rootCommitted = getExpectedThemeTokensResolved(targetTheme);
  scope.resolveTask(
    'theme:commit',
    rootCommitted ? 'ready' : 'failed',
    rootCommitted ? undefined : `Expected data-theme="${targetTheme}", got "${document.documentElement.dataset.theme}"`,
  );

  scope.setState('waiting-for-critical');

  const visibleImgs = Array.from(document.querySelectorAll('img')).filter((img) => {
    if (!isInViewport(img)) return false;
    const src = img.currentSrc || img.getAttribute('src') || '';
    if (!src || src.startsWith('data:')) return false;
    return true;
  });

  const imgTasks = visibleImgs.map((img, idx) => {
    const label = img.currentSrc || img.getAttribute('src') || `img-${idx}`;
    const taskId = `theme:img:${idx}`;
    scope.registerTask(taskId, false);
    return waitForImgElement(img, timeoutMs, scope.signal).then((res) => {
      if (scope.isCancelled() || res.status === 'aborted') {
        scope.resolveTask(taskId, 'cancelled');
      } else if (res.ok) {
        scope.resolveTask(taskId, 'ready');
      } else if (res.status === 'timeout') {
        timedOut = true;
        scope.resolveTask(taskId, 'degraded', `Timed out loading ${label}`);
      } else {
        scope.resolveTask(taskId, 'failed', `Failed loading ${label}`);
      }
    });
  });

  // Track visible WatercolorWash canvases' target-theme images directly via shared cache
  const visibleWashes = getVisibleWashUrls().filter((u) => !u.startsWith('data:'));
  const washTasks = visibleWashes.map((url, idx) => {
    const taskId = `theme:wash:${idx}`;
    scope.registerTask(taskId, false);
    return loadImageCached(url, { timeoutMs, signal: scope.signal }).then((res) => {
      if (scope.isCancelled() || res.status === 'aborted') {
        scope.resolveTask(taskId, 'cancelled');
      } else if (res.ok) {
        scope.resolveTask(taskId, 'ready');
      } else if (res.status === 'timeout') {
        timedOut = true;
        scope.resolveTask(taskId, 'degraded', `Timed out loading ${url}`);
      } else {
        scope.resolveTask(taskId, 'failed', res.error || `Failed loading ${url}`);
      }
    });
  });

  await Promise.all([...imgTasks, ...washTasks]);
  if (scope.isCancelled()) {
    return toResult(ownsScope ? scope.finalize() : scope.getSnapshot(), timedOut);
  }

  scope.setState('rendering');
  await waitForFrames(2, scope.signal);

  const snapshot = ownsScope ? scope.finalize() : scope.getSnapshot();
  return toResult(snapshot, timedOut);
}
