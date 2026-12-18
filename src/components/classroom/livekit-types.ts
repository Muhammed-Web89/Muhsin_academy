import { Track } from 'livekit-client';

export interface ClassroomPeer {
  id: string;
  name: string;
  isLocal: boolean;
  isTeacher: boolean;
  isAudioEnabled: boolean;
  isVideoEnabled: boolean;
  isSpeaking: boolean;
  isHandRaised: boolean;
  isScreenSharing: boolean;
  videoTrack: Track | null;
  audioTrack: Track | null;
  screenShareTrack: Track | null;
}

export interface ClassroomChatMessage {
  id: string;
  senderIdentity: string;
  senderName: string;
  message: string;
  time: string;
}

export interface ClassroomToast {
  id: string;
  message: string;
  tone: 'info' | 'warning' | 'error';
}

export type ClassroomRoomStatus =
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'disconnected';
