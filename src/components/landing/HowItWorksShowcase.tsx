'use client';

import React, { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  FileText,
  Hand,
  Languages,
  LockOpen,
  Pause,
  Play,
  PlayCircle,
  Sparkles,
  UserPlus,
  Video,
} from 'lucide-react';
import { useI18n } from '@/components/providers/LanguageProvider';

const STEP_ICONS = [UserPlus, PlayCircle, Video, Award];
const AUTO_ADVANCE_MS = 6500;

export function HowItWorksShowcase() {
  const { t, dir } = useI18n();
  const isRtl = dir === 'rtl';
  const [activeStep, setActiveStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [demoHareke, setDemoHareke] = useState(true);

  // Respect user's reduced-motion OS setting by defaulting tour to paused
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) {
      const timer = setTimeout(() => setIsPlaying(false), 0);
      return () => clearTimeout(timer);
    }
  }, []);

  // Gentle auto-advance across the 4 steps when playing
  useEffect(() => {
    if (!isPlaying) return;
    const id = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % 4);
    }, AUTO_ADVANCE_MS);
    return () => clearInterval(id);
  }, [isPlaying, activeStep]);

  const handleSelectStep = (idx: number) => {
    setActiveStep(idx);
  };

  const handlePrev = () => {
    setActiveStep((prev) => (prev + 3) % 4);
  };

  const handleNext = () => {
    setActiveStep((prev) => (prev + 1) % 4);
  };

  const v = t.landing.howVisuals;
  const PrevIcon = isRtl ? ChevronRight : ChevronLeft;
  const NextIcon = isRtl ? ChevronLeft : ChevronRight;

  return (
    <div className="space-y-6">
      {/* Tour Top Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold"
          style={{
            backgroundColor: 'var(--p-secondary-soft)',
            borderColor: 'var(--p-secondary)',
            color: 'var(--p-secondary)',
          }}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{t.landing.howTourBadge}</span>
        </div>

        {/* Accessible Pause/Play + Step Controls (WCAG 2.2.2 compliant — label changes, no aria-pressed) */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPlaying((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition cursor-pointer"
            style={{
              backgroundColor: 'var(--p-surface)',
              borderColor: 'var(--p-border)',
              color: 'var(--p-text)',
            }}
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5" style={{ color: 'var(--p-primary)' }} />
                <span>{t.landing.howTourPause}</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" style={{ color: 'var(--p-primary)' }} />
                <span>{t.landing.howTourPlay}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handlePrev}
            aria-label={t.landing.howTourPrev}
            title={t.landing.howTourPrev}
            className="p-2 rounded-xl border transition cursor-pointer"
            style={{
              backgroundColor: 'var(--p-surface)',
              borderColor: 'var(--p-border)',
              color: 'var(--p-text)',
            }}
          >
            <PrevIcon className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label={t.landing.howTourNext}
            title={t.landing.howTourNext}
            className="p-2 rounded-xl border transition cursor-pointer"
            style={{
              backgroundColor: 'var(--p-surface)',
              borderColor: 'var(--p-border)',
              color: 'var(--p-text)',
            }}
          >
            <NextIcon className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Interactive 2-Column Tour Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
        {/* Left: 4 Interactive Step Cards */}
        <div className="lg:col-span-5 flex flex-col gap-3">
          {t.landing.howSteps.map((step, idx) => {
            const StepIcon = STEP_ICONS[idx % STEP_ICONS.length];
            const isActive = activeStep === idx;

            return (
              <button
                key={step.step}
                type="button"
                onClick={() => handleSelectStep(idx)}
                className="relative overflow-hidden text-start rounded-2xl border p-4 transition cursor-pointer card-lift"
                style={{
                  backgroundColor: isActive
                    ? 'var(--p-primary-soft)'
                    : 'var(--p-surface)',
                  borderColor: isActive
                    ? 'var(--p-primary)'
                    : 'var(--p-border)',
                }}
              >
                <div className="flex items-start gap-3">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition"
                    style={{
                      backgroundColor: isActive
                        ? 'var(--p-primary)'
                        : 'var(--p-surface-alt)',
                      color: isActive ? '#FFFFFF' : 'var(--p-primary)',
                    }}
                  >
                    <StepIcon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <span
                        className="text-[11px] font-bold px-2 py-0.5 rounded-md"
                        style={{
                          backgroundColor: isActive
                            ? 'var(--p-surface)'
                            : 'var(--p-secondary-soft)',
                          color: isActive
                            ? 'var(--p-primary-text)'
                            : 'var(--p-secondary)',
                        }}
                      >
                        {step.step}
                      </span>
                      <h3 className="text-sm font-bold truncate">
                        {step.title}
                      </h3>
                    </div>
                    <p
                      className="text-xs leading-relaxed"
                      style={{ color: 'var(--p-muted)' }}
                    >
                      {step.desc}
                    </p>
                  </div>
                </div>

                {/* Lightweight Compositor Progress Bar on Active Step */}
                {isActive && (
                  <div
                    className="mt-3 h-1 w-full rounded-full overflow-hidden"
                    style={{ backgroundColor: 'var(--p-border)' }}
                    aria-hidden="true"
                  >
                    <div
                      key={`bar-${activeStep}`}
                      className={`h-full w-full rounded-full animate-tour-progress ${
                        !isPlaying ? 'tour-progress-paused' : ''
                      }`}
                      style={{ backgroundColor: 'var(--p-primary)' }}
                    />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Right: Animated App Preview Stage */}
        <div
          className="lg:col-span-7 rounded-3xl border shadow-xl overflow-hidden flex flex-col theme-transition"
          style={{
            backgroundColor: 'var(--p-surface)',
            borderColor: 'var(--p-border)',
          }}
        >
          {/* Browser / App Window Chrome */}
          <div
            className="flex items-center justify-between gap-3 border-b px-4 py-3"
            style={{
              backgroundColor: 'var(--p-surface-alt)',
              borderColor: 'var(--p-border)',
            }}
          >
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
            </div>
            <div
              className="text-[11px] font-semibold px-3 py-1 rounded-full border truncate"
              style={{
                backgroundColor: 'var(--p-surface)',
                borderColor: 'var(--p-border)',
                color: 'var(--p-muted)',
              }}
            >
              {activeStep === 0 && v.step1Badge}
              {activeStep === 1 && v.step2Badge}
              {activeStep === 2 && v.step3Badge}
              {activeStep === 3 && v.step4Badge}
            </div>
            <div
              dir="ltr"
              className="text-[11px] font-bold"
              style={{ color: 'var(--p-primary)' }}
            >
              {activeStep + 1} / 4
            </div>
          </div>

          {/* Animated Stage Body */}
          <div
            key={activeStep}
            className="flex-1 p-5 sm:p-6 flex flex-col justify-between gap-5 animate-stage-swap academy-dot-grid"
          >
            {/* ==================== STEP 01 VISUAL: REGISTRATION & ACTIVATION ==================== */}
            {activeStep === 0 && (
              <div className="space-y-4 my-auto">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-base font-bold">{v.step1Title}</h4>
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
                    style={{
                      backgroundColor: 'var(--p-success-bg)',
                      color: 'var(--p-success-text)',
                    }}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{v.step1Status}</span>
                  </span>
                </div>

                {/* Mini Registration + Plan Activation Mockup */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div
                    className="rounded-2xl border p-4 space-y-3 shadow-sm"
                    style={{
                      backgroundColor: 'var(--p-surface)',
                      borderColor: 'var(--p-border)',
                    }}
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs text-white"
                        style={{ backgroundColor: 'var(--p-primary)' }}
                      >
                        MA
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">
                          {t.common.brand}
                        </div>
                        <div
                          className="text-[11px] truncate"
                          style={{ color: 'var(--p-muted)' }}
                        >
                          {t.auth.studentPortal}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div
                        className="h-8 rounded-lg border px-2.5 flex items-center justify-between text-[11px]"
                        style={{
                          backgroundColor: 'var(--p-surface-alt)',
                          borderColor: 'var(--p-border)',
                        }}
                      >
                        <span style={{ color: 'var(--p-muted)' }}>
                          student@muhsin.edu
                        </span>
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                      </div>
                      <div
                        className="h-8 rounded-lg border px-2.5 flex items-center justify-between text-[11px]"
                        style={{
                          backgroundColor: 'var(--p-surface-alt)',
                          borderColor: 'var(--p-border)',
                        }}
                      >
                        <span style={{ color: 'var(--p-muted)' }}>
                          ••••••••••
                        </span>
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                      </div>
                    </div>
                  </div>

                  <div
                    className="rounded-2xl border p-4 space-y-3 shadow-sm animate-float-slow"
                    style={{
                      backgroundColor: 'var(--p-primary-soft)',
                      borderColor: 'var(--p-primary)',
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <CreditCard
                        className="w-5 h-5"
                        style={{ color: 'var(--p-primary)' }}
                      />
                      <span
                        className="text-[11px] font-bold px-2 py-0.5 rounded-full"
                        style={{
                          backgroundColor: 'var(--p-surface)',
                          color: 'var(--p-secondary)',
                        }}
                      >
                        {v.step1PlanTag}
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      <div className="text-sm font-bold">
                        {t.plans.full.name}
                      </div>
                      <div
                        className="text-xs"
                        style={{ color: 'var(--p-muted)' }}
                      >
                        {t.plans.full.badge}
                      </div>
                    </div>
                    <div
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold"
                      style={{
                        backgroundColor: 'var(--p-surface)',
                        color: 'var(--p-success-text)',
                      }}
                    >
                      <LockOpen className="w-4 h-4 shrink-0" />
                      <span>{v.step1Status}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ==================== STEP 02 VISUAL: RECORDED VIDEO + LIVE HAREKE TOGGLE ==================== */}
            {activeStep === 1 && (
              <div className="space-y-4 my-auto">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-base font-bold">{v.step2Title}</h4>
                  <button
                    type="button"
                    onClick={() => setDemoHareke((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition cursor-pointer"
                    style={{
                      backgroundColor: demoHareke
                        ? 'var(--p-primary)'
                        : 'var(--p-surface)',
                      borderColor: 'var(--p-primary)',
                      color: demoHareke ? '#FFFFFF' : 'var(--p-primary-text)',
                    }}
                  >
                    <Languages className="w-3.5 h-3.5" />
                    <span>{v.step2HarekeBtn}</span>
                  </button>
                </div>

                {/* Mini Video Frame */}
                <div className="rounded-2xl bg-slate-900 text-white p-4 space-y-3 shadow-md">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-2 font-semibold">
                      <PlayCircle className="w-4 h-4 text-teal-400" />
                      <span>{t.landing.showcaseTitle}</span>
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-white/10 text-[11px]">
                      1.25x · HD
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-700 overflow-hidden">
                    <div
                      className="h-full w-3/4 rounded-full"
                      style={{
                        background:
                          'linear-gradient(90deg, #2563EB 0%, #2DD4BF 100%)',
                      }}
                    />
                  </div>
                </div>

                {/* Interactive Hareke Preview Card */}
                <div
                  className="rounded-2xl border p-4 text-center space-y-2 shadow-sm"
                  style={{
                    backgroundColor: 'var(--p-surface)',
                    borderColor: 'var(--p-border)',
                  }}
                >
                  <div className="arabic-text text-2xl sm:text-3xl font-semibold transition">
                    {demoHareke
                      ? t.landing.showcaseArabicSample
                      : t.landing.showcaseArabicPlain}
                  </div>
                  <p className="text-xs" style={{ color: 'var(--p-muted)' }}>
                    {t.landing.showcaseArabicMeaning}
                  </p>
                </div>

                {/* Quiz & PDF Pills */}
                <div className="flex flex-wrap gap-2.5">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold"
                    style={{
                      backgroundColor: 'var(--p-success-bg)',
                      borderColor: 'var(--p-success-border)',
                      color: 'var(--p-success-text)',
                    }}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{v.step2QuizUnlocked}</span>
                  </span>
                  <span
                    className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold"
                    style={{
                      backgroundColor: 'var(--p-surface)',
                      borderColor: 'var(--p-border)',
                      color: 'var(--p-text)',
                    }}
                  >
                    <FileText
                      className="w-3.5 h-3.5"
                      style={{ color: 'var(--p-primary)' }}
                    />
                    <span>{v.step2PdfReady}</span>
                  </span>
                </div>
              </div>
            )}

            {/* ==================== STEP 03 VISUAL: LIVE LIVEKIT CLASSROOM ==================== */}
            {activeStep === 2 && (
              <div className="space-y-4 my-auto">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-base font-bold">{v.step3Title}</h4>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-3 py-1 text-[11px] font-bold text-white">
                    <span className="w-2 h-2 rounded-full bg-white playing-dot" />
                    <span>LiveKit LIVE</span>
                  </span>
                </div>

                {/* Live Video Stage + Book Drawer */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  {/* Teacher Main Stage */}
                  <div className="sm:col-span-7 rounded-2xl bg-slate-900 text-white p-4 flex flex-col justify-between min-h-[176px] relative overflow-hidden">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold bg-white/10 px-2.5 py-1 rounded-full">
                        {v.step3TeacherName}
                      </span>
                      {/* Animated Audio Wave Bars */}
                      <div
                        className="flex items-end gap-1 h-4"
                        aria-hidden="true"
                      >
                        <span
                          className="w-1 h-3 rounded-full bg-teal-400 animate-wave-bar"
                          style={{ animationDelay: '0ms' }}
                        />
                        <span
                          className="w-1 h-4 rounded-full bg-teal-300 animate-wave-bar"
                          style={{ animationDelay: '180ms' }}
                        />
                        <span
                          className="w-1 h-2.5 rounded-full bg-blue-400 animate-wave-bar"
                          style={{ animationDelay: '320ms' }}
                        />
                        <span
                          className="w-1 h-3.5 rounded-full bg-teal-400 animate-wave-bar"
                          style={{ animationDelay: '120ms' }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-center my-2">
                      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-teal-500 flex items-center justify-center shadow-lg">
                        <Video className="w-8 h-8 text-white" />
                      </div>
                    </div>

                    {/* Floating Hand Raise Badge */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 border border-amber-400/50 px-2.5 py-1 text-[11px] font-semibold text-amber-200 animate-hand-bounce">
                        <Hand className="w-3.5 h-3.5" />
                        <span>{v.step3HandRaised}</span>
                      </span>
                      <span className="text-[10px] text-slate-300">HD WebRTC</span>
                    </div>
                  </div>

                  {/* Shared Arabic Textbook Side Drawer */}
                  <div
                    className="sm:col-span-5 rounded-2xl border p-3.5 flex flex-col justify-between gap-2.5 shadow-sm"
                    style={{
                      backgroundColor: 'var(--p-surface)',
                      borderColor: 'var(--p-border)',
                    }}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold">
                      <BookOpen
                        className="w-4 h-4 shrink-0"
                        style={{ color: 'var(--p-primary)' }}
                      />
                      <span className="truncate">{v.step3BookOpen}</span>
                    </div>
                    <div
                      className="rounded-xl p-3 text-center arabic-text text-lg font-semibold"
                      style={{ backgroundColor: 'var(--p-surface-alt)' }}
                    >
                      {t.landing.showcaseArabicSample}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="flex-1 h-2 rounded-full bg-blue-500/25" />
                      <span className="w-8 h-2 rounded-full bg-teal-500/40" />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ==================== STEP 04 VISUAL: PROGRESS RING & GRADING ==================== */}
            {activeStep === 3 && (
              <div className="space-y-4 my-auto">
                <h4 className="text-base font-bold">{v.step4Title}</h4>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                  {/* Animated Progress Ring */}
                  <div
                    className="sm:col-span-5 rounded-2xl border p-4 flex flex-col items-center justify-center text-center gap-2 shadow-sm"
                    style={{
                      backgroundColor: 'var(--p-surface)',
                      borderColor: 'var(--p-border)',
                    }}
                  >
                    <div className="relative w-24 h-24 flex items-center justify-center">
                      <svg
                        viewBox="0 0 80 80"
                        className="w-24 h-24 -rotate-90"
                        aria-hidden="true"
                      >
                        <circle
                          cx="40"
                          cy="40"
                          r="34"
                          fill="none"
                          stroke="var(--p-border)"
                          strokeWidth="7"
                        />
                        <circle
                          cx="40"
                          cy="40"
                          r="34"
                          fill="none"
                          stroke="var(--p-secondary)"
                          strokeWidth="7"
                          strokeLinecap="round"
                          strokeDasharray="214"
                          strokeDashoffset="38"
                          className="animate-ring-draw"
                        />
                      </svg>
                      <span className="absolute text-lg font-bold">82%</span>
                    </div>
                    <span
                      className="text-xs font-semibold"
                      style={{ color: 'var(--p-muted)' }}
                    >
                      {v.step4CompletionLabel}
                    </span>
                  </div>

                  {/* Homework Grade & Attendance Pills */}
                  <div className="sm:col-span-7 space-y-3">
                    <div
                      className="rounded-2xl border p-4 flex items-center gap-3 shadow-sm"
                      style={{
                        backgroundColor: 'var(--p-surface)',
                        borderColor: 'var(--p-border)',
                      }}
                    >
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: 'var(--p-accent-soft)',
                          color: 'var(--p-accent)',
                        }}
                      >
                        <Award className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-bold">
                          {v.step4HomeworkGrade}
                        </div>
                        <div
                          className="text-xs truncate"
                          style={{ color: 'var(--p-muted)' }}
                        >
                          {t.landing.showcaseTitle}
                        </div>
                      </div>
                    </div>

                    <div
                      className="rounded-2xl border p-4 flex items-center justify-between gap-3 shadow-sm"
                      style={{
                        backgroundColor: 'var(--p-success-bg)',
                        borderColor: 'var(--p-success-border)',
                        color: 'var(--p-success-text)',
                      }}
                    >
                      <span className="text-xs font-semibold">
                        {v.step4AttendanceOk}
                      </span>
                      <div className="flex items-center gap-1" aria-hidden="true">
                        {[0, 1, 2, 3].map((dot) => (
                          <span
                            key={dot}
                            className="w-5 h-5 rounded-full bg-emerald-600 text-white inline-flex items-center justify-center"
                          >
                            <Check className="w-3 h-3" />
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
