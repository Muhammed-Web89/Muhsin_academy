'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  FileText,
  Globe,
  GraduationCap,
  Languages,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  Users,
  Video,
} from 'lucide-react';
import { LanguageSwitcher } from '@/components/academy/LanguageSwitcher';
import { ThemeToggle } from '@/components/academy/ThemeToggle';
import { HowItWorksShowcase } from '@/components/landing/HowItWorksShowcase';
import { useI18n } from '@/components/providers/LanguageProvider';
import { PLANS, SafeUser } from '@/lib/academy-types';

const FEATURE_ICONS = [Video, PlayCircle, Languages, ClipboardCheck];
const STAT_ICONS = [Globe, Video, Languages, Award];
const PILLAR_ICONS = [GraduationCap, Users, Globe];

export function LandingPage() {
  const { t } = useI18n();
  const [studentLoggedIn, setStudentLoggedIn] = useState(false);
  const [heroHareke, setHeroHareke] = useState(true);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/me', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data: { user?: SafeUser | null }) => {
        if (active && data.user?.role === 'student') {
          setStudentLoggedIn(true);
        }
      })
      .catch(() => {
        // Ignore auth check failures on public landing page
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div
      className="min-h-screen flex flex-col theme-transition"
      style={{ backgroundColor: 'var(--p-bg)', color: 'var(--p-text)' }}
    >
      {/* Sticky Top Navbar */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md theme-transition"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--p-surface) 92%, transparent)',
          borderColor: 'var(--p-border)',
        }}
      >
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5 min-w-0">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--p-primary-soft)',
                color: 'var(--p-primary)',
              }}
            >
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-sm sm:text-base tracking-tight truncate">
                {t.common.brand}
              </div>
              <div
                className="hidden sm:block text-[11px] truncate"
                style={{ color: 'var(--p-muted)' }}
              >
                {t.common.tagline}
              </div>
            </div>
          </Link>

          {/* Anchor Navigation */}
          <nav
            aria-label="Landing Navigation"
            className="hidden lg:flex items-center gap-5 text-xs font-semibold"
            style={{ color: 'var(--p-muted)' }}
          >
            <a href="#hakkimizda" className="hover:opacity-80 transition">
              {t.landing.navAbout}
            </a>
            <a href="#nasil-kullanilir" className="hover:opacity-80 transition">
              {t.landing.navHowItWorks}
            </a>
            <a href="#paketler" className="hover:opacity-80 transition">
              {t.landing.navPlans}
            </a>
            <a href="#sartlar" className="hover:opacity-80 transition">
              {t.landing.navTerms}
            </a>
          </nav>

          {/* Language, Theme & Student Auth CTAs */}
          <div className="flex flex-wrap items-center gap-2">
            <LanguageSwitcher />
            <ThemeToggle compact />

            {studentLoggedIn ? (
              <Link
                href="/ogrenci"
                className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white transition"
                style={{ backgroundColor: 'var(--p-primary)' }}
              >
                <span>{t.landing.ctaGoToPortal}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  href="/ogrenci"
                  className="inline-flex items-center rounded-xl border px-3 py-2 text-xs font-semibold transition"
                  style={{
                    backgroundColor: 'var(--p-surface-alt)',
                    borderColor: 'var(--p-border)',
                    color: 'var(--p-text)',
                  }}
                >
                  {t.landing.ctaLogin}
                </Link>
                <Link
                  href="/ogrenci?tab=register"
                  className="inline-flex items-center gap-1 rounded-xl px-3.5 py-2 text-xs font-semibold text-white transition"
                  style={{ backgroundColor: 'var(--p-primary)' }}
                >
                  <span>{t.landing.ctaRegister}</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* ==================== HERO (ABOVE THE FOLD — NO content-visibility) ==================== */}
        <section className="relative overflow-hidden academy-dot-grid">
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 75% 22%, color-mix(in srgb, var(--p-primary) 13%, transparent), transparent 55%), radial-gradient(circle at 18% 82%, color-mix(in srgb, var(--p-secondary) 11%, transparent), transparent 50%)',
            }}
            aria-hidden="true"
          />

          <div className="relative max-w-6xl mx-auto px-4 pt-10 pb-12 sm:pt-14 sm:pb-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              {/* Hero Narrative & CTAs */}
              <div className="lg:col-span-6 space-y-5">
                <div
                  className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold animate-hero-enter"
                  style={{
                    backgroundColor: 'var(--p-primary-soft)',
                    borderColor: 'var(--p-primary)',
                    color: 'var(--p-primary-text)',
                  }}
                >
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.landing.heroBadge}</span>
                </div>

                <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight leading-[1.16] animate-hero-enter-delay-1">
                  {t.landing.heroTitle}
                </h1>

                <p
                  className="text-sm sm:text-base leading-relaxed max-w-xl animate-hero-enter-delay-1"
                  style={{ color: 'var(--p-muted)' }}
                >
                  {t.landing.heroSubtitle}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1 animate-hero-enter-delay-2">
                  <Link
                    href={studentLoggedIn ? '/ogrenci' : '/ogrenci?tab=register'}
                    className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white shadow-md transition card-lift"
                    style={{ backgroundColor: 'var(--p-primary)' }}
                  >
                    <span>
                      {studentLoggedIn
                        ? t.landing.ctaGoToPortal
                        : t.landing.heroPrimaryCta}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>

                  <a
                    href="#nasil-kullanilir"
                    className="inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition card-lift"
                    style={{
                      backgroundColor: 'var(--p-surface)',
                      borderColor: 'var(--p-border)',
                      color: 'var(--p-text)',
                    }}
                  >
                    <Compass
                      className="w-4 h-4"
                      style={{ color: 'var(--p-secondary)' }}
                    />
                    <span>{t.landing.heroWatchTourCta}</span>
                  </a>
                </div>

                {/* Quick Feature Tags */}
                <div className="flex flex-wrap gap-2 pt-1 animate-hero-enter-delay-2">
                  {t.landing.showcaseTags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium"
                      style={{
                        backgroundColor: 'var(--p-surface)',
                        borderColor: 'var(--p-border)',
                        color: 'var(--p-text)',
                      }}
                    >
                      <CheckCircle2
                        className="w-3.5 h-3.5 shrink-0"
                        style={{ color: 'var(--p-secondary)' }}
                      />
                      <span>{tag}</span>
                    </span>
                  ))}
                </div>
              </div>

              {/* Hero Visual Showcase + Interactive Hareke Strip */}
              <div className="lg:col-span-6 space-y-3.5 animate-hero-enter-delay-1">
                <div
                  className="relative rounded-3xl border p-3 sm:p-4 shadow-xl theme-transition"
                  style={{
                    backgroundColor: 'var(--p-surface)',
                    borderColor: 'var(--p-border)',
                  }}
                >
                  {/* Floating Live Pill */}
                  <div
                    className="hidden sm:inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold shadow-md absolute -top-3 left-5 z-10 animate-float-slow"
                    style={{
                      backgroundColor: 'var(--p-surface)',
                      borderColor: 'var(--p-border)',
                      color: 'var(--p-text)',
                    }}
                  >
                    <span className="w-2 h-2 rounded-full bg-rose-500 playing-dot" />
                    <span>{t.landing.heroFloatingLive}</span>
                  </div>

                  {/* Floating 5-Languages Pill */}
                  <div
                    className="hidden sm:inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold shadow-md absolute -bottom-3 right-5 z-10 animate-float-slow-alt"
                    style={{
                      backgroundColor: 'var(--p-primary)',
                      borderColor: 'var(--p-primary)',
                      color: '#FFFFFF',
                    }}
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>{t.landing.heroFloatingLangs}</span>
                  </div>

                  {/* High-priority lightweight SVG illustration (LCP candidate) */}
                  <div className="overflow-hidden rounded-2xl border" style={{ borderColor: 'var(--p-border)' }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/hero-academy.svg"
                      alt={t.landing.heroImageAlt}
                      width={800}
                      height={520}
                      fetchPriority="high"
                      className="w-full h-auto block"
                    />
                  </div>
                </div>

                {/* Live Interactive Hareke Mini-Card under Hero Visual */}
                <div
                  className="rounded-2xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-sm theme-transition"
                  style={{
                    backgroundColor: 'var(--p-surface)',
                    borderColor: 'var(--p-border)',
                  }}
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="arabic-text text-xl font-semibold leading-snug">
                      {heroHareke
                        ? t.landing.showcaseArabicSample
                        : t.landing.showcaseArabicPlain}
                    </div>
                    <p
                      className="text-[11px] truncate"
                      style={{ color: 'var(--p-muted)' }}
                    >
                      {t.landing.showcaseArabicMeaning}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setHeroHareke((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition cursor-pointer shrink-0"
                    style={{
                      backgroundColor: heroHareke
                        ? 'var(--p-primary-soft)'
                        : 'var(--p-surface-alt)',
                      borderColor: heroHareke
                        ? 'var(--p-primary)'
                        : 'var(--p-border)',
                      color: heroHareke
                        ? 'var(--p-primary-text)'
                        : 'var(--p-text)',
                    }}
                  >
                    <Languages className="w-3.5 h-3.5" />
                    <span>{t.landing.showcaseHarekeTry}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Stats Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-10">
              {t.landing.stats.map((st, idx) => {
                const StatIcon = STAT_ICONS[idx % STAT_ICONS.length];
                return (
                  <div
                    key={st.label}
                    className="rounded-2xl border p-4 flex items-center gap-3.5 theme-transition card-lift"
                    style={{
                      backgroundColor: 'var(--p-surface)',
                      borderColor: 'var(--p-border)',
                    }}
                  >
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor:
                          idx % 2 === 0
                            ? 'var(--p-primary-soft)'
                            : 'var(--p-secondary-soft)',
                        color:
                          idx % 2 === 0
                            ? 'var(--p-primary)'
                            : 'var(--p-secondary)',
                      }}
                    >
                      <StatIcon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div
                        className="text-lg font-bold truncate"
                        style={{ color: 'var(--p-text)' }}
                      >
                        {st.value}
                      </div>
                      <div
                        className="text-xs truncate"
                        style={{ color: 'var(--p-muted)' }}
                      >
                        {st.label}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ==================== ABOUT ACADEMY (STORY + VISUAL + CURRICULUM) ==================== */}
        <section
          id="hakkimizda"
          className="border-t py-14 sm:py-20 theme-transition"
          style={{
            backgroundColor: 'var(--p-surface)',
            borderColor: 'var(--p-border)',
          }}
        >
          <div className="max-w-6xl mx-auto px-4 space-y-12">
            {/* Academy Story Split */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center scroll-reveal">
              <div className="lg:col-span-6">
                <div
                  className="rounded-3xl border p-3 shadow-lg theme-transition"
                  style={{
                    backgroundColor: 'var(--p-bg)',
                    borderColor: 'var(--p-border)',
                  }}
                >
                  <div className="overflow-hidden rounded-2xl">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/academy-method.svg"
                      alt={t.landing.aboutImageAlt}
                      width={760}
                      height={480}
                      loading="lazy"
                      className="w-full h-auto block"
                    />
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 space-y-5">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
                  style={{
                    backgroundColor: 'var(--p-secondary-soft)',
                    color: 'var(--p-secondary)',
                  }}
                >
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>{t.landing.aboutMissionBadge}</span>
                </span>

                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight leading-snug">
                  {t.landing.aboutMissionTitle}
                </h2>

                <p
                  className="text-sm leading-relaxed"
                  style={{ color: 'var(--p-muted)' }}
                >
                  {t.landing.aboutMissionDesc}
                </p>

                <div className="space-y-3 pt-1">
                  {t.landing.aboutPillars.map((pillar, idx) => {
                    const PillarIcon = PILLAR_ICONS[idx % PILLAR_ICONS.length];
                    return (
                      <div
                        key={pillar.title}
                        className="flex items-start gap-3 rounded-2xl border p-3.5 theme-transition"
                        style={{
                          backgroundColor: 'var(--p-bg)',
                          borderColor: 'var(--p-border)',
                        }}
                      >
                        <div
                          className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor: 'var(--p-primary-soft)',
                            color: 'var(--p-primary)',
                          }}
                        >
                          <PillarIcon className="w-4 h-4" />
                        </div>
                        <div className="space-y-0.5">
                          <h3 className="text-sm font-bold">{pillar.title}</h3>
                          <p
                            className="text-xs leading-relaxed"
                            style={{ color: 'var(--p-muted)' }}
                          >
                            {pillar.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Curriculum Tracks */}
            <div className="space-y-5 scroll-reveal">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                    {t.landing.curriculumTitle}
                  </h2>
                  <p
                    className="text-xs sm:text-sm mt-1"
                    style={{ color: 'var(--p-muted)' }}
                  >
                    {t.landing.aboutSubtitle}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {t.landing.curriculumTracks.map((track, idx) => (
                  <div
                    key={track.title}
                    className="rounded-3xl border p-6 space-y-4 theme-transition card-lift"
                    style={{
                      backgroundColor: 'var(--p-bg)',
                      borderColor: 'var(--p-border)',
                    }}
                  >
                    <span
                      className="inline-block rounded-full px-3 py-1 text-xs font-semibold"
                      style={{
                        backgroundColor:
                          idx === 0
                            ? 'var(--p-primary-soft)'
                            : 'var(--p-accent-soft)',
                        color:
                          idx === 0
                            ? 'var(--p-primary-text)'
                            : 'var(--p-accent)',
                      }}
                    >
                      {track.badge}
                    </span>
                    <h3 className="text-lg font-bold">{track.title}</h3>
                    <p
                      className="text-xs sm:text-sm leading-relaxed"
                      style={{ color: 'var(--p-muted)' }}
                    >
                      {track.desc}
                    </p>
                    <ul className="space-y-2 pt-1">
                      {track.items.map((item) => (
                        <li
                          key={item}
                          className="flex items-center gap-2 text-xs font-medium"
                        >
                          <CheckCircle2
                            className="w-4 h-4 shrink-0"
                            style={{ color: 'var(--p-secondary)' }}
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* 4 Key Capabilities */}
            <div className="space-y-5 scroll-reveal">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                {t.landing.aboutTitle}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {t.landing.aboutFeatures.map((feat, idx) => {
                  const Icon = FEATURE_ICONS[idx % FEATURE_ICONS.length];
                  return (
                    <div
                      key={feat.title}
                      className="rounded-2xl border p-5 space-y-2.5 theme-transition card-lift"
                      style={{
                        backgroundColor: 'var(--p-bg)',
                        borderColor: 'var(--p-border)',
                      }}
                    >
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center"
                        style={{
                          backgroundColor:
                            idx % 2 === 0
                              ? 'var(--p-primary-soft)'
                              : 'var(--p-secondary-soft)',
                          color:
                            idx % 2 === 0
                              ? 'var(--p-primary)'
                              : 'var(--p-secondary)',
                        }}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="text-sm font-bold">{feat.title}</h3>
                      <p
                        className="text-xs leading-relaxed"
                        style={{ color: 'var(--p-muted)' }}
                      >
                        {feat.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ==================== INTERACTIVE ANIMATED HOW IT WORKS ==================== */}
        <section
          id="nasil-kullanilir"
          className="py-14 sm:py-20 landing-deferred-section"
        >
          <div className="max-w-6xl mx-auto px-4 space-y-8 scroll-reveal">
            <div className="max-w-2xl space-y-2">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                {t.landing.howTitle}
              </h2>
              <p
                className="text-sm leading-relaxed"
                style={{ color: 'var(--p-muted)' }}
              >
                {t.landing.howSubtitle}
              </p>
            </div>

            <HowItWorksShowcase />
          </div>
        </section>

        {/* ==================== PLANS & PRICING ==================== */}
        <section
          id="paketler"
          className="border-t py-14 sm:py-20 theme-transition landing-deferred-section"
          style={{
            backgroundColor: 'var(--p-surface)',
            borderColor: 'var(--p-border)',
          }}
        >
          <div className="max-w-6xl mx-auto px-4 space-y-8 scroll-reveal">
            <div className="max-w-2xl space-y-2">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                {t.landing.plansTitle}
              </h2>
              <p
                className="text-sm leading-relaxed"
                style={{ color: 'var(--p-muted)' }}
              >
                {t.landing.plansSubtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {(['recorded', 'full'] as const).map((planKey) => {
                const localized = t.plans[planKey];
                const price = PLANS[planKey].priceTry;
                const isFull = planKey === 'full';

                return (
                  <div
                    key={planKey}
                    className="rounded-3xl border p-6 flex flex-col justify-between gap-5 theme-transition card-lift"
                    style={{
                      backgroundColor: isFull
                        ? 'var(--p-primary-soft)'
                        : 'var(--p-bg)',
                      borderColor: isFull
                        ? 'var(--p-primary)'
                        : 'var(--p-border)',
                    }}
                  >
                    <div className="space-y-3">
                      <span
                        className="inline-block text-xs font-semibold px-2.5 py-1 rounded-full"
                        style={{
                          backgroundColor: isFull
                            ? 'var(--p-secondary-soft)'
                            : 'var(--p-surface)',
                          color: isFull
                            ? 'var(--p-secondary)'
                            : 'var(--p-muted)',
                        }}
                      >
                        {localized.badge}
                      </span>
                      <h3 className="text-lg font-bold">{localized.name}</h3>
                      <div
                        className="text-3xl font-bold"
                        style={{ color: 'var(--p-primary-text)' }}
                      >
                        ₺{price.toLocaleString('tr-TR')}{' '}
                        <span
                          className="text-xs font-normal"
                          style={{ color: 'var(--p-muted)' }}
                        >
                          {t.landing.plansPerMonth}
                        </span>
                      </div>
                      <p
                        className="text-xs leading-relaxed"
                        style={{ color: 'var(--p-muted)' }}
                      >
                        {localized.description}
                      </p>

                      <ul className="space-y-2 pt-2">
                        {localized.features.map((feat) => (
                          <li
                            key={feat}
                            className="flex items-start gap-2 text-xs"
                          >
                            <Check
                              className="w-4 h-4 shrink-0 mt-0.5"
                              style={{ color: 'var(--p-secondary)' }}
                            />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <Link
                      href={
                        studentLoggedIn ? '/ogrenci' : '/ogrenci?tab=register'
                      }
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-semibold text-white transition"
                      style={{ backgroundColor: 'var(--p-primary)' }}
                    >
                      <span>{t.landing.plansCta}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ==================== TERMS & RULES + FINAL CTA ==================== */}
        <section
          id="sartlar"
          className="py-14 sm:py-20 landing-deferred-section"
        >
          <div className="max-w-6xl mx-auto px-4 space-y-12 scroll-reveal">
            <div className="space-y-8">
              <div className="max-w-2xl space-y-2">
                <div
                  className="inline-flex items-center gap-1.5 text-xs font-semibold"
                  style={{ color: 'var(--p-primary-text)' }}
                >
                  <ShieldCheck className="w-4 h-4" />
                  <FileText className="w-4 h-4" />
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  {t.landing.termsTitle}
                </h2>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: 'var(--p-muted)' }}
                >
                  {t.landing.termsSubtitle}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {t.landing.termsItems.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-2xl border p-5 space-y-1.5 theme-transition card-lift"
                    style={{
                      backgroundColor: 'var(--p-surface)',
                      borderColor: 'var(--p-border)',
                    }}
                  >
                    <h3 className="text-sm font-bold">{item.title}</h3>
                    <p
                      className="text-xs leading-relaxed"
                      style={{ color: 'var(--p-muted)' }}
                    >
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Final Call-To-Action Banner */}
            <div
              className="rounded-3xl border p-7 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-lg"
              style={{
                background:
                  'linear-gradient(135deg, var(--p-primary) 0%, #0D9488 100%)',
                borderColor: 'transparent',
                color: '#FFFFFF',
              }}
            >
              <div className="space-y-2 max-w-xl">
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                  {t.landing.finalCtaTitle}
                </h2>
                <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
                  {t.landing.finalCtaSubtitle}
                </p>
              </div>
              <Link
                href={studentLoggedIn ? '/ogrenci' : '/ogrenci?tab=register'}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold shadow-md transition card-lift shrink-0"
                style={{ color: '#0F172A' }}
              >
                <span>
                  {studentLoggedIn
                    ? t.landing.ctaGoToPortal
                    : t.landing.finalCtaBtn}
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer
        className="border-t py-6 theme-transition"
        style={{
          backgroundColor: 'var(--p-surface)',
          borderColor: 'var(--p-border)',
        }}
      >
        <div className="max-w-6xl mx-auto px-4 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="space-y-1">
            <div className="font-semibold">{t.landing.footerRights}</div>
            <div style={{ color: 'var(--p-muted)' }}>{t.landing.footerNote}</div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a href="#hakkimizda" style={{ color: 'var(--p-muted)' }}>
              {t.landing.navAbout}
            </a>
            <a href="#nasil-kullanilir" style={{ color: 'var(--p-muted)' }}>
              {t.landing.navHowItWorks}
            </a>
            <a href="#paketler" style={{ color: 'var(--p-muted)' }}>
              {t.landing.navPlans}
            </a>
            <a href="#sartlar" style={{ color: 'var(--p-muted)' }}>
              {t.landing.navTerms}
            </a>
            <LanguageSwitcher compact />
          </div>
        </div>
      </footer>
    </div>
  );
}
