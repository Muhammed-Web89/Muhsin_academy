'use client';

import React from 'react';
import { Award, Building2, CheckCircle2, Globe2, GraduationCap, Landmark, ShieldCheck } from 'lucide-react';
import { useI18n } from '@/components/providers/LanguageProvider';

const CREST_ICONS = [Landmark, GraduationCap, Building2, Award, ShieldCheck, Globe2];
const CREST_TONES = [
  { bg: 'var(--p-primary-soft)', color: 'var(--p-primary)' },
  { bg: 'var(--p-secondary-soft)', color: 'var(--p-secondary)' },
  { bg: 'var(--p-accent-soft)', color: 'var(--p-accent)' },
  { bg: 'var(--p-primary-soft)', color: 'var(--p-primary)' },
  { bg: 'var(--p-secondary-soft)', color: 'var(--p-secondary)' },
  { bg: 'var(--p-accent-soft)', color: 'var(--p-accent)' },
];

export function PartnerInstitutions() {
  const { t } = useI18n();

  return (
    <section
      aria-label={t.landing.partnersTitle}
      className="border-y py-10 sm:py-12 theme-transition"
      style={{
        backgroundColor: 'var(--p-surface)',
        borderColor: 'var(--p-border)',
      }}
    >
      <div className="max-w-6xl mx-auto px-4 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider"
              style={{
                backgroundColor: 'var(--p-accent-soft)',
                color: 'var(--p-accent)',
              }}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{t.landing.partnersBadge}</span>
            </span>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight">
              {t.landing.partnersTitle}
            </h2>
            <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--p-muted)' }}>
              {t.landing.partnersSubtitle}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {t.landing.partnersList.map((inst, idx) => {
            const Icon = CREST_ICONS[idx % CREST_ICONS.length];
            const tone = CREST_TONES[idx % CREST_TONES.length];

            return (
              <div
                key={inst.name}
                className="rounded-2xl border p-4 flex items-center gap-3.5 theme-transition card-lift"
                style={{
                  backgroundColor: 'var(--p-bg)',
                  borderColor: 'var(--p-border)',
                }}
              >
                <div
                  className="w-12 h-12 rounded-2xl border flex flex-col items-center justify-center shrink-0"
                  style={{
                    backgroundColor: tone.bg,
                    borderColor: 'var(--p-border)',
                    color: tone.color,
                  }}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-[9px] font-extrabold tracking-wider mt-0.5">
                    {inst.abbr}
                  </span>
                </div>

                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-bold leading-snug">
                    {inst.name}
                  </div>
                  <div
                    className="text-[11px] mt-0.5 truncate"
                    style={{ color: 'var(--p-muted)' }}
                  >
                    {inst.region}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
