import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ThemeMode } from '../data/themeAssets';

const STORAGE_KEY = 'portfolio-theme';

export type ThemeTransitionPhase =
  | 'idle'
  | 'covering'
  | 'applying'
  | 'waiting-for-readiness'
  | 'revealing'
  | 'complete';

export interface ThemeTransitionState {
  active: boolean;
  operationId: number;
  fromTheme: ThemeMode;
  toTheme: ThemeMode;
  phase: ThemeTransitionPhase;
  readinessState?: 'pending' | 'ready' | 'degraded-ready' | 'failed';
}

/**
 * Single authoritative initial theme resolver.
 * Priority:
 *  1. Valid theme already resolved by index.html inline script (`data-theme`).
 *  2. Valid explicitly saved preference in localStorage.
 *  3. Light theme default.
 */
function resolveInitialTheme(): ThemeMode {
  if (typeof document !== 'undefined') {
    const attr = document.documentElement.dataset.theme;
    if (attr === 'light' || attr === 'dark') return attr;
  }
  if (typeof window !== 'undefined') {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // Ignore storage access errors (private browsing / sandboxed contexts)
    }
  }
  return 'light';
}

function syncRootTheme(next: ThemeMode) {
  const root = document.documentElement;
  root.dataset.theme = next;
  root.style.colorScheme = next;
  root.style.backgroundColor = next === 'dark' ? '#181715' : '#FBF9F4';
}

interface ThemeStateContextValue {
  theme: ThemeMode;
  isDark: boolean;
  setTheme: (next: ThemeMode) => void;
  toggleTheme: () => void;
}

interface ThemeTransitionContextValue {
  isSwitching: boolean;
  transition: ThemeTransitionState;
  setTransitionPhase: (
    phase: ThemeTransitionPhase,
    operationId?: number,
    readinessState?: ThemeTransitionState['readinessState'],
  ) => void;
  commitTransitionTheme: (operationId?: number) => boolean;
  finishTransition: (operationId?: number) => void;
}

const initialFallback: ThemeMode = 'light';

const ThemeStateContext = createContext<ThemeStateContextValue>({
  theme: initialFallback,
  isDark: false,
  setTheme: () => {},
  toggleTheme: () => {},
});

