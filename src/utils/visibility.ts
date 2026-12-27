// Shared document visibility helper supporting visibilitychange + pagehide/pageshow (bfcache).
// No polling loop; listeners attach lazily and detach cleanly when unsubscribed.

export type VisibilityListener = (visible: boolean) => void;

const listeners = new Set<VisibilityListener>();
let attached = false;
let currentVisible = true;

function readVisible(): boolean {
  if (typeof document === 'undefined') return true;
  return document.visibilityState === 'visible';
}

function notify(next: boolean): void {
  if (next === currentVisible) return;
  currentVisible = next;
  listeners.forEach((fn) => fn(currentVisible));
}

function onVisibilityChange(): void {
  notify(readVisible());
}

function onPageHide(): void {
  notify(false);
}

function onPageShow(): void {
  notify(readVisible());
}

function attach(): void {
  if (attached || typeof document === 'undefined' || typeof window === 'undefined') return;
  attached = true;
  currentVisible = readVisible();
  document.addEventListener('visibilitychange', onVisibilityChange);
  window.addEventListener('pagehide', onPageHide);
  window.addEventListener('pageshow', onPageShow);
}

function detachIfEmpty(): void {
  if (!attached || listeners.size > 0 || typeof document === 'undefined' || typeof window === 'undefined') return;
  attached = false;
  document.removeEventListener('visibilitychange', onVisibilityChange);
  window.removeEventListener('pagehide', onPageHide);
  window.removeEventListener('pageshow', onPageShow);
}

export function isPageVisible(): boolean {
  return readVisible();
}

export function subscribeVisibility(fn: VisibilityListener): () => void {
  attach();
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
    detachIfEmpty();
  };
}
