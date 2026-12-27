import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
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
  fromTheme: ThemeMode;
  toTheme: ThemeMode;
  phase: ThemeTransitionPhase;
}

/**
 * Single authoritative initial theme resolver.
 * Priority:
 *  1. Valid theme already resolved by index.html inline script (`data-theme`).
 *  2. Valid explicitly saved preference in localStorage.
 *  3. System `prefers-color-scheme` preference.
 *  4. Light theme fallback.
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
    try {
      if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
        return 'dark';
      }
    } catch {
      // Ignore matchMedia errors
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

interface ThemeContextValue {
  theme: ThemeMode;
  isDark: boolean;
  isSwitching: boolean;
  transition: ThemeTransitionState;
  setTheme: (next: ThemeMode) => void;
  toggleTheme: () => void;
  setTransitionPhase: (phase: ThemeTransitionPhase) => void;
  commitTransitionTheme: () => void;
  finishTransition: () => void;
}

const initialFallback: ThemeMode = 'light';

const ThemeContext = createContext<ThemeContextValue>({
  theme: initialFallback,
  isDark: false,
  isSwitching: false,
  transition: { active: false, fromTheme: initialFallback, toTheme: initialFallback, phase: 'idle' },
  setTheme: () => {},
  toggleTheme: () => {},
  setTransitionPhase: () => {},
  commitTransitionTheme: () => {},
  finishTransition: () => {},
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>(resolveInitialTheme);
  const [transition, setTransition] = useState<ThemeTransitionState>(() => {
    const resolved = resolveInitialTheme();
    return { active: false, fromTheme: resolved, toTheme: resolved, phase: 'idle' };
  });

  const themeRef = useRef<ThemeMode>(theme);
  const switchingRef = useRef(false);
  const pendingRef = useRef<{ from: ThemeMode; to: ThemeMode; persist: boolean } | null>(null);
  const failsafeRef = useRef<number | null>(null);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  const clearFailsafe = () => {
    if (failsafeRef.current !== null) {
      window.clearTimeout(failsafeRef.current);
      failsafeRef.current = null;
    }
  };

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

  const setTransitionPhase = useCallback((phase: ThemeTransitionPhase) => {
    setTransition((prev) => (prev.active && prev.phase !== phase ? { ...prev, phase } : prev));
  }, []);

  const commitTransitionTheme = useCallback(() => {
    const pending = pendingRef.current;
    if (!pending) return;
    pendingRef.current = null;
    applyThemeImmediate(pending.to, pending.persist);
  }, [applyThemeImmediate]);

  const finishTransition = useCallback(() => {
    clearFailsafe();
    let finalTheme = themeRef.current;
    if (pendingRef.current) {
      const pending = pendingRef.current;
      pendingRef.current = null;
      finalTheme = pending.to;
      applyThemeImmediate(pending.to, pending.persist);
    }
    switchingRef.current = false;
    document.documentElement.classList.remove('theme-switching');
    setTransition({ active: false, fromTheme: finalTheme, toTheme: finalTheme, phase: 'idle' });
  }, [applyThemeImmediate]);

  const startThemeChange = useCallback(
    (next: ThemeMode, persist: boolean) => {
      const from = themeRef.current;
      if (next === from || switchingRef.current) return;

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (prefersReduced) {
        applyThemeImmediate(next, persist);
        return;
      }

      switchingRef.current = true;
      pendingRef.current = { from, to: next, persist };
      document.documentElement.classList.add('theme-switching');
      setTransition({ active: true, fromTheme: from, toTheme: next, phase: 'covering' });

      // Hard failsafe so the overlay can never stay stuck if an animation callback is interrupted
      clearFailsafe();
      failsafeRef.current = window.setTimeout(() => {
        finishTransition();
      }, 2200);
    },
    [applyThemeImmediate, finishTransition],
  );

  const setTheme = useCallback((next: ThemeMode) => startThemeChange(next, true), [startThemeChange]);

  const toggleTheme = useCallback(() => {
    const current = themeRef.current;
    startThemeChange(current === 'dark' ? 'light' : 'dark', true);
  }, [startThemeChange]);

  // Keep root attributes strictly synced with resolved theme on mount (no entrance replay)
  useEffect(() => {
    syncRootTheme(theme);
  }, [theme]);

  // Clean up failsafe on unmount
  useEffect(() => {
    return () => {
      clearFailsafe();
      document.documentElement.classList.remove('theme-switching');
    };
  }, []);

  // Follow system theme changes only when the user has not saved an explicit choice
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!mq) return;
    const onChange = (e: MediaQueryListEvent) => {
      if (switchingRef.current) return;
      let saved: string | null = null;
      try {
        saved = window.localStorage.getItem(STORAGE_KEY);
      } catch {
        saved = null;
      }
      if (saved !== 'light' && saved !== 'dark') {
        applyThemeImmediate(e.matches ? 'dark' : 'light', false);
      }
    };
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, [applyThemeImmediate]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        isDark: theme === 'dark',
        isSwitching: transition.active,
        transition,
        setTheme,
        toggleTheme,
        setTransitionPhase,
        commitTransitionTheme,
        finishTransition,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
