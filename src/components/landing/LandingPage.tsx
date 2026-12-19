'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  FileText,
  Globe,
  GraduationCap,
  Languages,
  QrCode,
  ShieldCheck,
  Sparkles,
  Video,
} from 'lucide-react';
import { CertificateCard } from '@/components/academy/CertificateCard';
import { LanguageSwitcher } from '@/components/academy/LanguageSwitcher';
import { ThemeToggle } from '@/components/academy/ThemeToggle';
import { HowItWorksShowcase } from '@/components/landing/HowItWorksShowcase';
import { PartnerInstitutions } from '@/components/landing/PartnerInstitutions';
import { useI18n } from '@/components/providers/LanguageProvider';
import { PLANS, SafeUser } from '@/lib/academy-types';

const STAT_ICONS = [Building2, Video, Globe, QrCode];
const CERT_PILLAR_ICONS = [ShieldCheck, Building2, QrCode];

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

  const cert = t.landing.certificate;

  return (
    <div
      className="min-h-screen flex flex-col theme-transition"
      style={{ backgroundColor: 'var(--p-bg)', color: 'var(--p-text)' }}
    >
      {/* Sticky Top Navbar */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md theme-transition"
        style={{
          backgroundColor:
            'color-mix(in srgb, var(--p-surface) 92%, transparent)',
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
              <GraduationCap className="w-5 h-5" />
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

          {/* Concise Anchor Navigation */}
          <nav
            aria-label="Landing Navigation"
            className="hidden lg:flex items-center gap-5 text-xs font-semibold"
            style={{ color: 'var(--p-muted)' }}
          >
            <a href="#programlar" className="hover:opacity-80 transition">
              {t.landing.navCourses}
            </a>
            <a href="#sertifika" className="hover:opacity-80 transition">
              {t.landing.navCertificate}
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
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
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
        {/* ==================== FULL-BLEED CINEMATIC EDUCATION HERO BANNER ==================== */}
        <section className="relative overflow-hidden bg-slate-950 text-white">
          {/* High-priority LCP Educational Hero Photograph */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/hero-banner.jpg"
            alt={t.landing.heroImageAlt}
            width={1280}
            height={720}
            fetchPriority="high"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          {/* Directional Contrast Scrim (RTL-aware) */}
          <div className="absolute inset-0 hero-banner-scrim" aria-hidden="true" />

          <div className="relative max-w-6xl mx-auto px-4 pt-12 pb-16 sm:pt-16 sm:pb-20 lg:pt-20 lg:pb-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
              {/* Main Hero Editorial Narrative */}
              <div className="lg:col-span-7 space-y-5">
                <div className="flex flex-wrap items-center gap-2 animate-hero-enter">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 border border-amber-400/45 px-3.5 py-1 text-xs font-bold text-amber-200 backdrop-blur-sm">
                    <Award className="w-3.5 h-3.5 shrink-0" />
                    <span>{t.landing.heroCertPill}</span>
                  </span>
                </div>

                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.14] text-white animate-hero-enter-delay-1">
                  {t.landing.heroTitle}
                </h1>

                <p className="text-sm sm:text-base text-slate-200/90 leading-relaxed max-w-xl animate-hero-enter-delay-1">
                  {t.landing.heroSubtitle}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2 animate-hero-enter-delay-2">
                  <Link
                    href={studentLoggedIn ? '/ogrenci' : '/ogrenci?tab=register'}
                    className="inline-flex items-center gap-2 rounded-xl px-5 py-3.5 text-sm font-bold text-white shadow-lg transition card-lift"
                    style={{
                      background:
                        'linear-gradient(135deg, #2563EB 0%, #0D9488 100%)',
                    }}
                  >
                    <span>
                      {studentLoggedIn
                        ? t.landing.ctaGoToPortal
                        : t.landing.heroPrimaryCta}
                    </span>
                    <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                  </Link>

                  <a
                    href="#sertifika"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 hover:bg-white/15 backdrop-blur-md px-4 py-3.5 text-sm font-semibold text-white transition card-lift"
                  >
                    <Award className="w-4 h-4 text-amber-300" />
                    <span>{t.landing.heroSecondaryCertCta}</span>
                  </a>
                </div>

                {/* Compact Value Pills */}
                <div className="flex flex-wrap gap-2 pt-2 animate-hero-enter-delay-2">
                  {t.landing.showcaseTags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-slate-900/55 backdrop-blur-sm px-3 py-1 text-[11px] font-medium text-slate-100"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                      <span>{tag}</span>
                    </span>
                  ))}
                </div>
              </div>

              {/* Frosted Glass Interactive Arabic Hareke Widget over Banner */}
              <div className="lg:col-span-5 animate-hero-enter-delay-2">
                <div className="rounded-3xl border border-white/20 bg-slate-950/65 backdrop-blur-xl p-5 shadow-2xl space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-teal-300">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{t.landing.showcaseBadge}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-200">
                      <span className="w-2 h-2 rounded-full bg-rose-500 playing-dot" />
                      <span>{t.landing.heroFloatingLive}</span>
                    </span>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-center space-y-1.5">
                    <div className="arabic-text text-2xl sm:text-3xl font-semibold text-white">
                      {heroHareke
                        ? t.landing.showcaseArabicSample
                        : t.landing.showcaseArabicPlain}
                    </div>
                    <p className="text-xs text-slate-300">
                      {t.landing.showcaseArabicMeaning}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <span className="text-[11px] text-slate-300 truncate">
                      {t.landing.showcaseTitle}
                    </span>
                    <button
                      type="button"
                      onClick={() => setHeroHareke((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-blue-400/50 bg-blue-600/80 hover:bg-blue-500 px-3 py-1.5 text-xs font-semibold text-white transition cursor-pointer shrink-0"
                    >
                      <Languages className="w-3.5 h-3.5" />
                      <span>{t.landing.showcaseHarekeTry}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Sub-Hero Academic Stats Bar */}
        <div className="max-w-6xl mx-auto px-4 -mt-7 relative z-10 mb-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {t.landing.stats.map((st, idx) => {
              const StatIcon = STAT_ICONS[idx % STAT_ICONS.length];
              return (
                <div
                  key={st.label}
                  className="rounded-2xl border p-4 flex items-center gap-3.5 shadow-lg theme-transition card-lift"
                  style={{
                    backgroundColor: 'var(--p-surface)',
                    borderColor: 'var(--p-border)',
                  }}
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor:
                        idx === 0
                          ? 'var(--p-accent-soft)'
                          : idx % 2 === 0
                            ? 'var(--p-primary-soft)'
                            : 'var(--p-secondary-soft)',
                      color:
                        idx === 0
                          ? 'var(--p-accent)'
                          : idx % 2 === 0
                            ? 'var(--p-primary)'
                            : 'var(--p-secondary)',
                    }}
                  >
                    <StatIcon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-base sm:text-lg font-bold truncate">
                      {st.value}
                    </div>
                    <div
                      className="text-[11px] truncate"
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

        {/* ==================== PARTNER & RECOGNIZING INSTITUTIONS ==================== */}
        <PartnerInstitutions />

        {/* ==================== VISUAL FEATURED COURSES CATALOG ==================== */}
        <section
          id="programlar"
          className="py-14 sm:py-20 landing-deferred-section"
        >
          <div className="max-w-6xl mx-auto px-4 space-y-8 scroll-reveal">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
                  style={{
                    backgroundColor: 'var(--p-primary-soft)',
                    color: 'var(--p-primary-text)',
                  }}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>{t.landing.coursesBadge}</span>
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  {t.landing.coursesTitle}
                </h2>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: 'var(--p-muted)' }}
                >
                  {t.landing.coursesSubtitle}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {t.landing.featuredCourses.map((course) => (
                <article
                  key={course.id}
                  className="rounded-3xl border overflow-hidden flex flex-col justify-between shadow-sm theme-transition card-lift"
                  style={{
                    backgroundColor: 'var(--p-surface)',
                    borderColor: 'var(--p-border)',
                  }}
                >
                  <div>
                    {/* Editorial Course Cover Photo */}
                    <div className="relative aspect-video overflow-hidden bg-slate-900">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={course.image}
                        alt={course.title}
                        width={800}
                        height={450}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                      <div
                        className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent"
                        aria-hidden="true"
                      />
                      <span className="absolute top-3 start-3 inline-flex items-center gap-1 rounded-full bg-amber-500/95 px-2.5 py-1 text-[10px] font-bold text-slate-950 shadow-sm">
                        <Award className="w-3 h-3" />
                        <span>{t.landing.courseCertBadge}</span>
                      </span>
                      <div className="absolute bottom-3 inset-x-4 flex items-end justify-between gap-2">
                        <span className="text-[11px] font-semibold text-teal-200">
                          {course.badge}
                        </span>
                        <span className="arabic-text text-lg font-bold text-white leading-none">
                          {course.arabicTitle}
                        </span>
                      </div>
                    </div>

                    {/* Concise Course Body */}
                    <div className="p-5 space-y-2.5">
                      <h3 className="text-base font-bold leading-snug">
                        {course.title}
                      </h3>
                      <p
                        className="text-xs leading-relaxed"
                        style={{ color: 'var(--p-muted)' }}
                      >
                        {course.desc}
                      </p>
                    </div>
                  </div>

                  {/* Card Footer Metadata + CTA */}
                  <div
                    className="px-5 py-3.5 border-t flex items-center justify-between gap-2"
                    style={{
                      backgroundColor: 'var(--p-surface-alt)',
                      borderColor: 'var(--p-border)',
                    }}
                  >
                    <div className="flex items-center gap-1.5 text-[11px] font-medium" style={{ color: 'var(--p-muted)' }}>
                      <Clock className="w-3.5 h-3.5" style={{ color: 'var(--p-primary)' }} />
                      <span>{course.lessonsMeta}</span>
                    </div>
                    <Link
                      href={studentLoggedIn ? '/ogrenci' : '/ogrenci?tab=register'}
                      className="inline-flex items-center gap-1 text-xs font-bold transition"
                      style={{ color: 'var(--p-primary-text)' }}
                    >
                      <span>{t.landing.coursesCta}</span>
                      <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ==================== OFFICIAL CERTIFICATE & ACCREDITATION SHOWCASE ==================== */}
        <section
          id="sertifika"
          className="border-t py-14 sm:py-20 theme-transition landing-deferred-section"
          style={{
            backgroundColor: 'var(--p-surface)',
            borderColor: 'var(--p-border)',
          }}
        >
          <div className="max-w-6xl mx-auto px-4 scroll-reveal">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              {/* Left: Credibility Narrative & 3 Pillars */}
              <div className="lg:col-span-5 space-y-5">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold"
                  style={{
                    backgroundColor: 'var(--p-accent-soft)',
                    color: 'var(--p-accent)',
                  }}
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>{cert.sectionBadge}</span>
                </span>

                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight leading-snug">
                  {cert.sectionTitle}
                </h2>

                <p
                  className="text-sm leading-relaxed"
                  style={{ color: 'var(--p-muted)' }}
                >
                  {cert.sectionSubtitle}
                </p>

                <div className="space-y-3 pt-1">
                  {cert.pillars.map((pillar, idx) => {
                    const Icon = CERT_PILLAR_ICONS[idx % CERT_PILLAR_ICONS.length];
                    return (
                      <div
                        key={pillar.title}
                        className="rounded-2xl border p-3.5 flex items-start gap-3 theme-transition"
                        style={{
                          backgroundColor: 'var(--p-bg)',
                          borderColor: 'var(--p-border)',
                        }}
                      >
                        <div
                          className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor:
                              idx === 1
                                ? 'var(--p-accent-soft)'
                                : 'var(--p-secondary-soft)',
                            color:
                              idx === 1
                                ? 'var(--p-accent)'
                                : 'var(--p-secondary)',
                          }}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="space-y-0.5">
                          <h3 className="text-xs sm:text-sm font-bold">
                            {pillar.title}
                          </h3>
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

                <div className="pt-1">
                  <Link
                    href={studentLoggedIn ? '/ogrenci' : '/ogrenci?tab=register'}
                    className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white shadow-sm transition card-lift"
                    style={{ backgroundColor: 'var(--p-primary)' }}
                  >
                    <span>{cert.ctaBtn}</span>
                    <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                  </Link>
                </div>
              </div>

              {/* Right: Verifiable Certificate Visual Mockup */}
              <div className="lg:col-span-7">
                <CertificateCard compact />
              </div>
            </div>
          </div>
        </section>

        {/* ==================== INTERACTIVE ANIMATED HOW IT WORKS ==================== */}
        <section
          id="nasil-kullanilir"
          className="border-t py-14 sm:py-20 landing-deferred-section"
          style={{ borderColor: 'var(--p-border)' }}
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
                      <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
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
          className="border-t py-14 sm:py-20 landing-deferred-section"
          style={{ borderColor: 'var(--p-border)' }}
        >
          <div className="max-w-6xl mx-auto px-4 space-y-12 scroll-reveal">
            <div className="space-y-6">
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

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {t.landing.termsItems.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-2xl border p-4 space-y-1.5 theme-transition"
                    style={{
                      backgroundColor: 'var(--p-surface)',
                      borderColor: 'var(--p-border)',
                    }}
                  >
                    <h3 className="text-xs sm:text-sm font-bold">
                      {item.title}
                    </h3>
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
              className="rounded-3xl border p-7 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl"
              style={{
                background:
                  'linear-gradient(135deg, #1E3A8A 0%, #2563EB 52%, #0D9488 100%)',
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
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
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
            <a href="#programlar" style={{ color: 'var(--p-muted)' }}>
              {t.landing.navCourses}
            </a>
            <a href="#sertifika" style={{ color: 'var(--p-muted)' }}>
              {t.landing.navCertificate}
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
