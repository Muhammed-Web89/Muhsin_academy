'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Room } from 'livekit-client';
import { Settings, X } from 'lucide-react';
import { useI18n } from '@/components/providers/LanguageProvider';

interface DeviceSettingsModalProps {
  open: boolean;
  onClose: () => void;
  onSwitchDevice: (kind: MediaDeviceKind, deviceId: string) => Promise<void>;
}

export function DeviceSettingsModal({
  open,
  onClose,
  onSwitchDevice,
}: DeviceSettingsModalProps) {
  const { t } = useI18n();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [videoInputs, setVideoInputs] = useState<MediaDeviceInfo[]>([]);
  const [audioInputs, setAudioInputs] = useState<MediaDeviceInfo[]>([]);
  const [audioOutputs, setAudioOutputs] = useState<MediaDeviceInfo[]>([]);
  const [selectedVideo, setSelectedVideo] = useState('');
  const [selectedAudioIn, setSelectedAudioIn] = useState('');
  const [selectedAudioOut, setSelectedAudioOut] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    let active = true;

    async function loadDevices() {
      try {
        const [vids, mics, spks] = await Promise.all([
          Room.getLocalDevices('videoinput', false),
          Room.getLocalDevices('audioinput', false),
          Room.getLocalDevices('audiooutput', false),
        ]);
        if (!active) return;
        setVideoInputs(vids);
        setAudioInputs(mics);
        setAudioOutputs(spks);
        if (vids[0]?.deviceId && !selectedVideo) setSelectedVideo(vids[0].deviceId);
        if (mics[0]?.deviceId && !selectedAudioIn) setSelectedAudioIn(mics[0].deviceId);
        if (spks[0]?.deviceId && !selectedAudioOut) setSelectedAudioOut(spks[0].deviceId);
      } catch (err) {
        if (active && err instanceof Error) {
          setErrorMsg(err.message);
        }
      }
    }

    void loadDevices();
    return () => {
      active = false;
    };
  }, [open, selectedVideo, selectedAudioIn, selectedAudioOut]);

  const handleDeviceChange = async (kind: MediaDeviceKind, deviceId: string) => {
    setErrorMsg(null);
    if (kind === 'videoinput') setSelectedVideo(deviceId);
    if (kind === 'audioinput') setSelectedAudioIn(deviceId);
    if (kind === 'audiooutput') setSelectedAudioOut(deviceId);

    try {
      await onSwitchDevice(kind, deviceId);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '');
    }
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="m-auto w-full max-w-md rounded-2xl border p-0 shadow-2xl"
      style={{
        backgroundColor: 'var(--p-surface)',
        borderColor: 'var(--p-border)',
        color: 'var(--p-text)',
      }}
    >
      <div
        className="flex items-center justify-between border-b px-5 py-4"
        style={{ borderColor: 'var(--p-border)' }}
      >
        <div className="flex items-center gap-2">
          <Settings className="w-4 h-4" style={{ color: 'var(--p-primary)' }} />
          <h2 className="text-sm font-semibold">{t.classroom.settingsTitle}</h2>
        </div>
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

      <div className="p-5 space-y-4">
        <div>
          <label
            htmlFor="select-camera"
            className="block text-xs font-medium mb-1.5"
            style={{ color: 'var(--p-muted)' }}
          >
            {t.classroom.cameraSelectLabel}
          </label>
          <select
            id="select-camera"
            value={selectedVideo}
            onChange={(e) => handleDeviceChange('videoinput', e.target.value)}
            className="w-full rounded-xl border px-3 py-2 text-sm focus:outline-none"
            style={{
              backgroundColor: 'var(--p-surface-alt)',
              borderColor: 'var(--p-border)',
              color: 'var(--p-text)',
            }}
          >
            {videoInputs.length === 0 ? (
              <option value="">{t.classroom.noCamera}</option>
            ) : (
              videoInputs.map((device, idx) => (
                <option key={device.deviceId || idx} value={device.deviceId}>
                  {device.label || `${t.classroom.cameraSelectLabel} ${idx + 1}`}
                </option>
              ))
            )}
          </select>
        </div>

        <div>
          <label
            htmlFor="select-mic"
            className="block text-xs font-medium mb-1.5"
            style={{ color: 'var(--p-muted)' }}
          >
            {t.classroom.micSelectLabel}
          </label>
          <select
            id="select-mic"
            value={selectedAudioIn}
            onChange={(e) => handleDeviceChange('audioinput', e.target.value)}
            className="w-full rounded-xl border px-3 py-2 text-sm focus:outline-none"
            style={{
              backgroundColor: 'var(--p-surface-alt)',
              borderColor: 'var(--p-border)',
              color: 'var(--p-text)',
            }}
          >
            {audioInputs.length === 0 ? (
              <option value="">{t.classroom.noMic}</option>
            ) : (
              audioInputs.map((device, idx) => (
                <option key={device.deviceId || idx} value={device.deviceId}>
                  {device.label || `${t.classroom.micSelectLabel} ${idx + 1}`}
                </option>
              ))
            )}
          </select>
        </div>

        {audioOutputs.length > 0 && (
          <div>
            <label
              htmlFor="select-speaker"
              className="block text-xs font-medium mb-1.5"
              style={{ color: 'var(--p-muted)' }}
            >
              {t.classroom.speakerSelectLabel}
            </label>
            <select
              id="select-speaker"
              value={selectedAudioOut}
              onChange={(e) => handleDeviceChange('audiooutput', e.target.value)}
              className="w-full rounded-xl border px-3 py-2 text-sm focus:outline-none"
              style={{
                backgroundColor: 'var(--p-surface-alt)',
                borderColor: 'var(--p-border)',
                color: 'var(--p-text)',
              }}
            >
              {audioOutputs.map((device, idx) => (
                <option key={device.deviceId || idx} value={device.deviceId}>
                  {device.label || `${t.classroom.speakerSelectLabel} ${idx + 1}`}
                </option>
              ))}
            </select>
          </div>
        )}

        {errorMsg && (
          <p
            role="alert"
            className="rounded-xl border px-3 py-2 text-xs"
            style={{
              backgroundColor: 'var(--p-danger-bg)',
              borderColor: 'var(--p-danger-border)',
              color: 'var(--p-danger-text)',
            }}
          >
            {errorMsg}
          </p>
        )}

        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-4 py-2 text-xs font-semibold text-white transition cursor-pointer"
            style={{ backgroundColor: 'var(--p-primary)' }}
          >
            {t.classroom.doneBtn}
          </button>
        </div>
      </div>
    </dialog>
  );
}
