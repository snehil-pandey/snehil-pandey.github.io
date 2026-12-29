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
  getSurfaceTargetState,
  getVisibleWashEntries,
  type ReadinessScope,
  type ReadinessSnapshot,
  type ReadinessState,
} from './readinessCoordinator';
import { DESKTOP_MQ } from '../constants/breakpoints';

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

function normalizePathname(raw: string): string {
  if (!raw) return '';
  try {
    return new URL(raw, window.location.href).pathname;
  } catch {
    return raw;
  }
}

function isUrlMatchingTheme(url: string, targetTheme: ThemeMode): boolean {
  if (!url) return false;
  return targetTheme === 'dark' ? url.includes('/assets/dark/') : !url.includes('/assets/dark/');
}

function getImageThemeCheck(img: HTMLImageElement, targetTheme: ThemeMode): () => boolean {
  const parent = img.parentElement;
  if (parent && parent.tagName === 'PICTURE') {
    const sources = Array.from(parent.querySelectorAll('source'));
    const hasDarkSource = sources.some((s) => (s.getAttribute('srcset') || '').includes('/assets/dark/'));
    if (targetTheme === 'dark' && hasDarkSource) {
      return () => (img.currentSrc || '').includes('/assets/dark/');
    }
    if (targetTheme === 'light' && !hasDarkSource) {
      return () => !(img.currentSrc || '').includes('/assets/dark/');
    }
  }

  const attrSrc = img.getAttribute('src') || '';
  const attrSrcSet = img.getAttribute('srcset') || '';

  if (attrSrc.startsWith('data:')) {
    return () => (img.currentSrc || attrSrc).startsWith('data:') && !img.currentSrc.includes('/assets/dark/');
  }

  if (attrSrc.includes('/assets/dark/') || attrSrcSet.includes('/assets/dark/')) {
    return () => (img.currentSrc || '').includes('/assets/dark/');
  }

  if (targetTheme === 'light' && (attrSrc.includes('/assets/') || attrSrcSet.includes('/assets/'))) {
    const expectedPath = attrSrcSet ? '' : normalizePathname(attrSrc);
    return () => {
      const cur = img.currentSrc || '';
      if (cur.includes('/assets/dark/')) return false;
      if (expectedPath && cur) return normalizePathname(cur) === expectedPath;
      return true;
    };
  }

  if (!attrSrcSet && attrSrc) {
    const expectedPath = normalizePathname(attrSrc);
    return () => {
      const cur = img.currentSrc || '';
      return !cur || normalizePathname(cur) === expectedPath;
    };
  }

  return () => true;
}

function extractCssBackgroundUrls(el: Element): string[] {
  const bg = getComputedStyle(el).backgroundImage;
  if (!bg || bg === 'none') return [];
  const urls: string[] = [];
  const regex = /url\(\s*['"]?([^'")]+)['"]?\s*\)/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(bg)) !== null) {
    const raw = match[1]?.trim();
    if (raw && !raw.startsWith('data:')) {
      urls.push(raw);
    }
  }
  return urls;
}

