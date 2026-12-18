import { connection, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { readDb, sanitizeUser } from '@/lib/db';
import { getLiveKitConfig } from '@/lib/livekit-server';

export async function GET() {
  await connection();
  const user = await getSessionUser();

  if (!user) {
    return NextResponse.json(
      { error: 'Oturum açmanız gerekiyor.' },
      { status: 401 }
    );
  }

  if (user.role !== 'teacher' && user.role !== 'admin') {
    return NextResponse.json(
      { error: 'Bu panele yalnızca eğitmenler erişebilir.' },
      { status: 403 }
    );
  }

  const db = readDb();
  const lk = getLiveKitConfig();
  const students = db.users
    .filter((u) => u.role === 'student')
    .map(sanitizeUser);

  return NextResponse.json({
    user: sanitizeUser(user),
    students,
    lessons: db.lessons,
    liveSessions: db.liveSessions,
    homeworks: [...db.homeworks].sort((a, b) =>
      b.submittedAt.localeCompare(a.submittedAt)
    ),
    attendance: db.attendance,
    serverConfigured: lk.isConfigured,
  });
}
