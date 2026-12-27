// Centralized viewport-aware watercolor wash animation coordinator.
// Tracks explicit lifecycle states ('pending' | 'running' | 'completed') for every
// mounted wash and toggles `.washes-animating` on <html> so ambient/hover-float
// animations stay paused while ANY visible wash in the current viewport is running.

export type WashState = 'pending' | 'running' | 'completed';

interface WashEntry {
  el: HTMLElement;
  state: WashState;
  visible: boolean;
}

const entries = new Map<string, WashEntry>();
const elToId = new WeakMap<Element, string>();
let idCounter = 0;
let observer: IntersectionObserver | null = null;
let rootEl: Element | null | undefined;

function getObserver(): IntersectionObserver | null {
  if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return null;
  const nextRoot = document.getElementById('portfolio-scroll-container');
  if (observer && rootEl === nextRoot) return observer;
  observer?.disconnect();
  rootEl = nextRoot;
  observer = new IntersectionObserver(
    (records) => {
      let changed = false;
      for (const rec of records) {
        const id = elToId.get(rec.target);
        if (!id) continue;
        const entry = entries.get(id);
        if (entry && entry.visible !== rec.isIntersecting) {
          entry.visible = rec.isIntersecting;
          changed = true;
        }
      }
      if (changed) syncGate();
    },
    { root: nextRoot ?? null, threshold: 0.02 },
  );
  // Re-observe existing elements if scroll container root changed
  entries.forEach((entry) => observer?.observe(entry.el));
  return observer;
}

function isRendered(el: HTMLElement): boolean {
  return el.offsetParent !== null;
}

function syncGate(): void {
  if (typeof document === 'undefined') return;
  let anyVisiblePendingOrRunning = false;
  entries.forEach((entry) => {
    if (entry.state !== 'completed' && entry.visible && isRendered(entry.el)) {
      anyVisiblePendingOrRunning = true;
    }
  });
  document.documentElement.classList.toggle('washes-animating', anyVisiblePendingOrRunning);
}

export function registerWash(el: HTMLElement, initialState: WashState = 'pending'): string {
  const id = `wash-${++idCounter}`;
  const rect = el.getBoundingClientRect();
  const visible = rect.bottom > 0 && rect.top < window.innerHeight;
  entries.set(id, { el, state: initialState, visible });
  elToId.set(el, id);
  getObserver()?.observe(el);
  syncGate();
  return id;
}

export function setWashState(id: string | null, state: WashState): void {
  if (!id) return;
  const entry = entries.get(id);
  if (!entry || entry.state === state) return;
  entry.state = state;
  syncGate();
}

export function unregisterWash(id: string | null): void {
  if (!id) return;
  const entry = entries.get(id);
  if (!entry) return;
  observer?.unobserve(entry.el);
  entries.delete(id);
  syncGate();
}
