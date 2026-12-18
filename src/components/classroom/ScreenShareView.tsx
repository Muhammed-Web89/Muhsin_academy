'use client';

import React, { useEffect, useRef } from 'react';
import { Maximize2, Monitor } from 'lucide-react';
import { useI18n } from '@/components/providers/LanguageProvider';
import { ClassroomPeer } from './livekit-types';

interface ScreenShareViewProps {
  peer: ClassroomPeer;
}

export function ScreenShareView({ peer }: ScreenShareViewProps) {
  const { t } = useI18n();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const el = videoRef.current;
    const track = peer.screenShareTrack;
    if (!el || !track) return;

    track.attach(el);
    return () => {
      track.detach(el);
    };
  }, [peer.screenShareTrack]);

  const handleFullscreen = async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await el.requestFullscreen();
      }
    } catch {
      // Ignore fullscreen errors
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full rounded-2xl border bg-slate-950 overflow-hidden flex items-center justify-center"
      style={{ borderColor: 'var(--p-border)' }}
    >
      <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between gap-2 pointer-events-none">
        <div
          className="inline-flex items-center gap-2 rounded-full backdrop-blur-md border px-3 py-1.5 text-xs font-medium pointer-events-auto shadow-sm"
          style={{
            backgroundColor: 'var(--p-surface)',
            borderColor: 'var(--p-border)',
            color: 'var(--p-text)',
          }}
        >
          <Monitor
            className="w-3.5 h-3.5"
            style={{ color: 'var(--p-secondary)' }}
          />
          <span>
            {peer.name} {t.classroom.screenSharingBanner}
          </span>
        </div>

        <button
          type="button"
          onClick={handleFullscreen}
          aria-label="Fullscreen"
          className="p-2 rounded-lg border transition pointer-events-auto cursor-pointer shadow-sm"
          style={{
            backgroundColor: 'var(--p-surface)',
            borderColor: 'var(--p-border)',
            color: 'var(--p-text)',
          }}
        >
          <Maximize2 className="w-4 h-4" />
        </button>
      </div>

      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        className="w-full h-full object-contain"
      />
    </div>
  );
}
