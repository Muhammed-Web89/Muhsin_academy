'use client';

import React, { useEffect, useRef } from 'react';
import { Hand, MicOff } from 'lucide-react';
import { useI18n } from '@/components/providers/LanguageProvider';
import { ClassroomPeer } from './livekit-types';

interface VideoTileProps {
  peer: ClassroomPeer;
  compact?: boolean;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function VideoTile({ peer, compact = false }: VideoTileProps) {
  const { t } = useI18n();
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const el = videoRef.current;
    const track = peer.videoTrack;
    if (!el || !track) return;

    track.attach(el);
    return () => {
      track.detach(el);
    };
  }, [peer.videoTrack]);

  const showVideo = Boolean(peer.isVideoEnabled && peer.videoTrack);

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border transition-all duration-200 flex items-center justify-center ${
        compact ? 'aspect-video shrink-0 w-56 md:w-full' : 'w-full h-full min-h-[180px]'
      }`}
      style={{
        backgroundColor: 'var(--p-surface)',
        borderColor: peer.isSpeaking ? 'var(--p-secondary)' : 'var(--p-border)',
        boxShadow: peer.isSpeaking
          ? '0 0 0 2px var(--p-secondary-soft)'
          : '0 1px 2px rgba(15, 23, 42, 0.06)',
      }}
    >
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        className={`h-full w-full object-cover ${
          peer.isLocal ? '-scale-x-100' : ''
        } ${showVideo ? 'block' : 'hidden'}`}
      />

      {!showVideo && (
        <div className="flex flex-col items-center justify-center gap-2">
          <div
            className={`rounded-full flex items-center justify-center font-semibold border ${
              compact ? 'w-12 h-12 text-sm' : 'w-20 h-20 text-xl'
            }`}
            style={{
              backgroundColor: peer.isTeacher
                ? 'var(--p-primary-soft)'
                : 'var(--p-surface-alt)',
              borderColor: peer.isTeacher ? 'var(--p-primary)' : 'var(--p-border)',
              color: peer.isTeacher ? 'var(--p-primary-text)' : 'var(--p-text)',
            }}
          >
            {getInitials(peer.name)}
          </div>
        </div>
      )}

      {peer.isHandRaised && (
        <div
          className="absolute top-2.5 right-2.5 z-10 inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold shadow-sm"
          style={{
            backgroundColor: 'var(--p-accent-soft)',
            borderColor: 'var(--p-accent)',
            color: 'var(--p-accent)',
          }}
        >
          <Hand className="w-3 h-3" />
          <span>{t.classroom.handBadge}</span>
        </div>
      )}

      <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-slate-950/80 via-slate-950/45 to-transparent flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-xs font-medium text-white truncate">
            {peer.name}
            {peer.isLocal ? ` ${t.classroom.youSuffix}` : ''}
          </span>
          <span
            className="shrink-0 px-1.5 py-0.5 rounded text-[10px] font-semibold"
            style={{
              backgroundColor: peer.isTeacher
                ? 'rgba(37, 99, 235, 0.85)'
                : 'rgba(15, 23, 42, 0.75)',
              color: '#FFFFFF',
            }}
          >
            {peer.isTeacher ? t.classroom.roleTeacher : t.classroom.roleStudent}
          </span>
        </div>

        {!peer.isAudioEnabled && (
          <span
            title={t.classroom.micOffLabel}
            className="w-6 h-6 rounded-full bg-rose-600 text-white flex items-center justify-center shrink-0"
          >
            <MicOff className="w-3.5 h-3.5" />
          </span>
        )}
      </div>
    </div>
  );
}
