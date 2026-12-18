'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Lock } from 'lucide-react';
import { useI18n } from '@/components/providers/LanguageProvider';

export function ClassroomAccessDenied() {
  const { t } = useI18n();

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{ backgroundColor: 'var(--p-bg)', color: 'var(--p-text)' }}
    >
      <div
        className="max-w-md w-full rounded-3xl border p-8 text-center space-y-4 shadow-xl"
        style={{
          backgroundColor: 'var(--p-surface)',
          borderColor: 'var(--p-border)',
        }}
      >
        <div
          className="w-12 h-12 mx-auto rounded-2xl flex items-center justify-center"
          style={{
            backgroundColor: 'var(--p-accent-soft)',
            color: 'var(--p-accent)',
          }}
        >
          <Lock className="w-6 h-6" />
        </div>
        <h1 className="text-lg font-bold">{t.classroom.accessDeniedTitle}</h1>
        <p className="text-xs leading-relaxed" style={{ color: 'var(--p-muted)' }}>
          {t.classroom.accessDeniedDesc}
        </p>
        <Link
          href="/ogrenci"
          className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-white"
          style={{ backgroundColor: 'var(--p-primary)' }}
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.classroom.backToStudentBtn}</span>
        </Link>
      </div>
    </div>
  );
}
