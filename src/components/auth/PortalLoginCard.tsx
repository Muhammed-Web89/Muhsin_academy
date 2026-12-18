'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  Loader2,
  Lock,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { LanguageSwitcher } from '@/components/academy/LanguageSwitcher';
import { ThemeToggle } from '@/components/academy/ThemeToggle';
import { useI18n } from '@/components/providers/LanguageProvider';
import { SafeUser } from '@/lib/academy-types';

interface PortalLoginCardProps {
  portal: 'student' | 'teacher' | 'admin';
  initialTab?: 'login' | 'register';
  onSuccess: (user: SafeUser) => void;
}

export function PortalLoginCard({
  portal,
  initialTab = 'login',
  onSuccess,
}: PortalLoginCardProps) {
  const { t } = useI18n();

  const [tab, setTab] = useState<'login' | 'register'>(
    portal === 'student' ? initialTab : 'login'
  );
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [level, setLevel] = useState('Seviye 1 · Kitap 1A');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const portalTitle =
    portal === 'student'
      ? t.auth.studentPortal
      : portal === 'teacher'
        ? t.auth.teacherPortal
        : t.auth.adminPortal;

  const portalSubtitle =
    portal === 'student'
      ? t.auth.studentSubtitle
      : portal === 'teacher'
        ? t.auth.teacherSubtitle
        : t.auth.adminSubtitle;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      setSubmitting(true);
      if (portal === 'student' && tab === 'register') {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password, level }),
        });
        const data = (await res.json()) as { user?: SafeUser; error?: string };
        if (!res.ok || !data.user) {
          setError(data.error || 'Error');
          return;
        }
        onSuccess(data.user);
      } else {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password, portal }),
        });
        const data = (await res.json()) as { user?: SafeUser; error?: string };
        if (!res.ok || !data.user) {
          setError(data.error || 'Error');
          return;
        }
        onSuccess(data.user);
      }
    } catch {
      setError('Connection error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col theme-transition"
      style={{ backgroundColor: 'var(--p-bg)', color: 'var(--p-text)' }}
    >
      {/* Top Bar */}
      <header
        className="border-b theme-transition"
        style={{
          backgroundColor: 'var(--p-surface)',
          borderColor: 'var(--p-border)',
        }}
      >
        <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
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
              <div className="font-semibold text-sm sm:text-base tracking-tight">
                {t.common.brand}
              </div>
              <div className="text-xs" style={{ color: 'var(--p-muted)' }}>
                {t.common.tagline}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <ThemeToggle compact />
          </div>
        </div>
      </header>

      {/* Centered Login Card */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div
          className="w-full max-w-md rounded-3xl border p-6 sm:p-8 shadow-xl space-y-5 theme-transition"
          style={{
            backgroundColor: 'var(--p-surface)',
            borderColor: 'var(--p-border)',
          }}
        >
          {portal === 'student' && (
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold"
              style={{ color: 'var(--p-primary-text)' }}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t.auth.backToLanding}</span>
            </Link>
          )}

          <div className="space-y-1.5">
            <div
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full"
              style={{
                backgroundColor:
                  portal === 'student'
                    ? 'var(--p-primary-soft)'
                    : 'var(--p-accent-soft)',
                color:
                  portal === 'student'
                    ? 'var(--p-primary-text)'
                    : 'var(--p-accent)',
              }}
            >
              {portal === 'student' ? (
                <BookOpen className="w-3.5 h-3.5" />
              ) : (
                <ShieldCheck className="w-3.5 h-3.5" />
              )}
              <span>{portalTitle}</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight pt-1">
              {tab === 'register' && portal === 'student'
                ? t.auth.registerHeading
                : t.auth.loginHeading}
            </h1>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--p-muted)' }}>
              {portalSubtitle}
            </p>
          </div>

          {portal === 'student' && (
            <div
              className="grid grid-cols-2 gap-1 p-1 rounded-xl border"
              style={{
                backgroundColor: 'var(--p-surface-alt)',
                borderColor: 'var(--p-border)',
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setTab('login');
                  setError(null);
                }}
                className="py-2 rounded-lg text-xs font-semibold cursor-pointer transition"
                style={{
                  backgroundColor:
                    tab === 'login' ? 'var(--p-surface)' : 'transparent',
                  color:
                    tab === 'login' ? 'var(--p-primary-text)' : 'var(--p-muted)',
                }}
              >
                {t.auth.loginTab}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('register');
                  setError(null);
                }}
                className="py-2 rounded-lg text-xs font-semibold cursor-pointer transition"
                style={{
                  backgroundColor:
                    tab === 'register' ? 'var(--p-surface)' : 'transparent',
                  color:
                    tab === 'register'
                      ? 'var(--p-primary-text)'
                      : 'var(--p-muted)',
                }}
              >
                {t.auth.registerTab}
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {portal === 'student' && tab === 'register' && (
              <>
                <div>
                  <label
                    htmlFor="auth-name"
                    className="block text-xs font-medium mb-1"
                    style={{ color: 'var(--p-muted)' }}
                  >
                    {t.auth.nameLabel}
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t.auth.namePlaceholder}
                    className="w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none"
                    style={{
                      backgroundColor: 'var(--p-surface-alt)',
                      borderColor: 'var(--p-border)',
                      color: 'var(--p-text)',
                    }}
                  />
                </div>

                <div>
                  <label
                    htmlFor="auth-level"
                    className="block text-xs font-medium mb-1"
                    style={{ color: 'var(--p-muted)' }}
                  >
                    {t.auth.levelLabel}
                  </label>
                  <select
                    id="auth-level"
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                    className="w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none"
                    style={{
                      backgroundColor: 'var(--p-surface-alt)',
                      borderColor: 'var(--p-border)',
                      color: 'var(--p-text)',
                    }}
                  >
                    <option>Seviye 1 · Kitap 1A</option>
                    <option>Seviye 1 · Kitap 1B</option>
                    <option>Seviye 2 · Kitap 2A</option>
                    <option>İslami Bilimler</option>
                  </select>
                </div>
              </>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-medium mb-1"
                style={{ color: 'var(--p-muted)' }}
              >
                {t.auth.emailLabel}
              </label>
              <input
                id="auth-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@muhsin.edu"
                className="w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none"
                style={{
                  backgroundColor: 'var(--p-surface-alt)',
                  borderColor: 'var(--p-border)',
                  color: 'var(--p-text)',
                }}
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-medium mb-1"
                style={{ color: 'var(--p-muted)' }}
              >
                {t.auth.passwordLabel}
              </label>
              <input
                id="auth-password"
                type="password"
                required
                autoComplete={
                  tab === 'register' ? 'new-password' : 'current-password'
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none"
                style={{
                  backgroundColor: 'var(--p-surface-alt)',
                  borderColor: 'var(--p-border)',
                  color: 'var(--p-text)',
                }}
              />
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed"
                style={{
                  backgroundColor: 'var(--p-danger-bg)',
                  borderColor: 'var(--p-danger-border)',
                  color: 'var(--p-danger-text)',
                }}
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white cursor-pointer disabled:opacity-60 transition"
              style={{ backgroundColor: 'var(--p-primary)' }}
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{t.auth.processing}</span>
                </>
              ) : tab === 'register' && portal === 'student' ? (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>{t.auth.submitRegister}</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>{t.auth.submitLogin}</span>
                </>
              )}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
