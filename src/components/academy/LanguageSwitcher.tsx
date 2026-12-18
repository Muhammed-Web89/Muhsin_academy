'use client';

import React, { useId } from 'react';
import { Globe } from 'lucide-react';
import { useI18n } from '@/components/providers/LanguageProvider';
import { Locale, LOCALES } from '@/lib/i18n';

interface LanguageSwitcherProps {
  compact?: boolean;
}

export function LanguageSwitcher({ compact = false }: LanguageSwitcherProps) {
  const { locale, setLocale, t } = useI18n();
  const selectId = useId();

  return (
    <div
      className="inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 theme-transition"
      style={{
        backgroundColor: 'var(--p-surface-alt)',
        borderColor: 'var(--p-border)',
        color: 'var(--p-text)',
      }}
    >
      <Globe
        className="w-3.5 h-3.5 shrink-0"
        style={{ color: 'var(--p-primary)' }}
      />
      <select
        id={selectId}
        name="locale"
        aria-label={t.common.languageLabel}
        value={locale}
        onChange={(e) => setLocale(e.target.value as Locale)}
        className="bg-transparent text-xs font-semibold focus:outline-none cursor-pointer"
        style={{ color: 'var(--p-text)' }}
      >
        {LOCALES.map((item) => (
          <option
            key={item.code}
            value={item.code}
            style={{
              backgroundColor: 'var(--p-surface)',
              color: 'var(--p-text)',
            }}
          >
            {compact ? item.short : item.nativeName}
          </option>
        ))}
      </select>
    </div>
  );
}