async function waitForImgElement(
  img: HTMLImageElement,
  timeoutMs: number,
  signal?: AbortSignal,
  isTargetSrcApplied?: () => boolean,
): Promise<{ ok: boolean; status: 'loaded' | 'failed' | 'timeout' | 'aborted'; label: string }> {
  const getLabel = () => img.currentSrc || img.getAttribute('src') || img.alt || 'image';

  if (signal?.aborted) {
    return { ok: false, status: 'aborted', label: getLabel() };
  }

  const checkApplied = () => (isTargetSrcApplied ? isTargetSrcApplied() : true);
  const decodeWait = async () => {
    if (typeof img.decode === 'function') {
      try {
        await Promise.race([
          img.decode(),
          new Promise<void>((resolve) => window.setTimeout(resolve, Math.min(timeoutMs, 1500))),
        ]);
      } catch {
        // decode() can reject on already-decoded or SVG images even when naturalWidth > 0
      }
    }
  };

  // Already switched to the expected target src, loaded & has valid dimensions
  if (checkApplied() && img.complete && img.naturalWidth > 0) {
    await decodeWait();
    return { ok: true, status: 'loaded', label: getLabel() };
  }

  // Already finished loading the expected target src with broken naturalWidth
  if (checkApplied() && img.complete && img.naturalWidth === 0 && (img.currentSrc || img.getAttribute('src'))) {
    return { ok: false, status: 'failed', label: getLabel() };
  }

  return new Promise((resolve) => {
    let settled = false;
    let timer: number | undefined;
    let rafId = 0;

    const cleanup = () => {
      if (timer !== undefined) window.clearTimeout(timer);
      if (rafId) cancelAnimationFrame(rafId);
      img.removeEventListener('load', onLoad);
      img.removeEventListener('error', onError);
      signal?.removeEventListener('abort', onAbort);
    };

    const done = (ok: boolean, status: 'loaded' | 'failed' | 'timeout' | 'aborted') => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve({ ok, status, label: getLabel() });
    };

    const finishIfReady = () => {
      if (settled) return;
      if (!checkApplied()) return;
      if (img.complete && img.naturalWidth > 0) {
        if (typeof img.decode === 'function') {
          img
            .decode()
            .then(() => done(true, 'loaded'))
            .catch(() => done(img.complete && img.naturalWidth > 0, img.naturalWidth > 0 ? 'loaded' : 'failed'));
        } else {
          done(true, 'loaded');
        }
      } else if (img.complete && img.naturalWidth === 0 && (img.currentSrc || img.getAttribute('src'))) {
        done(false, 'failed');
      }
    };

    const pollSwap = () => {
      if (settled) return;
      if (checkApplied() && img.complete) {
        finishIfReady();
        return;
      }
      rafId = requestAnimationFrame(pollSwap);
    };

    const onLoad = () => finishIfReady();
    const onError = () => {
      if (checkApplied()) done(false, 'failed');
    };
    const onAbort = () => done(false, 'aborted');

    timer = window.setTimeout(() => done(false, 'timeout'), timeoutMs);
    img.addEventListener('load', onLoad);
    img.addEventListener('error', onError);
    signal?.addEventListener('abort', onAbort, { once: true });
    if (isTargetSrcApplied && !checkApplied()) {
      rafId = requestAnimationFrame(pollSwap);
    }
  });
}

async function waitForVisibleWashesReady(
  targetTheme: ThemeMode,
  timeoutMs: number,
  signal: AbortSignal,
): Promise<{ status: 'ready' | 'timeout' | 'aborted' | 'failed'; detail?: string }> {
  const deadline = performance.now() + timeoutMs;

  while (performance.now() < deadline) {
    if (signal.aborted) return { status: 'aborted' };

    const entries = getVisibleWashEntries();
    if (entries.length === 0) return { status: 'ready' };

    let allDone = true;
    for (const entry of entries) {
      if (entry.src.startsWith('data:')) continue;
      // Wait until React commits the destination theme src to the wash entry
      if (!isUrlMatchingTheme(entry.src, targetTheme)) {
        allDone = false;
        break;
      }
      // Wait until the wash has actually finished loading AND painting onto its canvas (or failed)
      if (!entry.rendered && !entry.failed) {
        allDone = false;
        break;
      }
    }

    if (allDone) {
      const anyFailed = entries.some((e) => e.failed);
      return anyFailed
        ? { status: 'failed', detail: 'One or more visible watercolor washes failed to render' }
        : { status: 'ready' };
    }

    await waitForFrames(1, signal);
  }

  return { status: 'timeout', detail: 'Timed out waiting for visible watercolor washes to render' };
}

