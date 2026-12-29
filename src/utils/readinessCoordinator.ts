/**
 * Centralized application readiness coordinator.
 *
 * Manages explicit lifecycle states, named critical/optional tasks, cancellation
 * for superseded theme switches, visible WatercolorWash target tracking, and
 * dev-only Performance Timeline marks/measures (never surfaced in public UI).
 */

export type ReadinessState =
  | 'initializing'
  | 'preparing'
  | 'waiting-for-critical'
  | 'rendering'
  | 'ready'
  | 'degraded-ready'
  | 'failed';

export type ReadinessTaskStatus = 'pending' | 'ready' | 'degraded' | 'failed' | 'cancelled';

export interface ReadinessTaskRecord {
  id: string;
  critical: boolean;
  status: ReadinessTaskStatus;
  detail?: string;
  startedAt: number;
  finishedAt?: number;
}

export interface ReadinessSnapshot {
  scopeName: string;
  operationId: number;
  state: ReadinessState;
  startedAt: number;
  finishedAt?: number;
  durationMs?: number;
  cancelled: boolean;
  tasks: ReadinessTaskRecord[];
  failedCritical: string[];
  degradedTasks: string[];
}

export interface ReadinessScope {
  readonly scopeName: string;
  readonly operationId: number;
  readonly signal: AbortSignal;
  isCancelled: () => boolean;
  setState: (state: ReadinessState) => void;
  registerTask: (id: string, critical?: boolean) => void;
  resolveTask: (id: string, status: Exclude<ReadinessTaskStatus, 'pending'>, detail?: string) => void;
  mark: (phase: string) => void;
  cancel: (reason?: string) => void;
  finalize: (forcedState?: ReadinessState) => ReadinessSnapshot;
  getSnapshot: () => ReadinessSnapshot;
}

