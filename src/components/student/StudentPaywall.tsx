'use client';

import React, { useState } from 'react';
import {
  BookOpen,
  Check,
  Clock,
  CreditCard,
  Landmark,
  Lock,
  LogOut,
  ShieldAlert,
} from 'lucide-react';
import { LanguageSwitcher } from '@/components/academy/LanguageSwitcher';
import { ThemeToggle } from '@/components/academy/ThemeToggle';
import { useI18n } from '@/components/providers/LanguageProvider';
import {
  PaymentRequestRecord,
  PlanId,
  PlanInfo,
  SafeUser,
} from '@/lib/academy-types';

interface StudentPaywallProps {
  user: SafeUser;
  plans: PlanInfo[];
  paymentRequests: PaymentRequestRecord[];
  onRefresh: () => Promise<void>;
  onLogout: () => Promise<void>;
}

export function StudentPaywall({
  user,
  plans,
  paymentRequests,
  onRefresh,
  onLogout,
}: StudentPaywallProps) {
  const { t } = useI18n();
  const [selectedPlan, setSelectedPlan] = useState<PlanId>('full');
  const [referenceNote, setReferenceNote] = useState('');
  const [submittingMethod, setSubmittingMethod] = useState<
    'bank_transfer' | 'card_sandbox' | null
  >(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmitPayment = async (
    method: 'bank_transfer' | 'card_sandbox'
  ) => {
    setError(null);
    setFeedback(null);

    try {
      setSubmittingMethod(method);
      const res = await fetch('/api/billing/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId: selectedPlan,
          method,
          referenceNote: referenceNote.trim() || undefined,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || 'Error');
        return;
      }

      if (method === 'card_sandbox') {
        setFeedback(t.paywall.sandboxSuccess);
      } else {
        setFeedback(t.paywall.bankSuccess);
        setReferenceNote('');
      }
      await onRefresh();
    } catch {
      setError('Connection error');
    } finally {
      setSubmittingMethod(null);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col theme-transition"
      style={{ backgroundColor: 'var(--p-bg)', color: 'var(--p-text)' }}
    >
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
              <div className="font-semibold text-sm sm:text-base">
                {t.common.brand}
              </div>
              <div className="text-xs" style={{ color: 'var(--p-muted)' }}>
                {user.name} · {user.level}
              </div>
            </div>
          </div>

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
              <span>{t.common.shortLogout}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8 space-y-6">
        <div
          className="rounded-2xl border p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 theme-transition"
          style={{
            backgroundColor: 'var(--p-surface)',
            borderColor: 'var(--p-border)',
          }}
        >
          <div className="flex items-start gap-3.5">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--p-accent-soft)',
                color: 'var(--p-accent)',
              }}
            >
              <Lock className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-lg font-bold">{t.paywall.title}</h1>
                <span
                  className="text-xs font-semibold px-2.5 py-0.5 rounded-full"
                  style={{
                    backgroundColor: 'var(--p-danger-bg)',
                    color: 'var(--p-danger-text)',
                  }}
                >
                  {user.paymentStatus === 'overdue'
                    ? t.paywall.statusOverdue
                    : t.paywall.statusUnpaid}
                </span>
              </div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--p-muted)' }}>
                {t.paywall.subtitlePrefix} <strong>{user.name}</strong>,{' '}
                {t.paywall.subtitleSuffix}
              </p>
            </div>
          </div>
        </div>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {plans.map((plan) => {
            const selected = selectedPlan === plan.id;
            const localizedPlan = t.plans[plan.id];
            return (
              <button
                key={plan.id}
                type="button"
                onClick={() => setSelectedPlan(plan.id)}
                className="text-left rounded-2xl border p-5 space-y-3 cursor-pointer transition-all"
                style={{
                  backgroundColor: selected
                    ? 'var(--p-primary-soft)'
                    : 'var(--p-surface)',
                  borderColor: selected
                    ? 'var(--p-primary)'
                    : 'var(--p-border)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-xs font-semibold px-2.5 py-0.5 rounded-full"
                    style={{
                      backgroundColor: plan.includesLive
                        ? 'var(--p-secondary-soft)'
                        : 'var(--p-surface-alt)',
                      color: plan.includesLive
                        ? 'var(--p-secondary)'
                        : 'var(--p-muted)',
                    }}
                  >
                    {localizedPlan.badge}
                  </span>

                  {selected && (
                    <span
                      className="w-6 h-6 rounded-full flex items-center justify-center text-white"
                      style={{ backgroundColor: 'var(--p-primary)' }}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>

                <div>
                  <h2 className="text-base font-bold">{localizedPlan.name}</h2>
                  <div
                    className="text-2xl font-bold mt-1"
                    style={{ color: 'var(--p-primary-text)' }}
                  >
                    ₺{plan.priceTry.toLocaleString('tr-TR')}{' '}
                    <span
                      className="text-xs font-normal"
                      style={{ color: 'var(--p-muted)' }}
                    >
                      {t.paywall.perMonth}
                    </span>
                  </div>
                </div>

                <p className="text-xs leading-relaxed" style={{ color: 'var(--p-muted)' }}>
                  {localizedPlan.description}
                </p>
              </button>
            );
          })}
        </section>

        <section
          className="rounded-2xl border p-5 sm:p-6 space-y-4 theme-transition"
          style={{
            backgroundColor: 'var(--p-surface)',
            borderColor: 'var(--p-border)',
          }}
        >
          <h2 className="text-base font-semibold">{t.paywall.selectMethodTitle}</h2>

          <div>
            <label
              htmlFor="payment-ref"
              className="block text-xs font-medium mb-1.5"
              style={{ color: 'var(--p-muted)' }}
            >
              {t.paywall.refLabel}{' '}
              <span className="font-normal">{t.paywall.refOptional}</span>
            </label>
            <input
              id="payment-ref"
              type="text"
              value={referenceNote}
              onChange={(e) => setReferenceNote(e.target.value)}
              placeholder={t.paywall.refPlaceholder}
              className="w-full rounded-xl border px-3.5 py-2.5 text-xs focus:outline-none"
              style={{
                backgroundColor: 'var(--p-surface-alt)',
                borderColor: 'var(--p-border)',
                color: 'var(--p-text)',
              }}
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border px-3.5 py-2.5 text-xs flex items-center gap-2"
              style={{
                backgroundColor: 'var(--p-danger-bg)',
                borderColor: 'var(--p-danger-border)',
                color: 'var(--p-danger-text)',
              }}
            >
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {feedback && (
            <div
              role="status"
              className="rounded-xl border px-3.5 py-2.5 text-xs"
              style={{
                backgroundColor: 'var(--p-success-bg)',
                borderColor: 'var(--p-success-border)',
                color: 'var(--p-success-text)',
              }}
            >
              {feedback}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              disabled={submittingMethod !== null}
              onClick={() => handleSubmitPayment('bank_transfer')}
              className="inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold cursor-pointer transition disabled:opacity-60"
              style={{
                backgroundColor: 'var(--p-surface-alt)',
                borderColor: 'var(--p-border)',
                color: 'var(--p-text)',
              }}
            >
              <Landmark className="w-4 h-4" />
              <span>
                {submittingMethod === 'bank_transfer'
                  ? t.paywall.bankSubmitting
                  : t.paywall.bankBtn}
              </span>
            </button>

            <button
              type="button"
              disabled={submittingMethod !== null}
              onClick={() => handleSubmitPayment('card_sandbox')}
              className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-semibold text-white cursor-pointer transition disabled:opacity-60"
              style={{ backgroundColor: 'var(--p-primary)' }}
            >
              <CreditCard className="w-4 h-4" />
              <span>
                {submittingMethod === 'card_sandbox'
                  ? t.paywall.sandboxSubmitting
                  : t.paywall.sandboxBtn}
              </span>
            </button>
          </div>

          <p className="text-[11px]" style={{ color: 'var(--p-muted)' }}>
            {t.paywall.note}
          </p>
        </section>

        {paymentRequests.length > 0 && (
          <section
            className="rounded-2xl border p-5 space-y-3 theme-transition"
            style={{
              backgroundColor: 'var(--p-surface)',
              borderColor: 'var(--p-border)',
            }}
          >
            <h3 className="text-sm font-semibold">{t.paywall.historyTitle}</h3>
            <div className="space-y-2">
              {paymentRequests.map((req) => (
                <div
                  key={req.id}
                  className="rounded-xl border px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                  style={{
                    backgroundColor: 'var(--p-surface-alt)',
                    borderColor: 'var(--p-border)',
                  }}
                >
                  <div>
                    <div className="font-semibold">
                      {t.plans[req.planId].name} · ₺
                      {req.amountTry.toLocaleString('tr-TR')}
                    </div>
                    <div style={{ color: 'var(--p-muted)' }}>
                      {req.referenceNote}
                    </div>
                  </div>
                  <span
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-semibold"
                    style={{
                      backgroundColor:
                        req.status === 'approved'
                          ? 'var(--p-success-bg)'
                          : req.status === 'rejected'
                            ? 'var(--p-danger-bg)'
                            : 'var(--p-accent-soft)',
                      color:
                        req.status === 'approved'
                          ? 'var(--p-success-text)'
                          : req.status === 'rejected'
                            ? 'var(--p-danger-text)'
                            : 'var(--p-accent)',
                    }}
                  >
                    <Clock className="w-3 h-3" />
                    {req.status === 'approved'
                      ? t.paywall.statusApproved
                      : req.status === 'rejected'
                        ? t.paywall.statusRejected
                        : t.paywall.statusWaiting}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
