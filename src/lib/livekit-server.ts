import crypto from 'node:crypto';
import { AccessToken, RoomServiceClient } from 'livekit-server-sdk';
import { StudentVisibility } from './academy-types';

export type ClassroomRole = 'teacher' | 'student';

export interface LiveKitConfig {
  url: string;
  httpUrl: string;
  apiKey: string;
  apiSecret: string;
  isConfigured: boolean;
  isLocalDev: boolean;
}

export interface LiveKitRoomSummary {
  id: string;
  name: string;
  description?: string;
  createdAt?: string;
}

/** Converts ws:// or wss:// signaling URL to http:// or https:// for REST calls. */
export function toHttpUrl(wsUrl: string): string {
  if (wsUrl.startsWith('wss://')) return `https://${wsUrl.slice(6)}`;
  if (wsUrl.startsWith('ws://')) return `http://${wsUrl.slice(5)}`;
  return wsUrl;
}

/** Reads LiveKit configuration from environment variables. */
export function getLiveKitConfig(): LiveKitConfig {
  const url = process.env.LIVEKIT_URL?.trim() ?? '';
  const apiKey = process.env.LIVEKIT_API_KEY?.trim() ?? '';
  const apiSecret = process.env.LIVEKIT_API_SECRET?.trim() ?? '';
  const isConfigured = Boolean(url && apiKey && apiSecret);
  const isLocalDev =
    url.includes('localhost') || url.includes('127.0.0.1');

  return {
    url,
    httpUrl: url ? toHttpUrl(url) : '',
    apiKey,
    apiSecret,
    isConfigured,
    isLocalDev,
  };
}

function getRoomServiceClient(): RoomServiceClient {
  const config = getLiveKitConfig();
  if (!config.isConfigured) {
    throw new Error(
      'LiveKit yapılandırılmamış (.env.local içinde LIVEKIT_URL, LIVEKIT_API_KEY ve LIVEKIT_API_SECRET gerekli).'
    );
  }
  return new RoomServiceClient(config.httpUrl, config.apiKey, config.apiSecret);
}

/** Generates a clean URL-safe LiveKit room slug from a Turkish/Arabic/Unicode lesson title. */
export function sanitizeRoomSlug(title: string): string {
  const trMap: Record<string, string> = {
    ç: 'c',
    Ç: 'c',
    ğ: 'g',
    Ğ: 'g',
    ı: 'i',
    İ: 'i',
    ö: 'o',
    Ö: 'o',
    ş: 's',
    Ş: 's',
    ü: 'u',
    Ü: 'u',
  };

  const normalized = title
    .split('')
    .map((ch) => trMap[ch] ?? ch)
    .join('')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 36);

  const suffix = crypto.randomBytes(3).toString('hex');
  return `muhsin-${normalized || 'ders'}-${suffix}`;
}

/** Creates a room on the configured LiveKit server (Cloud or local/self-hosted). */
export async function createLiveKitRoom({
  title,
  description,
  studentVisibility = 'all',
}: {
  title: string;
  description?: string;
  studentVisibility?: StudentVisibility;
}): Promise<LiveKitRoomSummary> {
  const client = getRoomServiceClient();
  const roomName = sanitizeRoomSlug(title);

  const room = await client.createRoom({
    name: roomName,
    emptyTimeout: 600,
    maxParticipants: 100,
    metadata: JSON.stringify({
      title,
      description: description || 'Muhsin Academy Canlı Sınıfı',
      studentVisibility,
    }),
  });

  return {
    id: room.name || roomName,
    name: room.name || roomName,
    description: description || title,
    createdAt: new Date().toISOString(),
  };
}

/** Issues a signed LiveKit participant JWT with role-based permissions. */
export async function createLiveKitToken({
  roomName,
  userId,
  userName,
  role,
}: {
  roomName: string;
  userId: string;
  userName: string;
  role: ClassroomRole;
}): Promise<{ token: string; serverUrl: string; identity: string }> {
  const config = getLiveKitConfig();
  if (!config.isConfigured) {
    throw new Error(
      'LiveKit yapılandırılmamış. Lütfen .env.local dosyasında LIVEKIT_URL, LIVEKIT_API_KEY ve LIVEKIT_API_SECRET değerlerini ayarlayın.'
    );
  }

  const identity = `${userId}-${crypto.randomBytes(2).toString('hex')}`;
  const isTeacher = role === 'teacher';

  const at = new AccessToken(config.apiKey, config.apiSecret, {
    identity,
    name: userName,
    ttl: '6h',
    metadata: JSON.stringify({
      role,
      userId,
      handRaised: false,
    }),
  });

  at.addGrant({
    roomJoin: true,
    room: roomName,
    canPublish: true,
    canSubscribe: true,
    canPublishData: true,
    canUpdateOwnMetadata: true,
    roomAdmin: isTeacher,
    roomCreate: isTeacher,
  });

  const token = await at.toJwt();

  return {
    token,
    serverUrl: config.url,
    identity,
  };
}

/** Server-side moderation: mute a remote participant's audio track(s). */
export async function muteParticipantAudio({
  roomName,
  identity,
}: {
  roomName: string;
  identity: string;
}): Promise<void> {
  const client = getRoomServiceClient();
  const participant = await client.getParticipant(roomName, identity);
  const audioTracks = participant.tracks.filter(
    (track) => track.type === 0 // TrackType.AUDIO === 0 in livekit-protocol
  );

  for (const track of audioTracks) {
    await client.mutePublishedTrack(roomName, identity, track.sid, true);
  }
}

/** Server-side moderation: remove a participant from the LiveKit room. */
export async function removeParticipantFromRoom({
  roomName,
  identity,
}: {
  roomName: string;
  identity: string;
}): Promise<void> {
  const client = getRoomServiceClient();
  await client.removeParticipant(roomName, identity);
}

/** Server-side moderation: end/delete a LiveKit room for all participants. */
export async function endLiveKitRoom({
  roomName,
}: {
  roomName: string;
}): Promise<void> {
  const client = getRoomServiceClient();
  await client.deleteRoom(roomName);
}
