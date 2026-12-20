'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ConnectionState,
  Participant,
  RemoteParticipant,
  RemoteTrackPublication,
  Room,
  RoomEvent,
  Track,
} from 'livekit-client';
import { ArrowLeft, CheckCircle2, RotateCcw } from 'lucide-react';
import { useI18n } from '@/components/providers/LanguageProvider';
import { StudentVisibility } from '@/lib/academy-types';
import { BookDrawer } from './BookDrawer';
import { ChatPanel } from './ChatPanel';
import { ClassroomHeader, ClassroomSidePanel } from './ClassroomHeader';
import { ControlBar } from './ControlBar';
import {
  ClassroomChatMessage,
  ClassroomPeer,
  ClassroomRoomStatus,
  ClassroomToast,
} from './livekit-types';
import { ParticipantsPanel } from './ParticipantsPanel';
import { PreJoinSubmitPayload, PreJoinView } from './PreJoinView';
import { RoomNotifications } from './RoomNotifications';
import { VideoStage } from './VideoStage';

interface ClassroomClientProps {
  roomId: string;
  initialRole: 'teacher' | 'student';
  mode: 'token' | 'code';
  lessonTitle: string;
  studentVisibility?: StudentVisibility;
  defaultUserName?: string;
  backHref?: string;
}

interface ParsedMetadata {
  role?: string;
  handRaised?: boolean;
}

function parseMetadata(raw?: string): ParsedMetadata {
  if (!raw) return {};
  try {
    return JSON.parse(raw) as ParsedMetadata;
  } catch {
    return {};
  }
}

function RemoteAudioElement({ track }: { track: Track }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    track.attach(el);
    return () => {
      track.detach(el);
    };
  }, [track]);

  return <audio ref={audioRef} autoPlay playsInline className="hidden" />;
}

