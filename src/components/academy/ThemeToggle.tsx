'use client';

import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useI18n } from '@/components/providers/LanguageProvider';
import { useAcademyTheme } from '@/components/providers/ThemeProvider';

interface ThemeToggleProps {
  compact?: boolean;
}

/** Strict 2-option theme switcher (Light / Dark) localized in all 5 languages. */
export function ThemeToggle({ compact = false }: ThemeToggleProps) {
  const { theme, setTheme, toggleTheme } = useAcademyTheme();
  const { t } = useI18n();

  if (compact) {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={theme === 'light' ? t.common.dark : t.common.light}
        title={theme === 'light' ? t.common.dark : t.common.light}
        className="w-8 h-8 rounded-lg border flex items-center justify-center transition cursor-pointer"
        style={{
          backgroundColor: 'var(--p-surface-alt)',
          borderColor: 'var(--p-border)',
          color: 'var(--p-text)',
        }}
      >
        {theme === 'light' ? (
          <Moon className="w-4 h-4" />
        ) : (
          <Sun className="w-4 h-4" />
        )}
      </button>
    );
  }

  return (
    <div
      className="inline-flex items-center p-1 rounded-xl border theme-transition"
      style={{
        backgroundColor: 'var(--p-surface-alt)',
        borderColor: 'var(--p-border)',
      }}
      role="group"
      aria-label="Theme"
    >
      <button
        type="button"
        onClick={() => setTheme('light')}
        aria-pressed={theme === 'light'}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer"
        style={{
          backgroundColor:
            theme === 'light' ? 'var(--p-surface)' : 'transparent',
          color: theme === 'light' ? 'var(--p-text)' : 'var(--p-muted)',
          boxShadow:
            theme === 'light' ? '0 1px 2px rgba(15, 23, 42, 0.12)' : 'none',
        }}
      >
        <Sun className="w-3.5 h-3.5" />
        <span>{t.common.light}</span>
      </button>

      <button
        type="button"
        onClick={() => setTheme('dark')}
        aria-pressed={theme === 'dark'}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer"
        style={{
          backgroundColor:
            theme === 'dark' ? 'var(--p-surface)' : 'transparent',
          color: theme === 'dark' ? 'var(--p-text)' : 'var(--p-muted)',
          boxShadow:
            theme === 'dark' ? '0 1px 2px rgba(15, 23, 42, 0.25)' : 'none',
        }}
      >
        <Moon className="w-3.5 h-3.5" />
        <span>{t.common.dark}</span>
      </button>
    </div>
  );
}
