import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { ThemeMode } from '../data/themeAssets';

const STORAGE_KEY = 'portfolio-theme';

function readInitialTheme(): ThemeMode {
  if (typeof document !== 'undefined') {
    const attr = document.documentElement.dataset.theme;
    if (attr === 'light' || attr === 'dark') return attr;
  }
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage access errors (private browsing / sandboxed contexts)
  }
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

interface ThemeTransitionState {
  active: boolean;
  target: ThemeMode;
}

interface ThemeContextValue {
  theme: ThemeMode;
  isDark: boolean;
  isSwitching: boolean;
  transition: ThemeTransitionState;
  setTheme: (next: ThemeMode) => void;
  toggleTheme: () => void;
  commitTransitionTheme: () => void;
  finishTransition: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'light',
  isDark: false,
  isSwitching: false,
  transition: { active: false, target: 'light' },
  setTheme: () => {},
  toggleTheme: () => {},
  commitTransitionTheme: () => {},
  finishTransition: () => {},
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>(readInitialTheme);
  const [transition, setTransition] = useState<ThemeTransitionState>({ active: false, target: readInitialTheme() });
  const switchingRef = useRef(false);
  const pendingRef = useRef<{ next: ThemeMode; persist: boolean } | null>(null);
  const failsafeRef = useRef<number | null>(null);

  const clearFailsafe = () => {
    if (failsafeRef.current !== null) {
      window.clearTimeout(failsafeRef.current);
      failsafeRef.current = null;
    }
  };

  const applyThemeImmediate = useCallback((next: ThemeMode, persist: boolean) => {
    document.documentElement.dataset.theme = next;
    setThemeState(next);
    if (persist) {
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage errors
      }
    }
    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
  }, []);

  const commitTransitionTheme = useCallback(() => {
    const pending = pendingRef.current;
    if (!pending) return;
    pendingRef.current = null;
    applyThemeImmediate(pending.next, pending.persist);
  }, [applyThemeImmediate]);

  const finishTransition = useCallback(() => {
    clearFailsafe();
    if (pendingRef.current) {
      const pending = pendingRef.current;
      pendingRef.current = null;
      applyThemeImmediate(pending.next, pending.persist);
    }
    switchingRef.current = false;
    document.documentElement.classList.remove('theme-switching');
    setTransition((prev) => (prev.active ? { ...prev, active: false } : prev));
  }, [applyThemeImmediate]);

  const startThemeChange = useCallback(
    (next: ThemeMode, persist: boolean) => {
      if (next === theme || switchingRef.current) return;

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (prefersReduced) {
        applyThemeImmediate(next, persist);
        return;
      }

      switchingRef.current = true;
      pendingRef.current = { next, persist };
      document.documentElement.classList.add('theme-switching');
      setTransition({ active: true, target: next });

      // Hard failsafe so the overlay can never stay stuck if an animation callback is interrupted
      clearFailsafe();
      failsafeRef.current = window.setTimeout(() => {
        finishTransition();
      }, 1400);
    },
    [theme, applyThemeImmediate, finishTransition],
  );

  const setTheme = useCallback((next: ThemeMode) => startThemeChange(next, true), [startThemeChange]);

  const toggleTheme = useCallback(() => {
    startThemeChange(theme === 'dark' ? 'light' : 'dark', true);
  }, [theme, startThemeChange]);

  // Keep DOM attribute synced on mount (no replay of entrance timelines)
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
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
