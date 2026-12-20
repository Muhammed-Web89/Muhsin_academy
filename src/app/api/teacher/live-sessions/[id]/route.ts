import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { updateDb } from '@/lib/db';
import { createLiveKitRoom, getLiveKitConfig } from '@/lib/livekit-server';

interface UpdateLiveSessionBody {
  status?: unknown;
  roomId?: unknown;
  roomMode?: unknown;
  autoCreateRoom?: unknown;
  studentVisibility?: unknown;
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: 'Oturum açmanız gerekiyor.' },
      { status: 401 }
    );
  }
  if (user.role !== 'teacher' && user.role !== 'admin') {
    return NextResponse.json(
      { error: 'Yalnızca eğitmenler canlı dersleri güncelleyebilir.' },
      { status: 403 }
    );
  }

  let body: UpdateLiveSessionBody;
  try {
    body = (await request.json()) as UpdateLiveSessionBody;
  } catch {
    return NextResponse.json(
      { error: 'Geçersiz JSON istek gövdesi.' },
      { status: 400 }
    );
  }

  const { id } = await context.params;

  let generatedRoomId: string | null = null;
  if (body.autoCreateRoom === true) {
    const config = getLiveKitConfig();
    if (!config.isConfigured) {
      return NextResponse.json(
        {
          error:
            'LiveKit sunucu anahtarları (.env.local) tanımlı değil. Otomatik oda açmak yerine bir oda kodu bağlayabilirsiniz.',
        },
        { status: 503 }
      );
    }

    try {
      const created = await createLiveKitRoom({ title: `muhsin-${id}` });
      generatedRoomId = created.id;
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'LiveKit odası oluşturulamadı.';
      return NextResponse.json({ error: msg }, { status: 502 });
    }
  }

  const updated = updateDb((db) => {
    const session = db.liveSessions.find((s) => s.id === id);
    if (!session) return null;

    if (
      body.status === 'scheduled' ||
      body.status === 'live' ||
      body.status === 'ended'
    ) {
      session.status = body.status;
    }

    if (
      body.studentVisibility === 'teacher_only' ||
      body.studentVisibility === 'all'
    ) {
      session.studentVisibility = body.studentVisibility;
    }

    if (generatedRoomId) {
      session.roomId = generatedRoomId;
      session.roomMode = 'token';
    } else if (typeof body.roomId === 'string') {
      const cleaned = body.roomId.trim();
      session.roomId = cleaned.includes('/room/')
        ? cleaned.split('/room/')[1]?.split('?')[0]?.trim() || cleaned
        : cleaned;
      session.roomMode = 'token';
    }

    return session;
  });

  if (!updated) {
    return NextResponse.json(
      { error: 'Canlı ders oturumu bulunamadı.' },
      { status: 404 }
    );
  }

  return NextResponse.json({ session: updated });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: 'Oturum açmanız gerekiyor.' },
      { status: 401 }
    );
  }
  if (user.role !== 'teacher' && user.role !== 'admin') {
    return NextResponse.json(
      { error: 'Yalnızca eğitmenler canlı dersleri silebilir.' },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const removed = updateDb((db) => {
    const idx = db.liveSessions.findIndex((s) => s.id === id);
    if (idx === -1) return false;
    db.liveSessions.splice(idx, 1);
    db.attendance = db.attendance.filter((a) => a.sessionId !== id);
    return true;
  });

  if (!removed) {
    return NextResponse.json(
      { error: 'Canlı ders oturumu bulunamadı.' },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true });
}