export function ClassroomClient({
  roomId,
  initialRole,
  mode,
  lessonTitle,
  studentVisibility = 'all',
  defaultUserName = '',
  backHref = '/ogrenci',
}: ClassroomClientProps) {
  const { t } = useI18n();
  const roomRef = useRef<Room | null>(null);
  const localLeaveRef = useRef(false);
  const handRaisedMapRef = useRef<Map<string, boolean>>(new Map());
  const localRoleIsTeacherRef = useRef(initialRole === 'teacher');

  const [effectiveVisibility, setEffectiveVisibility] =
    useState<StudentVisibility>(studentVisibility);
  const restrictPeerVideos =
    initialRole === 'student' && effectiveVisibility === 'teacher_only';
  const restrictPeerVideosRef = useRef(restrictPeerVideos);

  useEffect(() => {
    restrictPeerVideosRef.current = restrictPeerVideos;
  }, [restrictPeerVideos]);

  const [isConnected, setIsConnected] = useState(false);
  const [roomStatus, setRoomStatus] =
    useState<ClassroomRoomStatus>('disconnected');
  const [peers, setPeers] = useState<ClassroomPeer[]>([]);
  const [messages, setMessages] = useState<ClassroomChatMessage[]>([]);
  const [toasts, setToasts] = useState<ClassroomToast[]>([]);
  const [isLocalAudioEnabled, setIsLocalAudioEnabled] = useState(false);
  const [isLocalVideoEnabled, setIsLocalVideoEnabled] = useState(false);
  const [isLocalScreenShared, setIsLocalScreenShared] = useState(false);
  const [isHandRaised, setIsHandRaised] = useState(false);

  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [hasLeft, setHasLeft] = useState(false);
  const [endedReason, setEndedReason] = useState<string | null>(null);
  const [activePanel, setActivePanel] = useState<ClassroomSidePanel>('none');

  const canModerate = initialRole === 'teacher';

  const pushToast = useCallback(
    (message: string, tone: ClassroomToast['tone'] = 'info') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 4000);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const syncFromRoom = useCallback((room: Room | null) => {
    if (!room) {
      setPeers([]);
      setIsLocalAudioEnabled(false);
      setIsLocalVideoEnabled(false);
      setIsLocalScreenShared(false);
      return;
    }

    const activeSpeakerIds = new Set(
      room.activeSpeakers.map((p) => p.identity)
    );

    const buildPeer = (p: Participant, isLocal: boolean): ClassroomPeer => {
      const meta = parseMetadata(p.metadata);
      const isTeacher =
        meta.role === 'teacher' ||
        meta.role === 'admin' ||
        (isLocal && localRoleIsTeacherRef.current);

      const camPub = p.getTrackPublication(Track.Source.Camera);
      const micPub = p.getTrackPublication(Track.Source.Microphone);
      const screenPub = p.getTrackPublication(Track.Source.ScreenShare);

      const hideRemoteVideo =
        restrictPeerVideosRef.current && !isLocal && !isTeacher;

      const videoTrack = hideRemoteVideo ? null : (camPub?.track ?? null);
      const audioTrack = micPub?.track ?? null;
      const screenShareTrack = hideRemoteVideo
        ? null
        : (screenPub?.track ?? null);

      const isVideoEnabled = hideRemoteVideo
        ? false
        : Boolean(videoTrack && !camPub?.isMuted);
      const isAudioEnabled = Boolean(audioTrack && !micPub?.isMuted);
      const isScreenSharing = hideRemoteVideo
        ? false
        : Boolean(screenShareTrack && !screenPub?.isMuted);
      const raised =
        handRaisedMapRef.current.get(p.identity) ?? Boolean(meta.handRaised);

      return {
        id: p.identity,
        name: p.name || p.identity,
        isLocal,
        isTeacher,
        isAudioEnabled,
        isVideoEnabled,
        isSpeaking: activeSpeakerIds.has(p.identity),
        isHandRaised: raised,
        isScreenSharing,
        videoTrack,
        audioTrack,
        screenShareTrack,
      };
    };

    const localPeer = buildPeer(room.localParticipant, true);
    const remotes = Array.from(room.remoteParticipants.values()).map((rp) =>
      buildPeer(rp, false)
    );

    setPeers([localPeer, ...remotes]);
    setIsLocalAudioEnabled(localPeer.isAudioEnabled);
    setIsLocalVideoEnabled(localPeer.isVideoEnabled);
    setIsLocalScreenShared(localPeer.isScreenSharing);
  }, []);

  useEffect(() => {
    const handleBeforeUnload = () => {
      if (roomRef.current) {
        localLeaveRef.current = true;
        void roomRef.current.disconnect();
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      if (roomRef.current) {
        localLeaveRef.current = true;
        void roomRef.current.disconnect();
        roomRef.current = null;
      }
    };
  }, []);

  const handleTogglePanel = useCallback(
    (panel: Exclude<ClassroomSidePanel, 'none'>) => {
      setActivePanel((prev) => (prev === panel ? 'none' : panel));
    },
    []
  );

  const handleJoin = async ({
    userName,
    audioEnabled,
    videoEnabled,
  }: PreJoinSubmitPayload) => {
    setJoinError(null);
    setHasLeft(false);
    setEndedReason(null);
    localLeaveRef.current = false;
    handRaisedMapRef.current.clear();
    setMessages([]);
    setIsHandRaised(false);

    try {
      setJoining(true);
      setRoomStatus('connecting');

      const res = await fetch('/api/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roomId, userName }),
      });

      const data = (await res.json()) as {
        token?: string;
        serverUrl?: string;
        studentVisibility?: StudentVisibility;
        error?: string;
      };

      if (!res.ok || !data.token || !data.serverUrl) {
        throw new Error(
          data.error || 'Sınıfa katılmak için yetki token’ı alınamadı.'
        );
      }

      const resolvedVisibility: StudentVisibility =
        data.studentVisibility === 'teacher_only'
          ? 'teacher_only'
          : data.studentVisibility === 'all'
            ? 'all'
            : effectiveVisibility;
      setEffectiveVisibility(resolvedVisibility);
      const shouldRestrictPeerVideo =
        initialRole === 'student' && resolvedVisibility === 'teacher_only';
      restrictPeerVideosRef.current = shouldRestrictPeerVideo;

      if (roomRef.current) {
        await roomRef.current.disconnect();
      }

      const room = new Room({
        adaptiveStream: true,
        dynacast: true,
      });
      roomRef.current = room;

      const isRemoteTeacher = (p: RemoteParticipant): boolean => {
        const meta = parseMetadata(p.metadata);
        return meta.role === 'teacher' || meta.role === 'admin';
      };

      // WebRTC-level enforcement: in teacher_only mode, students NEVER subscribe
      // to other students' camera or screen-share video tracks (audio stays subscribed).
      const applyPrivacyForParticipant = (p: RemoteParticipant) => {
        if (!restrictPeerVideosRef.current) return;
        const remoteTeacher = isRemoteTeacher(p);
        for (const pub of p.trackPublications.values()) {
          const remotePub = pub as RemoteTrackPublication;
          if (remoteTeacher) {
            remotePub.setSubscribed(true);
          } else {
            const allowAudioOnly =
              remotePub.source === Track.Source.Microphone;
            remotePub.setSubscribed(allowAudioOnly);
          }
        }
      };

      const applyPrivacyForRoom = () => {
        if (!restrictPeerVideosRef.current) return;
        for (const rp of room.remoteParticipants.values()) {
          applyPrivacyForParticipant(rp);
        }
      };

      const refresh = () => syncFromRoom(room);

      room.on(RoomEvent.ParticipantConnected, (p: RemoteParticipant) => {
        applyPrivacyForParticipant(p);
        refresh();
        if (!restrictPeerVideosRef.current || isRemoteTeacher(p)) {
          pushToast(`${p.name || p.identity} ${t.classroom.peerJoinedToast}`);
        }
      });

      room.on(RoomEvent.ParticipantDisconnected, (p: RemoteParticipant) => {
        handRaisedMapRef.current.delete(p.identity);
        refresh();
        if (!restrictPeerVideosRef.current || isRemoteTeacher(p)) {
          pushToast(`${p.name || p.identity} ${t.classroom.peerLeftToast}`);
        }
      });

      room.on(
        RoomEvent.TrackPublished,
        (_pub: RemoteTrackPublication, p: RemoteParticipant) => {
          applyPrivacyForParticipant(p);
          refresh();
        }
      );

      room.on(RoomEvent.TrackSubscribed, refresh);
      room.on(RoomEvent.TrackUnsubscribed, refresh);
      room.on(RoomEvent.TrackMuted, refresh);
      room.on(RoomEvent.TrackUnmuted, refresh);
      room.on(RoomEvent.LocalTrackPublished, refresh);
      room.on(RoomEvent.LocalTrackUnpublished, refresh);
      room.on(RoomEvent.ParticipantMetadataChanged, () => {
        applyPrivacyForRoom();
        refresh();
      });
      room.on(RoomEvent.ActiveSpeakersChanged, refresh);

      room.on(RoomEvent.ConnectionStateChanged, (state: ConnectionState) => {
        if (state === ConnectionState.Connected) {
          setRoomStatus('connected');
        } else if (state === ConnectionState.Reconnecting) {
          setRoomStatus('reconnecting');
          pushToast(t.classroom.reconnectingToast, 'warning');
        } else if (state === ConnectionState.Disconnected) {
          setRoomStatus('disconnected');
        } else {
          setRoomStatus('connecting');
        }
      });

      room.on(RoomEvent.Reconnected, () => {
        setRoomStatus('connected');
        pushToast(t.classroom.reconnectedToast, 'info');
        refresh();
      });

      room.on(
        RoomEvent.DataReceived,
        (payload: Uint8Array, participant?: RemoteParticipant) => {
          try {
            const decoded = JSON.parse(new TextDecoder().decode(payload)) as {
              type?: string;
              id?: string;
              message?: string;
              senderName?: string;
              time?: string;
              raised?: boolean;
              name?: string;
            };

            if (decoded.type === 'chat' && decoded.message) {
              setMessages((prev) => [
                ...prev,
                {
                  id:
                    decoded.id ||
                    `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                  senderIdentity: participant?.identity || 'remote',
                  senderName:
                    decoded.senderName ||
                    participant?.name ||
                    t.classroom.roleStudent,
                  message: decoded.message || '',
                  time: decoded.time || new Date().toISOString(),
                },
              ]);
            } else if (decoded.type === 'hand' && participant) {
              const raised = Boolean(decoded.raised);
              handRaisedMapRef.current.set(participant.identity, raised);
              refresh();
              if (raised) {
                pushToast(
                  `${decoded.name || participant.name || participant.identity} ${t.classroom.handRaisedToast}`,
                  'warning'
                );
              }
            }
          } catch {
            // Ignore malformed data packets
          }
        }
      );

      room.on(RoomEvent.Disconnected, () => {
        setIsConnected(false);
        setRoomStatus('disconnected');
        setPeers([]);
        if (!localLeaveRef.current) {
          setEndedReason(t.classroom.sessionEndedTitle);
          setHasLeft(true);
          setActivePanel('none');
        }
      });

      await room.connect(data.serverUrl, data.token, {
        autoSubscribe: !shouldRestrictPeerVideo,
      });
      applyPrivacyForRoom();
      setIsConnected(true);
      setRoomStatus('connected');

      if (audioEnabled) {
        try {
          await room.localParticipant.setMicrophoneEnabled(true);
        } catch {
          // Allow joining without microphone on devices without mic access
        }
      }

      if (videoEnabled) {
        try {
          await room.localParticipant.setCameraEnabled(true);
        } catch {
          // Allow joining without camera on devices without webcam access
        }
      }

      syncFromRoom(room);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'LiveKit odasına bağlanılamadı. Sunucu ayarlarını kontrol edin.';
      setJoinError(message);
      setRoomStatus('disconnected');
      setIsConnected(false);
    } finally {
      setJoining(false);
    }
  };

  const handleToggleAudio = async () => {
    const room = roomRef.current;
    if (!room) return;
    await room.localParticipant.setMicrophoneEnabled(!isLocalAudioEnabled);
    syncFromRoom(room);
  };

  const handleToggleVideo = async () => {
    const room = roomRef.current;
    if (!room) return;
    await room.localParticipant.setCameraEnabled(!isLocalVideoEnabled);
    syncFromRoom(room);
  };

  const handleToggleScreenShare = async () => {
    const room = roomRef.current;
    if (!room) return;
    await room.localParticipant.setScreenShareEnabled(!isLocalScreenShared);
    syncFromRoom(room);
  };

  const handleToggleHand = async () => {
    const room = roomRef.current;
    if (!room) return;

    const next = !isHandRaised;
    setIsHandRaised(next);
    handRaisedMapRef.current.set(room.localParticipant.identity, next);
    syncFromRoom(room);

    const payload = new TextEncoder().encode(
      JSON.stringify({
        type: 'hand',
        raised: next,
        name: room.localParticipant.name || room.localParticipant.identity,
      })
    );
    await room.localParticipant.publishData(payload, { reliable: true });
  };

  const handleSendChatMessage = async (text: string) => {
    const room = roomRef.current;
    if (!room) return;

    const item: ClassroomChatMessage = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      senderIdentity: room.localParticipant.identity,
      senderName:
        room.localParticipant.name || defaultUserName || t.classroom.roleStudent,
      message: text,
      time: new Date().toISOString(),
    };

    const payload = new TextEncoder().encode(
      JSON.stringify({
        type: 'chat',
        ...item,
      })
    );
    await room.localParticipant.publishData(payload, { reliable: true });
    setMessages((prev) => [...prev, item]);
  };

  const handleLeave = async () => {
    localLeaveRef.current = true;
    try {
      await roomRef.current?.disconnect();
    } finally {
      roomRef.current = null;
      setIsConnected(false);
      setPeers([]);
      setEndedReason(t.classroom.leftDefaultReason);
      setHasLeft(true);
      setActivePanel('none');
    }
  };

  const handleMuteRemotePeer = async (targetIdentity: string) => {
    await fetch('/api/livekit/moderate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'mute',
        roomId,
        targetIdentity,
      }),
    });
  };

  const handleRemoveRemotePeer = async (targetIdentity: string) => {
    await fetch('/api/livekit/moderate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'remove',
        roomId,
        targetIdentity,
      }),
    });
  };

  const handleEndRoom = async () => {
    const res = await fetch('/api/livekit/moderate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'end_room',
        roomId,
      }),
    });
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      throw new Error(data.error || t.classroom.sessionEndedTitle);
    }

    localLeaveRef.current = true;
    try {
      await roomRef.current?.disconnect();
    } finally {
      roomRef.current = null;
      setIsConnected(false);
      setPeers([]);
      setEndedReason(t.classroom.sessionEndedTitle);
      setHasLeft(true);
      setActivePanel('none');
    }
  };

  const handleSwitchDevice = async (
    kind: MediaDeviceKind,
    deviceId: string
  ) => {
    const room = roomRef.current;
    if (!room || !deviceId) return;
    await room.switchActiveDevice(kind, deviceId);
    syncFromRoom(room);
  };

  // Post-leave screen
  if (!isConnected && hasLeft) {
    return (
      <div
        className="min-h-screen flex items-center justify-center p-4 theme-transition"
        style={{ backgroundColor: 'var(--p-bg)', color: 'var(--p-text)' }}
      >
        <div
          className="w-full max-w-md rounded-3xl border p-8 text-center shadow-xl space-y-5"
          style={{
            backgroundColor: 'var(--p-surface)',
            borderColor: 'var(--p-border)',
          }}
        >
          <div
            className="w-14 h-14 mx-auto rounded-2xl border flex items-center justify-center"
            style={{
              backgroundColor: 'var(--p-secondary-soft)',
              borderColor: 'var(--p-secondary)',
              color: 'var(--p-secondary)',
            }}
          >
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-xl font-bold">{t.classroom.sessionEndedTitle}</h1>
            <p className="text-sm" style={{ color: 'var(--p-muted)' }}>
              {endedReason || t.classroom.leftDefaultReason}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => {
                setHasLeft(false);
                setEndedReason(null);
              }}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition cursor-pointer"
              style={{ backgroundColor: 'var(--p-primary)' }}
            >
              <RotateCcw className="w-4 h-4" />
              <span>{t.classroom.rejoinBtn}</span>
            </button>
            <Link
              href={backHref}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition"
              style={{
                backgroundColor: 'var(--p-surface-alt)',
                borderColor: 'var(--p-border)',
                color: 'var(--p-text)',
              }}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t.classroom.backToPanelBtn}</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Pre-join lobby
  if (!isConnected) {
    return (
      <PreJoinView
        roomId={roomId}
        lessonTitle={lessonTitle}
        mode={mode}
        role={initialRole}
        studentVisibility={effectiveVisibility}
        defaultUserName={defaultUserName}
        backHref={backHref}
        joining={joining}
        error={joinError}
        onJoin={handleJoin}
      />
    );
  }

  const remoteAudioPeers = peers.filter((p) => !p.isLocal && p.audioTrack);

  // Active live classroom
  return (
    <div
      className="h-screen flex flex-col overflow-hidden theme-transition"
      style={{ backgroundColor: 'var(--p-bg)', color: 'var(--p-text)' }}
    >
      {/* Attach remote participants' audio tracks cleanly */}
      {remoteAudioPeers.map((rp) =>
        rp.audioTrack ? (
          <RemoteAudioElement key={rp.id} track={rp.audioTrack} />
        ) : null
      )}

      <RoomNotifications toasts={toasts} onDismiss={dismissToast} />

      <ClassroomHeader
        roomId={roomId}
        lessonTitle={lessonTitle}
        mode={mode}
        roomStatus={roomStatus}
        studentVisibility={effectiveVisibility}
        peersCount={peers.length}
        messagesCount={messages.length}
        activePanel={activePanel}
        onTogglePanel={handleTogglePanel}
      />

      <div className="flex-1 min-h-0 flex overflow-hidden relative">
        <main className="flex-1 min-w-0 min-h-0 flex flex-col">
          <VideoStage peers={peers} teacherOnlyMode={restrictPeerVideos} />
        </main>

        {activePanel !== 'none' && (
          <div className="fixed inset-y-14 right-0 z-30 w-full sm:static sm:inset-auto sm:w-80">
            {activePanel === 'participants' && (
              <ParticipantsPanel
                peers={peers}
                canModerate={canModerate}
                teacherOnlyMode={restrictPeerVideos}
                onMutePeer={handleMuteRemotePeer}
                onRemovePeer={handleRemoveRemotePeer}
                onClose={() => setActivePanel('none')}
              />
            )}
            {activePanel === 'chat' && (
              <ChatPanel
                messages={messages}
                onSendMessage={handleSendChatMessage}
                onClose={() => setActivePanel('none')}
              />
            )}
            {activePanel === 'book' && (
              <BookDrawer onClose={() => setActivePanel('none')} />
            )}
          </div>
        )}
      </div>

      <ControlBar
        canEndRoom={canModerate}
        isLocalAudioEnabled={isLocalAudioEnabled}
        isLocalVideoEnabled={isLocalVideoEnabled}
        isLocalScreenShared={isLocalScreenShared}
        isHandRaised={isHandRaised}
        messagesCount={messages.length}
        activePanel={activePanel}
        onToggleAudio={handleToggleAudio}
        onToggleVideo={handleToggleVideo}
        onToggleHand={handleToggleHand}
        onToggleScreenShare={handleToggleScreenShare}
        onTogglePanel={handleTogglePanel}
        onLeave={handleLeave}
        onEndRoom={handleEndRoom}
        onSwitchDevice={handleSwitchDevice}
      />
    </div>
  );
}
