'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Dictionary, getDictionary, isRtlLocale, Locale } from '@/lib/i18n';

interface LanguageContextValue {
  locale: Locale;
  dir: 'ltr' | 'rtl';
  t: Dictionary;
  setLocale: (next: Locale) => void;
}

const LOCALE_STORAGE_KEY = 'muhsin-academy-locale';

const LanguageContext = createContext<LanguageContextValue>({
  locale: 'tr',
  dir: 'ltr',
  t: getDictionary('tr'),
  setLocale: () => {},
});

function isValidLocale(value: string | null): value is Locale {
  return (
    value === 'tr' ||
    value === 'ar' ||
    value === 'uz' ||
    value === 'ru' ||
    value === 'en'
  );
}

/** Provides active locale, RTL directionality, and translated dictionary across the entire app. */
export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('tr');

  useEffect(() => {
    const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (isValidLocale(stored)) {
      const nextDir = isRtlLocale(stored) ? 'rtl' : 'ltr';
      document.documentElement.lang = stored;
      document.documentElement.dir = nextDir;
      const timer = setTimeout(() => setLocaleState(stored), 0);
      return () => clearTimeout(timer);
    }
    document.documentElement.lang = 'tr';
    document.documentElement.dir = 'ltr';
  }, []);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    const nextDir = isRtlLocale(next) ? 'rtl' : 'ltr';
    document.documentElement.lang = next;
    document.documentElement.dir = nextDir;
    window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
  }, []);

  const dir = isRtlLocale(locale) ? 'rtl' : 'ltr';
  const t = getDictionary(locale);

  return (
    <LanguageContext.Provider value={{ locale, dir, t, setLocale }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useI18n() {
  return useContext(LanguageContext);
}
