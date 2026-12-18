'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Hand,
  LogOut,
  MessageSquare,
  Mic,
  MicOff,
  MonitorOff,
  MonitorUp,
  Power,
  Settings,
  Video,
  VideoOff,
} from 'lucide-react';
import { useI18n } from '@/components/providers/LanguageProvider';
import { ClassroomSidePanel } from './ClassroomHeader';
import { DeviceSettingsModal } from './DeviceSettingsModal';

interface ControlBarProps {
  canEndRoom: boolean;
  isLocalAudioEnabled: boolean;
  isLocalVideoEnabled: boolean;
  isLocalScreenShared: boolean;
  isHandRaised: boolean;
  messagesCount: number;
  activePanel: ClassroomSidePanel;
  onToggleAudio: () => Promise<void>;
  onToggleVideo: () => Promise<void>;
  onToggleHand: () => Promise<void>;
  onToggleScreenShare: () => Promise<void>;
  onTogglePanel: (panel: Exclude<ClassroomSidePanel, 'none'>) => void;
  onLeave: () => Promise<void>;
  onEndRoom: () => Promise<void>;
  onSwitchDevice: (kind: MediaDeviceKind, deviceId: string) => Promise<void>;
}

export function ControlBar({
  canEndRoom,
  isLocalAudioEnabled,
  isLocalVideoEnabled,
  isLocalScreenShared,
  isHandRaised,
  messagesCount,
  activePanel,
  onToggleAudio,
  onToggleVideo,
  onToggleHand,
  onToggleScreenShare,
  onTogglePanel,
  onLeave,
  onEndRoom,
  onSwitchDevice,
}: ControlBarProps) {
  const { t } = useI18n();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [confirmEndOpen, setConfirmEndOpen] = useState(false);
  const [endingRoom, setEndingRoom] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const endDialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = endDialogRef.current;
    if (!dialog) return;

    if (confirmEndOpen && !dialog.open) {
      dialog.showModal();
    } else if (!confirmEndOpen && dialog.open) {
      dialog.close();
    }
  }, [confirmEndOpen]);

  const handleAction = async (fn: () => Promise<void>) => {
    setActionError(null);
    try {
      await fn();
    } catch (err) {
      if (
        err instanceof Error &&
        !err.message.toLowerCase().includes('permission denied by system')
      ) {
        setActionError(err.message);
        setTimeout(() => setActionError(null), 3500);
      }
    }
  };

  const handleEndRoomConfirm = async () => {
    try {
      setEndingRoom(true);
      await onEndRoom();
      setConfirmEndOpen(false);
    } catch (err) {
      if (err instanceof Error) {
        setActionError(err.message);
      }
      setConfirmEndOpen(false);
    } finally {
      setEndingRoom(false);
    }
  };

  return (
    <>
      <footer
        className="shrink-0 border-t px-3 sm:px-6 py-3 theme-transition"
        style={{
          backgroundColor: 'var(--p-surface)',
          borderColor: 'var(--p-border)',
          color: 'var(--p-text)',
        }}
      >
        {actionError && (
          <p
            role="status"
            className="mb-2 text-center text-xs font-medium"
            style={{ color: 'var(--p-accent)' }}
          >
            {actionError}
          </p>
        )}

        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
          {/* Mic */}
          <button
            type="button"
            onClick={() => handleAction(onToggleAudio)}
            aria-pressed={isLocalAudioEnabled}
            title={
              isLocalAudioEnabled ? t.classroom.micLabel : t.classroom.micOffLabel
            }
            className="inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition cursor-pointer"
            style={{
              backgroundColor: isLocalAudioEnabled
                ? 'var(--p-surface-alt)'
                : '#DC2626',
              borderColor: isLocalAudioEnabled ? 'var(--p-border)' : '#DC2626',
              color: isLocalAudioEnabled ? 'var(--p-text)' : '#FFFFFF',
            }}
          >
            {isLocalAudioEnabled ? (
              <Mic className="w-4 h-4" />
            ) : (
              <MicOff className="w-4 h-4" />
            )}
            <span className="hidden sm:inline">
              {isLocalAudioEnabled ? t.classroom.micLabel : t.classroom.micOffLabel}
            </span>
          </button>

          {/* Camera */}
          <button
            type="button"
            onClick={() => handleAction(onToggleVideo)}
            aria-pressed={isLocalVideoEnabled}
            title={
              isLocalVideoEnabled ? t.classroom.camLabel : t.classroom.camOffLabel
            }
            className="inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition cursor-pointer"
            style={{
              backgroundColor: isLocalVideoEnabled
                ? 'var(--p-surface-alt)'
                : '#DC2626',
              borderColor: isLocalVideoEnabled ? 'var(--p-border)' : '#DC2626',
              color: isLocalVideoEnabled ? 'var(--p-text)' : '#FFFFFF',
            }}
          >
            {isLocalVideoEnabled ? (
              <Video className="w-4 h-4" />
            ) : (
              <VideoOff className="w-4 h-4" />
            )}
            <span className="hidden sm:inline">
              {isLocalVideoEnabled ? t.classroom.camLabel : t.classroom.camOffLabel}
            </span>
          </button>

          {/* Hand Raise */}
          <button
            type="button"
            onClick={() => handleAction(onToggleHand)}
            aria-pressed={isHandRaised}
            title={
              isHandRaised ? t.classroom.handRaised : t.classroom.handRaise
            }
            className="inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition cursor-pointer"
            style={{
              backgroundColor: isHandRaised
                ? 'var(--p-accent-soft)'
                : 'var(--p-primary-soft)',
              borderColor: isHandRaised ? 'var(--p-accent)' : 'var(--p-primary)',
              color: isHandRaised ? 'var(--p-accent)' : 'var(--p-primary-text)',
            }}
          >
            <Hand className="w-4 h-4" />
            <span className="hidden sm:inline">
              {isHandRaised ? t.classroom.handRaised : t.classroom.handRaise}
            </span>
          </button>

          {/* Screen Share */}
          <button
            type="button"
            onClick={() => handleAction(onToggleScreenShare)}
            aria-pressed={isLocalScreenShared}
            title={
              isLocalScreenShared
                ? t.classroom.stopShare
                : t.classroom.screenShare
            }
            className="inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition cursor-pointer"
            style={{
              backgroundColor: isLocalScreenShared
                ? 'var(--p-secondary)'
                : 'var(--p-surface-alt)',
              borderColor: isLocalScreenShared
                ? 'var(--p-secondary)'
                : 'var(--p-border)',
              color: isLocalScreenShared ? '#FFFFFF' : 'var(--p-text)',
            }}
          >
            {isLocalScreenShared ? (
              <MonitorOff className="w-4 h-4" />
            ) : (
              <MonitorUp className="w-4 h-4" />
            )}
            <span className="hidden md:inline">
              {isLocalScreenShared
                ? t.classroom.stopShare
                : t.classroom.screenShare}
            </span>
          </button>

          {/* Book Drawer */}
          <button
            type="button"
            onClick={() => onTogglePanel('book')}
            aria-pressed={activePanel === 'book'}
            title={t.classroom.bookTitle}
            className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition cursor-pointer"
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
            <BookOpen className="w-4 h-4" />
            <span className="hidden lg:inline">{t.classroom.bookShort}</span>
          </button>

          {/* Chat */}
          <button
            type="button"
            onClick={() => onTogglePanel('chat')}
            aria-pressed={activePanel === 'chat'}
            title={t.classroom.chatTitle}
            className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition cursor-pointer"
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
            <MessageSquare className="w-4 h-4" />
            {messagesCount > 0 && <span>{messagesCount}</span>}
          </button>

          {/* Device Settings */}
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            title={t.classroom.settingsTitle}
            aria-label={t.classroom.settingsTitle}
            className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition cursor-pointer"
            style={{
              backgroundColor: 'var(--p-surface-alt)',
              borderColor: 'var(--p-border)',
              color: 'var(--p-text)',
            }}
          >
            <Settings className="w-4 h-4" />
          </button>

          {/* Leave */}
          <button
            type="button"
            onClick={() => void onLeave()}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-600 hover:bg-rose-500 px-3.5 py-2.5 text-xs font-semibold text-white transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>{t.classroom.leaveBtn}</span>
          </button>

          {/* End Room (Teacher) */}
          {canEndRoom && (
            <button
              type="button"
              onClick={() => setConfirmEndOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition cursor-pointer"
              style={{
                backgroundColor: 'var(--p-danger-bg)',
                borderColor: 'var(--p-danger-border)',
                color: 'var(--p-danger-text)',
              }}
            >
              <Power className="w-4 h-4" />
              <span className="hidden sm:inline">{t.classroom.endRoomBtn}</span>
            </button>
          )}
        </div>
      </footer>

      <DeviceSettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onSwitchDevice={onSwitchDevice}
      />

      {/* End Room Confirmation Dialog */}
      <dialog
        ref={endDialogRef}
        onClose={() => setConfirmEndOpen(false)}
        onClick={(e) => {
          if (e.target === endDialogRef.current) setConfirmEndOpen(false);
        }}
        className="m-auto w-full max-w-sm rounded-2xl border p-6 shadow-2xl"
        style={{
          backgroundColor: 'var(--p-surface)',
          borderColor: 'var(--p-border)',
          color: 'var(--p-text)',
        }}
      >
        <h2 className="text-base font-semibold">{t.classroom.endDialogTitle}</h2>
        <p
          className="mt-2 text-xs leading-relaxed"
          style={{ color: 'var(--p-muted)' }}
        >
          {t.classroom.endDialogDesc}
        </p>
        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={() => setConfirmEndOpen(false)}
            className="rounded-xl border px-3.5 py-2 text-xs font-semibold transition cursor-pointer"
            style={{
              backgroundColor: 'var(--p-surface-alt)',
              borderColor: 'var(--p-border)',
              color: 'var(--p-text)',
            }}
          >
            {t.common.cancel}
          </button>
          <button
            type="button"
            disabled={endingRoom}
            onClick={handleEndRoomConfirm}
            className="rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-60 px-3.5 py-2 text-xs font-semibold text-white transition cursor-pointer"
          >
            {endingRoom ? t.classroom.endingBtn : t.classroom.confirmEndBtn}
          </button>
        </div>
      </dialog>
    </>
  );
}
