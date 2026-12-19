'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  FileDown,
  FileText,
  HelpCircle,
  Languages,
  Maximize2,
  Minimize2,
  RotateCcw,
  RotateCw,
  Send,
  Volume2,
} from 'lucide-react';
import { useI18n } from '@/components/providers/LanguageProvider';
import {
  HomeworkRecord,
  stripHareke,
  StudentLessonView,
} from '@/lib/academy-types';
import { getLessonLocalized } from '@/lib/i18n';

type StudyTab = 'dialogue' | 'quiz' | 'homework' | 'notes';
const TAB_ORDER: StudyTab[] = ['dialogue', 'quiz', 'homework', 'notes'];
const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

interface RecordedLessonPlayerProps {
  lesson: StudentLessonView;
  homeworks: HomeworkRecord[];
  compact?: boolean;
  focusMode?: boolean;
  onToggleFocusMode?: () => void;
  onPrevLesson?: (() => void) | null;
  onNextLesson?: (() => void) | null;
  onShowToast: (message: string) => void;
  onProgressUpdated: () => Promise<void>;
}

export function RecordedLessonPlayer({
  lesson,
  homeworks,
  compact = false,
  focusMode = false,
  onToggleFocusMode,
  onPrevLesson,
  onNextLesson,
  onShowToast,
  onProgressUpdated,
}: RecordedLessonPlayerProps) {
  const { locale, dir, t } = useI18n();
  const isRtl = dir === 'rtl';
  const localizedLesson = getLessonLocalized(lesson, locale);
  const baseId = useId();

  const [activeTab, setActiveTab] = useState<StudyTab>('dialogue');
  const [showHareke, setShowHareke] = useState(true);
  const [speed, setSpeed] = useState<number>(1);
  const [activeAudioIdx, setActiveAudioIdx] = useState<number | null>(null);

  const [selectedQuiz, setSelectedQuiz] = useState<number | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<{
    correct: boolean;
    message: string;
  } | null>(null);

  const [hwText, setHwText] = useState('');
  const [hwSubmitting, setHwSubmitting] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tabRefs = useRef<Record<StudyTab, HTMLButtonElement | null>>({
    dialogue: null,
    quiz: null,
    homework: null,
    notes: null,
  });

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.playbackRate = speed;
  }, [speed, lesson.id]);

  useEffect(() => {
    return () => {
      if (audioTimerRef.current) clearTimeout(audioTimerRef.current);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const persistProgress = async (payload: {
    lastVideoSecond?: number;
    completed?: boolean;
    selectedQuizOption?: number;
  }) => {
    try {
      const res = await fetch('/api/student/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lessonId: lesson.id,
          ...payload,
        }),
      });
      const data = (await res.json()) as {
        quizCorrect?: boolean | null;
        unlockedLessonId?: string | null;
      };
      await onProgressUpdated();
      return data;
    } catch {
      return null;
    }
  };

  const handleVideoLoadedMetadata = () => {
    const video = videoRef.current;
    if (!video) return;
    video.playbackRate = speed;
    if (
      lesson.lastVideoSecond > 0 &&
      lesson.lastVideoSecond < video.duration
    ) {
      video.currentTime = lesson.lastVideoSecond;
    }
  };

  const handleVideoPause = () => {
    const video = videoRef.current;
    if (!video) return;
    void persistProgress({ lastVideoSecond: Math.floor(video.currentTime) });
  };

  const handleVideoEnded = () => {
    const video = videoRef.current;
    void persistProgress({
      lastVideoSecond: video ? Math.floor(video.duration || 0) : 0,
      completed: true,
    });
    onShowToast(t.student.videoCompletedToast);
  };

  const handleSkipSeconds = (delta: number) => {
    const video = videoRef.current;
    if (!video) return;
    const duration = Number.isFinite(video.duration) ? video.duration : 9999;
    video.currentTime = Math.max(0, Math.min(duration, video.currentTime + delta));
  };

  const handleToggleCompleted = async () => {
    const next = lesson.computedStatus !== 'completed';
    await persistProgress({ completed: next });
    onShowToast(next ? t.student.markDoneToast : t.student.markUndoneToast);
  };

  const handlePlaySentence = (idx: number, arabicText: string) => {
    if (audioTimerRef.current) clearTimeout(audioTimerRef.current);
    setActiveAudioIdx(idx);

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(arabicText);
        utterance.lang = 'ar-SA';
        utterance.rate = speed;
        utterance.onend = () => {
          setActiveAudioIdx((curr) => (curr === idx ? null : curr));
        };
        utterance.onerror = () => {
          setActiveAudioIdx((curr) => (curr === idx ? null : curr));
        };
        window.speechSynthesis.speak(utterance);
      } catch {
        // Fallback to timer below
      }
    }

    audioTimerRef.current = setTimeout(() => {
      setActiveAudioIdx((curr) => (curr === idx ? null : curr));
    }, 2200);
  };

  const handleQuizChoice = async (optionIdx: number) => {
    setSelectedQuiz(optionIdx);
    const result = await persistProgress({ selectedQuizOption: optionIdx });
    if (result?.quizCorrect) {
      setQuizFeedback({
        correct: true,
        message: result.unlockedLessonId
          ? t.student.quizCorrectUnlock
          : t.student.quizCorrect,
      });
      if (result.unlockedLessonId) {
        onShowToast(t.student.quizUnlockedToast);
      }
    } else {
      setQuizFeedback({
        correct: false,
        message: t.student.quizWrong,
      });
    }
  };

  const handleSubmitHomework = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = hwText.trim();
    if (!trimmed) return;

    try {
      setHwSubmitting(true);
      const res = await fetch('/api/student/homeworks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lessonId: lesson.id,
          submissionText: trimmed,
        }),
      });
      if (!res.ok) return;
      setHwText('');
      onShowToast(t.student.homeworkSentToast);
      await onProgressUpdated();
    } finally {
      setHwSubmitting(false);
    }
  };

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') {
      nextIdx = isRtl
        ? (idx + TAB_ORDER.length - 1) % TAB_ORDER.length
        : (idx + 1) % TAB_ORDER.length;
    } else if (e.key === 'ArrowLeft') {
      nextIdx = isRtl
        ? (idx + 1) % TAB_ORDER.length
        : (idx + TAB_ORDER.length - 1) % TAB_ORDER.length;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = TAB_ORDER.length - 1;
    }

    if (nextIdx !== null) {
      e.preventDefault();
      const targetTab = TAB_ORDER[nextIdx];
      setActiveTab(targetTab);
      tabRefs.current[targetTab]?.focus();
    }
  };

  const lessonHomeworks = homeworks.filter((h) => h.lessonId === lesson.id);
  const posterImage =
    lesson.category === 'arabic'
      ? '/images/course-arabic.jpg'
      : '/images/course-islamic.jpg';
  const PrevIcon = isRtl ? ChevronRight : ChevronLeft;
  const NextIcon = isRtl ? ChevronLeft : ChevronRight;

  const tabs: Array<{
    id: StudyTab;
    label: string;
    Icon: typeof BookOpen;
    badge?: string | null;
    badgeSuccess?: boolean;
  }> = [
    {
      id: 'dialogue',
      label:
        localizedLesson.category === 'arabic' && localizedLesson.dialogues
          ? t.student.tabDialogue
          : t.student.tabSummary,
      Icon: BookOpen,
    },
    {
      id: 'quiz',
      label: t.student.tabQuiz,
      Icon: HelpCircle,
      badge: lesson.quizPassed ? '✓' : '1',
      badgeSuccess: lesson.quizPassed,
    },
    {
      id: 'homework',
      label: t.student.tabHomework,
      Icon: ClipboardCheck,
      badge: lessonHomeworks.length > 0 ? String(lessonHomeworks.length) : null,
      badgeSuccess: lessonHomeworks.some((h) => h.status === 'graded'),
    },
    {
      id: 'notes',
      label: t.student.tabNotes,
      Icon: FileText,
    },
  ];

  return (
    <div className={compact ? 'space-y-4' : 'space-y-5'}>
      {/* ==================== CINEMATIC VIDEO THEATER CARD ==================== */}
      <div
        className="rounded-3xl border overflow-hidden shadow-md theme-transition"
        style={{
          backgroundColor: 'var(--p-surface)',
          borderColor: 'var(--p-border)',
        }}
      >
        {/* Top Lesson Theater Header */}
        <div
          className={`${compact ? 'px-4 py-3.5' : 'px-5 py-4'} border-b flex flex-wrap items-start justify-between gap-3`}
          style={{ borderColor: 'var(--p-border)' }}
        >
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className="text-[11px] font-bold px-2.5 py-0.5 rounded-full"
                style={{
                  backgroundColor: 'var(--p-primary-soft)',
                  color: 'var(--p-primary-text)',
                }}
              >
                {localizedLesson.badge}
              </span>
              {lesson.computedStatus === 'completed' && (
                <span
                  className="text-[11px] font-bold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1"
                  style={{
                    backgroundColor: 'var(--p-success-bg)',
                    color: 'var(--p-success-text)',
                  }}
                >
                  <CheckCircle2 className="w-3 h-3" />
                  <span>{t.student.completedBadge}</span>
                </span>
              )}
            </div>

            <h2
              className={`${compact ? 'text-base' : 'text-xl'} font-bold tracking-tight leading-snug`}
            >
              {localizedLesson.title}{' '}
              {localizedLesson.arabicTitle && (
                <span
                  className={`arabic-text font-normal ${compact ? 'text-lg' : 'text-xl'} mx-1`}
                  style={{ color: 'var(--p-secondary)' }}
                >
                  {localizedLesson.arabicTitle}
                </span>
              )}
            </h2>

            {!compact && (
              <p className="text-xs" style={{ color: 'var(--p-muted)' }}>
                {localizedLesson.subtitle}
              </p>
            )}
          </div>

          {/* Quick Header Action Buttons */}
          <div className="flex items-center gap-2 flex-wrap shrink-0">
            <a
              href={`/api/lessons/${encodeURIComponent(lesson.id)}/notes`}
              download
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition"
              style={{
                backgroundColor: 'var(--p-surface-alt)',
                borderColor: 'var(--p-border)',
                color: 'var(--p-text)',
              }}
            >
              <FileDown
                className="w-3.5 h-3.5"
                style={{ color: 'var(--p-primary)' }}
              />
              <span>{t.student.downloadPdf}</span>
            </a>

            <button
              type="button"
              onClick={handleToggleCompleted}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition"
              style={{
                backgroundColor:
                  lesson.computedStatus === 'completed'
                    ? 'var(--p-success-bg)'
                    : 'var(--p-surface-alt)',
                borderColor:
                  lesson.computedStatus === 'completed'
                    ? 'var(--p-success-border)'
                    : 'var(--p-border)',
                color:
                  lesson.computedStatus === 'completed'
                    ? 'var(--p-success-text)'
                    : 'var(--p-text)',
              }}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>
                {lesson.computedStatus === 'completed'
                  ? t.student.completedBadge
                  : t.student.markCompleted}
              </span>
            </button>

            {onToggleFocusMode && !compact && (
              <button
                type="button"
                onClick={onToggleFocusMode}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition"
                style={{
                  backgroundColor: focusMode
                    ? 'var(--p-primary-soft)'
                    : 'var(--p-surface-alt)',
                  borderColor: focusMode
                    ? 'var(--p-primary)'
                    : 'var(--p-border)',
                  color: focusMode ? 'var(--p-primary-text)' : 'var(--p-text)',
                }}
              >
                {focusMode ? (
                  <Minimize2 className="w-3.5 h-3.5" />
                ) : (
                  <Maximize2 className="w-3.5 h-3.5" />
                )}
                <span>
                  {focusMode ? t.student.focusModeOff : t.student.focusModeOn}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Theater HTML5 Video Stage */}
        <div className="bg-slate-950 relative">
          <video
            key={lesson.id}
            ref={videoRef}
            src={lesson.videoUrl}
            poster={posterImage}
            controls
            playsInline
            preload="metadata"
            onLoadedMetadata={handleVideoLoadedMetadata}
            onPause={handleVideoPause}
            onEnded={handleVideoEnded}
            className="w-full aspect-video object-cover mx-auto bg-black"
          />
        </div>

        {/* Modern Video Control Strip (-10s/+10s, Speed, Prev/Next Lesson) */}
        <div
          className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 border-t"
          style={{
            backgroundColor: 'var(--p-surface-alt)',
            borderColor: 'var(--p-border)',
          }}
        >
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleSkipSeconds(-10)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-semibold cursor-pointer transition"
              style={{
                backgroundColor: 'var(--p-surface)',
                borderColor: 'var(--p-border)',
                color: 'var(--p-text)',
              }}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t.student.skipBack10}</span>
            </button>
            <button
              type="button"
              onClick={() => handleSkipSeconds(10)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-semibold cursor-pointer transition"
              style={{
                backgroundColor: 'var(--p-surface)',
                borderColor: 'var(--p-border)',
                color: 'var(--p-text)',
              }}
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>{t.student.skipForward10}</span>
            </button>

            <span className="text-xs px-1" style={{ color: 'var(--p-muted)' }}>
              {lesson.durationLabel}
              {lesson.lastVideoSecond > 0
                ? ` · ${t.student.videoResumePrefix} ${lesson.lastVideoSecond}s`
                : ''}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Speed Selector */}
            <div className="flex items-center gap-1">
              <span className="text-xs me-1" style={{ color: 'var(--p-muted)' }}>
                {t.student.speedLabel}
              </span>
              {[0.75, 1, 1.25, 1.5].map((rate) => {
                const active = speed === rate;
                return (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => setSpeed(rate)}
                    className="px-2 py-1 rounded-lg border text-xs font-semibold cursor-pointer transition"
                    style={{
                      backgroundColor: active
                        ? 'var(--p-primary)'
                        : 'var(--p-surface)',
                      borderColor: active
                        ? 'var(--p-primary)'
                        : 'var(--p-border)',
                      color: active ? '#FFFFFF' : 'var(--p-muted)',
                    }}
                  >
                    {rate}x
                  </button>
                );
              })}
            </div>

            {/* Prev / Next Lesson Pills */}
            {(onPrevLesson || onNextLesson) && (
              <div
                className="flex items-center gap-1.5 ps-2 border-s"
                style={{ borderColor: 'var(--p-border)' }}
              >
                <button
                  type="button"
                  disabled={!onPrevLesson}
                  onClick={() => onPrevLesson?.()}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-semibold cursor-pointer disabled:opacity-40 transition"
                  style={{
                    backgroundColor: 'var(--p-surface)',
                    borderColor: 'var(--p-border)',
                    color: 'var(--p-text)',
                  }}
                >
                  <PrevIcon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{t.student.prevLesson}</span>
                </button>
                <button
                  type="button"
                  disabled={!onNextLesson}
                  onClick={() => onNextLesson?.()}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-semibold cursor-pointer disabled:opacity-40 transition"
                  style={{
                    backgroundColor: 'var(--p-surface)',
                    borderColor: 'var(--p-border)',
                    color: 'var(--p-text)',
                  }}
                >
                  <span className="hidden sm:inline">{t.student.nextLesson}</span>
                  <NextIcon className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ==================== ACCESSIBLE TABBED STUDY WORKSPACE ==================== */}
      <div
        className="rounded-3xl border overflow-hidden shadow-sm theme-transition"
        style={{
          backgroundColor: 'var(--p-surface)',
          borderColor: 'var(--p-border)',
        }}
      >
        {/* Single-row scrollable ARIA tablist */}
        <div
          role="tablist"
          aria-label={localizedLesson.title}
          className="lesson-tablist border-b px-2 sm:px-4"
          style={{
            backgroundColor: 'var(--p-surface-alt)',
            borderColor: 'var(--p-border)',
          }}
        >
          {tabs.map((tab, idx) => {
            const selected = activeTab === tab.id;
            const Icon = tab.Icon;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[tab.id] = el;
                }}
                id={`${baseId}-tab-${tab.id}`}
                role="tab"
                type="button"
                aria-selected={selected}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className="lesson-tab inline-flex items-center gap-2 px-3.5 sm:px-4 py-3.5 text-xs sm:text-sm font-semibold cursor-pointer transition-colors"
                style={{
                  color: selected ? 'var(--p-primary-text)' : 'var(--p-muted)',
                }}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span
                    className="px-1.5 py-0.5 rounded-full text-[10px] font-bold"
                    style={{
                      backgroundColor: tab.badgeSuccess
                        ? 'var(--p-success-bg)'
                        : 'var(--p-primary-soft)',
                      color: tab.badgeSuccess
                        ? 'var(--p-success-text)'
                        : 'var(--p-primary-text)',
                    }}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* TAB PANEL 1: INTERACTIVE ARABIC DIALOGUE OR ISLAMIC SUMMARY */}
        <div
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-dialogue`}
          hidden={activeTab !== 'dialogue'}
        >
          <div className={compact ? 'p-4 space-y-3' : 'p-5 sm:p-6 space-y-4'}>
            {localizedLesson.category === 'arabic' &&
            localizedLesson.dialogues ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm sm:text-base font-bold">
                      {t.student.dialogueTitle}
                    </h3>
                    <p
                      className="text-xs mt-0.5"
                      style={{ color: 'var(--p-muted)' }}
                    >
                      {t.student.dialogueSub}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowHareke((prev) => !prev)}
                    aria-pressed={showHareke}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-bold cursor-pointer transition"
                    style={{
                      backgroundColor: showHareke
                        ? 'var(--p-primary)'
                        : 'var(--p-surface-alt)',
                      borderColor: showHareke
                        ? 'var(--p-primary)'
                        : 'var(--p-border)',
                      color: showHareke ? '#FFFFFF' : 'var(--p-text)',
                    }}
                  >
                    <Languages className="w-4 h-4" />
                    <span>
                      {showHareke ? t.student.harekeOn : t.student.harekeOff}
                    </span>
                  </button>
                </div>

                <div className="space-y-3">
                  {localizedLesson.dialogues.map((row, idx) => {
                    const arabicDisplay = showHareke
                      ? row.ar
                      : stripHareke(row.ar);
                    const isAudioActive = activeAudioIdx === idx;
                    return (
                      <div
                        key={`${lesson.id}-${idx}`}
                        className="rounded-2xl border p-4 flex items-center justify-between gap-4 theme-transition"
                        style={{
                          backgroundColor: isAudioActive
                            ? 'var(--p-primary-soft)'
                            : 'var(--p-surface-alt)',
                          borderColor: isAudioActive
                            ? 'var(--p-primary)'
                            : 'var(--p-border)',
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => handlePlaySentence(idx, row.ar)}
                          aria-label={row.speaker}
                          className="w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 cursor-pointer transition shadow-xs"
                          style={{
                            backgroundColor: isAudioActive
                              ? 'var(--p-primary)'
                              : 'var(--p-surface)',
                            borderColor: isAudioActive
                              ? 'var(--p-primary)'
                              : 'var(--p-border)',
                            color: isAudioActive
                              ? '#FFFFFF'
                              : 'var(--p-primary)',
                          }}
                        >
                          <Volume2
                            className={`w-5 h-5 ${isAudioActive ? 'playing-dot' : ''}`}
                          />
                        </button>

                        <div className="flex-1 min-w-0 text-right space-y-1.5">
                          <div
                            className="arabic-text text-2xl sm:text-[1.7rem] font-medium"
                            style={{ color: 'var(--p-text)' }}
                          >
                            {arabicDisplay}
                          </div>
                          <div
                            className="text-xs sm:text-sm"
                            style={{ color: 'var(--p-muted)' }}
                          >
                            <span
                              className="font-bold"
                              style={{ color: 'var(--p-text)' }}
                            >
                              {row.speaker}:
                            </span>{' '}
                            {row.tr}
                            {isAudioActive && (
                              <span
                                className="mx-2 font-semibold"
                                style={{ color: 'var(--p-primary-text)' }}
                              >
                                {t.student.speakingNow}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="space-y-3">
                <h3 className="text-sm sm:text-base font-bold">
                  {t.student.summaryTitle}
                </h3>
                <div
                  className="rounded-2xl border p-5 text-sm leading-relaxed"
                  style={{
                    backgroundColor: 'var(--p-surface-alt)',
                    borderColor: 'var(--p-border)',
                    color: 'var(--p-text)',
                  }}
                >
                  {localizedLesson.summary}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* TAB PANEL 2: MINI QUIZ */}
        <div
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-quiz`}
          hidden={activeTab !== 'quiz'}
        >
          <div className={compact ? 'p-4 space-y-4' : 'p-5 sm:p-6 space-y-4'}>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm sm:text-base font-bold">
                {t.student.quizTitle}
              </h3>
              <span
                className="text-xs font-bold px-3 py-1 rounded-full"
                style={{
                  backgroundColor: lesson.quizPassed
                    ? 'var(--p-success-bg)'
                    : 'var(--p-secondary-soft)',
                  color: lesson.quizPassed
                    ? 'var(--p-success-text)'
                    : 'var(--p-secondary)',
                }}
              >
                {lesson.quizPassed
                  ? t.student.quizPassed
                  : t.student.quizAutoCheck}
              </span>
            </div>

            <p className="text-sm sm:text-base font-semibold leading-relaxed">
              {localizedLesson.quiz.q}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {localizedLesson.quiz.options.map((opt, idx) => {
                const isSelected = selectedQuiz === idx;
                const isCorrect = idx === localizedLesson.quiz.correctIndex;

                let bg = 'var(--p-surface-alt)';
                let border = 'var(--p-border)';
                let color = 'var(--p-text)';

                if (isSelected) {
                  bg = isCorrect ? 'var(--p-success-bg)' : 'var(--p-danger-bg)';
                  border = isCorrect
                    ? 'var(--p-success-border)'
                    : 'var(--p-danger-border)';
                  color = isCorrect
                    ? 'var(--p-success-text)'
                    : 'var(--p-danger-text)';
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleQuizChoice(idx)}
                    className="p-3.5 rounded-2xl border text-xs sm:text-sm font-medium text-start flex items-center gap-3 cursor-pointer transition card-lift"
                    style={{ backgroundColor: bg, borderColor: border, color }}
                  >
                    <span
                      className="w-7 h-7 rounded-lg border flex items-center justify-center text-xs font-bold shrink-0"
                      style={{
                        backgroundColor: 'var(--p-surface)',
                        borderColor: border,
                      }}
                    >
                      {OPTION_LETTERS[idx] ?? idx + 1}
                    </span>
                    <span className="leading-snug">{opt}</span>
                  </button>
                );
              })}
            </div>

            {quizFeedback && (
              <div
                role="status"
                className="text-xs sm:text-sm font-semibold px-4 py-3 rounded-2xl border flex items-center gap-2"
                style={{
                  backgroundColor: quizFeedback.correct
                    ? 'var(--p-success-bg)'
                    : 'var(--p-danger-bg)',
                  borderColor: quizFeedback.correct
                    ? 'var(--p-success-border)'
                    : 'var(--p-danger-border)',
                  color: quizFeedback.correct
                    ? 'var(--p-success-text)'
                    : 'var(--p-danger-text)',
                }}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{quizFeedback.message}</span>
              </div>
            )}
          </div>
        </div>

        {/* TAB PANEL 3: HOMEWORK & GRADING */}
        <div
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-homework`}
          hidden={activeTab !== 'homework'}
        >
          <div className={compact ? 'p-4 space-y-4' : 'p-5 sm:p-6 space-y-5'}>
            <h3 className="text-sm sm:text-base font-bold">
              {t.student.homeworkTitle}
            </h3>

            <form onSubmit={handleSubmitHomework} className="space-y-3">
              <textarea
                id={`${baseId}-hw-text`}
                name="homeworkSubmission"
                rows={3}
                value={hwText}
                onChange={(e) => setHwText(e.target.value)}
                placeholder={t.student.homeworkPlaceholder}
                aria-label={t.student.homeworkTitle}
                className="w-full rounded-2xl border px-4 py-3 text-xs sm:text-sm focus:outline-none"
                style={{
                  backgroundColor: 'var(--p-surface-alt)',
                  borderColor: 'var(--p-border)',
                  color: 'var(--p-text)',
                }}
                required
              />
              <button
                type="submit"
                disabled={hwSubmitting || !hwText.trim()}
                className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold text-white cursor-pointer disabled:opacity-50 transition"
                style={{ backgroundColor: 'var(--p-primary)' }}
              >
                <Send className="w-3.5 h-3.5" />
                <span>
                  {hwSubmitting
                    ? t.student.homeworkSending
                    : t.student.homeworkSend}
                </span>
              </button>
            </form>

            {lessonHomeworks.length > 0 && (
              <div
                className="pt-4 border-t space-y-2.5"
                style={{ borderColor: 'var(--p-border)' }}
              >
                <div
                  className="text-xs font-bold"
                  style={{ color: 'var(--p-muted)' }}
                >
                  {t.student.homeworkHistory}
                </div>
                {lessonHomeworks.map((hw) => (
                  <div
                    key={hw.id}
                    className="rounded-2xl border p-4 text-xs sm:text-sm space-y-2"
                    style={{
                      backgroundColor: 'var(--p-surface-alt)',
                      borderColor: 'var(--p-border)',
                    }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="font-medium leading-relaxed">
                        {hw.submissionText}
                      </span>
                      <span
                        className="shrink-0 px-2.5 py-1 rounded-full text-xs font-bold"
                        style={{
                          backgroundColor:
                            hw.status === 'graded'
                              ? 'var(--p-success-bg)'
                              : 'var(--p-accent-soft)',
                          color:
                            hw.status === 'graded'
                              ? 'var(--p-success-text)'
                              : 'var(--p-accent)',
                        }}
                      >
                        {hw.status === 'graded'
                          ? `${t.student.homeworkScorePrefix} ${hw.grade}/100`
                          : t.student.homeworkPending}
                      </span>
                    </div>
                    {hw.feedback && (
                      <div
                        className="rounded-xl px-3 py-2 text-xs font-medium"
                        style={{
                          backgroundColor: 'var(--p-secondary-soft)',
                          color: 'var(--p-secondary)',
                        }}
                      >
                        {t.student.teacherNotePrefix} {hw.feedback}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* TAB PANEL 4: FORMATTED STUDY NOTES & PDF DOWNLOAD */}
        <div
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-notes`}
          hidden={activeTab !== 'notes'}
        >
          <div className={compact ? 'p-4 space-y-4' : 'p-5 sm:p-6 space-y-4'}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-sm sm:text-base font-bold">
                {t.student.notesPreviewHeading}
              </h3>
              <a
                href={`/api/lessons/${encodeURIComponent(lesson.id)}/notes`}
                download
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white transition"
                style={{ backgroundColor: 'var(--p-primary)' }}
              >
                <FileDown className="w-4 h-4" />
                <span>{t.student.downloadPdf}</span>
              </a>
            </div>

            <pre
              className="rounded-2xl border p-4 sm:p-5 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap font-sans"
              style={{
                backgroundColor: 'var(--p-surface-alt)',
                borderColor: 'var(--p-border)',
                color: 'var(--p-text)',
              }}
            >
              {lesson.notesText}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
