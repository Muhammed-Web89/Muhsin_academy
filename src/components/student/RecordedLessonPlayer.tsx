'use client';

import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, FileDown, Send, Volume2 } from 'lucide-react';
import { useI18n } from '@/components/providers/LanguageProvider';
import {
  HomeworkRecord,
  stripHareke,
  StudentLessonView,
} from '@/lib/academy-types';
import { getLessonLocalized } from '@/lib/i18n';

interface RecordedLessonPlayerProps {
  lesson: StudentLessonView;
  homeworks: HomeworkRecord[];
  compact?: boolean;
  onShowToast: (message: string) => void;
  onProgressUpdated: () => Promise<void>;
}

export function RecordedLessonPlayer({
  lesson,
  homeworks,
  compact = false,
  onShowToast,
  onProgressUpdated,
}: RecordedLessonPlayerProps) {
  const { locale, t } = useI18n();
  const localizedLesson = getLessonLocalized(lesson, locale);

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

  const lessonHomeworks = homeworks.filter((h) => h.lessonId === lesson.id);

  return (
    <div className={compact ? 'space-y-4' : 'space-y-5'}>
      {/* Lesson Header & Real HTML5 Video Player */}
      <div
        className={`rounded-2xl border ${compact ? 'p-4 space-y-3' : 'p-5 space-y-4'} theme-transition`}
        style={{
          backgroundColor: 'var(--p-surface)',
          borderColor: 'var(--p-border)',
        }}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className="text-xs font-medium px-2.5 py-0.5 rounded-full inline-block"
                style={{
                  backgroundColor: 'var(--p-primary-soft)',
                  color: 'var(--p-primary-text)',
                }}
              >
                {localizedLesson.badge}
              </span>
              {lesson.computedStatus === 'completed' && (
                <span
                  className="text-xs font-semibold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1"
                  style={{
                    backgroundColor: 'var(--p-success-bg)',
                    color: 'var(--p-success-text)',
                  }}
                >
                  <CheckCircle2 className="w-3 h-3" />
                  {t.student.completedBadge}
                </span>
              )}
            </div>

            <h2
              className={`${compact ? 'text-base' : 'text-lg'} font-semibold mt-1.5`}
            >
              {localizedLesson.title}{' '}
              <span
                className={`arabic-text font-normal ${compact ? 'text-lg' : 'text-xl'} mr-1`}
              >
                {localizedLesson.arabicTitle}
              </span>
            </h2>
            {!compact && (
              <p className="text-xs mt-0.5" style={{ color: 'var(--p-muted)' }}>
                {localizedLesson.subtitle}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <a
              href={`/api/lessons/${encodeURIComponent(lesson.id)}/notes`}
              download
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition"
              style={{
                backgroundColor: 'var(--p-surface-alt)',
                borderColor: 'var(--p-border)',
                color: 'var(--p-text)',
              }}
            >
              <FileDown
                className="w-4 h-4"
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
          </div>
        </div>

        {/* Real HTML5 Video Player */}
        <div
          className="rounded-2xl border overflow-hidden"
          style={{
            backgroundColor: '#090d16',
            borderColor: 'var(--p-border)',
          }}
        >
          <video
            key={lesson.id}
            ref={videoRef}
            src={lesson.videoUrl}
            controls
            playsInline
            preload="metadata"
            onLoadedMetadata={handleVideoLoadedMetadata}
            onPause={handleVideoPause}
            onEnded={handleVideoEnded}
            className="w-full aspect-video bg-black"
          />
          <div
            className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 border-t"
            style={{
              backgroundColor: 'var(--p-surface-alt)',
              borderColor: 'var(--p-border)',
            }}
          >
            <div className="text-xs" style={{ color: 'var(--p-muted)' }}>
              {t.student.videoDurationPrefix} {lesson.durationLabel}
              {lesson.lastVideoSecond > 0
                ? ` · ${t.student.videoResumePrefix} ${lesson.lastVideoSecond}s`
                : ''}
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-xs" style={{ color: 'var(--p-muted)' }}>
                {t.student.speedLabel}
              </span>
              {[0.75, 1, 1.25, 1.5].map((rate) => {
                const active = speed === rate;
                return (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => setSpeed(rate)}
                    className="px-2 py-1 rounded-lg border text-xs font-medium cursor-pointer transition"
                    style={{
                      backgroundColor: active
                        ? 'var(--p-primary-soft)'
                        : 'var(--p-surface)',
                      borderColor: active
                        ? 'var(--p-primary)'
                        : 'var(--p-border)',
                      color: active ? 'var(--p-primary-text)' : 'var(--p-muted)',
                    }}
                  >
                    {rate}x
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Arabic Interactive Dialogue */}
      {localizedLesson.category === 'arabic' && localizedLesson.dialogues ? (
        <div
          className={`rounded-2xl border ${compact ? 'p-4 space-y-3' : 'p-5 space-y-4'} theme-transition`}
          style={{
            backgroundColor: 'var(--p-surface)',
            borderColor: 'var(--p-border)',
          }}
        >
          <div
            className={`flex flex-wrap items-center justify-between gap-2 ${compact ? 'pb-2' : 'pb-3'} border-b`}
            style={{ borderColor: 'var(--p-border)' }}
          >
            <div>
              <h3 className={compact ? 'text-xs font-semibold' : 'text-sm font-semibold'}>
                {t.student.dialogueTitle}
              </h3>
              {!compact && (
                <p className="text-xs" style={{ color: 'var(--p-muted)' }}>
                  {t.student.dialogueSub}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowHareke((prev) => !prev)}
              aria-pressed={showHareke}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all"
              style={{
                backgroundColor: showHareke
                  ? 'var(--p-primary-soft)'
                  : 'var(--p-surface-alt)',
                borderColor: showHareke
                  ? 'var(--p-primary)'
                  : 'var(--p-border)',
                color: showHareke ? 'var(--p-primary-text)' : 'var(--p-muted)',
              }}
            >
              <span
                className="w-2 h-2 rounded-full"
                style={{
                  backgroundColor: showHareke
                    ? 'var(--p-primary)'
                    : 'var(--p-muted)',
                }}
              />
              <span>{showHareke ? t.student.harekeOn : t.student.harekeOff}</span>
            </button>
          </div>

          <div className={compact ? 'space-y-2.5' : 'space-y-3'}>
            {localizedLesson.dialogues.map((row, idx) => {
              const arabicDisplay = showHareke ? row.ar : stripHareke(row.ar);
              const isAudioActive = activeAudioIdx === idx;
              return (
                <div
                  key={`${lesson.id}-${idx}`}
                  className={`rounded-xl border ${compact ? 'p-3' : 'p-3.5'} flex items-center justify-between gap-3 theme-transition`}
                  style={{
                    backgroundColor: 'var(--p-surface-alt)',
                    borderColor: 'var(--p-border)',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => handlePlaySentence(idx, row.ar)}
                    aria-label={row.speaker}
                    className={`${compact ? 'w-10 h-10' : 'w-9 h-9'} rounded-full border flex items-center justify-center shrink-0 cursor-pointer transition-all`}
                    style={{
                      backgroundColor: isAudioActive
                        ? 'var(--p-primary)'
                        : 'var(--p-surface)',
                      borderColor: isAudioActive
                        ? 'var(--p-primary)'
                        : 'var(--p-border)',
                      color: isAudioActive ? '#FFFFFF' : 'var(--p-primary)',
                    }}
                  >
                    <Volume2
                      className={`w-4 h-4 ${isAudioActive ? 'playing-dot' : ''}`}
                    />
                  </button>

                  <div className="flex-1 min-w-0 text-right">
                    <div
                      className={`arabic-text ${compact ? 'text-lg' : 'text-xl'} font-medium`}
                      style={{ color: 'var(--p-text)' }}
                    >
                      {arabicDisplay}
                    </div>
                    <div
                      className="text-xs mt-1"
                      style={{ color: 'var(--p-muted)' }}
                    >
                      <span
                        className="font-semibold"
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
        </div>
      ) : (
        <div
          className={`rounded-2xl border ${compact ? 'p-4 space-y-2' : 'p-5 space-y-3'} theme-transition`}
          style={{
            backgroundColor: 'var(--p-surface)',
            borderColor: 'var(--p-border)',
          }}
        >
          <h3 className={compact ? 'text-xs font-semibold' : 'text-sm font-semibold'}>
            {t.student.summaryTitle}
          </h3>
          <p
            className={`${compact ? 'text-xs' : 'text-sm'} leading-relaxed`}
            style={{ color: 'var(--p-muted)' }}
          >
            {localizedLesson.summary}
          </p>
        </div>
      )}

      {/* Mini Quiz */}
      <div
        className={`rounded-2xl border ${compact ? 'p-4 space-y-3' : 'p-5 space-y-4'} theme-transition`}
        style={{
          backgroundColor: 'var(--p-surface)',
          borderColor: 'var(--p-border)',
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className={compact ? 'text-xs font-semibold' : 'text-sm font-semibold'}>
            {t.student.quizTitle}
          </h3>
          <span
            className="text-xs font-medium px-2 py-0.5 rounded-full"
            style={{
              backgroundColor: lesson.quizPassed
                ? 'var(--p-success-bg)'
                : 'var(--p-secondary-soft)',
              color: lesson.quizPassed
                ? 'var(--p-success-text)'
                : 'var(--p-secondary)',
            }}
          >
            {lesson.quizPassed ? t.student.quizPassed : t.student.quizAutoCheck}
          </span>
        </div>

        <p className={compact ? 'text-xs font-medium' : 'text-sm font-medium'}>
          {localizedLesson.quiz.q}
        </p>

        <div
          className={
            compact ? 'space-y-2' : 'grid grid-cols-1 sm:grid-cols-3 gap-2.5'
          }
        >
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
                className={`${compact ? 'w-full min-h-[42px]' : ''} px-3 py-2.5 rounded-xl border text-xs font-medium text-start cursor-pointer transition-all`}
                style={{ backgroundColor: bg, borderColor: border, color }}
              >
                {opt}
              </button>
            );
          })}
        </div>

        {quizFeedback && (
          <div
            role="status"
            className="text-xs font-medium px-3 py-2 rounded-xl border"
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
            {quizFeedback.message}
          </div>
        )}
      </div>

      {/* Homework Submission */}
      <div
        className={`rounded-2xl border ${compact ? 'p-4 space-y-3' : 'p-5 space-y-4'} theme-transition`}
        style={{
          backgroundColor: 'var(--p-surface)',
          borderColor: 'var(--p-border)',
        }}
      >
        <h3 className={compact ? 'text-xs font-semibold' : 'text-sm font-semibold'}>
          {t.student.homeworkTitle}
        </h3>

        <form onSubmit={handleSubmitHomework} className="space-y-2.5">
          <textarea
            rows={2}
            value={hwText}
            onChange={(e) => setHwText(e.target.value)}
            placeholder={t.student.homeworkPlaceholder}
            aria-label={t.student.homeworkTitle}
            className="w-full rounded-xl border px-3 py-2 text-xs focus:outline-none"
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
            className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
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
            className="pt-3 border-t space-y-2"
            style={{ borderColor: 'var(--p-border)' }}
          >
            <div className="text-xs font-semibold" style={{ color: 'var(--p-muted)' }}>
              {t.student.homeworkHistory}
            </div>
            {lessonHomeworks.map((hw) => (
              <div
                key={hw.id}
                className="rounded-xl border p-3 text-xs space-y-1"
                style={{
                  backgroundColor: 'var(--p-surface-alt)',
                  borderColor: 'var(--p-border)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium">{hw.submissionText}</span>
                  <span
                    className="shrink-0 px-2 py-0.5 rounded-full font-semibold"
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
                  <p style={{ color: 'var(--p-secondary)' }}>
                    {t.student.teacherNotePrefix} {hw.feedback}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
