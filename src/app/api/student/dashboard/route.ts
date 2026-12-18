import { connection, NextResponse } from 'next/server';
import { PLANS, StudentLessonView } from '@/lib/academy-types';
import { getSessionUser } from '@/lib/auth';
import { hasLiveAccess, isStudentPaid, readDb, sanitizeUser } from '@/lib/db';

export async function GET() {
  await connection();
  const user = await getSessionUser();

  if (!user) {
    return NextResponse.json(
      { error: 'Oturum açmanız gerekiyor.' },
      { status: 401 }
    );
  }

  if (user.role !== 'student') {
    return NextResponse.json(
      { error: 'Bu uç nokta yalnızca öğrenci hesapları içindir.' },
      { status: 403 }
    );
  }

  const db = readDb();
  const userPaymentRequests = db.paymentRequests
    .filter((r) => r.userId === user.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  if (!isStudentPaid(user)) {
    return NextResponse.json({
      accessBlocked: true,
      user: sanitizeUser(user),
      plans: Object.values(PLANS),
      paymentRequests: userPaymentRequests,
    });
  }

  const userProgress = db.progress.filter((p) => p.userId === user.id);
  const progressMap = new Map(userProgress.map((p) => [p.lessonId, p]));

  const lessons: StudentLessonView[] = db.lessons.map((lesson) => {
    const own = progressMap.get(lesson.id);
    const prevReqPassed = lesson.requiresPreviousLessonId
      ? Boolean(progressMap.get(lesson.requiresPreviousLessonId)?.quizPassed)
      : true;

    const computedStatus: StudentLessonView['computedStatus'] = own?.completed
      ? 'completed'
      : !prevReqPassed
        ? 'locked'
        : 'available';

    return {
      ...lesson,
      computedStatus,
      lastVideoSecond: own?.lastVideoSecond ?? 0,
      quizPassed: own?.quizPassed ?? false,
    };
  });

  const liveAllowed = hasLiveAccess(user);
  const userHomeworks = db.homeworks
    .filter((h) => h.studentId === user.id)
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));

  return NextResponse.json({
    accessBlocked: false,
    user: sanitizeUser(user),
    hasLiveAccess: liveAllowed,
    lessons,
    progress: userProgress,
    liveSessions: liveAllowed ? db.liveSessions : [],
    homeworks: userHomeworks,
    plans: Object.values(PLANS),
    paymentRequests: userPaymentRequests,
  });
}
