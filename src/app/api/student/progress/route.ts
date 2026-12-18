import { NextResponse } from 'next/server';
import { ProgressRecord } from '@/lib/academy-types';
import { getSessionUser } from '@/lib/auth';
import { isStudentPaid, updateDb } from '@/lib/db';

interface ProgressBody {
  lessonId?: unknown;
  lastVideoSecond?: unknown;
  completed?: unknown;
  selectedQuizOption?: unknown;
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: 'Oturum açmanız gerekiyor.' },
      { status: 401 }
    );
  }
  if (user.role !== 'student' || !isStudentPaid(user)) {
    return NextResponse.json(
      { error: 'Ders ilerlemesi kaydetmek için aktif üyelik gerekir.' },
      { status: 403 }
    );
  }

  let body: ProgressBody;
  try {
    body = (await request.json()) as ProgressBody;
  } catch {
    return NextResponse.json(
      { error: 'Geçersiz JSON istek gövdesi.' },
      { status: 400 }
    );
  }

  const lessonId = typeof body.lessonId === 'string' ? body.lessonId.trim() : '';
  if (!lessonId) {
    return NextResponse.json(
      { error: 'Geçerli bir lessonId gereklidir.' },
      { status: 400 }
    );
  }

  const outcome = updateDb((db) => {
    const lesson = db.lessons.find((l) => l.id === lessonId);
    if (!lesson) return { notFound: true as const };

    if (lesson.requiresPreviousLessonId) {
      const prevProg = db.progress.find(
        (p) =>
          p.userId === user.id &&
          p.lessonId === lesson.requiresPreviousLessonId
      );
      if (!prevProg?.quizPassed) {
        return { locked: true as const };
      }
    }

    let record = db.progress.find(
      (p) => p.userId === user.id && p.lessonId === lessonId
    );
    if (!record) {
      const newRecord: ProgressRecord = {
        userId: user.id,
        lessonId,
        lastVideoSecond: 0,
        completed: false,
        quizPassed: false,
        updatedAt: new Date().toISOString(),
      };
      db.progress.push(newRecord);
      record = newRecord;
    }

    if (
      typeof body.lastVideoSecond === 'number' &&
      Number.isFinite(body.lastVideoSecond) &&
      body.lastVideoSecond >= 0
    ) {
      record.lastVideoSecond = Math.floor(body.lastVideoSecond);
    }

    if (typeof body.completed === 'boolean') {
      record.completed = body.completed;
    }

    let quizCorrect: boolean | null = null;
    let unlockedLessonId: string | null = null;

    if (typeof body.selectedQuizOption === 'number') {
      quizCorrect = body.selectedQuizOption === lesson.quiz.correctIndex;
      if (quizCorrect) {
        record.quizPassed = true;
        record.completed = true;
        const unlocked = db.lessons.find(
          (l) => l.requiresPreviousLessonId === lesson.id
        );
        if (unlocked) {
          unlockedLessonId = unlocked.id;
        }
      }
    }

    record.updatedAt = new Date().toISOString();
    return {
      notFound: false as const,
      locked: false as const,
      progress: record,
      quizCorrect,
      unlockedLessonId,
    };
  });

  if (outcome.notFound) {
    return NextResponse.json({ error: 'Ders bulunamadı.' }, { status: 404 });
  }
  if (outcome.locked) {
    return NextResponse.json(
      { error: 'Önce bir önceki dersin alıştırmasını tamamlamalısınız.' },
      { status: 403 }
    );
  }

  return NextResponse.json({
    progress: outcome.progress,
    quizCorrect: outcome.quizCorrect,
    unlockedLessonId: outcome.unlockedLessonId,
  });
}
