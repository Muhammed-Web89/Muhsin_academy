'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  FileDown,
  KeyRound,
  Loader2,
  LogOut,
  PlusCircle,
  ShieldCheck,
  Trash2,
  Users,
  Video,
} from 'lucide-react';
import { LanguageSwitcher } from '@/components/academy/LanguageSwitcher';
import { ThemeToggle } from '@/components/academy/ThemeToggle';
import { PortalLoginCard } from '@/components/auth/PortalLoginCard';
import { useI18n } from '@/components/providers/LanguageProvider';
import {
  AttendanceRecord,
  HomeworkRecord,
  LessonRecord,
  LiveSessionRecord,
  SafeUser,
  StudentVisibility,
} from '@/lib/academy-types';
import { getLessonLocalized } from '@/lib/i18n';

interface TeacherDashboardPayload {
  user: SafeUser;
  students: SafeUser[];
  lessons: LessonRecord[];
  liveSessions: LiveSessionRecord[];
  homeworks: HomeworkRecord[];
  attendance: AttendanceRecord[];
  serverConfigured: boolean;
}

export function TeacherPortal() {
  const { locale, t } = useI18n();
  const [loading, setLoading] = useState(true);
  const [authUser, setAuthUser] = useState<SafeUser | null>(null);
  const [data, setData] = useState<TeacherDashboardPayload | null>(null);

  const [sessionTitle, setSessionTitle] = useState('');
  const [scheduledAt, setScheduledAt] = useState('20:00');
  const [roomCode, setRoomCode] = useState('');
  const [studentVisibility, setStudentVisibility] =
    useState<StudentVisibility>('teacher_only');
  const [autoCreateRoom, setAutoCreateRoom] = useState(false);
  const [creatingSession, setCreatingSession] = useState(false);

  const [selectedSessionId, setSelectedSessionId] = useState<string>('');
  const [attachCodeMap, setAttachCodeMap] = useState<Record<string, string>>(
    {}
  );
  const [gradeInputs, setGradeInputs] = useState<
    Record<string, { grade: string; feedback: string }>
  >({});

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMessage(null), 3200);
  }, []);

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      const meRes = await fetch('/api/auth/me', { cache: 'no-store' });
      const meData = (await meRes.json()) as { user: SafeUser | null };
      setAuthUser(meData.user);

      if (
        meData.user &&
        (meData.user.role === 'teacher' || meData.user.role === 'admin')
      ) {
        const res = await fetch('/api/teacher/dashboard', {
          cache: 'no-store',
        });
        if (res.ok) {
          const payload = (await res.json()) as TeacherDashboardPayload;
          setData(payload);
          setSelectedSessionId(
            (prev) => prev || payload.liveSessions[0]?.id || ''
          );
        }
      } else {
        setData(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, [loadDashboard]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setAuthUser(null);
    setData(null);
  };

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionTitle.trim()) return;

    try {
      setCreatingSession(true);
      const res = await fetch('/api/teacher/live-sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: sessionTitle.trim(),
          scheduledAt: scheduledAt.trim() || '20:00',
          status: 'live',
          autoCreateRoom: autoCreateRoom && !roomCode.trim(),
          roomCode: roomCode.trim() || undefined,
          studentVisibility,
        }),
      });
      const payload = (await res.json()) as { error?: string };
      if (!res.ok) {
        showToast(payload.error || 'Error');
        return;
      }
      setSessionTitle('');
      setRoomCode('');
      await loadDashboard();
    } finally {
      setCreatingSession(false);
    }
  };

  const handleUpdateSessionStatus = async (
    id: string,
    status: 'scheduled' | 'live' | 'ended'
  ) => {
    const res = await fetch(`/api/teacher/live-sessions/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (res.ok) await loadDashboard();
  };

  const handleUpdateSessionVisibility = async (
    id: string,
    visibility: StudentVisibility
  ) => {
    const res = await fetch(`/api/teacher/live-sessions/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentVisibility: visibility }),
    });
    if (res.ok) await loadDashboard();
  };

  const handleAttachRoom = async (
    id: string,
    options: { autoCreateRoom?: boolean; code?: string }
  ) => {
    const res = await fetch(`/api/teacher/live-sessions/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        autoCreateRoom: options.autoCreateRoom,
        roomId: options.code,
        roomMode: options.code ? 'code' : 'token',
      }),
    });
    const payload = (await res.json()) as { error?: string };
    if (!res.ok) {
      showToast(payload.error || 'Error');
      return;
    }
    setAttachCodeMap((prev) => ({ ...prev, [id]: '' }));
    await loadDashboard();
  };

  const handleDeleteSession = async (id: string) => {
    const res = await fetch(`/api/teacher/live-sessions/${id}`, {
      method: 'DELETE',
    });
    if (res.ok) await loadDashboard();
  };

  const handleMarkAttendance = async (
    studentId: string,
    status: 'present' | 'absent' | 'excused'
  ) => {
    if (!selectedSessionId) return;
    const res = await fetch('/api/teacher/attendance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId: selectedSessionId,
        studentId,
        status,
      }),
    });
    if (res.ok) await loadDashboard();
  };

  const handleGradeHomework = async (hwId: string) => {
    const entry = gradeInputs[hwId];
    const parsedGrade = entry?.grade ? Number(entry.grade) : 100;
    const res = await fetch(`/api/teacher/homeworks/${hwId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        grade: Number.isFinite(parsedGrade) ? parsedGrade : 100,
        feedback: entry?.feedback?.trim() || undefined,
      }),
    });
    if (res.ok) await loadDashboard();
  };

  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center gap-2 text-sm"
        style={{ backgroundColor: 'var(--p-bg)', color: 'var(--p-muted)' }}
      >
        <Loader2 className="w-4 h-4 animate-spin" />
        <span>{t.common.loading}</span>
      </div>
    );
  }

  if (authUser && authUser.role === 'student') {
    return (
      <div
        className="min-h-screen flex items-center justify-center p-4"
        style={{ backgroundColor: 'var(--p-bg)', color: 'var(--p-text)' }}
      >
        <div
          className="max-w-md w-full rounded-3xl border p-7 text-center space-y-4 shadow-xl"
          style={{
            backgroundColor: 'var(--p-surface)',
            borderColor: 'var(--p-border)',
          }}
        >
          <h1 className="text-lg font-bold">{t.auth.unauthorizedTitle}</h1>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--p-muted)' }}>
            {t.auth.unauthorizedTeacher} ({authUser.email})
          </p>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-white cursor-pointer"
            style={{ backgroundColor: 'var(--p-primary)' }}
          >
            <LogOut className="w-4 h-4" />
            <span>{t.auth.switchAccountBtn}</span>
          </button>
        </div>
      </div>
    );
  }

  if (!authUser || !data) {
    return (
      <PortalLoginCard
        portal="teacher"
        onSuccess={() => void loadDashboard()}
      />
    );
  }

  const pendingHomeworks = data.homeworks.filter((h) => h.status === 'pending');

  return (
    <div
      className="min-h-screen flex flex-col theme-transition"
      style={{ backgroundColor: 'var(--p-bg)', color: 'var(--p-text)' }}
    >
      <header
        className="sticky top-0 z-30 border-b theme-transition"
        style={{
          backgroundColor: 'var(--p-surface)',
          borderColor: 'var(--p-border)',
        }}
      >
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--p-primary-soft)',
                color: 'var(--p-primary)',
              }}
            >
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-semibold text-sm sm:text-base">
                  {t.teacher.title}
                </span>
                <span
                  className="text-xs font-semibold px-2 py-0.5 rounded-full"
                  style={{
                    backgroundColor: data.serverConfigured
                      ? 'var(--p-secondary-soft)'
                      : 'var(--p-accent-soft)',
                    color: data.serverConfigured
                      ? 'var(--p-secondary)'
                      : 'var(--p-accent)',
                  }}
                >
                  {data.serverConfigured
                    ? t.teacher.hmsConnected
                    : t.teacher.hmsCodeMode}
                </span>
              </div>
              <p className="text-xs" style={{ color: 'var(--p-muted)' }}>
                {data.user.name} · {data.user.level}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <LanguageSwitcher compact />
            <ThemeToggle compact />
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: 'var(--p-surface-alt)',
                borderColor: 'var(--p-border)',
                color: 'var(--p-text)',
              }}
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t.common.logout}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 space-y-6">
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div
            className="rounded-2xl border p-4"
            style={{
              backgroundColor: 'var(--p-surface)',
              borderColor: 'var(--p-border)',
            }}
          >
            <div className="text-xs" style={{ color: 'var(--p-muted)' }}>
              {t.teacher.kpiStudents}
            </div>
            <div
              className="text-2xl font-bold mt-1"
              style={{ color: 'var(--p-primary)' }}
            >
              {data.students.length}
            </div>
          </div>

          <div
            className="rounded-2xl border p-4"
            style={{
              backgroundColor: 'var(--p-surface)',
              borderColor: 'var(--p-border)',
            }}
          >
            <div className="text-xs" style={{ color: 'var(--p-muted)' }}>
              {t.teacher.kpiSessions}
            </div>
            <div
              className="text-2xl font-bold mt-1"
              style={{ color: 'var(--p-accent)' }}
            >
              {data.liveSessions.length}
            </div>
          </div>

          <div
            className="rounded-2xl border p-4"
            style={{
              backgroundColor: 'var(--p-surface)',
              borderColor: 'var(--p-border)',
            }}
          >
            <div className="text-xs" style={{ color: 'var(--p-muted)' }}>
              {t.teacher.kpiPendingHw}
            </div>
            <div
              className="text-2xl font-bold mt-1"
              style={{ color: 'var(--p-secondary)' }}
            >
              {pendingHomeworks.length}
            </div>
          </div>

          <div
            className="rounded-2xl border p-4"
            style={{
              backgroundColor: 'var(--p-surface)',
              borderColor: 'var(--p-border)',
            }}
          >
            <div className="text-xs" style={{ color: 'var(--p-muted)' }}>
              {t.teacher.kpiLessons}
            </div>
            <div className="text-2xl font-bold mt-1">{data.lessons.length}</div>
          </div>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div
            className="lg:col-span-5 rounded-2xl border p-5 space-y-4"
            style={{
              backgroundColor: 'var(--p-surface)',
              borderColor: 'var(--p-border)',
            }}
          >
            <div className="flex items-center gap-2">
              <PlusCircle
                className="w-5 h-5"
                style={{ color: 'var(--p-primary)' }}
              />
              <h2 className="text-base font-semibold">
                {t.teacher.createSessionTitle}
              </h2>
            </div>

            {!data.serverConfigured && (
              <div
                className="rounded-xl border p-3 text-xs space-y-1"
                style={{
                  backgroundColor: 'var(--p-accent-soft)',
                  borderColor: 'var(--p-accent)',
                }}
              >
                <div
                  className="flex items-center gap-1.5 font-semibold"
                  style={{ color: 'var(--p-accent)' }}
                >
                  <KeyRound className="w-4 h-4" />
                  <span>{t.teacher.hmsKeysEmptyTitle}</span>
                </div>
                <p style={{ color: 'var(--p-muted)' }}>
                  {t.teacher.hmsKeysEmptyDesc}
                </p>
              </div>
            )}

            <form onSubmit={handleCreateSession} className="space-y-3">
              <div>
                <label
                  htmlFor="sess-title"
                  className="block text-xs font-medium mb-1"
                  style={{ color: 'var(--p-muted)' }}
                >
                  {t.teacher.sessionTitleLabel}
                </label>
                <input
                  id="sess-title"
                  type="text"
                  required
                  value={sessionTitle}
                  onChange={(e) => setSessionTitle(e.target.value)}
                  placeholder={t.teacher.sessionTitlePlaceholder}
                  className="w-full rounded-xl border px-3 py-2 text-xs focus:outline-none"
                  style={{
                    backgroundColor: 'var(--p-surface-alt)',
                    borderColor: 'var(--p-border)',
                    color: 'var(--p-text)',
                  }}
                />
              </div>

              <div>
                <label
                  htmlFor="sess-time"
                  className="block text-xs font-medium mb-1"
                  style={{ color: 'var(--p-muted)' }}
                >
                  {t.teacher.sessionTimeLabel}
                </label>
                <input
                  id="sess-time"
                  type="text"
                  value={scheduledAt}
                  onChange={(e) => setScheduledAt(e.target.value)}
                  className="w-full rounded-xl border px-3 py-2 text-xs focus:outline-none"
                  style={{
                    backgroundColor: 'var(--p-surface-alt)',
                    borderColor: 'var(--p-border)',
                    color: 'var(--p-text)',
                  }}
                />
              </div>

              {/* Student Camera Visibility Option (Per-Session Privacy Setting) */}
              <fieldset className="space-y-2">
                <legend
                  className="block text-xs font-medium"
                  style={{ color: 'var(--p-muted)' }}
                >
                  {t.teacher.visibilityLabel}
                </legend>
                <div
                  role="radiogroup"
                  aria-label={t.teacher.visibilityLabel}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-2"
                >
                  <button
                    type="button"
                    role="radio"
                    aria-checked={studentVisibility === 'teacher_only'}
                    onClick={() => setStudentVisibility('teacher_only')}
                    className="rounded-xl border p-2.5 text-start transition cursor-pointer space-y-1"
                    style={{
                      backgroundColor:
                        studentVisibility === 'teacher_only'
                          ? 'var(--p-secondary-soft)'
                          : 'var(--p-surface-alt)',
                      borderColor:
                        studentVisibility === 'teacher_only'
                          ? 'var(--p-secondary)'
                          : 'var(--p-border)',
                    }}
                  >
                    <div
                      className="flex items-center gap-1.5 text-xs font-bold"
                      style={{
                        color:
                          studentVisibility === 'teacher_only'
                            ? 'var(--p-secondary)'
                            : 'var(--p-text)',
                      }}
                    >
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                      <span>{t.teacher.visibilityTeacherOnly}</span>
                    </div>
                    <p
                      className="text-[11px] leading-snug"
                      style={{ color: 'var(--p-muted)' }}
                    >
                      {t.teacher.visibilityTeacherOnlyDesc}
                    </p>
                  </button>

                  <button
                    type="button"
                    role="radio"
                    aria-checked={studentVisibility === 'all'}
                    onClick={() => setStudentVisibility('all')}
                    className="rounded-xl border p-2.5 text-start transition cursor-pointer space-y-1"
                    style={{
                      backgroundColor:
                        studentVisibility === 'all'
                          ? 'var(--p-primary-soft)'
                          : 'var(--p-surface-alt)',
                      borderColor:
                        studentVisibility === 'all'
                          ? 'var(--p-primary)'
                          : 'var(--p-border)',
                    }}
                  >
                    <div
                      className="flex items-center gap-1.5 text-xs font-bold"
                      style={{
                        color:
                          studentVisibility === 'all'
                            ? 'var(--p-primary-text)'
                            : 'var(--p-text)',
                      }}
                    >
                      <Users className="w-3.5 h-3.5 shrink-0" />
                      <span>{t.teacher.visibilityAll}</span>
                    </div>
                    <p
                      className="text-[11px] leading-snug"
                      style={{ color: 'var(--p-muted)' }}
                    >
                      {t.teacher.visibilityAllDesc}
                    </p>
                  </button>
                </div>
              </fieldset>

              <div>
                <label
                  htmlFor="sess-code"
                  className="block text-xs font-medium mb-1"
                  style={{ color: 'var(--p-muted)' }}
                >
                  {t.teacher.sessionCodeLabel}{' '}
                  <span className="font-normal">{t.teacher.optionalLabel}</span>
                </label>
                <input
                  id="sess-code"
                  type="text"
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value)}
                  placeholder="qwe-rtyu-iop"
                  className="w-full rounded-xl border px-3 py-2 text-xs focus:outline-none"
                  style={{
                    backgroundColor: 'var(--p-surface-alt)',
                    borderColor: 'var(--p-border)',
                    color: 'var(--p-text)',
                  }}
                />
              </div>

              {data.serverConfigured && !roomCode.trim() && (
                <label className="flex items-center gap-2 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoCreateRoom}
                    onChange={(e) => setAutoCreateRoom(e.target.checked)}
                  />
                  <span>{t.teacher.autoCreateRoomLabel}</span>
                </label>
              )}

              <button
                type="submit"
                disabled={creatingSession}
                className="w-full py-2.5 rounded-xl text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
                style={{ backgroundColor: 'var(--p-primary)' }}
              >
                {creatingSession
                  ? t.teacher.creatingBtn
                  : t.teacher.createSessionBtn}
              </button>
            </form>
          </div>

          <div
            className="lg:col-span-7 rounded-2xl border p-5 space-y-3"
            style={{
              backgroundColor: 'var(--p-surface)',
              borderColor: 'var(--p-border)',
            }}
          >
            <h2 className="text-base font-semibold">
              {t.teacher.scheduleTitle}
            </h2>

            <div className="space-y-3">
              {data.liveSessions.map((sess) => {
                const enterUrl = sess.roomId
                  ? `/room/${encodeURIComponent(sess.roomId)}?${
                      sess.roomMode === 'code' ? 'mode=code&' : ''
                    }title=${encodeURIComponent(sess.title)}`
                  : null;

                return (
                  <div
                    key={sess.id}
                    className="rounded-xl border p-4 space-y-3"
                    style={{
                      backgroundColor: 'var(--p-surface-alt)',
                      borderColor: 'var(--p-border)',
                    }}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold">
                            {sess.title}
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
                        <div className="text-xs mt-0.5" style={{ color: 'var(--p-muted)' }}>
                          {sess.scheduledAt} ·{' '}
                          {sess.roomId
                            ? `${sess.roomId} (${sess.roomMode})`
                            : t.teacher.noRoomAttached}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <select
                          aria-label={t.teacher.visibilityLabel}
                          value={
                            sess.studentVisibility === 'teacher_only'
                              ? 'teacher_only'
                              : 'all'
                          }
                          onChange={(e) =>
                            void handleUpdateSessionVisibility(
                              sess.id,
                              e.target.value as StudentVisibility
                            )
                          }
                          className="rounded-lg border px-2 py-1 text-xs font-medium"
                          style={{
                            backgroundColor: 'var(--p-surface)',
                            borderColor: 'var(--p-border)',
                            color: 'var(--p-text)',
                          }}
                        >
                          <option value="teacher_only">
                            {t.teacher.visibilityBadgeTeacherOnly}
                          </option>
                          <option value="all">
                            {t.teacher.visibilityBadgeAll}
                          </option>
                        </select>

                        <select
                          aria-label={t.teacher.scheduleTitle}
                          value={sess.status}
                          onChange={(e) =>
                            void handleUpdateSessionStatus(
                              sess.id,
                              e.target.value as 'scheduled' | 'live' | 'ended'
                            )
                          }
                          className="rounded-lg border px-2 py-1 text-xs font-medium"
                          style={{
                            backgroundColor: 'var(--p-surface)',
                            borderColor: 'var(--p-border)',
                            color: 'var(--p-text)',
                          }}
                        >
                          <option value="scheduled">
                            {t.teacher.statusScheduled}
                          </option>
                          <option value="live">{t.teacher.statusLive}</option>
                          <option value="ended">{t.teacher.statusEnded}</option>
                        </select>

                        <button
                          type="button"
                          onClick={() => void handleDeleteSession(sess.id)}
                          aria-label={t.common.delete}
                          className="p-1.5 rounded-lg border cursor-pointer"
                          style={{
                            backgroundColor: 'var(--p-surface)',
                            borderColor: 'var(--p-border)',
                            color: 'var(--p-danger-text)',
                          }}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {enterUrl && (
                        <Link
                          href={enterUrl}
                          className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white"
                          style={{ backgroundColor: 'var(--p-primary)' }}
                        >
                          <Video className="w-3.5 h-3.5" />
                          <span>{t.teacher.enterRoomBtn}</span>
                        </Link>
                      )}

                      {data.serverConfigured && !sess.roomId && (
                        <button
                          type="button"
                          onClick={() =>
                            void handleAttachRoom(sess.id, {
                              autoCreateRoom: true,
                            })
                          }
                          className="rounded-xl px-3 py-2 text-xs font-semibold text-white cursor-pointer"
                          style={{ backgroundColor: 'var(--p-secondary)' }}
                        >
                          {t.teacher.openHmsRoomBtn}
                        </button>
                      )}

                      <div className="flex items-center gap-1.5 flex-1 min-w-[200px]">
                        <input
                          type="text"
                          value={attachCodeMap[sess.id] ?? ''}
                          onChange={(e) =>
                            setAttachCodeMap((prev) => ({
                              ...prev,
                              [sess.id]: e.target.value,
                            }))
                          }
                          placeholder={t.teacher.attachCodePlaceholder}
                          className="flex-1 min-w-0 rounded-xl border px-2.5 py-1.5 text-xs"
                          style={{
                            backgroundColor: 'var(--p-surface)',
                            borderColor: 'var(--p-border)',
                            color: 'var(--p-text)',
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const code = attachCodeMap[sess.id]?.trim();
                            if (code) void handleAttachRoom(sess.id, { code });
                          }}
                          className="rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer"
                          style={{
                            backgroundColor: 'var(--p-surface)',
                            borderColor: 'var(--p-border)',
                          }}
                        >
                          {t.teacher.attachBtn}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
          <div
            className="rounded-2xl border p-5 space-y-4"
            style={{
              backgroundColor: 'var(--p-surface)',
              borderColor: 'var(--p-border)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold">
                {t.teacher.attendanceTitle}
              </h2>
              <select
                aria-label={t.teacher.attendanceTitle}
                value={selectedSessionId}
                onChange={(e) => setSelectedSessionId(e.target.value)}
                className="rounded-xl border px-2.5 py-1.5 text-xs"
                style={{
                  backgroundColor: 'var(--p-surface-alt)',
                  borderColor: 'var(--p-border)',
                  color: 'var(--p-text)',
                }}
              >
                {data.liveSessions.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2.5">
              {data.students.map((stu) => {
                const record = data.attendance.find(
                  (a) =>
                    a.sessionId === selectedSessionId && a.studentId === stu.id
                );

                return (
                  <div
                    key={stu.id}
                    className="rounded-xl border p-3 flex flex-wrap items-center justify-between gap-2"
                    style={{
                      backgroundColor: 'var(--p-surface-alt)',
                      borderColor: 'var(--p-border)',
                    }}
                  >
                    <div>
                      <div className="text-xs font-semibold">{stu.name}</div>
                      <div className="text-[11px]" style={{ color: 'var(--p-muted)' }}>
                        {stu.level} ·{' '}
                        {stu.paymentStatus === 'paid'
                          ? t.common.statusPaid
                          : t.common.statusUnpaid}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {(
                        [
                          { id: 'present', label: t.teacher.attPresent },
                          { id: 'absent', label: t.teacher.attAbsent },
                          { id: 'excused', label: t.teacher.attExcused },
                        ] as const
                      ).map((opt) => {
                        const active = record?.status === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              void handleMarkAttendance(stu.id, opt.id)
                            }
                            className="px-2.5 py-1 rounded-lg border text-xs font-semibold cursor-pointer transition"
                            style={{
                              backgroundColor: active
                                ? opt.id === 'present'
                                  ? 'var(--p-success-bg)'
                                  : opt.id === 'absent'
                                    ? 'var(--p-danger-bg)'
                                    : 'var(--p-accent-soft)'
                                : 'var(--p-surface)',
                              borderColor: active
                                ? opt.id === 'present'
                                  ? 'var(--p-success-border)'
                                  : opt.id === 'absent'
                                    ? 'var(--p-danger-border)'
                                    : 'var(--p-accent)'
                                : 'var(--p-border)',
                              color: active
                                ? opt.id === 'present'
                                  ? 'var(--p-success-text)'
                                  : opt.id === 'absent'
                                    ? 'var(--p-danger-text)'
                                    : 'var(--p-accent)'
                                : 'var(--p-muted)',
                            }}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div
            className="rounded-2xl border p-5 space-y-4"
            style={{
              backgroundColor: 'var(--p-surface)',
              borderColor: 'var(--p-border)',
            }}
          >
            <h2 className="text-base font-semibold">
              {t.teacher.gradingTitle}
            </h2>
            <div className="space-y-3">
              {data.homeworks.map((hw) => {
                const input = gradeInputs[hw.id] ?? {
                  grade: hw.grade !== null ? String(hw.grade) : '100',
                  feedback: hw.feedback ?? '',
                };

                return (
                  <div
                    key={hw.id}
                    className="rounded-xl border p-3.5 space-y-2.5"
                    style={{
                      backgroundColor: 'var(--p-surface-alt)',
                      borderColor: 'var(--p-border)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-xs font-semibold">
                        {hw.studentName} · {hw.lessonTitle}
                      </div>
                      <span
                        className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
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
                          ? `${hw.grade}/100`
                          : t.teacher.gradePending}
                      </span>
                    </div>

                    <p className="text-xs leading-relaxed" style={{ color: 'var(--p-muted)' }}>
                      &ldquo;{hw.submissionText}&rdquo;
                    </p>

                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={input.grade}
                        onChange={(e) =>
                          setGradeInputs((prev) => ({
                            ...prev,
                            [hw.id]: { ...input, grade: e.target.value },
                          }))
                        }
                        aria-label="Grade"
                        className="w-20 rounded-lg border px-2 py-1.5 text-xs"
                        style={{
                          backgroundColor: 'var(--p-surface)',
                          borderColor: 'var(--p-border)',
                          color: 'var(--p-text)',
                        }}
                      />
                      <input
                        type="text"
                        value={input.feedback}
                        onChange={(e) =>
                          setGradeInputs((prev) => ({
                            ...prev,
                            [hw.id]: { ...input, feedback: e.target.value },
                          }))
                        }
                        placeholder={t.teacher.feedbackPlaceholder}
                        className="flex-1 min-w-[140px] rounded-lg border px-2.5 py-1.5 text-xs"
                        style={{
                          backgroundColor: 'var(--p-surface)',
                          borderColor: 'var(--p-border)',
                          color: 'var(--p-text)',
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => void handleGradeHomework(hw.id)}
                        className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                        style={{ backgroundColor: 'var(--p-secondary)' }}
                      >
                        {t.teacher.gradeSaveBtn}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section
          className="rounded-2xl border p-5 space-y-3"
          style={{
            backgroundColor: 'var(--p-surface)',
            borderColor: 'var(--p-border)',
          }}
        >
          <h2 className="text-base font-semibold">
            {t.teacher.recordedOverviewTitle}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {data.lessons.map((lesson) => {
              const localized = getLessonLocalized(lesson, locale);
              return (
                <div
                  key={lesson.id}
                  className="rounded-xl border p-3.5 flex items-center justify-between gap-2"
                  style={{
                    backgroundColor: 'var(--p-surface-alt)',
                    borderColor: 'var(--p-border)',
                  }}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">
                      {localized.title}
                    </div>
                    <div className="text-[11px]" style={{ color: 'var(--p-muted)' }}>
                      {localized.badge} · {localized.durationLabel}
                    </div>
                  </div>
                  <a
                    href={`/api/lessons/${encodeURIComponent(lesson.id)}/notes`}
                    download
                    className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium shrink-0"
                    style={{
                      backgroundColor: 'var(--p-surface)',
                      borderColor: 'var(--p-border)',
                    }}
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    <span>{t.teacher.pdfBtn}</span>
                  </a>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl border shadow-lg text-xs font-medium flex items-center gap-2"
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
