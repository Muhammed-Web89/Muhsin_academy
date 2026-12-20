'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Loader2,
  Mic,
  MicOff,
  ShieldCheck,
  User,
  Users,
  Video,
  VideoOff,
} from 'lucide-react';
import { LanguageSwitcher } from '@/components/academy/LanguageSwitcher';
import { ThemeToggle } from '@/components/academy/ThemeToggle';
import { useI18n } from '@/components/providers/LanguageProvider';
import { StudentVisibility } from '@/lib/academy-types';

export interface PreJoinSubmitPayload {
  userName: string;
  audioEnabled: boolean;
  videoEnabled: boolean;
}

interface PreJoinViewProps {
  roomId: string;
  lessonTitle: string;
  mode: 'token' | 'code';
  role: 'teacher' | 'student';
  studentVisibility?: StudentVisibility;
  defaultUserName?: string;
  backHref?: string;
  joining: boolean;
  error: string | null;
  onJoin: (payload: PreJoinSubmitPayload) => Promise<void>;
}

export function PreJoinView({
  roomId,
  lessonTitle,
  mode,
  role,
  studentVisibility = 'all',
  defaultUserName = '',
  backHref = '/ogrenci',
  joining,
  error,
  onJoin,
}: PreJoinViewProps) {
  const { t } = useI18n();
  const [userName, setUserName] = useState(defaultUserName);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [mediaWarning, setMediaWarning] = useState<string | null>(null);
  const [hasVideoTrack, setHasVideoTrack] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopPreviewStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  useEffect(() => {
    let cancelled = false;

    async function initPreview() {
      if (
        typeof navigator === 'undefined' ||
        !navigator.mediaDevices?.getUserMedia
      ) {
        setMediaWarning('HTTPS / localhost');
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });

        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;
        setHasVideoTrack(stream.getVideoTracks().length > 0);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch {
        try {
          const audioOnly = await navigator.mediaDevices.getUserMedia({
            video: false,
            audio: true,
          });
          if (cancelled) {
            audioOnly.getTracks().forEach((track) => track.stop());
            return;
          }
          streamRef.current = audioOnly;
          setVideoEnabled(false);
          setHasVideoTrack(false);
          setMediaWarning(t.classroom.cameraOff);
        } catch {
          if (!cancelled) {
            setVideoEnabled(false);
            setAudioEnabled(false);
            setHasVideoTrack(false);
            setMediaWarning(t.classroom.cameraOff);
          }
        }
      }
    }

    initPreview();

    return () => {
      cancelled = true;
      stopPreviewStream();
    };
  }, [t.classroom.cameraOff]);

  useEffect(() => {
    if (!streamRef.current) return;
    streamRef.current.getVideoTracks().forEach((track) => {
      track.enabled = videoEnabled;
    });
  }, [videoEnabled]);

  useEffect(() => {
    if (!streamRef.current) return;
    streamRef.current.getAudioTracks().forEach((track) => {
      track.enabled = audioEnabled;
    });
  }, [audioEnabled]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = userName.trim();
    if (!trimmed) return;

    stopPreviewStream();
    await onJoin({
      userName: trimmed,
      audioEnabled,
      videoEnabled,
    });
  };

  const roleBadgeLabel =
    mode === 'code'
      ? t.classroom.roleCodeMode
      : role === 'teacher'
        ? t.classroom.roleTeacher
        : t.classroom.roleStudent;

  const roleBadgeStyle =
    mode === 'code'
      ? {
          bg: 'var(--p-accent-soft)',
          border: 'var(--p-accent)',
          color: 'var(--p-accent)',
        }
      : role === 'teacher'
        ? {
            bg: 'var(--p-primary-soft)',
            border: 'var(--p-primary)',
            color: 'var(--p-primary-text)',
          }
        : {
            bg: 'var(--p-secondary-soft)',
            border: 'var(--p-secondary)',
            color: 'var(--p-secondary)',
          };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 sm:p-6 theme-transition"
      style={{ backgroundColor: 'var(--p-bg)', color: 'var(--p-text)' }}
    >
      <div
        className="w-full max-w-4xl rounded-3xl border p-6 sm:p-8 shadow-xl theme-transition"
        style={{
          backgroundColor: 'var(--p-surface)',
          borderColor: 'var(--p-border)',
        }}
      >
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            href={backHref}
            className="inline-flex items-center gap-2 text-xs font-semibold transition"
            style={{ color: 'var(--p-primary-text)' }}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t.common.backToPortal}</span>
          </Link>

          <div className="flex items-center gap-2">
            <span
              className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border"
              style={{
                backgroundColor: roleBadgeStyle.bg,
                borderColor: roleBadgeStyle.border,
                color: roleBadgeStyle.color,
              }}
            >
              {roleBadgeLabel}
            </span>
            <LanguageSwitcher compact />
            <ThemeToggle compact />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 items-center">
          <div className="space-y-3">
            <div
              className="relative aspect-video w-full overflow-hidden rounded-2xl border flex items-center justify-center"
              style={{
                backgroundColor: 'var(--p-surface-alt)',
                borderColor: 'var(--p-border)',
              }}
            >
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className={`h-full w-full object-cover -scale-x-100 ${
                  videoEnabled && hasVideoTrack ? 'block' : 'hidden'
                }`}
              />

              {(!videoEnabled || !hasVideoTrack) && (
                <div
                  className="flex flex-col items-center gap-2.5"
                  style={{ color: 'var(--p-muted)' }}
                >
                  <div
                    className="w-16 h-16 rounded-full border flex items-center justify-center"
                    style={{
                      backgroundColor: 'var(--p-surface)',
                      borderColor: 'var(--p-border)',
                    }}
                  >
                    <User className="w-8 h-8" />
                  </div>
                  <span className="text-xs font-medium">
                    {t.classroom.cameraOff}
                  </span>
                </div>
              )}

              <div
                className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2.5 rounded-full border px-3 py-1.5 shadow-md backdrop-blur-md"
                style={{
                  backgroundColor: 'var(--p-surface)',
                  borderColor: 'var(--p-border)',
                }}
              >
                <button
                  type="button"
                  onClick={() => setAudioEnabled((prev) => !prev)}
                  aria-pressed={audioEnabled}
                  aria-label={t.classroom.micLabel}
                  className="p-2 rounded-full transition cursor-pointer text-white"
                  style={{
                    backgroundColor: audioEnabled
                      ? 'var(--p-primary)'
                      : '#DC2626',
                  }}
                >
                  {audioEnabled ? (
                    <Mic className="w-4 h-4" />
                  ) : (
                    <MicOff className="w-4 h-4" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setVideoEnabled((prev) => !prev)}
                  aria-pressed={videoEnabled}
                  aria-label={t.classroom.camLabel}
                  className="p-2 rounded-full transition cursor-pointer text-white"
                  style={{
                    backgroundColor: videoEnabled
                      ? 'var(--p-primary)'
                      : '#DC2626',
                  }}
                >
                  {videoEnabled ? (
                    <Video className="w-4 h-4" />
                  ) : (
                    <VideoOff className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {mediaWarning && (
              <div
                className="flex items-start gap-2 rounded-xl border px-3 py-2 text-xs"
                style={{
                  backgroundColor: 'var(--p-accent-soft)',
                  borderColor: 'var(--p-accent)',
                  color: 'var(--p-text)',
                }}
              >
                <AlertCircle
                  className="w-4 h-4 shrink-0 mt-0.5"
                  style={{ color: 'var(--p-accent)' }}
                />
                <span>{mediaWarning}</span>
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <div
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider"
                style={{ color: 'var(--p-primary-text)' }}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>{t.classroom.preJoinHeader}</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold mt-1 break-words">
                {lessonTitle}
              </h1>
              <p
                className="text-xs font-mono mt-1"
                style={{ color: 'var(--p-muted)' }}
              >
                {roomId}
              </p>
            </div>

            <div>
              <label
                htmlFor="participant-name"
                className="block text-sm font-medium mb-1.5"
              >
                {t.classroom.preJoinNameLabel}
              </label>
              <input
                id="participant-name"
                type="text"
                placeholder={t.classroom.preJoinNamePlaceholder}
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none"
                style={{
                  backgroundColor: 'var(--p-surface-alt)',
                  borderColor: 'var(--p-border)',
                  color: 'var(--p-text)',
                }}
                autoFocus
                required
              />
            </div>

            <div
              className="rounded-xl border px-3.5 py-2.5 text-xs flex items-start gap-2 leading-relaxed"
              style={{
                backgroundColor:
                  studentVisibility === 'teacher_only'
                    ? 'var(--p-secondary-soft)'
                    : 'var(--p-primary-soft)',
                borderColor:
                  studentVisibility === 'teacher_only'
                    ? 'var(--p-secondary)'
                    : 'var(--p-primary)',
                color: 'var(--p-text)',
              }}
            >
              {studentVisibility === 'teacher_only' ? (
                <ShieldCheck
                  className="w-4 h-4 shrink-0 mt-0.5"
                  style={{ color: 'var(--p-secondary)' }}
                />
              ) : (
                <Users
                  className="w-4 h-4 shrink-0 mt-0.5"
                  style={{ color: 'var(--p-primary)' }}
                />
              )}
              <span>
                {studentVisibility === 'teacher_only'
                  ? role === 'teacher'
                    ? t.classroom.privacyTeacherBanner
                    : t.classroom.privacyStudentBanner
                  : t.classroom.privacyAllBanner}
              </span>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed"
                style={{
                  backgroundColor: 'var(--p-danger-bg)',
                  borderColor: 'var(--p-danger-border)',
                  color: 'var(--p-danger-text)',
                }}
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={joining || !userName.trim()}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ backgroundColor: 'var(--p-primary)' }}
            >
              {joining ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{t.classroom.preJoinConnecting}</span>
                </>
              ) : (
                <span>{t.classroom.preJoinJoinBtn}</span>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
