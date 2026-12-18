import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import {
  endLiveKitRoom,
  getLiveKitConfig,
  muteParticipantAudio,
  removeParticipantFromRoom,
} from '@/lib/livekit-server';

interface ModerateBody {
  action?: unknown;
  roomId?: unknown;
  targetIdentity?: unknown;
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: 'Oturum açmanız gerekiyor.' },
      { status: 401 }
    );
  }

  if (user.role !== 'teacher' && user.role !== 'admin') {
    return NextResponse.json(
      { error: 'Bu işlem için eğitmen veya yönetici yetkisi gerekir.' },
      { status: 403 }
    );
  }

  const config = getLiveKitConfig();
  if (!config.isConfigured) {
    return NextResponse.json(
      { error: 'LiveKit sunucu ayarları eksik.' },
      { status: 503 }
    );
  }

  let body: ModerateBody;
  try {
    body = (await request.json()) as ModerateBody;
  } catch {
    return NextResponse.json(
      { error: 'Geçersiz JSON istek gövdesi.' },
      { status: 400 }
    );
  }

  const action = typeof body.action === 'string' ? body.action : '';
  const roomId = typeof body.roomId === 'string' ? body.roomId.trim() : '';
  const targetIdentity =
    typeof body.targetIdentity === 'string' ? body.targetIdentity.trim() : '';

  if (!roomId) {
    return NextResponse.json({ error: 'roomId zorunludur.' }, { status: 400 });
  }

  try {
    if (action === 'end_room') {
      await endLiveKitRoom({ roomName: roomId });
      return NextResponse.json({ ok: true });
    }

    if (!targetIdentity) {
      return NextResponse.json(
        { error: 'targetIdentity zorunludur.' },
        { status: 400 }
      );
    }

    if (action === 'mute') {
      await muteParticipantAudio({ roomName: roomId, identity: targetIdentity });
      return NextResponse.json({ ok: true });
    }

    if (action === 'remove') {
      await removeParticipantFromRoom({
        roomName: roomId,
        identity: targetIdentity,
      });
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json(
      { error: 'Geçersiz moderasyon işlemi.' },
      { status: 400 }
    );
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Moderasyon işlemi tamamlanamadı.';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
