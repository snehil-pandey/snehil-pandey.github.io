/**
 * Bounded LRU image loader and decoder cache.
 *
 * - Deduplicates in-flight fetches & `img.decode()` calls for the same URL.
 * - Distinguishes `'loaded'`, `'failed'`, `'timeout'`, and `'aborted'` explicitly
 *   so callers never treat a failed or timed-out asset as successfully loaded.
 * - Evicts least-recently-used entries past `MAX_CACHE_ENTRIES` to bound memory.
 */

export type ImageLoadStatus = 'loaded' | 'failed' | 'timeout' | 'aborted';

export interface ImageLoadResult {
  ok: boolean;
  src: string;
  img: HTMLImageElement | null;
  status: ImageLoadStatus;
  error?: string;
}

interface CacheEntry {
  img: HTMLImageElement;
  status: 'loading' | 'loaded' | 'failed';
  promise: Promise<ImageLoadResult>;
}

const MAX_CACHE_ENTRIES = 48;
const cache = new Map<string, CacheEntry>();

function touchEntry(key: string, entry: CacheEntry) {
  cache.delete(key);
  cache.set(key, entry);
  while (cache.size > MAX_CACHE_ENTRIES) {
    const oldestKey = cache.keys().next().value;
    if (oldestKey === undefined || oldestKey === key) break;
    cache.delete(oldestKey);
  }
}

export function isImageCachedReady(src: string): boolean {
  const entry = cache.get(src);
  return !!entry && entry.status === 'loaded' && entry.img.complete && entry.img.naturalWidth > 0;
}

export function getCachedImage(src: string): HTMLImageElement | null {
  const entry = cache.get(src);
  if (!entry || entry.status !== 'loaded') return null;
  if (!entry.img.complete || entry.img.naturalWidth === 0) return null;
  touchEntry(src, entry);
  return entry.img;
}

function getOrStartEntry(src: string): CacheEntry {
  const existing = cache.get(src);
  if (existing && (existing.status === 'loading' || (existing.status === 'loaded' && existing.img.complete && existing.img.naturalWidth > 0))) {
    touchEntry(src, existing);
    return existing;
  }

  const img = new Image();
  img.decoding = 'async';

  const entry: CacheEntry = {
    img,
    status: 'loading',
    promise: Promise.resolve({ ok: false, src, img: null, status: 'failed' }),
  };

  entry.promise = new Promise<ImageLoadResult>((resolve) => {
    let settled = false;
    const finish = (result: ImageLoadResult) => {
      if (settled) return;
      settled = true;
      img.onload = null;
      img.onerror = null;
      entry.status = result.ok ? 'loaded' : 'failed';
      if (!result.ok) {
        // Do not poison the cache with transient failures
        if (cache.get(src) === entry) cache.delete(src);
      }
      resolve(result);
    };

    const onReady = () => {
      if (img.naturalWidth === 0) {
        finish({ ok: false, src, img: null, status: 'failed', error: 'Image loaded with zero width' });
        return;
      }
      if (typeof img.decode === 'function') {
        img
          .decode()
          .then(() => finish({ ok: true, src, img, status: 'loaded' }))
          .catch(() => {
            // Safari/Firefox can reject decode() for SVG or already-decoded images even when painted cleanly
            if (img.complete && img.naturalWidth > 0) {
              finish({ ok: true, src, img, status: 'loaded' });
            } else {
              finish({ ok: false, src, img: null, status: 'failed', error: 'Image decode rejected' });
            }
          });
      } else {
        finish({ ok: true, src, img, status: 'loaded' });
      }
    };

    img.onload = onReady;
    img.onerror = () => {
      finish({ ok: false, src, img: null, status: 'failed', error: `Failed to load ${src}` });
    };
    img.src = src;

    if (img.complete && img.naturalWidth > 0) {
      onReady();
    }
  });

  touchEntry(src, entry);
  return entry;
}

export interface LoadImageOptions {
  timeoutMs?: number;
  signal?: AbortSignal;
}

/**
 * Loads and decodes an image via the shared bounded cache, respecting timeout and cancellation.
 * The underlying cache entry continues safely if a single caller aborts or times out.
 */
export function loadImageCached(src: string, options: LoadImageOptions = {}): Promise<ImageLoadResult> {
  if (!src) {
    return Promise.resolve({ ok: false, src, img: null, status: 'failed', error: 'Empty image src' });
  }
  if (typeof window === 'undefined' || typeof Image === 'undefined') {
    return Promise.resolve({ ok: false, src, img: null, status: 'failed', error: 'No DOM Image support' });
  }

  const { timeoutMs = 4000, signal } = options;

  if (signal?.aborted) {
    return Promise.resolve({ ok: false, src, img: null, status: 'aborted' });
  }

  const entry = getOrStartEntry(src);
  if (entry.status === 'loaded' && entry.img.complete && entry.img.naturalWidth > 0) {
    return Promise.resolve({ ok: true, src, img: entry.img, status: 'loaded' });
  }

  return new Promise<ImageLoadResult>((resolve) => {
    let done = false;
    let timer: number | undefined;

    const cleanup = () => {
      if (timer !== undefined) {
        window.clearTimeout(timer);
        timer = undefined;
      }
      if (signal) {
        signal.removeEventListener('abort', onAbort);
      }
    };

    const settle = (result: ImageLoadResult) => {
      if (done) return;
      done = true;
      cleanup();
      resolve(result);
    };

    const onAbort = () => {
      settle({ ok: false, src, img: null, status: 'aborted' });
    };

    if (signal) {
      signal.addEventListener('abort', onAbort, { once: true });
    }

    if (timeoutMs > 0 && Number.isFinite(timeoutMs)) {
      timer = window.setTimeout(() => {
        settle({ ok: false, src, img: null, status: 'timeout', error: `Timed out after ${timeoutMs}ms` });
      }, timeoutMs);
    }

    entry.promise.then(settle);
  });
}

export function getImageCacheStats() {
  let loaded = 0;
  let loading = 0;
  cache.forEach((entry) => {
    if (entry.status === 'loaded') loaded += 1;
    else if (entry.status === 'loading') loading += 1;
  });
  return { size: cache.size, maxSize: MAX_CACHE_ENTRIES, loaded, loading };
}
