import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { createLiveKitRoom, getLiveKitConfig } from '@/lib/livekit-server';

interface CreateRoomBody {
  title?: unknown;
  description?: unknown;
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
      { error: 'Yalnızca eğitmenler veya yöneticiler oda oluşturabilir.' },
      { status: 403 }
    );
  }

  const config = getLiveKitConfig();
  if (!config.isConfigured) {
    return NextResponse.json(
      {
        error:
          'LiveKit sunucu ayarları (.env.local) henüz yapılandırılmamış. Lütfen LIVEKIT_URL, LIVEKIT_API_KEY ve LIVEKIT_API_SECRET değerlerini ekleyin.',
      },
      { status: 503 }
    );
  }

  let body: CreateRoomBody;
  try {
    body = (await request.json()) as CreateRoomBody;
  } catch {
    return NextResponse.json(
      { error: 'Geçersiz JSON istek gövdesi.' },
      { status: 400 }
    );
  }

  const title = typeof body.title === 'string' ? body.title.trim() : '';
  if (!title) {
    return NextResponse.json(
      { error: 'Lütfen bir ders başlığı girin.' },
      { status: 400 }
    );
  }

  const description =
    typeof body.description === 'string' ? body.description.trim() : undefined;
  const studentVisibility =
    body.studentVisibility === 'teacher_only' ? 'teacher_only' : 'all';

  try {
    const room = await createLiveKitRoom({
      title,
      description,
      studentVisibility,
    });
    const encodedTitle = encodeURIComponent(title);

    return NextResponse.json(
      {
        roomId: room.id,
        name: room.name,
        title,
        teacherPath: `/room/${room.id}?title=${encodedTitle}`,
        studentPath: `/room/${room.id}?title=${encodedTitle}`,
      },
      { status: 201 }
    );
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'LiveKit odası oluşturulurken beklenmeyen bir hata oluştu.';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
