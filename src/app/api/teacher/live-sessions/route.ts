import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { LiveSessionRecord, StudentVisibility } from '@/lib/academy-types';
import { getSessionUser } from '@/lib/auth';
import { updateDb } from '@/lib/db';
import { createLiveKitRoom, getLiveKitConfig } from '@/lib/livekit-server';

interface CreateLiveSessionBody {
  title?: unknown;
  scheduledAt?: unknown;
  status?: unknown;
  autoCreateRoom?: unknown;
  roomCode?: unknown;
  studentVisibility?: unknown;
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
      { error: 'Yalnızca eğitmenler canlı ders oluşturabilir.' },
      { status: 403 }
    );
  }

  let body: CreateLiveSessionBody;
  try {
    body = (await request.json()) as CreateLiveSessionBody;
  } catch {
    return NextResponse.json(
      { error: 'Geçersiz JSON istek gövdesi.' },
      { status: 400 }
    );
  }

  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const scheduledAt =
    typeof body.scheduledAt === 'string' && body.scheduledAt.trim()
      ? body.scheduledAt.trim()
      : 'Bugün · 20:00';
  const status =
    body.status === 'live' || body.status === 'ended'
      ? body.status
      : 'scheduled';
  const studentVisibility: StudentVisibility =
    body.studentVisibility === 'teacher_only' ? 'teacher_only' : 'all';

  if (!title) {
    return NextResponse.json(
      { error: 'Canlı ders başlığı zorunludur.' },
      { status: 400 }
    );
  }

  let roomId = '';
  let roomMode: 'token' | 'code' = 'token';

  const rawCode =
    typeof body.roomCode === 'string' ? body.roomCode.trim() : '';
  if (rawCode) {
    roomId = rawCode.includes('/room/')
      ? rawCode.split('/room/')[1]?.split('?')[0]?.trim() || rawCode
      : rawCode;
    roomMode = 'token';
  } else if (body.autoCreateRoom === true) {
    const config = getLiveKitConfig();
    if (!config.isConfigured) {
      return NextResponse.json(
        {
          error:
            'LiveKit sunucu anahtarları (.env.local) tanımlı değil. Otomatik oda açmak için anahtarları ekleyin veya bir oda kodu girin.',
        },
        { status: 503 }
      );
    }

    try {
      const liveKitRoom = await createLiveKitRoom({ title, studentVisibility });
      roomId = liveKitRoom.id;
      roomMode = 'token';
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'LiveKit odası oluşturulamadı.';
      return NextResponse.json({ error: msg }, { status: 502 });
    }
  }

  const session: LiveSessionRecord = updateDb((db) => {
    const created: LiveSessionRecord = {
      id: `sess-${crypto.randomUUID().slice(0, 8)}`,
      title,
      teacherId: user.id,
      teacherName: user.name,
      scheduledAt,
      status,
      roomId,
      roomMode,
      studentVisibility,
    };
    db.liveSessions.unshift(created);
    return created;
  });

  return NextResponse.json({ session }, { status: 201 });
}
