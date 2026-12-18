'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { BookOpen, Loader2, LogOut } from 'lucide-react';
import { PortalLoginCard } from '@/components/auth/PortalLoginCard';
import { useI18n } from '@/components/providers/LanguageProvider';
import {
  HomeworkRecord,
  LiveSessionRecord,
  PaymentRequestRecord,
  PlanInfo,
  SafeUser,
  StudentLessonView,
} from '@/lib/academy-types';
import { StudentPaywall } from './StudentPaywall';
import { StudentPortal } from './StudentPortal';

interface StudentDashboardPayload {
  accessBlocked: boolean;
  user: SafeUser;
  hasLiveAccess?: boolean;
  lessons?: StudentLessonView[];
  liveSessions?: LiveSessionRecord[];
  homeworks?: HomeworkRecord[];
  plans: PlanInfo[];
  paymentRequests: PaymentRequestRecord[];
}

interface StudentAppProps {
  initialTab?: 'login' | 'register';
}

export function StudentApp({ initialTab = 'login' }: StudentAppProps) {
  const { t } = useI18n();
  const [loading, setLoading] = useState(true);
  const [authUser, setAuthUser] = useState<SafeUser | null>(null);
  const [dashboard, setDashboard] = useState<StudentDashboardPayload | null>(
    null
  );

  const loadState = useCallback(async () => {
    try {
      setLoading(true);
      const meRes = await fetch('/api/auth/me', { cache: 'no-store' });
      const meData = (await meRes.json()) as { user: SafeUser | null };
      setAuthUser(meData.user);

      if (meData.user && meData.user.role === 'student') {
        const dashRes = await fetch('/api/student/dashboard', {
          cache: 'no-store',
        });
        if (dashRes.ok) {
          const dashData = (await dashRes.json()) as StudentDashboardPayload;
          setDashboard(dashData);
        } else {
          setDashboard(null);
        }
      } else {
        setDashboard(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadState();
  }, [loadState]);

  const handleLogout = useCallback(async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setAuthUser(null);
    setDashboard(null);
  }, []);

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

  if (authUser && authUser.role !== 'student') {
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
          <div
            className="w-12 h-12 mx-auto rounded-2xl flex items-center justify-center"
            style={{
              backgroundColor: 'var(--p-primary-soft)',
              color: 'var(--p-primary)',
            }}
          >
            <BookOpen className="w-6 h-6" />
          </div>
          <h1 className="text-lg font-bold">{t.auth.studentPortal}</h1>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--p-muted)' }}>
            {t.auth.staffAtStudentNotice}
          </p>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-white cursor-pointer"
            style={{ backgroundColor: 'var(--p-primary)' }}
          >
            <LogOut className="w-4 h-4" />
            <span>{t.auth.switchAccountBtn}</span>
          </button>
        </div>
      </div>
    );
  }

  if (!authUser || !dashboard) {
    return (
      <PortalLoginCard
        portal="student"
        initialTab={initialTab}
        onSuccess={() => void loadState()}
      />
    );
  }

  if (dashboard.accessBlocked) {
    return (
      <StudentPaywall
        user={dashboard.user}
        plans={dashboard.plans}
        paymentRequests={dashboard.paymentRequests}
        onRefresh={loadState}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <StudentPortal
      user={dashboard.user}
      hasLiveAccess={Boolean(dashboard.hasLiveAccess)}
      lessons={dashboard.lessons ?? []}
      liveSessions={dashboard.liveSessions ?? []}
      homeworks={dashboard.homeworks ?? []}
      onRefresh={loadState}
      onLogout={handleLogout}
    />
  );
}
