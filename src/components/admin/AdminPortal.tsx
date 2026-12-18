'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  FileDown,
  Loader2,
  LogOut,
  PlusCircle,
  ShieldCheck,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { LanguageSwitcher } from '@/components/academy/LanguageSwitcher';
import { ThemeToggle } from '@/components/academy/ThemeToggle';
import { PortalLoginCard } from '@/components/auth/PortalLoginCard';
import { useI18n } from '@/components/providers/LanguageProvider';
import {
  LessonRecord,
  PaymentRequestRecord,
  PaymentStatus,
  PlanId,
  SafeUser,
} from '@/lib/academy-types';
import { getLessonLocalized } from '@/lib/i18n';

interface AdminDashboardPayload {
  user: SafeUser;
  stats: {
    totalStudents: number;
    paidStudents: number;
    unpaidStudents: number;
    activeTeachers: number;
    totalLessons: number;
    pendingPaymentRequests: number;
  };
  users: SafeUser[];
  lessons: LessonRecord[];
  paymentRequests: PaymentRequestRecord[];
}

export function AdminPortal() {
  const { locale, t } = useI18n();
  const [loading, setLoading] = useState(true);
  const [authUser, setAuthUser] = useState<SafeUser | null>(null);
  const [data, setData] = useState<AdminDashboardPayload | null>(null);

  const [newUserRole, setNewUserRole] = useState<'student' | 'teacher'>(
    'student'
  );
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPass, setNewUserPass] = useState('');
  const [newUserLevel, setNewUserLevel] = useState('Seviye 1 · Kitap 1A');
  const [newUserPaid, setNewUserPaid] = useState(false);
  const [newUserPlan, setNewUserPlan] = useState<PlanId>('full');

  const [lessonCat, setLessonCat] = useState<'arabic' | 'islamic'>('arabic');
  const [lessonBadge, setLessonBadge] = useState('Arapça · Kitap 1A');
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonArabic, setLessonArabic] = useState('');
  const [lessonVideoUrl, setLessonVideoUrl] = useState('');
  const [lessonNotes, setLessonNotes] = useState('');
  const [quizQ, setQuizQ] = useState('');
  const [quizOpt1, setQuizOpt1] = useState('');
  const [quizOpt2, setQuizOpt2] = useState('');
  const [quizOpt3, setQuizOpt3] = useState('');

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

      if (meData.user && meData.user.role === 'admin') {
        const res = await fetch('/api/admin/dashboard', { cache: 'no-store' });
        if (res.ok) {
          const payload = (await res.json()) as AdminDashboardPayload;
          setData(payload);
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

  const handleUpdateBilling = async (
    userId: string,
    paymentStatus: PaymentStatus,
    planId?: PlanId
  ) => {
    const res = await fetch(`/api/admin/users/${userId}/billing`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paymentStatus, planId }),
    });
    if (res.ok) await loadDashboard();
  };

  const handleReviewPaymentRequest = async (
    id: string,
    action: 'approve' | 'reject'
  ) => {
    const res = await fetch(`/api/admin/payment-requests/${id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    });
    if (res.ok) await loadDashboard();
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: newUserName.trim(),
        email: newUserEmail.trim(),
        password: newUserPass,
        role: newUserRole,
        level: newUserLevel.trim(),
        paymentStatus: newUserPaid ? 'paid' : 'unpaid',
        planId: newUserPaid ? newUserPlan : undefined,
      }),
    });
    const payload = (await res.json()) as { error?: string };
    if (!res.ok) {
      showToast(payload.error || 'Error');
      return;
    }
    setNewUserName('');
    setNewUserEmail('');
    setNewUserPass('');
    await loadDashboard();
  };

  const handleCreateLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/lessons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        category: lessonCat,
        badge: lessonBadge.trim(),
        title: lessonTitle.trim(),
        arabicTitle: lessonArabic.trim(),
        videoUrl: lessonVideoUrl.trim() || undefined,
        notesText: lessonNotes.trim() || undefined,
        quizQuestion: quizQ.trim() || undefined,
        quizOptions: [quizOpt1, quizOpt2, quizOpt3].filter((o) => o.trim()),
        correctIndex: 0,
      }),
    });
    const payload = (await res.json()) as { error?: string };
    if (!res.ok) {
      showToast(payload.error || 'Error');
      return;
    }
    setLessonTitle('');
    setLessonArabic('');
    setLessonVideoUrl('');
    setLessonNotes('');
    setQuizQ('');
    setQuizOpt1('');
    setQuizOpt2('');
    setQuizOpt3('');
    await loadDashboard();
  };

  const handleDeleteLesson = async (id: string) => {
    const res = await fetch(`/api/admin/lessons/${id}`, { method: 'DELETE' });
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

  if (authUser && authUser.role !== 'admin') {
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
            {t.auth.unauthorizedAdmin} ({authUser.email})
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
      <PortalLoginCard portal="admin" onSuccess={() => void loadDashboard()} />
    );
  }

  const pendingRequests = data.paymentRequests.filter(
    (r) => r.status === 'pending'
  );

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
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="font-semibold text-sm sm:text-base">
                {t.admin.title}
              </div>
              <p className="text-xs" style={{ color: 'var(--p-muted)' }}>
                {data.user.name} · {t.admin.subtitle}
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
        <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            {
              label: t.admin.kpiStudents,
              val: data.stats.totalStudents,
              color: 'var(--p-primary)',
            },
            {
              label: t.admin.kpiPaid,
              val: data.stats.paidStudents,
              color: 'var(--p-secondary)',
            },
            {
              label: t.admin.kpiUnpaid,
              val: data.stats.unpaidStudents,
              color: 'var(--p-danger-text)',
            },
            {
              label: t.admin.kpiTeachers,
              val: data.stats.activeTeachers,
              color: 'var(--p-primary-text)',
            },
            {
              label: t.admin.kpiLessons,
              val: data.stats.totalLessons,
              color: 'var(--p-text)',
            },
            {
              label: t.admin.kpiPendingPayments,
              val: data.stats.pendingPaymentRequests,
              color: 'var(--p-accent)',
            },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-2xl border p-4"
              style={{
                backgroundColor: 'var(--p-surface)',
                borderColor: 'var(--p-border)',
              }}
            >
              <div className="text-[11px] font-medium" style={{ color: 'var(--p-muted)' }}>
                {kpi.label}
              </div>
              <div
                className="text-2xl font-bold mt-1"
                style={{ color: kpi.color }}
              >
                {kpi.val}
              </div>
            </div>
          ))}
        </section>

        {pendingRequests.length > 0 && (
          <section
            className="rounded-2xl border p-5 space-y-3"
            style={{
              backgroundColor: 'var(--p-surface)',
              borderColor: 'var(--p-accent)',
            }}
          >
            <h2 className="text-base font-semibold">
              {t.admin.pendingPaymentsTitle} ({pendingRequests.length})
            </h2>
            <div className="space-y-2.5">
              {pendingRequests.map((req) => (
                <div
                  key={req.id}
                  className="rounded-xl border p-3.5 flex flex-wrap items-center justify-between gap-3"
                  style={{
                    backgroundColor: 'var(--p-surface-alt)',
                    borderColor: 'var(--p-border)',
                  }}
                >
                  <div>
                    <div className="text-xs font-semibold">
                      {req.userName} ({req.userEmail}) ·{' '}
                      {t.plans[req.planId].name} · ₺
                      {req.amountTry.toLocaleString('tr-TR')}
                    </div>
                    <div className="text-xs mt-0.5" style={{ color: 'var(--p-muted)' }}>
                      {req.referenceNote}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        void handleReviewPaymentRequest(req.id, 'approve')
                      }
                      className="inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                      style={{ backgroundColor: 'var(--p-secondary)' }}
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{t.admin.approveBtn}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void handleReviewPaymentRequest(req.id, 'reject')
                      }
                      className="inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer"
                      style={{
                        backgroundColor: 'var(--p-danger-bg)',
                        borderColor: 'var(--p-danger-border)',
                        color: 'var(--p-danger-text)',
                      }}
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>{t.admin.rejectBtn}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div
            className="lg:col-span-8 rounded-2xl border p-5 space-y-3 overflow-x-auto"
            style={{
              backgroundColor: 'var(--p-surface)',
              borderColor: 'var(--p-border)',
            }}
          >
            <h2 className="text-base font-semibold">
              {t.admin.usersTableTitle}
            </h2>
            <table className="w-full text-start border-collapse text-xs">
              <thead>
                <tr
                  className="border-b"
                  style={{
                    borderColor: 'var(--p-border)',
                    color: 'var(--p-muted)',
                  }}
                >
                  <th className="py-2 pe-3 font-semibold">{t.admin.colName}</th>
                  <th className="py-2 pe-3 font-semibold">
                    {t.admin.colRoleLevel}
                  </th>
                  <th className="py-2 pe-3 font-semibold">
                    {t.admin.colBilling}
                  </th>
                  <th className="py-2 font-semibold">{t.admin.colActions}</th>
                </tr>
              </thead>
              <tbody>
                {data.users.map((u) => (
                  <tr
                    key={u.id}
                    className="border-b last:border-b-0"
                    style={{ borderColor: 'var(--p-border)' }}
                  >
                    <td className="py-3 pe-3">
                      <div className="font-semibold">{u.name}</div>
                      <div className="text-[11px]" style={{ color: 'var(--p-muted)' }}>
                        {u.email}
                      </div>
                    </td>
                    <td className="py-3 pe-3">
                      <div className="font-medium">
                        {u.role === 'student'
                          ? t.admin.roleStudent
                          : u.role === 'teacher'
                            ? t.admin.roleTeacher
                            : t.admin.roleAdmin}
                      </div>
                      <div className="text-[11px]" style={{ color: 'var(--p-muted)' }}>
                        {u.level}
                      </div>
                    </td>
                    <td className="py-3 pe-3">
                      {u.role === 'student' ? (
                        <span
                          className="inline-block px-2 py-0.5 rounded-full font-semibold"
                          style={{
                            backgroundColor:
                              u.paymentStatus === 'paid'
                                ? 'var(--p-success-bg)'
                                : 'var(--p-danger-bg)',
                            color:
                              u.paymentStatus === 'paid'
                                ? 'var(--p-success-text)'
                                : 'var(--p-danger-text)',
                          }}
                        >
                          {u.paymentStatus === 'paid'
                            ? `${t.common.statusPaid} · ${
                                u.planId === 'full'
                                  ? t.student.fullPlanBadge
                                  : t.student.recordedPlanBadge
                              }`
                            : t.common.statusUnpaid}
                        </span>
                      ) : (
                        <span
                          className="inline-block px-2 py-0.5 rounded-full font-semibold"
                          style={{
                            backgroundColor: 'var(--p-primary-soft)',
                            color: 'var(--p-primary-text)',
                          }}
                        >
                          {t.admin.staffBadge}
                        </span>
                      )}
                    </td>
                    <td className="py-3">
                      {u.role === 'student' && (
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              void handleUpdateBilling(u.id, 'paid', 'full')
                            }
                            className="px-2 py-1 rounded-lg text-[11px] font-semibold text-white cursor-pointer"
                            style={{ backgroundColor: 'var(--p-primary)' }}
                          >
                            {t.admin.openFullBtn}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void handleUpdateBilling(u.id, 'paid', 'recorded')
                            }
                            className="px-2 py-1 rounded-lg text-[11px] font-semibold text-white cursor-pointer"
                            style={{ backgroundColor: 'var(--p-secondary)' }}
                          >
                            {t.admin.openRecordedBtn}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void handleUpdateBilling(u.id, 'unpaid')
                            }
                            className="px-2 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer"
                            style={{
                              backgroundColor: 'var(--p-danger-bg)',
                              borderColor: 'var(--p-danger-border)',
                              color: 'var(--p-danger-text)',
                            }}
                          >
                            {t.admin.closeAccessBtn}
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div
            className="lg:col-span-4 rounded-2xl border p-5 space-y-3"
            style={{
              backgroundColor: 'var(--p-surface)',
              borderColor: 'var(--p-border)',
            }}
          >
            <div className="flex items-center gap-2">
              <UserPlus
                className="w-5 h-5"
                style={{ color: 'var(--p-primary)' }}
              />
              <h2 className="text-base font-semibold">
                {t.admin.addUserTitle}
              </h2>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-2.5">
              <select
                aria-label={t.admin.colRoleLevel}
                value={newUserRole}
                onChange={(e) =>
                  setNewUserRole(e.target.value as 'student' | 'teacher')
                }
                className="w-full rounded-xl border px-3 py-2 text-xs"
                style={{
                  backgroundColor: 'var(--p-surface-alt)',
                  borderColor: 'var(--p-border)',
                  color: 'var(--p-text)',
                }}
              >
                <option value="student">{t.admin.roleStudent}</option>
                <option value="teacher">{t.admin.roleTeacher}</option>
              </select>

              <input
                type="text"
                required
                value={newUserName}
                onChange={(e) => setNewUserName(e.target.value)}
                placeholder={t.admin.userNamePlaceholder}
                className="w-full rounded-xl border px-3 py-2 text-xs"
                style={{
                  backgroundColor: 'var(--p-surface-alt)',
                  borderColor: 'var(--p-border)',
                  color: 'var(--p-text)',
                }}
              />
              <input
                type="email"
                required
                value={newUserEmail}
                onChange={(e) => setNewUserEmail(e.target.value)}
                placeholder={t.admin.userEmailPlaceholder}
                className="w-full rounded-xl border px-3 py-2 text-xs"
                style={{
                  backgroundColor: 'var(--p-surface-alt)',
                  borderColor: 'var(--p-border)',
                  color: 'var(--p-text)',
                }}
              />
              <input
                type="password"
                required
                value={newUserPass}
                onChange={(e) => setNewUserPass(e.target.value)}
                placeholder={t.admin.userPassPlaceholder}
                className="w-full rounded-xl border px-3 py-2 text-xs"
                style={{
                  backgroundColor: 'var(--p-surface-alt)',
                  borderColor: 'var(--p-border)',
                  color: 'var(--p-text)',
                }}
              />
              <input
                type="text"
                value={newUserLevel}
                onChange={(e) => setNewUserLevel(e.target.value)}
                placeholder={t.admin.userLevelPlaceholder}
                className="w-full rounded-xl border px-3 py-2 text-xs"
                style={{
                  backgroundColor: 'var(--p-surface-alt)',
                  borderColor: 'var(--p-border)',
                  color: 'var(--p-text)',
                }}
              />

              {newUserRole === 'student' && (
                <div className="space-y-2 pt-1">
                  <label className="flex items-center gap-2 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newUserPaid}
                      onChange={(e) => setNewUserPaid(e.target.checked)}
                    />
                    <span>{t.admin.paidCheckbox}</span>
                  </label>
                  {newUserPaid && (
                    <select
                      aria-label={t.admin.colBilling}
                      value={newUserPlan}
                      onChange={(e) => setNewUserPlan(e.target.value as PlanId)}
                      className="w-full rounded-xl border px-3 py-2 text-xs"
                      style={{
                        backgroundColor: 'var(--p-surface-alt)',
                        borderColor: 'var(--p-border)',
                        color: 'var(--p-text)',
                      }}
                    >
                      <option value="full">{t.plans.full.name}</option>
                      <option value="recorded">{t.plans.recorded.name}</option>
                    </select>
                  )}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl text-xs font-semibold text-white cursor-pointer"
                style={{ backgroundColor: 'var(--p-primary)' }}
              >
                {t.admin.addUserBtn}
              </button>
            </form>
          </div>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div
            className="lg:col-span-7 rounded-2xl border p-5 space-y-3"
            style={{
              backgroundColor: 'var(--p-surface)',
              borderColor: 'var(--p-border)',
            }}
          >
            <div className="flex items-center gap-2">
              <BookOpen
                className="w-5 h-5"
                style={{ color: 'var(--p-secondary)' }}
              />
              <h2 className="text-base font-semibold">
                {t.admin.curriculumTitle} ({data.lessons.length}{' '}
                {t.admin.lessonsCountSuffix})
              </h2>
            </div>

            <div className="space-y-2.5">
              {data.lessons.map((lesson) => {
                const localized = getLessonLocalized(lesson, locale);
                return (
                  <div
                    key={lesson.id}
                    className="rounded-xl border p-3.5 flex items-center justify-between gap-3"
                    style={{
                      backgroundColor: 'var(--p-surface-alt)',
                      borderColor: 'var(--p-border)',
                    }}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">
                        {localized.title}{' '}
                        <span className="arabic-text font-normal">
                          {localized.arabicTitle}
                        </span>
                      </div>
                      <div className="text-[11px]" style={{ color: 'var(--p-muted)' }}>
                        {localized.badge} · {localized.videoUrl}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <a
                        href={`/api/lessons/${encodeURIComponent(lesson.id)}/notes`}
                        download
                        className="p-1.5 rounded-lg border"
                        style={{
                          backgroundColor: 'var(--p-surface)',
                          borderColor: 'var(--p-border)',
                        }}
                        title="PDF"
                      >
                        <FileDown className="w-3.5 h-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => void handleDeleteLesson(lesson.id)}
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
                );
              })}
            </div>
          </div>

          <div
            className="lg:col-span-5 rounded-2xl border p-5 space-y-3"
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
                {t.admin.addLessonTitle}
              </h2>
            </div>

            <form onSubmit={handleCreateLesson} className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <select
                  aria-label="Category"
                  value={lessonCat}
                  onChange={(e) => {
                    const cat = e.target.value as 'arabic' | 'islamic';
                    setLessonCat(cat);
                    setLessonBadge(
                      cat === 'arabic'
                        ? t.student.arabicFilter
                        : t.student.islamicFilter
                    );
                  }}
                  className="rounded-xl border px-3 py-2 text-xs"
                  style={{
                    backgroundColor: 'var(--p-surface-alt)',
                    borderColor: 'var(--p-border)',
                    color: 'var(--p-text)',
                  }}
                >
                  <option value="arabic">{t.student.arabicFilter}</option>
                  <option value="islamic">{t.student.islamicFilter}</option>
                </select>

                <input
                  type="text"
                  value={lessonBadge}
                  onChange={(e) => setLessonBadge(e.target.value)}
                  placeholder={t.admin.badgePlaceholder}
                  className="rounded-xl border px-3 py-2 text-xs"
                  style={{
                    backgroundColor: 'var(--p-surface-alt)',
                    borderColor: 'var(--p-border)',
                    color: 'var(--p-text)',
                  }}
                />
              </div>

              <input
                type="text"
                required
                value={lessonTitle}
                onChange={(e) => setLessonTitle(e.target.value)}
                placeholder={t.admin.lessonTitlePlaceholder}
                className="w-full rounded-xl border px-3 py-2 text-xs"
                style={{
                  backgroundColor: 'var(--p-surface-alt)',
                  borderColor: 'var(--p-border)',
                  color: 'var(--p-text)',
                }}
              />

              <input
                type="text"
                value={lessonArabic}
                onChange={(e) => setLessonArabic(e.target.value)}
                placeholder={t.admin.lessonArabicPlaceholder}
                className="w-full rounded-xl border px-3 py-2 text-xs"
                style={{
                  backgroundColor: 'var(--p-surface-alt)',
                  borderColor: 'var(--p-border)',
                  color: 'var(--p-text)',
                }}
              />

              <input
                type="text"
                value={lessonVideoUrl}
                onChange={(e) => setLessonVideoUrl(e.target.value)}
                placeholder={t.admin.lessonVideoPlaceholder}
                className="w-full rounded-xl border px-3 py-2 text-xs"
                style={{
                  backgroundColor: 'var(--p-surface-alt)',
                  borderColor: 'var(--p-border)',
                  color: 'var(--p-text)',
                }}
              />

              <textarea
                rows={2}
                value={lessonNotes}
                onChange={(e) => setLessonNotes(e.target.value)}
                placeholder={t.admin.lessonNotesPlaceholder}
                className="w-full rounded-xl border px-3 py-2 text-xs"
                style={{
                  backgroundColor: 'var(--p-surface-alt)',
                  borderColor: 'var(--p-border)',
                  color: 'var(--p-text)',
                }}
              />

              <input
                type="text"
                value={quizQ}
                onChange={(e) => setQuizQ(e.target.value)}
                placeholder={t.admin.quizPlaceholder}
                className="w-full rounded-xl border px-3 py-2 text-xs"
                style={{
                  backgroundColor: 'var(--p-surface-alt)',
                  borderColor: 'var(--p-border)',
                  color: 'var(--p-text)',
                }}
              />

              <div className="grid grid-cols-3 gap-1.5">
                <input
                  type="text"
                  value={quizOpt1}
                  onChange={(e) => setQuizOpt1(e.target.value)}
                  placeholder={t.admin.opt1Placeholder}
                  className="rounded-xl border px-2.5 py-1.5 text-xs"
                  style={{
                    backgroundColor: 'var(--p-surface-alt)',
                    borderColor: 'var(--p-border)',
                    color: 'var(--p-text)',
                  }}
                />
                <input
                  type="text"
                  value={quizOpt2}
                  onChange={(e) => setQuizOpt2(e.target.value)}
                  placeholder={t.admin.opt2Placeholder}
                  className="rounded-xl border px-2.5 py-1.5 text-xs"
                  style={{
                    backgroundColor: 'var(--p-surface-alt)',
                    borderColor: 'var(--p-border)',
                    color: 'var(--p-text)',
                  }}
                />
                <input
                  type="text"
                  value={quizOpt3}
                  onChange={(e) => setQuizOpt3(e.target.value)}
                  placeholder={t.admin.opt3Placeholder}
                  className="rounded-xl border px-2.5 py-1.5 text-xs"
                  style={{
                    backgroundColor: 'var(--p-surface-alt)',
                    borderColor: 'var(--p-border)',
                    color: 'var(--p-text)',
                  }}
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl text-xs font-semibold text-white cursor-pointer"
                style={{ backgroundColor: 'var(--p-primary)' }}
              >
                {t.admin.addLessonBtn}
              </button>
            </form>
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
