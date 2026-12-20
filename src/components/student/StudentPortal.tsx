'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Award,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Home,
  Lock,
  LogOut,
  Play,
  ShieldCheck,
  Sparkles,
  Users,
  Video,
  X,
} from 'lucide-react';
import { CertificateCard } from '@/components/academy/CertificateCard';
import { LanguageSwitcher } from '@/components/academy/LanguageSwitcher';
import { ThemeToggle } from '@/components/academy/ThemeToggle';
import { useI18n } from '@/components/providers/LanguageProvider';
import {
  HomeworkRecord,
  LiveSessionRecord,
  SafeUser,
  StudentLessonView,
} from '@/lib/academy-types';
import { getLessonLocalized } from '@/lib/i18n';
import { RecordedLessonPlayer } from './RecordedLessonPlayer';

interface StudentPortalProps {
  user: SafeUser;
  hasLiveAccess: boolean;
  lessons: StudentLessonView[];
  liveSessions: LiveSessionRecord[];
  homeworks: HomeworkRecord[];
  onRefresh: () => Promise<void>;
  onLogout: () => Promise<void>;
}

type MobileTab = 'home' | 'curriculum' | 'lesson' | 'live';
type MobileFilter = 'all' | 'arabic' | 'islamic';

export function StudentPortal({
  user,
  hasLiveAccess,
  lessons,
  liveSessions,
  homeworks,
  onRefresh,
  onLogout,
}: StudentPortalProps) {
  const router = useRouter();
  const { locale, t } = useI18n();

  const [activeLessonId, setActiveLessonId] = useState<string>(() => {
    const unit2 = lessons.find((l) => l.id === 'unit2');
    return unit2?.id ?? lessons[0]?.id ?? '';
  });
  const [mobileTab, setMobileTab] = useState<MobileTab>('home');
  const [mobileFilter, setMobileFilter] = useState<MobileFilter>('all');
  const [focusMode, setFocusMode] = useState(false);
  const [liveModalOpen, setLiveModalOpen] = useState(false);
  const [certModalOpen, setCertModalOpen] = useState(false);
  const [roomCodeInput, setRoomCodeInput] = useState('');
  const [upgrading, setUpgrading] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const liveDialogRef = useRef<HTMLDialogElement | null>(null);
  const certDialogRef = useRef<HTMLDialogElement | null>(null);
  const desktopWorkspaceRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMessage(null), 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const dialog = liveDialogRef.current;
    if (!dialog) return;

    if (liveModalOpen && !dialog.open) {
      dialog.showModal();
    } else if (!liveModalOpen && dialog.open) {
      dialog.close();
    }
  }, [liveModalOpen]);

  useEffect(() => {
    const dialog = certDialogRef.current;
    if (!dialog) return;

    if (certModalOpen && !dialog.open) {
      dialog.showModal();
    } else if (!certModalOpen && dialog.open) {
      dialog.close();
    }
  }, [certModalOpen]);

  const currentLesson =
    lessons.find((l) => l.id === activeLessonId) ?? lessons[0];
  const currentLocalized = currentLesson
    ? getLessonLocalized(currentLesson, locale)
    : null;

  const arabicLessons = lessons.filter((l) => l.category === 'arabic');
  const islamicLessons = lessons.filter((l) => l.category === 'islamic');
  const arabicCompleted = arabicLessons.filter(
    (l) => l.computedStatus === 'completed'
  ).length;
  const islamicCompleted = islamicLessons.filter(
    (l) => l.computedStatus === 'completed'
  ).length;

  const completedCount = lessons.filter(
    (l) => l.computedStatus === 'completed'
  ).length;
  const totalCount = lessons.length;
  const progressPercent =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const primaryLiveSession =
    liveSessions.find((s) => s.status === 'live') ?? liveSessions[0] ?? null;

  const currentIdx = lessons.findIndex((l) => l.id === currentLesson?.id);
  const prevUnlockedLesson =
    currentIdx > 0 && lessons[currentIdx - 1]?.computedStatus !== 'locked'
      ? lessons[currentIdx - 1]
      : null;
  const nextUnlockedLesson =
    currentIdx >= 0 &&
    currentIdx < lessons.length - 1 &&
    lessons[currentIdx + 1]?.computedStatus !== 'locked'
      ? lessons[currentIdx + 1]
      : null;

  const handleLessonClick = (lesson: StudentLessonView, fromMobile: boolean) => {
    if (lesson.computedStatus === 'locked') {
      showToast(t.student.lockedToast);
      return;
    }
    setActiveLessonId(lesson.id);
    if (fromMobile) setMobileTab('lesson');
  };

  const handleContinueDesktop = () => {
    const target =
      lessons.find((l) => l.computedStatus === 'available') ?? lessons[0];
    if (target) setActiveLessonId(target.id);
    desktopWorkspaceRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  const handleJoinByCode = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = roomCodeInput.trim();
    if (!cleaned) return;
    const code = cleaned.includes('/room/')
      ? cleaned.split('/room/')[1]?.split('?')[0]?.trim() || cleaned
      : cleaned;
    setLiveModalOpen(false);
    router.push(
      `/room/${encodeURIComponent(code)}?mode=code&title=${encodeURIComponent(
        primaryLiveSession?.title || t.common.brand
      )}`
    );
  };

  const handleUpgradeToFull = async () => {
    try {
      setUpgrading(true);
      const res = await fetch('/api/billing/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId: 'full',
          method: 'card_sandbox',
          referenceNote: 'Full Academy Upgrade',
        }),
      });
      if (res.ok) {
        showToast(t.student.liveUpgradedToast);
        await onRefresh();
      }
    } finally {
      setUpgrading(false);
    }
  };

  const ringCircumference = 2 * Math.PI * 28;
  const ringOffset =
    ringCircumference - (progressPercent / 100) * ringCircumference;

  const renderLessonRow = (lesson: StudentLessonView, fromMobile: boolean) => {
    const localized = getLessonLocalized(lesson, locale);
    const isSelected = currentLesson?.id === lesson.id;
    const isLocked = lesson.computedStatus === 'locked';
    const isCompleted = lesson.computedStatus === 'completed';

    return (
      <button
        key={lesson.id}
        type="button"
        onClick={() => handleLessonClick(lesson, fromMobile)}
        className={`w-full text-start ${
          fromMobile ? 'min-h-[58px] p-3.5' : 'p-3'
        } rounded-2xl border flex items-center gap-3 cursor-pointer transition-all ${
          isLocked ? 'opacity-65' : 'card-lift'
        }`}
        style={{
          backgroundColor: isSelected
            ? 'var(--p-primary-soft)'
            : 'var(--p-surface-alt)',
          borderColor: isSelected ? 'var(--p-primary)' : 'var(--p-border)',
        }}
      >
        {/* Status Circle Indicator */}
        <span
          className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
          style={{
            backgroundColor: isCompleted
              ? 'var(--p-success-bg)'
              : isSelected
                ? 'var(--p-primary)'
                : 'var(--p-surface)',
            color: isCompleted
              ? 'var(--p-success-text)'
              : isSelected
                ? '#FFFFFF'
                : 'var(--p-muted)',
          }}
        >
          {isCompleted ? (
            <Check className="w-4 h-4" />
          ) : isLocked ? (
            <Lock className="w-3.5 h-3.5" />
          ) : (
            <Play className="w-3.5 h-3.5" />
          )}
        </span>

        <div className="min-w-0 flex-1">
          <div className="text-xs font-bold truncate">
            {localized.navTitle}{' '}
            {localized.navArabic && (
              <span className="arabic-text font-normal">
                ({localized.navArabic})
              </span>
            )}
          </div>
          <div
            className="text-[11px] mt-0.5 flex items-center gap-2"
            style={{
              color: isCompleted
                ? 'var(--p-secondary)'
                : isSelected
                  ? 'var(--p-primary-text)'
                  : 'var(--p-muted)',
            }}
          >
            <span>
              {isCompleted
                ? t.student.completedBadge
                : isLocked
                  ? t.student.lockedBadge
                  : localized.durationLabel}
            </span>
          </div>
        </div>

        <ChevronRight
          className="w-4 h-4 shrink-0"
          style={{
            color: isSelected ? 'var(--p-primary)' : 'var(--p-muted)',
          }}
        />
      </button>
    );
  };

  const renderLiveSection = (compact: boolean) => {
    if (!hasLiveAccess) {
      return (
        <div
          className="rounded-2xl border p-4 sm:p-5 space-y-3"
          style={{
            backgroundColor: 'var(--p-surface-alt)',
            borderColor: 'var(--p-border)',
          }}
        >
          <div
            className="flex items-center gap-2 text-xs font-semibold"
            style={{ color: 'var(--p-accent)' }}
          >
            <Lock className="w-4 h-4" />
            <span>{t.student.liveUpgradeTitle}</span>
          </div>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--p-muted)' }}>
            {t.student.liveUpgradeDesc}
          </p>
          <button
            type="button"
            disabled={upgrading}
            onClick={handleUpgradeToFull}
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
            style={{ backgroundColor: 'var(--p-primary)' }}
          >
            <Sparkles className="w-4 h-4" />
            <span>
              {upgrading ? t.student.liveUpgrading : t.student.liveUpgradeBtn}
            </span>
          </button>
        </div>
      );
    }

    return (
      <div className={compact ? 'space-y-3' : 'space-y-4'}>
        {liveSessions.length === 0 ? (
          <p className="text-xs py-4 text-center" style={{ color: 'var(--p-muted)' }}>
            {t.student.liveNoSessions}
          </p>
        ) : (
          <div className="space-y-2.5">
            {liveSessions.map((sess) => {
              const roomPath = sess.roomId
                ? `/room/${encodeURIComponent(sess.roomId)}?${
                    sess.roomMode === 'code' ? 'mode=code&' : ''
                  }title=${encodeURIComponent(sess.title)}`
                : null;

              return (
                <div
                  key={sess.id}
                  className="rounded-2xl border p-3.5 space-y-2.5"
                  style={{
                    backgroundColor: 'var(--p-surface-alt)',
                    borderColor:
                      sess.status === 'live'
                        ? 'var(--p-secondary)'
                        : 'var(--p-border)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-xs font-bold">{sess.title}</span>
                    <span
                      className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full"
                      style={{
                        backgroundColor:
                          sess.status === 'live'
                            ? 'var(--p-secondary-soft)'
                            : sess.status === 'ended'
                              ? 'var(--p-surface)'
                              : 'var(--p-accent-soft)',
                        color:
                          sess.status === 'live'
                            ? 'var(--p-secondary)'
                            : sess.status === 'ended'
                              ? 'var(--p-muted)'
                              : 'var(--p-accent)',
                      }}
                    >
                      {sess.status === 'live'
                        ? t.teacher.statusLive
                        : sess.status === 'ended'
                          ? t.teacher.statusEnded
                          : t.teacher.statusScheduled}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 flex-wrap text-xs" style={{ color: 'var(--p-muted)' }}>
                    <span>
                      {sess.teacherName} · {sess.scheduledAt}
                    </span>
                    <span
                      className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full"
                      style={{
                        backgroundColor:
                          sess.studentVisibility === 'teacher_only'
                            ? 'var(--p-secondary-soft)'
                            : 'var(--p-primary-soft)',
                        color:
                          sess.studentVisibility === 'teacher_only'
                            ? 'var(--p-secondary)'
                            : 'var(--p-primary-text)',
                      }}
                    >
                      {sess.studentVisibility === 'teacher_only' ? (
                        <ShieldCheck className="w-3 h-3" />
                      ) : (
                        <Users className="w-3 h-3" />
                      )}
                      <span>
                        {sess.studentVisibility === 'teacher_only'
                          ? t.teacher.visibilityBadgeTeacherOnly
                          : t.teacher.visibilityBadgeAll}
                      </span>
                    </span>
                  </div>

                  {roomPath && sess.status !== 'ended' ? (
                    <Link
                      href={roomPath}
                      onClick={() => setLiveModalOpen(false)}
                      className="w-full min-h-[40px] inline-flex items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold text-white transition"
                      style={{ backgroundColor: 'var(--p-primary)' }}
                    >
                      <Video className="w-4 h-4" />
                      <span>{t.student.liveJoinBtn}</span>
                    </Link>
                  ) : (
                    <div className="text-[11px]" style={{ color: 'var(--p-muted)' }}>
                      {sess.status === 'ended'
                        ? t.student.liveEndedNote
                        : t.student.liveWaitingRoomNote}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <form
          onSubmit={handleJoinByCode}
          className="pt-3 border-t space-y-2"
          style={{ borderColor: 'var(--p-border)' }}
        >
          <label
            htmlFor={compact ? 'stu-mob-code' : 'stu-desk-code'}
            className="block text-xs font-medium"
            style={{ color: 'var(--p-muted)' }}
          >
            {t.student.liveCodeLabel}
          </label>
          <div className="flex gap-2">
            <input
              id={compact ? 'stu-mob-code' : 'stu-desk-code'}
              name="roomCode"
              type="text"
              value={roomCodeInput}
              onChange={(e) => setRoomCodeInput(e.target.value)}
              placeholder="muhsin-seviye-1a-canli"
              className="flex-1 min-w-0 rounded-xl border px-3 py-2 text-xs focus:outline-none"
              style={{
                backgroundColor: 'var(--p-surface-alt)',
                borderColor: 'var(--p-border)',
                color: 'var(--p-text)',
              }}
              required
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer shrink-0"
              style={{ backgroundColor: 'var(--p-secondary)' }}
            >
              {t.student.liveCodeJoinBtn}
            </button>
          </div>
        </form>
      </div>
    );
  };

  const heroCoverImage =
    currentLesson?.category === 'islamic'
      ? '/images/course-islamic.jpg'
      : '/images/course-arabic.jpg';

  return (
    <div
      className="min-h-screen flex flex-col theme-transition"
      style={{ backgroundColor: 'var(--p-bg)', color: 'var(--p-text)' }}
    >
      {/* Top Student Header */}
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
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-sm sm:text-base tracking-tight truncate">
                  {t.common.brand}
                </span>
                <span
                  className="text-[11px] font-bold px-2.5 py-0.5 rounded-full"
                  style={{
                    backgroundColor: hasLiveAccess
                      ? 'var(--p-secondary-soft)'
                      : 'var(--p-primary-soft)',
                    color: hasLiveAccess
                      ? 'var(--p-secondary)'
                      : 'var(--p-primary-text)',
                  }}
                >
                  {hasLiveAccess
                    ? t.student.fullPlanBadge
                    : t.student.recordedPlanBadge}
                </span>
              </div>
              <p className="text-xs truncate" style={{ color: 'var(--p-muted)' }}>
                {user.name} · {user.level}
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <LanguageSwitcher compact />
            <ThemeToggle compact />
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: 'var(--p-surface-alt)',
                borderColor: 'var(--p-border)',
                color: 'var(--p-text)',
              }}
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.common.logout}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6">
        {/* ==================== MOBILE STUDENT VIEW (< lg) ==================== */}
        <div className="lg:hidden pb-20 space-y-4">
          {mobileTab === 'home' && (
            <div className="space-y-4">
              {/* Visual Resume Learning Banner Card */}
              <div className="relative rounded-3xl overflow-hidden bg-slate-950 text-white p-5 shadow-lg">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={heroCoverImage}
                  alt=""
                  width={800}
                  height={450}
                  className="absolute inset-0 w-full h-full object-cover opacity-35"
                />
                <div className="relative space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-bold text-teal-300 uppercase tracking-wider">
                        {t.student.resumeCardBadge}
                      </span>
                      <h1 className="text-lg font-bold mt-0.5">
                        {t.student.welcomePrefix} {user.name.split(' ')[0]}
                      </h1>
                    </div>
                    <div className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm text-xs font-bold">
                      %{progressPercent}
                    </div>
                  </div>

                  {currentLocalized && (
                    <div className="rounded-2xl bg-slate-950/60 border border-white/15 p-3">
                      <div className="text-xs font-bold">
                        {currentLocalized.title}
                      </div>
                      <div className="text-[11px] text-slate-300 mt-0.5">
                        {completedCount} / {totalCount} {t.student.lessonsUnit}
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setMobileTab('lesson')}
                    className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white cursor-pointer"
                    style={{
                      background:
                        'linear-gradient(135deg, #2563EB 0%, #0D9488 100%)',
                    }}
                  >
                    <Play className="w-4 h-4" />
                    <span>{t.student.continueBtn}</span>
                  </button>
                </div>
              </div>

              {/* Mobile Certificate Card */}
              <div
                className="rounded-2xl border p-4 flex items-center justify-between gap-3 theme-transition"
                style={{
                  backgroundColor: 'var(--p-surface)',
                  borderColor: 'var(--p-border)',
                }}
              >
                <div className="flex items-center gap-3 min-w-0">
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
                    <div className="text-xs font-bold truncate">
                      {t.student.certCardTitle}
                    </div>
                    <div className="text-[11px]" style={{ color: 'var(--p-muted)' }}>
                      %{progressPercent} · {completedCount}/{totalCount}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setCertModalOpen(true)}
                  className="px-3 py-2 rounded-xl border text-xs font-bold shrink-0 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--p-accent-soft)',
                    borderColor: 'var(--p-accent)',
                    color: 'var(--p-accent)',
                  }}
                >
                  {t.student.certPreviewBtn}
                </button>
              </div>

              {/* Mobile Live Class Card */}
              <div
                className="rounded-2xl border p-4 space-y-3 theme-transition"
                style={{
                  backgroundColor: 'var(--p-surface)',
                  borderColor: 'var(--p-border)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full"
                    style={{
                      backgroundColor: 'var(--p-secondary-soft)',
                      color: 'var(--p-secondary)',
                    }}
                  >
                    <span className="w-2 h-2 rounded-full bg-rose-500 playing-dot" />
                    {t.student.liveClassesTitle}
                  </span>
                  <span className="text-xs font-medium" style={{ color: 'var(--p-muted)' }}>
                    {primaryLiveSession?.scheduledAt || ''}
                  </span>
                </div>

                <div>
                  <div className="text-sm font-bold">
                    {primaryLiveSession?.title || t.student.liveClassesTitle}
                  </div>
                  <div className="text-xs mt-0.5" style={{ color: 'var(--p-muted)' }}>
                    {hasLiveAccess
                      ? primaryLiveSession?.teacherName || ''
                      : t.student.recordedOnlyNote}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setMobileTab('live')}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border cursor-pointer"
                  style={{
                    backgroundColor: 'var(--p-primary-soft)',
                    borderColor: 'var(--p-primary)',
                    color: 'var(--p-primary-text)',
                  }}
                >
                  <Video className="w-4 h-4" />
                  <span>{t.student.liveGoBtn}</span>
                </button>
              </div>
            </div>
          )}

          {mobileTab === 'curriculum' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold">
                  {t.student.recordedCurriculum}
                </h2>
                <span className="text-xs" style={{ color: 'var(--p-muted)' }}>
                  {totalCount} {t.student.lessonsUnit}
                </span>
              </div>

              <div
                className="grid grid-cols-3 gap-1.5 p-1 rounded-xl border"
                style={{
                  backgroundColor: 'var(--p-surface)',
                  borderColor: 'var(--p-border)',
                }}
              >
                {(
                  [
                    { id: 'all', label: t.student.allFilter },
                    { id: 'arabic', label: t.student.arabicFilter },
                    { id: 'islamic', label: t.student.islamicFilter },
                  ] as const
                ).map((tab) => {
                  const active = mobileFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setMobileFilter(tab.id)}
                      className="py-2 rounded-lg text-xs font-bold cursor-pointer transition"
                      style={{
                        backgroundColor: active
                          ? 'var(--p-primary-soft)'
                          : 'transparent',
                        color: active ? 'var(--p-primary-text)' : 'var(--p-muted)',
                      }}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {mobileFilter !== 'islamic' && (
                <div className="space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider px-1" style={{ color: 'var(--p-muted)' }}>
                    {t.student.arabicSection} ({arabicCompleted}/{arabicLessons.length})
                  </div>
                  {arabicLessons.map((lesson) => renderLessonRow(lesson, true))}
                </div>
              )}

              {mobileFilter !== 'arabic' && (
                <div className="space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider px-1" style={{ color: 'var(--p-muted)' }}>
                    {t.student.islamicSection} ({islamicCompleted}/{islamicLessons.length})
                  </div>
                  {islamicLessons.map((lesson) => renderLessonRow(lesson, true))}
                </div>
              )}
            </div>
          )}

          {mobileTab === 'lesson' && currentLesson && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setMobileTab('curriculum')}
                  className="inline-flex items-center gap-1 text-xs font-bold cursor-pointer py-1"
                  style={{ color: 'var(--p-primary-text)' }}
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>{t.student.backToCurriculum}</span>
                </button>
              </div>

              <RecordedLessonPlayer
                key={currentLesson.id}
                lesson={currentLesson}
                homeworks={homeworks}
                compact
                onPrevLesson={
                  prevUnlockedLesson
                    ? () => setActiveLessonId(prevUnlockedLesson.id)
                    : null
                }
                onNextLesson={
                  nextUnlockedLesson
                    ? () => setActiveLessonId(nextUnlockedLesson.id)
                    : null
                }
                onShowToast={showToast}
                onProgressUpdated={onRefresh}
              />
            </div>
          )}

          {mobileTab === 'live' && (
            <div
              className="rounded-2xl border p-4 space-y-3 theme-transition"
              style={{
                backgroundColor: 'var(--p-surface)',
                borderColor: 'var(--p-border)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold">
                  {t.student.liveClassesTitle}
                </h2>
                <button
                  type="button"
                  onClick={() => setMobileTab('home')}
                  className="text-xs font-semibold px-2.5 py-1 rounded-lg border cursor-pointer"
                  style={{
                    backgroundColor: 'var(--p-surface-alt)',
                    borderColor: 'var(--p-border)',
                  }}
                >
                  {t.common.close}
                </button>
              </div>

              {renderLiveSection(true)}
            </div>
          )}

          <nav
            className="fixed bottom-0 inset-x-0 z-30 border-t grid grid-cols-4 theme-transition"
            style={{
              backgroundColor: 'var(--p-surface)',
              borderColor: 'var(--p-border)',
            }}
            aria-label="Mobile Navigation"
          >
            {(
              [
                { id: 'home', label: t.student.tabHome, Icon: Home },
                { id: 'curriculum', label: t.student.tabCurriculum, Icon: BookOpen },
                { id: 'lesson', label: t.student.tabLesson, Icon: Play },
                { id: 'live', label: t.student.tabLive, Icon: Video },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = mobileTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setMobileTab(id)}
                  className="min-h-[56px] flex flex-col items-center justify-center gap-0.5 text-xs font-semibold cursor-pointer transition"
                  style={{
                    color: active ? 'var(--p-primary-text)' : 'var(--p-muted)',
                    backgroundColor: active
                      ? 'var(--p-primary-soft)'
                      : 'transparent',
                  }}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* ==================== DESKTOP STUDENT VIEW (>= lg) ==================== */}
        <div className="hidden lg:block space-y-6">
          {/* Top Visual Command Row: Resume Banner (8 cols) + Certificate & Live Card (4 cols) */}
          <div className="grid grid-cols-12 gap-5">
            {/* Visual Resume Learning Hero Card */}
            <div className="col-span-8 relative rounded-3xl overflow-hidden bg-slate-950 text-white p-6 flex items-center justify-between gap-6 shadow-lg">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={heroCoverImage}
                alt=""
                width={800}
                height={450}
                className="absolute inset-0 w-full h-full object-cover opacity-30"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-950/75 to-slate-950/45" aria-hidden="true" />

              <div className="relative space-y-3.5 max-w-lg">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-500/20 border border-teal-400/40 px-3 py-0.5 text-[11px] font-bold text-teal-200">
                    <Sparkles className="w-3 h-3" />
                    <span>{user.level}</span>
                  </span>
                  <span className="text-xs text-slate-300">
                    {completedCount}/{totalCount} {t.student.lessonsUnit}
                  </span>
                </div>

                <div>
                  <h1 className="text-2xl font-bold tracking-tight">
                    {t.student.welcomePrefix} {user.name}
                  </h1>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                    {currentLocalized
                      ? `${t.student.resumeCardBadge}: ${currentLocalized.title}`
                      : t.student.homeSubtitle}
                  </p>
                </div>

                <div className="flex items-center gap-2.5 pt-1 flex-wrap">
                  <button
                    type="button"
                    onClick={handleContinueDesktop}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white cursor-pointer shadow-md transition card-lift"
                    style={{
                      background:
                        'linear-gradient(135deg, #2563EB 0%, #0D9488 100%)',
                    }}
                  >
                    <Play className="w-4 h-4" />
                    <span>{t.student.continueBtn}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setLiveModalOpen(true)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/25 bg-white/10 hover:bg-white/15 backdrop-blur-sm text-xs font-bold text-white cursor-pointer transition"
                  >
                    <span className="w-2 h-2 rounded-full bg-rose-500 playing-dot" />
                    <Video className="w-4 h-4" />
                    <span>
                      {hasLiveAccess
                        ? t.student.liveOpenDialogBtn
                        : t.student.planInspectBtn}
                    </span>
                  </button>
                </div>
              </div>

              {/* Animated SVG Progress Ring */}
              <div className="relative shrink-0 flex flex-col items-center gap-1.5 bg-slate-900/65 border border-white/15 rounded-2xl px-5 py-4 backdrop-blur-md">
                <div className="relative w-20 h-20 flex items-center justify-center">
                  <svg viewBox="0 0 68 68" className="w-20 h-20 -rotate-90" aria-hidden="true">
                    <circle
                      cx="34"
                      cy="34"
                      r="28"
                      fill="none"
                      stroke="rgba(148,163,184,0.25)"
                      strokeWidth="6"
                    />
                    <circle
                      cx="34"
                      cy="34"
                      r="28"
                      fill="none"
                      stroke="#2DD4BF"
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringOffset}
                    />
                  </svg>
                  <span className="absolute text-base font-bold text-white">
                    %{progressPercent}
                  </span>
                </div>
                <span className="text-[11px] font-medium text-slate-300">
                  {t.student.progressLabel}
                </span>
              </div>
            </div>

            {/* Right: Personalized Certificate Progress Card */}
            <div
              className="col-span-4 rounded-3xl border p-5 flex flex-col justify-between gap-4 shadow-sm theme-transition"
              style={{
                backgroundColor: 'var(--p-surface)',
                borderColor: 'var(--p-border)',
              }}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold"
                    style={{
                      backgroundColor: 'var(--p-accent-soft)',
                      color: 'var(--p-accent)',
                    }}
                  >
                    <Award className="w-3.5 h-3.5" />
                    <span>{t.student.certCardTitle}</span>
                  </span>
                  <span className="text-xs font-bold" style={{ color: 'var(--p-secondary)' }}>
                    %{progressPercent}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <div className="text-xs font-semibold" style={{ color: 'var(--p-muted)' }}>
                    {t.student.certCardProgress}: {completedCount}/{totalCount}{' '}
                    {t.student.lessonsUnit}
                  </div>
                  <div
                    className="w-full h-2 rounded-full overflow-hidden"
                    style={{ backgroundColor: 'var(--p-surface-alt)' }}
                  >
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${progressPercent}%`,
                        background:
                          'linear-gradient(90deg, #D97706 0%, #0D9488 100%)',
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                {primaryLiveSession && (
                  <div
                    className="rounded-xl border px-3 py-2 flex items-center justify-between gap-2 text-[11px]"
                    style={{
                      backgroundColor: 'var(--p-surface-alt)',
                      borderColor: 'var(--p-border)',
                    }}
                  >
                    <span className="font-semibold truncate">
                      {primaryLiveSession.title}
                    </span>
                    <span className="shrink-0" style={{ color: 'var(--p-secondary)' }}>
                      {primaryLiveSession.scheduledAt}
                    </span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setCertModalOpen(true)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-bold cursor-pointer transition card-lift"
                  style={{
                    backgroundColor: 'var(--p-accent-soft)',
                    borderColor: 'var(--p-accent)',
                    color: 'var(--p-accent)',
                  }}
                >
                  <Award className="w-4 h-4" />
                  <span>{t.student.certPreviewBtn}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Main Workspace Grid: Collapsible Visual Syllabus + Cinematic Tabbed Lesson Player */}
          <div className="grid grid-cols-12 gap-5 items-start">
            {!focusMode && (
              <aside
                className="col-span-4 rounded-3xl border p-4 space-y-5 shadow-sm theme-transition sticky top-20"
                style={{
                  backgroundColor: 'var(--p-surface)',
                  borderColor: 'var(--p-border)',
                }}
              >
                <div>
                  <h3 className="text-sm font-bold">
                    {t.student.recordedCurriculum}
                  </h3>
                  <p
                    className="text-xs mt-0.5"
                    style={{ color: 'var(--p-muted)' }}
                  >
                    {t.student.curriculumSub}
                  </p>
                </div>

                {/* Arabic Track with Visual Mini-Cover */}
                <div className="space-y-2.5">
                  <div className="relative rounded-2xl overflow-hidden h-20 flex items-end p-3 bg-slate-900">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/course-arabic.jpg"
                      alt=""
                      width={800}
                      height={450}
                      loading="lazy"
                      className="absolute inset-0 w-full h-full object-cover opacity-55"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" aria-hidden="true" />
                    <div className="relative w-full flex items-center justify-between gap-2 text-white">
                      <span className="text-xs font-bold">
                        {t.student.arabicSection}
                      </span>
                      <span className="text-[11px] font-bold bg-white/15 px-2 py-0.5 rounded-full">
                        {arabicCompleted}/{arabicLessons.length}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {arabicLessons.map((lesson) => renderLessonRow(lesson, false))}
                  </div>
                </div>

                {/* Islamic Sciences Track with Visual Mini-Cover */}
                <div
                  className="space-y-2.5 pt-3 border-t"
                  style={{ borderColor: 'var(--p-border)' }}
                >
                  <div className="relative rounded-2xl overflow-hidden h-20 flex items-end p-3 bg-slate-900">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/course-islamic.jpg"
                      alt=""
                      width={800}
                      height={450}
                      loading="lazy"
                      className="absolute inset-0 w-full h-full object-cover opacity-55"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" aria-hidden="true" />
                    <div className="relative w-full flex items-center justify-between gap-2 text-white">
                      <span className="text-xs font-bold">
                        {t.student.islamicSection}
                      </span>
                      <span className="text-[11px] font-bold bg-white/15 px-2 py-0.5 rounded-full">
                        {islamicCompleted}/{islamicLessons.length}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {islamicLessons.map((lesson) =>
                      renderLessonRow(lesson, false)
                    )}
                  </div>
                </div>
              </aside>
            )}

            <div
              ref={desktopWorkspaceRef}
              className={
                focusMode ? 'col-span-12 max-w-5xl mx-auto w-full' : 'col-span-8'
              }
            >
              {currentLesson && (
                <RecordedLessonPlayer
                  key={currentLesson.id}
                  lesson={currentLesson}
                  homeworks={homeworks}
                  focusMode={focusMode}
                  onToggleFocusMode={() => setFocusMode((prev) => !prev)}
                  onPrevLesson={
                    prevUnlockedLesson
                      ? () => setActiveLessonId(prevUnlockedLesson.id)
                      : null
                  }
                  onNextLesson={
                    nextUnlockedLesson
                      ? () => setActiveLessonId(nextUnlockedLesson.id)
                      : null
                  }
                  onShowToast={showToast}
                  onProgressUpdated={onRefresh}
                />
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Live Sessions Modal */}
      <dialog
        ref={liveDialogRef}
        onClose={() => setLiveModalOpen(false)}
        onClick={(e) => {
          if (e.target === liveDialogRef.current) setLiveModalOpen(false);
        }}
        className="m-auto w-full max-w-lg rounded-3xl border p-0 shadow-2xl"
        style={{
          backgroundColor: 'var(--p-surface)',
          borderColor: 'var(--p-border)',
          color: 'var(--p-text)',
        }}
      >
        <div
          className="px-5 py-4 border-b flex items-center justify-between gap-3"
          style={{ borderColor: 'var(--p-border)' }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <Video
              className="w-4 h-4 shrink-0"
              style={{ color: 'var(--p-primary)' }}
            />
            <span className="text-sm font-bold truncate">
              {t.student.liveDialogTitle}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setLiveModalOpen(false)}
            aria-label={t.common.close}
            className="p-1.5 rounded-lg cursor-pointer"
            style={{ color: 'var(--p-muted)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5">{renderLiveSection(false)}</div>
      </dialog>

      {/* Personalized Certificate Preview Modal */}
      <dialog
        ref={certDialogRef}
        onClose={() => setCertModalOpen(false)}
        onClick={(e) => {
          if (e.target === certDialogRef.current) setCertModalOpen(false);
        }}
        className="m-auto w-full max-w-3xl rounded-3xl border p-0 shadow-2xl"
        style={{
          backgroundColor: 'var(--p-surface)',
          borderColor: 'var(--p-border)',
          color: 'var(--p-text)',
        }}
      >
        <div
          className="px-5 py-4 border-b flex items-center justify-between gap-3"
          style={{ borderColor: 'var(--p-border)' }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <Award
              className="w-4 h-4 shrink-0"
              style={{ color: 'var(--p-accent)' }}
            />
            <span className="text-sm font-bold truncate">
              {t.student.certCardTitle} · {user.name}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setCertModalOpen(false)}
            aria-label={t.common.close}
            className="p-1.5 rounded-lg cursor-pointer"
            style={{ color: 'var(--p-muted)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5">
          <CertificateCard
            studentName={user.name}
            programTitle={user.level}
            certificateId={`MA-2026-${user.id.slice(-4).toUpperCase()}-0849`}
            unlocked={progressPercent === 100}
            showPrintAction
          />
        </div>
      </dialog>

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-20 lg:bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl border shadow-lg text-xs font-medium flex items-center gap-2"
          style={{
            backgroundColor: 'var(--p-surface)',
            borderColor: 'var(--p-border)',
            color: 'var(--p-text)',
          }}
        >
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: 'var(--p-secondary)' }}
          />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
