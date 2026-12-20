'use client';

import React, { useMemo, useState } from 'react';
import {
  Hand,
  Mic,
  MicOff,
  Monitor,
  Search,
  ShieldCheck,
  UserMinus,
  Video,
  VideoOff,
  X,
} from 'lucide-react';
import { useI18n } from '@/components/providers/LanguageProvider';
import { ClassroomPeer } from './livekit-types';

interface ParticipantsPanelProps {
  peers: ClassroomPeer[];
  canModerate: boolean;
  teacherOnlyMode?: boolean;
  onMutePeer: (identity: string) => Promise<void>;
  onRemovePeer: (identity: string) => Promise<void>;
  onClose: () => void;
}

function ParticipantRow({
  peer,
  canMute,
  canRemove,
  onMutePeer,
  onRemovePeer,
}: {
  peer: ClassroomPeer;
  canMute: boolean;
  canRemove: boolean;
  onMutePeer: (identity: string) => Promise<void>;
  onRemovePeer: (identity: string) => Promise<void>;
}) {
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);

  const handleMuteAudio = async () => {
    if (!peer.isAudioEnabled) return;
    try {
      setBusy(true);
      await onMutePeer(peer.id);
    } finally {
      setBusy(false);
    }
  };

  const handleRemovePeer = async () => {
    try {
      setBusy(true);
      await onRemovePeer(peer.id);
    } finally {
      setBusy(false);
    }
  };

  return (
    <li
      className="flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5"
      style={{
        backgroundColor: 'var(--p-surface-alt)',
        borderColor: peer.isHandRaised ? 'var(--p-accent)' : 'var(--p-border)',
      }}
    >
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="text-sm font-medium truncate">
            {peer.name}
            {peer.isLocal ? ` ${t.classroom.youSuffix}` : ''}
          </span>
        </div>
        <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
          <span
            className="text-[10px] font-semibold px-1.5 py-0.5 rounded"
            style={{
              backgroundColor: peer.isTeacher
                ? 'var(--p-primary-soft)'
                : 'var(--p-surface)',
              color: peer.isTeacher ? 'var(--p-primary-text)' : 'var(--p-muted)',
            }}
          >
            {peer.isTeacher ? t.classroom.roleTeacher : t.classroom.roleStudent}
          </span>

          {peer.isHandRaised && (
            <span
              className="inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded"
              style={{
                backgroundColor: 'var(--p-accent-soft)',
                color: 'var(--p-accent)',
              }}
            >
              <Hand className="w-2.5 h-2.5" />
              {t.classroom.handBadge}
            </span>
          )}

          {peer.isScreenSharing && (
            <span
              className="inline-flex items-center gap-1 text-[10px] font-medium"
              style={{ color: 'var(--p-secondary)' }}
            >
              <Monitor className="w-3 h-3" />
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        {!peer.isLocal && canMute && peer.isAudioEnabled ? (
          <button
            type="button"
            disabled={busy}
            onClick={handleMuteAudio}
            aria-label={t.classroom.micOffLabel}
            className="p-1.5 rounded-lg cursor-pointer transition"
            style={{
              backgroundColor: 'var(--p-surface)',
              color: 'var(--p-secondary)',
            }}
          >
            <Mic className="w-3.5 h-3.5" />
          </button>
        ) : (
          <span
            className="p-1.5 rounded-lg"
            style={{
              color: peer.isAudioEnabled ? 'var(--p-secondary)' : '#DC2626',
            }}
          >
            {peer.isAudioEnabled ? (
              <Mic className="w-3.5 h-3.5" />
            ) : (
              <MicOff className="w-3.5 h-3.5" />
            )}
          </span>
        )}

        <span
          className="p-1.5 rounded-lg"
          style={{
            color: peer.isVideoEnabled ? 'var(--p-secondary)' : 'var(--p-muted)',
          }}
        >
          {peer.isVideoEnabled ? (
            <Video className="w-3.5 h-3.5" />
          ) : (
            <VideoOff className="w-3.5 h-3.5" />
          )}
        </span>

        {!peer.isLocal && canRemove && (
          <button
            type="button"
            disabled={busy}
            onClick={handleRemovePeer}
            aria-label={t.common.delete}
            className="p-1.5 rounded-lg cursor-pointer transition"
            style={{
              backgroundColor: 'var(--p-surface)',
              color: 'var(--p-danger-text)',
            }}
          >
            <UserMinus className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </li>
  );
}

export function ParticipantsPanel({
  peers,
  canModerate,
  teacherOnlyMode = false,
  onMutePeer,
  onRemovePeer,
  onClose,
}: ParticipantsPanelProps) {
  const { locale, t } = useI18n();
  const [query, setQuery] = useState('');

  const hiddenStudentsCount = useMemo(() => {
    if (!teacherOnlyMode) return 0;
    return peers.filter((p) => !p.isTeacher && !p.isLocal).length;
  }, [peers, teacherOnlyMode]);

  const filteredPeers = useMemo(() => {
    const visiblePeers = teacherOnlyMode
      ? peers.filter((p) => p.isTeacher || p.isLocal)
      : peers;
    const q = query.trim().toLowerCase();
    const list = q
      ? visiblePeers.filter((p) => p.name.toLowerCase().includes(q))
      : visiblePeers;
    return [...list].sort((a, b) => {
      const aT = a.isTeacher ? 1 : 0;
      const bT = b.isTeacher ? 1 : 0;
      if (aT !== bT) return bT - aT;
      return a.name.localeCompare(b.name, locale);
    });
  }, [peers, query, locale, teacherOnlyMode]);

  return (
    <aside
      className="w-full sm:w-80 shrink-0 border-l flex flex-col h-full theme-transition"
      style={{
        backgroundColor: 'var(--p-surface)',
        borderColor: 'var(--p-border)',
        color: 'var(--p-text)',
      }}
    >
      <div
        className="h-14 px-4 border-b flex items-center justify-between"
        style={{ borderColor: 'var(--p-border)' }}
      >
        <h2 className="text-sm font-semibold">
          {t.classroom.participantsTitle} ({peers.length})
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label={t.common.close}
          className="p-1.5 rounded-lg cursor-pointer"
          style={{ color: 'var(--p-muted)' }}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-3 border-b" style={{ borderColor: 'var(--p-border)' }}>
        <div className="relative">
          <Search
            className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: 'var(--p-muted)' }}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.classroom.searchParticipants}
            aria-label={t.classroom.searchParticipants}
            className="w-full rounded-xl border pl-9 pr-3 py-2 text-xs focus:outline-none"
            style={{
              backgroundColor: 'var(--p-surface-alt)',
              borderColor: 'var(--p-border)',
              color: 'var(--p-text)',
            }}
          />
        </div>
      </div>

      <ul className="flex-1 overflow-y-auto p-3 space-y-2">
        {teacherOnlyMode && (
          <li
            className="rounded-xl border p-3 text-xs space-y-1"
            style={{
              backgroundColor: 'var(--p-secondary-soft)',
              borderColor: 'var(--p-secondary)',
              color: 'var(--p-text)',
            }}
          >
            <div
              className="flex items-center gap-1.5 font-semibold"
              style={{ color: 'var(--p-secondary)' }}
            >
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span>{t.classroom.privacyBadgeTeacherOnly}</span>
            </div>
            <p className="text-[11px] leading-snug" style={{ color: 'var(--p-muted)' }}>
              {t.classroom.privacyHiddenPeersNote}
            </p>
            {hiddenStudentsCount > 0 && (
              <p className="text-[11px] font-semibold">
                {t.classroom.privacyHiddenCountPrefix} {hiddenStudentsCount}
              </p>
            )}
          </li>
        )}
        {filteredPeers.length === 0 ? (
          <li
            className="text-center text-xs py-8"
            style={{ color: 'var(--p-muted)' }}
          >
            {t.classroom.noParticipantsMatch}
          </li>
        ) : (
          filteredPeers.map((peer) => (
            <ParticipantRow
              key={peer.id}
              peer={peer}
              canMute={canModerate}
              canRemove={canModerate}
              onMutePeer={onMutePeer}
              onRemovePeer={onRemovePeer}
            />
          ))
        )}
      </ul>
    </aside>
  );
}
