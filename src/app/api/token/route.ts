import { NextResponse } from 'next/server';
import { StudentVisibility } from '@/lib/academy-types';
import { getSessionUser } from '@/lib/auth';
import { hasLiveAccess, readDb } from '@/lib/db';
import {
  ClassroomRole,
  createLiveKitToken,
  getLiveKitConfig,
} from '@/lib/livekit-server';

interface CreateTokenBody {
  roomId?: unknown;
  userName?: unknown;
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: 'Canlı derse katılmak için giriş yapmalısınız.' },
      { status: 401 }
    );
  }

  if (user.role === 'student' && !hasLiveAccess(user)) {
    return NextResponse.json(
      {
        error:
          'Canlı ders erişimi için Tam Akademi paketinizin aktif ve ödenmiş olması gerekir.',
      },
      { status: 403 }
    );
  }

  let body: CreateTokenBody;
  try {
    body = (await request.json()) as CreateTokenBody;
  } catch {
    return NextResponse.json(
      { error: 'Geçersiz JSON istek gövdesi.' },
      { status: 400 }
    );
  }

  const roomId = typeof body.roomId === 'string' ? body.roomId.trim() : '';
  const userName =
    typeof body.userName === 'string' && body.userName.trim()
      ? body.userName.trim()
      : user.name;

  if (!roomId || !userName) {
    return NextResponse.json(
      { error: 'Geçerli bir roomId ve userName zorunludur.' },
      { status: 400 }
    );
  }

  const config = getLiveKitConfig();
  if (!config.isConfigured) {
    return NextResponse.json(
      {
        error:
          'LiveKit sunucu anahtarları (.env.local) henüz yapılandırılmamış. LIVEKIT_URL, LIVEKIT_API_KEY ve LIVEKIT_API_SECRET değerlerini ekleyin.',
      },
      { status: 503 }
    );
  }

  // Derive LiveKit role and room privacy mode strictly from authenticated session & DB
  const classroomRole: ClassroomRole =
    user.role === 'teacher' || user.role === 'admin' ? 'teacher' : 'student';
  const matchedSession = readDb().liveSessions.find((s) => s.roomId === roomId);
  const studentVisibility: StudentVisibility =
    matchedSession?.studentVisibility === 'teacher_only'
      ? 'teacher_only'
      : 'all';

  try {
    const { token, serverUrl, identity } = await createLiveKitToken({
      roomName: roomId,
      userId: user.id,
      userName,
      role: classroomRole,
    });

    return NextResponse.json({
      token,
      serverUrl,
      identity,
      classroomRole,
      studentVisibility,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'LiveKit oturum anahtarı oluşturulurken bir hata oluştu.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
