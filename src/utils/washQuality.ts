// Adaptive quality controller for watercolor wash canvases.
// - Observes raw requestAnimationFrame intervals ONLY while a wash is actively
//   ticking (never the throttled draw gap, and no perpetual background loop).
// - Ignores samples right after page load, tab return, and window resize.
// - Enforces a pixel budget per quality level (zero CSS/layout changes).
// - Uses sustained slow/fast frame counts + asymmetric cooldowns (hysteresis)
//   so transient spikes never cause oscillation.
// - Caps wash redraw rate to 30 fps (using elapsed time) ONLY at 'constrained'.

import { subscribeVisibility } from './visibility';

export type WashQualityLevel = 'high' | 'medium' | 'constrained';

interface QualitySpec {
  desktopMaxDim: number;
  mobileMaxDim: number;
  maxPixels: number;
  fpsCap: number; // 0 = uncapped (native rAF)
}

export const WASH_QUALITY_SPECS: Record<WashQualityLevel, QualitySpec> = {
  high: {
    desktopMaxDim: 420,
    mobileMaxDim: 320,
    maxPixels: 420 * 420, // 176,400 px
    fpsCap: 0,
  },
  medium: {
    desktopMaxDim: 320,
    mobileMaxDim: 240,
    maxPixels: 320 * 320, // 102,400 px
    fpsCap: 0,
  },
  constrained: {
    desktopMaxDim: 240,
    mobileMaxDim: 192,
    maxPixels: 240 * 240, // 57,600 px
    fpsCap: 30,
  },
};

const LEVELS: WashQualityLevel[] = ['high', 'medium', 'constrained'];

// Hysteresis rules
const SLOW_FRAME_MS = 34;
const FAST_FRAME_MS = 20;
const STEP_DOWN_SLOW_FRAMES = 12;
const STEP_UP_FAST_FRAMES = 30;
const STEP_DOWN_COOLDOWN_MS = 3000;
const STEP_UP_COOLDOWN_MS = 6000;

// Sample suppression windows (ms)
const LOAD_SUPPRESS_MS = 1500;
const VISIBILITY_SUPPRESS_MS = 1000;
const RESIZE_SUPPRESS_MS = 800;

let autoLevelIdx = 0; // starts at 'high'
let forcedLevel: WashQualityLevel | null = null;
let slowStreak = 0;
let fastStreak = 0;
let lastChangeAt = 0;
let lastSampleAt = 0;
let suppressUntilMs = 0;
let eventsBound = false;

const listeners = new Set<(level: WashQualityLevel) => void>();

function nowSafe(): number {
  return typeof performance !== 'undefined' ? performance.now() : 0;
}

export function suppressWashSamples(durationMs: number, nowMs: number = nowSafe()): void {
  const until = nowMs + durationMs;
  if (until > suppressUntilMs) suppressUntilMs = until;
  slowStreak = 0;
  fastStreak = 0;
}

function bindGlobalSuppression(): void {
  if (eventsBound || typeof window === 'undefined') return;
  eventsBound = true;
  // Suppress initial load burst
  suppressWashSamples(LOAD_SUPPRESS_MS);
  // Suppress right after returning from a hidden tab
  subscribeVisibility((vis) => {
    if (vis) suppressWashSamples(VISIBILITY_SUPPRESS_MS);
  });
  // Suppress during / right after window resize
  window.addEventListener(
    'resize',
    () => {
      suppressWashSamples(RESIZE_SUPPRESS_MS);
    },
    { passive: true },
  );
}

bindGlobalSuppression();

function notify(): void {
  const current = getWashQualityLevel();
  listeners.forEach((cb) => {
    try {
      cb(current);
    } catch {
      // keep notifying other listeners
    }
  });
}

export function getWashQualityLevel(): WashQualityLevel {
  return forcedLevel ?? LEVELS[autoLevelIdx];
}

export function getWashFrameGapSec(): number {
  const cap = WASH_QUALITY_SPECS[getWashQualityLevel()].fpsCap;
  return cap > 0 ? 1 / cap : 0;
}

