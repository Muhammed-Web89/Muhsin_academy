'use client';

import React from 'react';
import { X } from 'lucide-react';
import { useI18n } from '@/components/providers/LanguageProvider';
import { ClassroomToast } from './livekit-types';

interface RoomNotificationsProps {
  toasts: ClassroomToast[];
  onDismiss: (id: string) => void;
}

export function RoomNotifications({
  toasts,
  onDismiss,
}: RoomNotificationsProps) {
  const { t } = useI18n();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed top-16 right-4 z-40 flex flex-col gap-2 max-w-xs w-full pointer-events-none"
    >
      {toasts.map((toast) => {
        const style =
          toast.tone === 'error'
            ? {
                bg: 'var(--p-danger-bg)',
                border: 'var(--p-danger-border)',
                color: 'var(--p-danger-text)',
              }
            : toast.tone === 'warning'
              ? {
                  bg: 'var(--p-accent-soft)',
                  border: 'var(--p-accent)',
                  color: 'var(--p-text)',
                }
              : {
                  bg: 'var(--p-surface)',
                  border: 'var(--p-border)',
                  color: 'var(--p-text)',
                };

        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs shadow-lg backdrop-blur-md"
            style={{
              backgroundColor: style.bg,
              borderColor: style.border,
              color: style.color,
            }}
          >
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label={t.common.close}
              className="cursor-pointer opacity-70 hover:opacity-100"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
