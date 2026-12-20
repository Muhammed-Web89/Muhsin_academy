'use client';

import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Check,
  Copy,
  MessageSquare,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { LanguageSwitcher } from '@/components/academy/LanguageSwitcher';
import { ThemeToggle } from '@/components/academy/ThemeToggle';
import { useI18n } from '@/components/providers/LanguageProvider';
import { StudentVisibility } from '@/lib/academy-types';
import { ClassroomRoomStatus } from './livekit-types';

export type ClassroomSidePanel = 'none' | 'participants' | 'chat' | 'book';

interface ClassroomHeaderProps {
  roomId: string;
  lessonTitle: string;
  mode: 'token' | 'code';
  roomStatus: ClassroomRoomStatus;
  studentVisibility?: StudentVisibility;
  peersCount: number;
  messagesCount: number;
  activePanel: ClassroomSidePanel;
  onTogglePanel: (panel: Exclude<ClassroomSidePanel, 'none'>) => void;
}

function formatDuration(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${mm}:${ss}`;
  }
  return `${mm}:${ss}`;
}

export function ClassroomHeader({
  roomId,
  lessonTitle,
  mode,
  roomStatus,
  studentVisibility = 'all',
  peersCount,
  messagesCount,
  activePanel,
  onTogglePanel,
}: ClassroomHeaderProps) {
  const { t } = useI18n();
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleCopyInvite = async () => {
    try {
      const textToCopy =
        mode === 'code'
          ? roomId
          : `${window.location.origin}/room/${encodeURIComponent(
              roomId
            )}?title=${encodeURIComponent(lessonTitle)}`;
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard failure
    }
  };

  const stateBadge =
    roomStatus === 'connected'
      ? {
          label: t.classroom.statusLive,
          bg: 'var(--p-secondary-soft)',
          color: 'var(--p-secondary)',
        }
      : roomStatus === 'reconnecting'
        ? {
            label: t.classroom.statusReconnecting,
            bg: 'var(--p-accent-soft)',
            color: 'var(--p-accent)',
          }
        : {
            label: t.classroom.statusConnecting,
            bg: 'var(--p-primary-soft)',
            color: 'var(--p-primary-text)',
          };

  return (
    <header
      className="h-14 shrink-0 border-b px-3 sm:px-4 flex items-center justify-between gap-2.5 theme-transition"
      style={{
        backgroundColor: 'var(--p-surface)',
        borderColor: 'var(--p-border)',
        color: 'var(--p-text)',
      }}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
          style={{
            backgroundColor: 'var(--p-primary-soft)',
            color: 'var(--p-primary)',
          }}
        >
          <BookOpen className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <div className="text-xs font-semibold truncate">
            {t.common.brand} · {lessonTitle}
          </div>
        </div>

        <span
          className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold shrink-0"
          style={{
            backgroundColor: stateBadge.bg,
            color: stateBadge.color,
          }}
        >
          <span
            className="w-1.5 h-1.5 rounded-full"
            style={{ backgroundColor: stateBadge.color }}
          />
          {stateBadge.label}
        </span>

        <span
          className="hidden lg:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold shrink-0"
          style={{
            backgroundColor:
              studentVisibility === 'teacher_only'
                ? 'var(--p-secondary-soft)'
                : 'var(--p-primary-soft)',
            color:
              studentVisibility === 'teacher_only'
                ? 'var(--p-secondary)'
                : 'var(--p-primary-text)',
          }}
        >
          {studentVisibility === 'teacher_only' ? (
            <ShieldCheck className="w-3.5 h-3.5" />
          ) : (
            <Users className="w-3.5 h-3.5" />
          )}
          <span>
            {studentVisibility === 'teacher_only'
              ? t.classroom.privacyBadgeTeacherOnly
              : t.classroom.privacyBadgeAll}
          </span>
        </span>

        <span
          className="hidden md:inline-block text-xs font-mono shrink-0"
          style={{ color: 'var(--p-muted)' }}
        >
          {formatDuration(elapsedSeconds)}
        </span>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <button
          type="button"
          onClick={handleCopyInvite}
          className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition cursor-pointer"
          style={{
            backgroundColor: 'var(--p-surface-alt)',
            borderColor: 'var(--p-border)',
            color: 'var(--p-text)',
          }}
        >
          {copied ? (
            <>
              <Check
                className="w-3.5 h-3.5"
                style={{ color: 'var(--p-secondary)' }}
              />
              <span className="hidden sm:inline">{t.classroom.copied}</span>
            </>
          ) : (
            <>
              <Copy
                className="w-3.5 h-3.5"
                style={{ color: 'var(--p-muted)' }}
              />
              <span className="hidden sm:inline">
                {mode === 'code'
                  ? t.classroom.copyRoomCode
                  : t.classroom.copyInviteStudent}
              </span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => onTogglePanel('book')}
          aria-pressed={activePanel === 'book'}
          title={t.classroom.bookTitle}
          className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition cursor-pointer"
          style={{
            backgroundColor:
              activePanel === 'book'
                ? 'var(--p-primary-soft)'
                : 'var(--p-surface-alt)',
            borderColor:
              activePanel === 'book' ? 'var(--p-primary)' : 'var(--p-border)',
            color:
              activePanel === 'book'
                ? 'var(--p-primary-text)'
                : 'var(--p-text)',
          }}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span className="hidden lg:inline">{t.classroom.bookShort}</span>
        </button>

        <button
          type="button"
          onClick={() => onTogglePanel('chat')}
          aria-pressed={activePanel === 'chat'}
          title={t.classroom.chatTitle}
          className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition cursor-pointer"
          style={{
            backgroundColor:
              activePanel === 'chat'
                ? 'var(--p-primary-soft)'
                : 'var(--p-surface-alt)',
            borderColor:
              activePanel === 'chat' ? 'var(--p-primary)' : 'var(--p-border)',
            color:
              activePanel === 'chat'
                ? 'var(--p-primary-text)'
                : 'var(--p-text)',
          }}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          {messagesCount > 0 && <span>{messagesCount}</span>}
        </button>

        <button
          type="button"
          onClick={() => onTogglePanel('participants')}
          aria-pressed={activePanel === 'participants'}
          title={t.classroom.participantsTitle}
          className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition cursor-pointer"
          style={{
            backgroundColor:
              activePanel === 'participants'
                ? 'var(--p-primary-soft)'
                : 'var(--p-surface-alt)',
            borderColor:
              activePanel === 'participants'
                ? 'var(--p-primary)'
                : 'var(--p-border)',
            color:
              activePanel === 'participants'
                ? 'var(--p-primary-text)'
                : 'var(--p-text)',
          }}
        >
          <Users className="w-3.5 h-3.5" />
          <span>{peersCount}</span>
        </button>

        <LanguageSwitcher compact />
        <ThemeToggle compact />
      </div>
    </header>
  );
}