async function waitForSurfaceReady(
  id: string,
  targetTheme: ThemeMode,
  timeoutMs: number,
  signal: AbortSignal,
): Promise<{ status: 'ready' | 'timeout' | 'aborted' | 'failed'; detail?: string }> {
  const deadline = performance.now() + timeoutMs;

  while (performance.now() < deadline) {
    if (signal.aborted) return { status: 'aborted' };

    const state = getSurfaceTargetState(id);
    if (!state) return { status: 'ready' };
    if (state.theme === targetTheme && state.ready) return { status: 'ready' };
    if (state.theme === targetTheme && state.failed) {
      return { status: 'failed', detail: `Surface "${id}" failed to render for ${targetTheme}` };
    }

    await waitForFrames(1, signal);
  }

  return { status: 'timeout', detail: `Timed out waiting for surface "${id}" (${targetTheme})` };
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
 * 2. Waits for currently visible viewport `<img>` & `<picture>` elements to switch to the target-theme `currentSrc`, load & decode.
 * 3. Preloads & decodes visible CSS `background-image` textures (paper grain, footer grain, dark tape labels).
 * 4. Waits for currently visible `WatercolorWash` canvases to switch to the target theme AND actually paint onto canvas.
 * 5. Waits for `FooterVine` sprites & canvas draw when `#footer` is visible on desktop.
 * 6. Confirms paint commit via `requestAnimationFrame`.
 * Never waits for offscreen lazy sections, and cancels immediately if superseded.
 */
export async function waitForThemeReadiness(
  targetTheme: ThemeMode,
  timeoutMs = 10000,
  externalScope?: ReadinessScope,
): Promise<ReadinessResult> {
  const scope = externalScope ?? createReadinessScope(`theme:${targetTheme}`);
  const ownsScope = !externalScope;
  let timedOut = false;

  scope.setState('preparing');

  // Let React commit updated `data-theme`, CSS vars, `<picture>`/`<img>` srcs, and wash targets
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

  // 1. Visible <img> and <picture> elements (verify target-theme currentSrc actually applied!)
  const visibleImgs = Array.from(document.querySelectorAll('img')).filter((img) => {
    if (!isInViewport(img)) return false;
    const attrSrc = img.getAttribute('src') || '';
    const src = img.currentSrc || attrSrc;
    if (!src) return false;
    const hasPictureSource = img.parentElement?.tagName === 'PICTURE';
    if (src.startsWith('data:') && !attrSrc.includes('/assets/') && !hasPictureSource) return false;
    return true;
  });

  const imgTasks = visibleImgs.map((img, idx) => {
    const label = img.getAttribute('src') || img.currentSrc || `img-${idx}`;
    const taskId = `theme:img:${idx}`;
    scope.registerTask(taskId, false);
    const checkApplied = getImageThemeCheck(img, targetTheme);
    return waitForImgElement(img, timeoutMs, scope.signal, checkApplied).then((res) => {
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

  // 2. Visible CSS background-image assets (paper grain, footer grain, dark tape chips)
  const bgUrls = new Set<string>();
  const bgCandidates = document.querySelectorAll(
    '.paper-grain, .footer-grain, .highlighter-chip, span.border-light-outline-variant.rounded-sm, [style*="background-image"]',
  );
  bgCandidates.forEach((el) => {
    if (!isInViewport(el)) return;
    extractCssBackgroundUrls(el).forEach((u) => bgUrls.add(u));
  });
  const bgTasks = Array.from(bgUrls).map((url, idx) => {
    const taskId = `theme:bg:${idx}`;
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

  // 3. Preload & wait for visible WatercolorWash canvases to actually paint the destination frame
  const washTaskId = 'theme:washes:rendered';
  scope.registerTask(washTaskId, false);
  const washTask = waitForVisibleWashesReady(targetTheme, timeoutMs, scope.signal).then((res) => {
    if (scope.isCancelled() || res.status === 'aborted') {
      scope.resolveTask(washTaskId, 'cancelled');
    } else if (res.status === 'ready') {
      scope.resolveTask(washTaskId, 'ready');
    } else if (res.status === 'timeout') {
      timedOut = true;
      scope.resolveTask(washTaskId, 'degraded', res.detail);
    } else {
      scope.resolveTask(washTaskId, 'failed', res.detail);
    }
  });

  // 4. Wait for FooterVine theme sprites & draw if footer is visible on desktop
  const footerEl = document.getElementById('footer');
  const isDesktop = typeof window.matchMedia === 'function' && window.matchMedia(DESKTOP_MQ).matches;
  const vineTask: Promise<void> =
    footerEl && isDesktop && isInViewport(footerEl)
      ? (() => {
          const taskId = 'theme:surface:footer-vine';
          scope.registerTask(taskId, false);
          return waitForSurfaceReady('footer-vine', targetTheme, timeoutMs, scope.signal).then((res) => {
            if (scope.isCancelled() || res.status === 'aborted') {
              scope.resolveTask(taskId, 'cancelled');
            } else if (res.status === 'ready') {
              scope.resolveTask(taskId, 'ready');
            } else if (res.status === 'timeout') {
              timedOut = true;
              scope.resolveTask(taskId, 'degraded', res.detail);
            } else {
              scope.resolveTask(taskId, 'failed', res.detail);
            }
          });
        })()
      : Promise.resolve();

  await Promise.all([...imgTasks, ...bgTasks, washTask, vineTask]);
  if (scope.isCancelled()) {
    return toResult(ownsScope ? scope.finalize() : scope.getSnapshot(), timedOut);
  }

  scope.setState('rendering');
  await waitForFrames(2, scope.signal);

  const snapshot = ownsScope ? scope.finalize() : scope.getSnapshot();
  return toResult(snapshot, timedOut);
}