const isDev = Boolean((import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV);
let nextOperationId = 1;
const recentSnapshots: ReadinessSnapshot[] = [];
const MAX_SNAPSHOTS = 16;

function safePerfMark(name: string) {
  if (!isDev || typeof performance === 'undefined' || typeof performance.mark !== 'function') return;
  try {
    performance.mark(name);
  } catch {
    // ignore
  }
}

function safePerfMeasure(name: string, startMark: string, endMark: string) {
  if (!isDev || typeof performance === 'undefined' || typeof performance.measure !== 'function') return;
  try {
    performance.measure(name, startMark, endMark);
  } catch {
    // ignore
  }
}

export function createReadinessScope(scopeName: string, externalSignal?: AbortSignal): ReadinessScope {
  const operationId = nextOperationId++;
  const controller = new AbortController();
  const startedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const prefix = `readiness:${scopeName}:${operationId}`;

  let state: ReadinessState = 'initializing';
  let cancelled = false;
  let finishedAt: number | undefined;
  const tasks = new Map<string, ReadinessTaskRecord>();

  const onExternalAbort = () => {
    scope.cancel('external-abort');
  };
  if (externalSignal) {
    if (externalSignal.aborted) {
      cancelled = true;
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  safePerfMark(`${prefix}:start`);

  const buildSnapshot = (): ReadinessSnapshot => {
    const list = Array.from(tasks.values()).map((t) => ({ ...t }));
    const failedCritical = list.filter((t) => t.critical && t.status === 'failed').map((t) => t.id);
    const degradedTasks = list
      .filter((t) => t.status === 'degraded' || (!t.critical && t.status === 'failed'))
      .map((t) => t.id);
    return {
      scopeName,
      operationId,
      state,
      startedAt,
      finishedAt,
      durationMs: finishedAt !== undefined ? Math.round((finishedAt - startedAt) * 10) / 10 : undefined,
      cancelled,
      tasks: list,
      failedCritical,
      degradedTasks,
    };
  };

  const scope: ReadinessScope = {
    scopeName,
    operationId,
    signal: controller.signal,
    isCancelled: () => cancelled || controller.signal.aborted,
    setState: (next) => {
      if (cancelled) return;
      state = next;
      safePerfMark(`${prefix}:${next}`);
    },
    registerTask: (id, critical = true) => {
      if (tasks.has(id)) return;
      tasks.set(id, {
        id,
        critical,
        status: 'pending',
        startedAt: typeof performance !== 'undefined' ? performance.now() : Date.now(),
      });
    },
    resolveTask: (id, status, detail) => {
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const existing = tasks.get(id);
      if (existing) {
        existing.status = status;
        existing.finishedAt = now;
        if (detail) existing.detail = detail;
      } else {
        tasks.set(id, {
          id,
          critical: true,
          status,
          detail,
          startedAt: now,
          finishedAt: now,
        });
      }
    },
    mark: (phase) => {
      safePerfMark(`${prefix}:${phase}`);
    },
    cancel: (reason) => {
      if (cancelled) return;
      cancelled = true;
      finishedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
      tasks.forEach((t) => {
        if (t.status === 'pending') {
          t.status = 'cancelled';
          t.finishedAt = finishedAt;
          if (reason) t.detail = reason;
        }
      });
      if (externalSignal) {
        externalSignal.removeEventListener('abort', onExternalAbort);
      }
      controller.abort();
      safePerfMark(`${prefix}:cancelled`);
      safePerfMeasure(`${prefix}:total`, `${prefix}:start`, `${prefix}:cancelled`);
      const snap = buildSnapshot();
      recentSnapshots.push(snap);
      if (recentSnapshots.length > MAX_SNAPSHOTS) recentSnapshots.shift();
    },
    finalize: (forcedState) => {
      if (externalSignal) {
        externalSignal.removeEventListener('abort', onExternalAbort);
      }
      if (!cancelled) {
        finishedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
        const hasFailedCritical = Array.from(tasks.values()).some((t) => t.critical && t.status === 'failed');
        const hasPendingCritical = Array.from(tasks.values()).some((t) => t.critical && t.status === 'pending');
        const hasDegraded = Array.from(tasks.values()).some(
          (t) => t.status === 'degraded' || (!t.critical && t.status === 'failed'),
        );

        if (forcedState) {
          state = forcedState;
        } else if (hasFailedCritical) {
          state = 'failed';
        } else if (hasPendingCritical || hasDegraded) {
          state = 'degraded-ready';
        } else {
          state = 'ready';
        }

        safePerfMark(`${prefix}:end`);
        safePerfMeasure(`${prefix}:total`, `${prefix}:start`, `${prefix}:end`);
      }

      const snap = buildSnapshot();
      recentSnapshots.push(snap);
      if (recentSnapshots.length > MAX_SNAPSHOTS) recentSnapshots.shift();
      return snap;
    },
    getSnapshot: buildSnapshot,
  };

  return scope;
}

// ---------------------------------------------------------------------------
// Visible WatercolorWash asset registry so readiness loaders can verify
// target-theme wash assets (which load on canvases, not <img> tags).
// ---------------------------------------------------------------------------

interface WashRegistryEntry {
  el: Element;
  src: string;
  immediate: boolean;
  ready: boolean;
  rendered: boolean;
  failed: boolean;
}

const washRegistry = new Map<string, WashRegistryEntry>();

export function registerWashTarget(id: string, el: Element, src: string, immediate: boolean) {
  washRegistry.set(id, { el, src, immediate, ready: false, rendered: false, failed: false });
}

export function updateWashTarget(
  id: string,
  src: string,
  ready: boolean,
  failed = false,
  rendered = false,
) {
  const entry = washRegistry.get(id);
  if (!entry) return;
  entry.src = src;
  entry.ready = ready;
  entry.failed = failed;
  entry.rendered = rendered;
}

export function unregisterWashTarget(id: string) {
  washRegistry.delete(id);
}

// ---------------------------------------------------------------------------
// Generic canvas surface readiness registry (e.g. FooterVine theme sprites)
// ---------------------------------------------------------------------------

interface SurfaceRegistryEntry {
  el: Element;
  theme: string;
  ready: boolean;
  failed: boolean;
}

const surfaceRegistry = new Map<string, SurfaceRegistryEntry>();

export function registerSurfaceTarget(id: string, el: Element, theme: string) {
  surfaceRegistry.set(id, { el, theme, ready: false, failed: false });
}

export function updateSurfaceTarget(id: string, theme: string, ready: boolean, failed = false) {
  const entry = surfaceRegistry.get(id);
  if (!entry) return;
  entry.theme = theme;
  entry.ready = ready;
  entry.failed = failed;
}

export function unregisterSurfaceTarget(id: string) {
  surfaceRegistry.delete(id);
}

export function getSurfaceTargetState(id: string): SurfaceRegistryEntry | null {
  return surfaceRegistry.get(id) ?? null;
}

function isRectInViewport(el: Element): boolean {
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

export function getCriticalHeroWashUrls(): string[] {
  const urls = new Set<string>();
  washRegistry.forEach((entry) => {
    if (entry.src && (entry.immediate || (entry.el.closest('#hero') !== null && isRectInViewport(entry.el)))) {
      urls.add(entry.src);
    }
  });
  return Array.from(urls);
}

export function getVisibleWashUrls(): string[] {
  const urls = new Set<string>();
  washRegistry.forEach((entry) => {
    if (entry.src && isRectInViewport(entry.el)) {
      urls.add(entry.src);
    }
  });
  return Array.from(urls);
}

export function getVisibleWashEntries(): Array<{
  id: string;
  src: string;
  ready: boolean;
  rendered: boolean;
  failed: boolean;
}> {
  const entries: Array<{ id: string; src: string; ready: boolean; rendered: boolean; failed: boolean }> = [];
  washRegistry.forEach((entry, id) => {
    if (entry.src && isRectInViewport(entry.el)) {
      entries.push({
        id,
        src: entry.src,
        ready: entry.ready,
        rendered: entry.rendered,
        failed: entry.failed,
      });
    }
  });
  return entries;
}

export function getRecentReadinessSnapshots(): ReadinessSnapshot[] {
  return recentSnapshots.slice();
}

// Dev-only inspection hook — never exposed in production UI
if (isDev && typeof window !== 'undefined') {
  (window as unknown as Record<string, unknown>).__readinessDebug = {
    getSnapshots: () => getRecentReadinessSnapshots(),
    getLatest: () => recentSnapshots[recentSnapshots.length - 1] ?? null,
    getWashTargets: () =>
      Array.from(washRegistry.entries()).map(([id, e]) => ({
        id,
        src: e.src,
        immediate: e.immediate,
        ready: e.ready,
        rendered: e.rendered,
        failed: e.failed,
        inViewport: isRectInViewport(e.el),
      })),
    getSurfaceTargets: () =>
      Array.from(surfaceRegistry.entries()).map(([id, e]) => ({
        id,
        theme: e.theme,
        ready: e.ready,
        failed: e.failed,
        inViewport: isRectInViewport(e.el),
      })),
  };
}