const ThemeTransitionContext = createContext<ThemeTransitionContextValue>({
  isSwitching: false,
  transition: {
    active: false,
    operationId: 0,
    fromTheme: initialFallback,
    toTheme: initialFallback,
    phase: 'idle',
  },
  setTransitionPhase: () => {},
  commitTransitionTheme: () => false,
  finishTransition: () => {},
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>(resolveInitialTheme);
  const [transition, setTransition] = useState<ThemeTransitionState>(() => {
    const resolved = resolveInitialTheme();
    return { active: false, operationId: 0, fromTheme: resolved, toTheme: resolved, phase: 'idle' };
  });

  const themeRef = useRef<ThemeMode>(theme);
  const opIdRef = useRef(0);
  const switchingRef = useRef(false);
  const activeTargetRef = useRef<ThemeMode>(theme);
  const pendingRef = useRef<{ operationId: number; from: ThemeMode; to: ThemeMode; persist: boolean } | null>(null);
  const failsafeRef = useRef<number | null>(null);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  const clearFailsafe = useCallback(() => {
    if (failsafeRef.current !== null) {
      window.clearTimeout(failsafeRef.current);
      failsafeRef.current = null;
    }
  }, []);

  const applyThemeImmediate = useCallback((next: ThemeMode, persist: boolean) => {
    syncRootTheme(next);
    themeRef.current = next;
    setThemeState(next);
    if (persist) {
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage errors
      }
    }
  }, []);

  const setTransitionPhase = useCallback(
    (
      phase: ThemeTransitionPhase,
      operationId?: number,
      readinessState?: ThemeTransitionState['readinessState'],
    ) => {
      if (operationId !== undefined && operationId !== opIdRef.current) return;
      setTransition((prev) => {
        if (!prev.active) return prev;
        if (operationId !== undefined && prev.operationId !== operationId) return prev;
        const nextReadiness = readinessState ?? prev.readinessState;
        if (prev.phase === phase && prev.readinessState === nextReadiness) return prev;
        return { ...prev, phase, readinessState: nextReadiness };
      });
    },
    [],
  );

  const commitTransitionTheme = useCallback(
    (operationId?: number): boolean => {
      if (operationId !== undefined && operationId !== opIdRef.current) return false;
      const pending = pendingRef.current;
      if (!pending) return true;
      if (operationId !== undefined && pending.operationId !== operationId) return false;
      pendingRef.current = null;
      applyThemeImmediate(pending.to, pending.persist);
      return true;
    },
    [applyThemeImmediate],
  );

  const finishTransition = useCallback(
    (operationId?: number) => {
      if (operationId !== undefined && operationId !== opIdRef.current) return;
      clearFailsafe();
      let finalTheme = themeRef.current;
      const pending = pendingRef.current;
      if (pending && (operationId === undefined || pending.operationId === operationId)) {
        pendingRef.current = null;
        finalTheme = pending.to;
        applyThemeImmediate(pending.to, pending.persist);
      }
      switchingRef.current = false;
      activeTargetRef.current = finalTheme;
      document.documentElement.classList.remove('theme-switching');
      setTransition((prev) => ({
        active: false,
        operationId: prev.operationId,
        fromTheme: finalTheme,
        toTheme: finalTheme,
        phase: 'idle',
        readinessState: prev.readinessState,
      }));
    },
    [applyThemeImmediate, clearFailsafe],
  );

  const startThemeChange = useCallback(
    (next: ThemeMode, persist: boolean) => {
      const committed = themeRef.current;

      // Ignore redundant request if already settled on `next`, or already transitioning to `next`
      if (!switchingRef.current && next === committed) return;
      if (switchingRef.current && next === activeTargetRef.current) return;

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      // Bump monotonic operation ID so any previous in-flight transition is cleanly superseded
      const nextOpId = ++opIdRef.current;
      activeTargetRef.current = next;

      if (prefersReduced) {
        clearFailsafe();
        pendingRef.current = null;
        switchingRef.current = false;
        document.documentElement.classList.remove('theme-switching');
        applyThemeImmediate(next, persist);
        setTransition({
          active: false,
          operationId: nextOpId,
          fromTheme: committed,
          toTheme: next,
          phase: 'idle',
          readinessState: 'ready',
        });
        return;
      }

      // If rapid switch flips back to the currently committed theme mid-flight,
      // still run the latest transition cleanly with the new operationId.
      switchingRef.current = true;
      pendingRef.current = { operationId: nextOpId, from: committed, to: next, persist };
      document.documentElement.classList.add('theme-switching');
      setTransition({
        active: true,
        operationId: nextOpId,
        fromTheme: committed,
        toTheme: next,
        phase: 'covering',
        readinessState: 'pending',
      });

      // Bounded safety net strictly scoped to this operationId (well above the 10s readiness budget)
      clearFailsafe();
      failsafeRef.current = window.setTimeout(() => {
        if (opIdRef.current !== nextOpId) return;
        setTransitionPhase('complete', nextOpId, 'degraded-ready');
        finishTransition(nextOpId);
      }, 14000);
    },
    [applyThemeImmediate, clearFailsafe, finishTransition, setTransitionPhase],
  );

  const setTheme = useCallback((next: ThemeMode) => startThemeChange(next, true), [startThemeChange]);

  const toggleTheme = useCallback(() => {
    const base = switchingRef.current ? activeTargetRef.current : themeRef.current;
    startThemeChange(base === 'dark' ? 'light' : 'dark', true);
  }, [startThemeChange]);

  // Keep root attributes strictly synced with committed theme on mount (no entrance replay)
  useEffect(() => {
    syncRootTheme(theme);
  }, [theme]);

  // Clean up failsafe on unmount
  useEffect(() => {
    return () => {
      clearFailsafe();
      document.documentElement.classList.remove('theme-switching');
    };
  }, [clearFailsafe]);

  // Memoized split contexts: changing transition phase NEVER re-renders portfolio sections
  const stateValue = useMemo<ThemeStateContextValue>(
    () => ({
      theme,
      isDark: theme === 'dark',
      setTheme,
      toggleTheme,
    }),
    [theme, setTheme, toggleTheme],
  );

  const transitionValue = useMemo<ThemeTransitionContextValue>(
    () => ({
      isSwitching: transition.active,
      transition,
      setTransitionPhase,
      commitTransitionTheme,
      finishTransition,
    }),
    [transition, setTransitionPhase, commitTransitionTheme, finishTransition],
  );

  return (
    <ThemeStateContext.Provider value={stateValue}>
      <ThemeTransitionContext.Provider value={transitionValue}>
        {children}
      </ThemeTransitionContext.Provider>
    </ThemeStateContext.Provider>
  );
};

/**
 * Subscribe only to committed theme state (`theme`, `isDark`, `setTheme`, `toggleTheme`).
 * Does NOT re-render during intermediate transition veil phases.
 */
export function useTheme(): ThemeStateContextValue {
  return useContext(ThemeStateContext);
}

/**
 * Subscribe to active theme-transition lifecycle & operation controls.
 * Used exclusively by `ThemeTransitionOverlay` and transition-aware chrome.
 */
export function useThemeTransition(): ThemeTransitionContextValue {
  return useContext(ThemeTransitionContext);
}
