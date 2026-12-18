'use client';

import React, { useState } from 'react';
import { BookOpen, X } from 'lucide-react';
import { useI18n } from '@/components/providers/LanguageProvider';
import { stripHareke } from '@/lib/academy-types';

interface BookDrawerProps {
  onClose: () => void;
}

const BOOK_ARABIC_LINES = [
  { speaker: 'Ömer', ar: 'السَّلَامُ عَلَيْكُمْ يَا أَخِي' },
  { speaker: 'Ali', ar: 'وَعَلَيْكُمُ السَّلَامُ، أَهْلًا وَسَهْلًا' },
  { speaker: 'Ömer', ar: 'هٰذَا أَخِي، هُوَ مُدَرِّسٌ' },
  { speaker: 'Ali', ar: 'أَهْلًا بِهِ، وَهٰذِهِ أُخْتِي، هِيَ طَبِيبَةٌ' },
];

export function BookDrawer({ onClose }: BookDrawerProps) {
  const { t } = useI18n();
  const [showHareke, setShowHareke] = useState(true);
  const unit2 = t.lessons.unit2;

  return (
    <aside
      className="w-full sm:w-80 shrink-0 border-l flex flex-col h-full theme-transition"
      style={{
        backgroundColor: 'var(--p-surface)',
        borderColor: 'var(--p-border)',
        color: 'var(--p-text)',
      }}
    >
      <div
        className="h-14 px-4 border-b flex items-center justify-between gap-2"
        style={{ borderColor: 'var(--p-border)' }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <BookOpen
            className="w-4 h-4 shrink-0"
            style={{ color: 'var(--p-primary)' }}
          />
          <h2 className="text-sm font-semibold truncate">
            {t.classroom.bookTitle}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t.common.close}
          className="p-1.5 rounded-lg cursor-pointer"
          style={{ color: 'var(--p-muted)' }}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div
        className="px-4 py-2.5 border-b flex items-center justify-between gap-2"
        style={{ borderColor: 'var(--p-border)' }}
      >
        <span className="text-xs font-medium" style={{ color: 'var(--p-muted)' }}>
          {unit2.badge} · {t.classroom.bookPage}
        </span>
        <button
          type="button"
          onClick={() => setShowHareke((prev) => !prev)}
          aria-pressed={showHareke}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold cursor-pointer"
          style={{
            backgroundColor: showHareke
              ? 'var(--p-primary-soft)'
              : 'var(--p-surface-alt)',
            borderColor: showHareke ? 'var(--p-primary)' : 'var(--p-border)',
            color: showHareke ? 'var(--p-primary-text)' : 'var(--p-muted)',
          }}
        >
          <span
            className="w-1.5 h-1.5 rounded-full"
            style={{
              backgroundColor: showHareke
                ? 'var(--p-primary)'
                : 'var(--p-muted)',
            }}
          />
          <span>{showHareke ? t.student.harekeOn : t.student.harekeOff}</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5">
        <div
          className="rounded-xl border p-3 text-center space-y-1"
          style={{
            backgroundColor: 'var(--p-primary-soft)',
            borderColor: 'var(--p-primary)',
          }}
        >
          <div
            className="text-xs font-semibold"
            style={{ color: 'var(--p-primary-text)' }}
          >
            {unit2.title}
          </div>
          <div className="arabic-text text-lg font-semibold">
            {showHareke ? '(الأُسْرَةُ)' : stripHareke('(الأُسْرَةُ)')}
          </div>
        </div>

        {BOOK_ARABIC_LINES.map((line, idx) => (
          <div
            key={idx}
            className="rounded-xl border p-3 space-y-1"
            style={{
              backgroundColor: 'var(--p-surface-alt)',
              borderColor: 'var(--p-border)',
            }}
          >
            <div className="arabic-text text-lg font-medium text-right">
              {showHareke ? line.ar : stripHareke(line.ar)}
            </div>
            <div className="text-xs" style={{ color: 'var(--p-muted)' }}>
              <span className="font-semibold" style={{ color: 'var(--p-text)' }}>
                {line.speaker}:
              </span>{' '}
              {unit2.dialogueTranslations?.[idx] ?? ''}
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}
