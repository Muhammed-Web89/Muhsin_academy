import { connection, NextResponse } from 'next/server';
import { PLANS } from '@/lib/academy-types';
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

  if (user.role !== 'admin') {
    return NextResponse.json(
      { error: 'Bu panele yalnızca sistem yöneticileri erişebilir.' },
      { status: 403 }
    );
  }

  const db = readDb();
  const lk = getLiveKitConfig();
  const users = db.users.map(sanitizeUser);
  const students = users.filter((u) => u.role === 'student');
  const paidStudents = students.filter((s) => s.paymentStatus === 'paid');
  const unpaidStudents = students.filter((s) => s.paymentStatus !== 'paid');
  const teachers = users.filter((u) => u.role === 'teacher');
  const pendingRequests = db.paymentRequests.filter(
    (r) => r.status === 'pending'
  );

  return NextResponse.json({
    user: sanitizeUser(user),
    stats: {
      totalStudents: students.length,
      paidStudents: paidStudents.length,
      unpaidStudents: unpaidStudents.length,
      activeTeachers: teachers.length,
      totalLessons: db.lessons.length,
      pendingPaymentRequests: pendingRequests.length,
    },
    users,
    lessons: db.lessons,
    paymentRequests: [...db.paymentRequests].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    ),
    liveSessions: db.liveSessions,
    plans: Object.values(PLANS),
    serverConfigured: lk.isConfigured,
  });
}
