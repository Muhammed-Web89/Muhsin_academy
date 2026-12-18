'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Home,
  Lock,
  LogOut,
  Play,
  Sparkles,
  Video,
  X,
} from 'lucide-react';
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
  const [liveModalOpen, setLiveModalOpen] = useState(false);
  const [roomCodeInput, setRoomCodeInput] = useState('');
  const [upgrading, setUpgrading] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const liveDialogRef = useRef<HTMLDialogElement | null>(null);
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

  const currentLesson =
    lessons.find((l) => l.id === activeLessonId) ?? lessons[0];

  const arabicLessons = lessons.filter((l) => l.category === 'arabic');
  const islamicLessons = lessons.filter((l) => l.category === 'islamic');

  const completedCount = lessons.filter(
    (l) => l.computedStatus === 'completed'
  ).length;
  const totalCount = lessons.length;
  const progressPercent =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const primaryLiveSession =
    liveSessions.find((s) => s.status === 'live') ?? liveSessions[0] ?? null;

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
          fromMobile ? 'min-h-[52px] p-3.5' : 'px-3 py-2.5'
        } rounded-xl border flex items-center justify-between gap-2.5 cursor-pointer transition-all ${
          isLocked ? 'opacity-65' : ''
        }`}
        style={{
          backgroundColor: isSelected
            ? 'var(--p-primary-soft)'
            : 'var(--p-surface-alt)',
          borderColor: isSelected ? 'var(--p-primary)' : 'var(--p-border)',
        }}
      >
        <div className="min-w-0">
          <div className="text-xs font-semibold truncate">
            {localized.navTitle}{' '}
            {localized.navArabic && (
              <span className="arabic-text font-normal">
                ({localized.navArabic})
              </span>
            )}
          </div>
          <div
            className="text-xs mt-0.5"
            style={{
              color: isCompleted
                ? 'var(--p-secondary)'
                : isSelected
                  ? 'var(--p-primary-text)'
                  : 'var(--p-muted)',
            }}
          >
            {isCompleted
              ? t.student.completedBadge
              : isLocked
                ? t.student.lockedBadge
                : `${localized.durationLabel}`}
          </div>
        </div>

        {isCompleted ? (
          <Check
            className="w-4 h-4 shrink-0"
            style={{ color: 'var(--p-secondary)' }}
          />
        ) : isLocked ? (
          <Lock
            className="w-4 h-4 shrink-0"
            style={{ color: 'var(--p-muted)' }}
          />
        ) : isSelected ? (
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{ backgroundColor: 'var(--p-primary)' }}
          />
        ) : (
          <ChevronRight
            className="w-4 h-4 shrink-0"
            style={{ color: 'var(--p-muted)' }}
          />
        )}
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
                  className="rounded-xl border p-3.5 space-y-2.5"
                  style={{
                    backgroundColor: 'var(--p-surface-alt)',
                    borderColor:
                      sess.status === 'live'
                        ? 'var(--p-secondary)'
                        : 'var(--p-border)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-xs font-semibold">{sess.title}</span>
                    <span
                      className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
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

                  <div className="text-xs" style={{ color: 'var(--p-muted)' }}>
                    {sess.teacherName} · {sess.scheduledAt}
                  </div>

                  {roomPath && sess.status !== 'ended' ? (
                    <Link
                      href={roomPath}
                      className="w-full min-h-[40px] inline-flex items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold text-white transition"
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
              type="text"
              value={roomCodeInput}
              onChange={(e) => setRoomCodeInput(e.target.value)}
              placeholder="qwe-rtyu-iop"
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

  return (
    <div
      className="min-h-screen flex flex-col theme-transition"
      style={{ backgroundColor: 'var(--p-bg)', color: 'var(--p-text)' }}
    >
      {/* Top Student Header */}
      <header
        className="sticky top-0 z-30 border-b theme-transition"
        style={{
          backgroundColor: 'var(--p-surface)',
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
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-semibold text-sm sm:text-base tracking-tight truncate">
                  {t.common.brand}
                </span>
                <span
                  className="text-xs font-semibold px-2 py-0.5 rounded-full"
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
              <div
                className="rounded-2xl border p-4 space-y-3 theme-transition"
                style={{
                  backgroundColor: 'var(--p-surface)',
                  borderColor: 'var(--p-border)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h1 className="text-base font-semibold">
                      {t.student.welcomePrefix} {user.name.split(' ')[0]}
                    </h1>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--p-muted)' }}>
                      {user.level}
                    </p>
                  </div>
                  <span
                    className="text-xs font-semibold px-2.5 py-1 rounded-full"
                    style={{
                      backgroundColor: 'var(--p-secondary-soft)',
                      color: 'var(--p-secondary)',
                    }}
                  >
                    %{progressPercent}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span style={{ color: 'var(--p-muted)' }}>
                      {t.student.progressLabel}
                    </span>
                    <span
                      className="font-medium"
                      style={{ color: 'var(--p-secondary)' }}
                    >
                      {completedCount} / {totalCount} {t.student.lessonsUnit}
                    </span>
                  </div>
                  <div
                    className="w-full h-2 rounded-full overflow-hidden"
                    style={{ backgroundColor: 'var(--p-surface-alt)' }}
                  >
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${progressPercent}%`,
                        backgroundColor: 'var(--p-secondary)',
                      }}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setMobileTab('lesson')}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-white cursor-pointer"
                  style={{ backgroundColor: 'var(--p-primary)' }}
                >
                  <Play className="w-4 h-4" />
                  <span>{t.student.continueBtn}</span>
                </button>
              </div>

              <div
                className="rounded-2xl border p-4 space-y-3 theme-transition"
                style={{
                  backgroundColor: 'var(--p-surface)',
                  borderColor: 'var(--p-border)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full"
                    style={{
                      backgroundColor: 'var(--p-accent-soft)',
                      color: 'var(--p-accent)',
                    }}
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: 'var(--p-accent)' }}
                    />
                    {t.student.liveClassesTitle}
                  </span>
                  <span className="text-xs font-medium" style={{ color: 'var(--p-muted)' }}>
                    {primaryLiveSession?.scheduledAt || ''}
                  </span>
                </div>

                <div>
                  <div className="text-sm font-semibold">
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
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border cursor-pointer"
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
                <h2 className="text-base font-semibold">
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
                      className="py-2 rounded-lg text-xs font-semibold cursor-pointer transition"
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
                  <div
                    className="text-xs font-semibold uppercase tracking-wider px-1"
                    style={{ color: 'var(--p-muted)' }}
                  >
                    {t.student.arabicSection}
                  </div>
                  {arabicLessons.map((lesson) => renderLessonRow(lesson, true))}
                </div>
              )}

              {mobileFilter !== 'arabic' && (
                <div className="space-y-2">
                  <div
                    className="text-xs font-semibold uppercase tracking-wider px-1"
                    style={{ color: 'var(--p-muted)' }}
                  >
                    {t.student.islamicSection}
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
                  className="inline-flex items-center gap-1 text-xs font-semibold cursor-pointer py-1"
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
                <h2 className="text-base font-semibold">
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
                  className="min-h-[56px] flex flex-col items-center justify-center gap-0.5 text-xs font-medium cursor-pointer transition"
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
          <div className="grid grid-cols-2 gap-4">
            <div
              className="rounded-2xl border p-5 flex flex-col justify-between gap-4 theme-transition"
              style={{
                backgroundColor: 'var(--p-surface)',
                borderColor: 'var(--p-border)',
              }}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h1 className="text-lg font-semibold tracking-tight">
                    {t.student.welcomePrefix} {user.name}
                  </h1>
                  <span
                    className="text-xs font-medium px-2.5 py-1 rounded-full"
                    style={{
                      backgroundColor: 'var(--p-primary-soft)',
                      color: 'var(--p-primary-text)',
                    }}
                  >
                    {user.level}
                  </span>
                </div>
                <p className="text-xs" style={{ color: 'var(--p-muted)' }}>
                  {t.student.homeSubtitle}
                </p>
              </div>

              <div className="space-y-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span style={{ color: 'var(--p-muted)' }}>
                      {t.student.progressLabel}
                    </span>
                    <span style={{ color: 'var(--p-secondary)' }}>
                      %{progressPercent} — {completedCount}/{totalCount}{' '}
                      {t.student.lessonsUnit}
                    </span>
                  </div>
                  <div
                    className="w-full h-2 rounded-full overflow-hidden"
                    style={{ backgroundColor: 'var(--p-surface-alt)' }}
                  >
                    <div
                      className="h-full rounded-full theme-transition"
                      style={{
                        width: `${progressPercent}%`,
                        backgroundColor: 'var(--p-secondary)',
                      }}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleContinueDesktop}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
                  style={{ backgroundColor: 'var(--p-primary)' }}
                >
                  <Play className="w-4 h-4" />
                  <span>{t.student.continueBtn}</span>
                </button>
              </div>
            </div>

            <div
              className="rounded-2xl border p-5 flex flex-col justify-between gap-4 theme-transition"
              style={{
                backgroundColor: 'var(--p-surface)',
                borderColor: 'var(--p-border)',
              }}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span
                    className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full"
                    style={{
                      backgroundColor: 'var(--p-accent-soft)',
                      color: 'var(--p-accent)',
                    }}
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: 'var(--p-accent)' }}
                    />
                    {t.student.liveClassesTitle}
                  </span>
                  <span className="text-xs font-medium" style={{ color: 'var(--p-muted)' }}>
                    {primaryLiveSession?.scheduledAt || ''}
                  </span>
                </div>
                <h2 className="text-base font-semibold">
                  {primaryLiveSession?.title || t.student.liveClassesTitle}
                </h2>
                <p className="text-xs" style={{ color: 'var(--p-muted)' }}>
                  {hasLiveAccess
                    ? primaryLiveSession?.teacherName || ''
                    : t.student.recordedOnlyNote}
                </p>
              </div>

              <div className="flex items-center justify-between gap-3 flex-wrap">
                <span className="text-xs" style={{ color: 'var(--p-muted)' }}>
                  {hasLiveAccess
                    ? `${liveSessions.length} ${t.student.liveSessionsCountSuffix}`
                    : t.student.recordedOnlyNote}
                </span>
                <button
                  type="button"
                  onClick={() => setLiveModalOpen(true)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border cursor-pointer"
                  style={{
                    backgroundColor: 'var(--p-primary-soft)',
                    borderColor: 'var(--p-primary)',
                    color: 'var(--p-primary-text)',
                  }}
                >
                  <Video className="w-4 h-4" />
                  <span>
                    {hasLiveAccess
                      ? t.student.liveOpenDialogBtn
                      : t.student.planInspectBtn}
                  </span>
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-12 gap-5 items-start">
            <aside
              className="col-span-4 rounded-2xl border p-4 space-y-5 theme-transition"
              style={{
                backgroundColor: 'var(--p-surface)',
                borderColor: 'var(--p-border)',
              }}
            >
              <div>
                <h3 className="text-sm font-semibold">
                  {t.student.recordedCurriculum}
                </h3>
                <p className="text-xs mt-0.5" style={{ color: 'var(--p-muted)' }}>
                  {t.student.curriculumSub}
                </p>
              </div>

              <div className="space-y-2">
                <div
                  className="text-xs font-semibold uppercase tracking-wider px-1"
                  style={{ color: 'var(--p-muted)' }}
                >
                  {t.student.arabicSection}
                </div>
                <div className="space-y-1.5">
                  {arabicLessons.map((lesson) => renderLessonRow(lesson, false))}
                </div>
              </div>

              <div
                className="space-y-2 pt-3 border-t"
                style={{ borderColor: 'var(--p-border)' }}
              >
                <div
                  className="text-xs font-semibold uppercase tracking-wider px-1"
                  style={{ color: 'var(--p-muted)' }}
                >
                  {t.student.islamicSection}
                </div>
                <div className="space-y-1.5">
                  {islamicLessons.map((lesson) =>
                    renderLessonRow(lesson, false)
                  )}
                </div>
              </div>
            </aside>

            <div ref={desktopWorkspaceRef} className="col-span-8">
              {currentLesson && (
                <RecordedLessonPlayer
                  key={currentLesson.id}
                  lesson={currentLesson}
                  homeworks={homeworks}
                  onShowToast={showToast}
                  onProgressUpdated={onRefresh}
                />
              )}
            </div>
          </div>
        </div>
      </main>

      <dialog
        ref={liveDialogRef}
        onClose={() => setLiveModalOpen(false)}
        onClick={(e) => {
          if (e.target === liveDialogRef.current) setLiveModalOpen(false);
        }}
        className="m-auto w-full max-w-lg rounded-2xl border p-0 shadow-2xl"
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
            <span className="text-sm font-semibold truncate">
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
