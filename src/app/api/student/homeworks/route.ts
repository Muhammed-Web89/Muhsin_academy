import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { HomeworkRecord } from '@/lib/academy-types';
import { getSessionUser } from '@/lib/auth';
import { isStudentPaid, updateDb } from '@/lib/db';

interface HomeworkBody {
  lessonId?: unknown;
  submissionText?: unknown;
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
      { error: 'Ödev göndermek için aktif üyelik gerekir.' },
      { status: 403 }
    );
  }

  let body: HomeworkBody;
  try {
    body = (await request.json()) as HomeworkBody;
  } catch {
    return NextResponse.json(
      { error: 'Geçersiz JSON istek gövdesi.' },
      { status: 400 }
    );
  }

  const lessonId = typeof body.lessonId === 'string' ? body.lessonId.trim() : '';
  const submissionText =
    typeof body.submissionText === 'string' ? body.submissionText.trim() : '';

  if (!lessonId || !submissionText) {
    return NextResponse.json(
      { error: 'Ders seçimi ve ödev metni zorunludur.' },
      { status: 400 }
    );
  }

  const outcome = updateDb((db) => {
    const lesson = db.lessons.find((l) => l.id === lessonId);
    if (!lesson) return { notFound: true as const };

    const record: HomeworkRecord = {
      id: `hw-${crypto.randomUUID().slice(0, 8)}`,
      studentId: user.id,
      studentName: user.name,
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      submissionText,
      submittedAt: new Date().toISOString(),
      status: 'pending',
      grade: null,
      feedback: null,
    };

    db.homeworks.unshift(record);
    return { notFound: false as const, homework: record };
  });

  if (outcome.notFound) {
    return NextResponse.json({ error: 'Ders bulunamadı.' }, { status: 404 });
  }

  return NextResponse.json({ homework: outcome.homework }, { status: 201 });
}
