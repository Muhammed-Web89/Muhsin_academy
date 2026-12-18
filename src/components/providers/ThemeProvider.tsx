'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export type AcademyTheme = 'light' | 'dark';

interface ThemeContextValue {
  theme: AcademyTheme;
  setTheme: (next: AcademyTheme) => void;
  toggleTheme: () => void;
}

const THEME_STORAGE_KEY = 'muhsin-academy-theme';

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'light',
  setTheme: () => {},
  toggleTheme: () => {},
});

/** Provides strict 2-option (Açık / Koyu) theme state synced to data-theme and localStorage. */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<AcademyTheme>('light');

  // Hydrate saved theme after mount without triggering SSR mismatch
  useEffect(() => {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'dark' || stored === 'light') {
      document.documentElement.setAttribute('data-theme', stored);
      const timer = setTimeout(() => setThemeState(stored), 0);
      return () => clearTimeout(timer);
    }
    document.documentElement.setAttribute('data-theme', 'light');
  }, []);

  const setTheme = useCallback((next: AcademyTheme) => {
    setThemeState(next);
    document.documentElement.setAttribute('data-theme', next);
    window.localStorage.setItem(THEME_STORAGE_KEY, next);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: AcademyTheme = prev === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', next);
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
      return next;
    });
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useAcademyTheme() {
  return useContext(ThemeContext);
}