export function getWashDimensions(
  naturalWidth: number,
  naturalHeight: number,
  viewportWidth: number,
): { w: number; h: number } {
  if (naturalWidth <= 0 || naturalHeight <= 0) {
    return { w: 1, h: 1 };
  }
  const spec = WASH_QUALITY_SPECS[getWashQualityLevel()];
  const maxDim = viewportWidth < 768 ? spec.mobileMaxDim : spec.desktopMaxDim;
  const dimScale = Math.min(1, maxDim / Math.max(naturalWidth, naturalHeight));
  const pixelScale = Math.min(1, Math.sqrt(spec.maxPixels / (naturalWidth * naturalHeight)));
  const scale = Math.min(dimScale, pixelScale);
  return {
    w: Math.max(1, Math.round(naturalWidth * scale)),
    h: Math.max(1, Math.round(naturalHeight * scale)),
  };
}

/**
 * Record one raw requestAnimationFrame interval while a wash is actively animating.
 * Deduplicates samples arriving in the same animation frame (~4 ms) so
 * multiple simultaneous washes don't multiply-count the same frame.
 */
export function recordWashFrame(dtMs: number, nowMs: number): void {
  if (forcedLevel !== null) return;
  if (dtMs <= 0 || dtMs > 500) {
    slowStreak = 0;
    fastStreak = 0;
    return;
  }
  if (nowMs < suppressUntilMs) {
    slowStreak = 0;
    fastStreak = 0;
    return;
  }
  if (lastSampleAt > 0 && nowMs - lastSampleAt < 4) return;
  lastSampleAt = nowMs;

  if (lastChangeAt === 0) lastChangeAt = nowMs;

  if (dtMs > SLOW_FRAME_MS) {
    slowStreak += 1;
    fastStreak = 0;
    if (
      autoLevelIdx < LEVELS.length - 1 &&
      slowStreak >= STEP_DOWN_SLOW_FRAMES &&
      nowMs - lastChangeAt >= STEP_DOWN_COOLDOWN_MS
    ) {
      autoLevelIdx += 1;
      slowStreak = 0;
      fastStreak = 0;
      lastChangeAt = nowMs;
      notify();
    }
  } else if (dtMs < FAST_FRAME_MS) {
    fastStreak += 1;
    slowStreak = 0;
    if (
      autoLevelIdx > 0 &&
      fastStreak >= STEP_UP_FAST_FRAMES &&
      nowMs - lastChangeAt >= STEP_UP_COOLDOWN_MS
    ) {
      autoLevelIdx -= 1;
      slowStreak = 0;
      fastStreak = 0;
      lastChangeAt = nowMs;
      notify();
    }
  } else {
    slowStreak = Math.max(0, slowStreak - 1);
    fastStreak = Math.max(0, fastStreak - 1);
  }
}

export function subscribeWashQuality(cb: (level: WashQualityLevel) => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function setForcedWashQuality(level: WashQualityLevel | null): void {
  if (forcedLevel === level) return;
  const prev = getWashQualityLevel();
  forcedLevel = level;
  slowStreak = 0;
  fastStreak = 0;
  if (getWashQualityLevel() !== prev) notify();
}

export function setAutoWashQualityForTest(level: WashQualityLevel, backdateCooldownMs = 10000): void {
  const idx = LEVELS.indexOf(level);
  if (idx < 0) return;
  forcedLevel = null;
  autoLevelIdx = idx;
  slowStreak = 0;
  fastStreak = 0;
  suppressUntilMs = 0;
  lastSampleAt = 0;
  lastChangeAt = nowSafe() - backdateCooldownMs;
  notify();
}

export function resetWashQualityState(): void {
  const prev = getWashQualityLevel();
  forcedLevel = null;
  autoLevelIdx = 0;
  slowStreak = 0;
  fastStreak = 0;
  lastChangeAt = 0;
  lastSampleAt = 0;
  suppressUntilMs = 0;
  if (getWashQualityLevel() !== prev) notify();
}

// Lightweight inspection / deterministic test hook (no background cost)
if (typeof window !== 'undefined') {
  (window as unknown as Record<string, unknown>).__washQuality = {
    getLevel: getWashQualityLevel,
    getSpec: () => WASH_QUALITY_SPECS[getWashQualityLevel()],
    getFrameGapSec: getWashFrameGapSec,
    setForced: setForcedWashQuality,
    setAutoForTest: setAutoWashQualityForTest,
    suppressSamples: suppressWashSamples,
    recordFrame: recordWashFrame,
    reset: resetWashQualityState,
    getState: () => ({
      level: getWashQualityLevel(),
      forcedLevel,
      autoLevel: LEVELS[autoLevelIdx],
      slowStreak,
      fastStreak,
      lastChangeAt,
      suppressUntilMs,
      suppressedNow: nowSafe() < suppressUntilMs,
    }),
  };
}
