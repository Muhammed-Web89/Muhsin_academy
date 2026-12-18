import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { LessonRecord } from '@/lib/academy-types';
import { getSessionUser } from '@/lib/auth';
import { updateDb } from '@/lib/db';

interface CreateLessonBody {
  category?: unknown;
  badge?: unknown;
  title?: unknown;
  arabicTitle?: unknown;
  subtitle?: unknown;
  videoUrl?: unknown;
  durationLabel?: unknown;
  summary?: unknown;
  notesText?: unknown;
  quizQuestion?: unknown;
  quizOptions?: unknown;
  correctIndex?: unknown;
}

export async function POST(request: Request) {
  const admin = await getSessionUser();
  if (!admin) {
    return NextResponse.json(
      { error: 'Oturum açmanız gerekiyor.' },
      { status: 401 }
    );
  }
  if (admin.role !== 'admin') {
    return NextResponse.json(
      { error: 'Yalnızca yöneticiler yeni ders ekleyebilir.' },
      { status: 403 }
    );
  }

  let body: CreateLessonBody;
  try {
    body = (await request.json()) as CreateLessonBody;
  } catch {
    return NextResponse.json(
      { error: 'Geçersiz JSON istek gövdesi.' },
      { status: 400 }
    );
  }

  const category = body.category === 'islamic' ? 'islamic' : 'arabic';
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  if (!title) {
    return NextResponse.json(
      { error: 'Ders başlığı zorunludur.' },
      { status: 400 }
    );
  }

  const badge =
    typeof body.badge === 'string' && body.badge.trim()
      ? body.badge.trim()
      : category === 'arabic'
        ? 'Arapça · Kitap 1A'
        : 'İslami Bilimler';

  const arabicTitle =
    typeof body.arabicTitle === 'string' && body.arabicTitle.trim()
      ? body.arabicTitle.trim()
      : category === 'arabic'
        ? '(دَرْسٌ جَدِيدٌ)'
        : '(مَادَّةٌ جَدِيدَةٌ)';

  const subtitle =
    typeof body.subtitle === 'string' && body.subtitle.trim()
      ? body.subtitle.trim()
      : `${badge} kapsamında kayıtlı ders içeriği`;

  const videoUrl =
    typeof body.videoUrl === 'string' && body.videoUrl.trim()
      ? body.videoUrl.trim()
      : category === 'arabic'
        ? '/videos/arabic-lesson.mp4'
        : '/videos/islamic-lesson.mp4';

  const durationLabel =
    typeof body.durationLabel === 'string' && body.durationLabel.trim()
      ? body.durationLabel.trim()
      : '15:00';

  const summary =
    typeof body.summary === 'string' && body.summary.trim()
      ? body.summary.trim()
      : `${title} dersi video anlatımı, çalışma notları ve pekiştirme sorusuyla birlikte öğrenci paneline eklendi.`;

  const notesText =
    typeof body.notesText === 'string' && body.notesText.trim()
      ? body.notesText.trim()
      : `${title}\n\n${summary}`;

  const quizQuestion =
    typeof body.quizQuestion === 'string' && body.quizQuestion.trim()
      ? body.quizQuestion.trim()
      : `"${title}" dersinin temel amacı nedir?`;

  const rawOptions = Array.isArray(body.quizOptions)
    ? body.quizOptions
        .filter((o): o is string => typeof o === 'string' && Boolean(o.trim()))
        .map((o) => o.trim())
    : [];

  const quizOptions =
    rawOptions.length >= 2
      ? rawOptions
      : [
          'Konuyu örneklerle pekiştirmek',
          'Sadece yoklama almak',
          'Ders dışı duyuru yapmak',
        ];

  const correctIndex =
    typeof body.correctIndex === 'number' &&
    body.correctIndex >= 0 &&
    body.correctIndex < quizOptions.length
      ? body.correctIndex
      : 0;

  const created = updateDb((db) => {
    const newLesson: LessonRecord = {
      id: `lesson-${crypto.randomUUID().slice(0, 8)}`,
      category,
      navTitle: title,
      badge,
      title,
      arabicTitle,
      subtitle,
      videoUrl,
      durationLabel,
      ...(category === 'arabic'
        ? {
            dialogues: [
              {
                speaker: 'Öğretmen',
                ar: 'أَهْلًا وَسَهْلًا بِكُمْ فِي الدَّرْسِ الْجَدِيدِ',
                tr: 'Yeni derse hoş geldiniz.',
              },
              {
                speaker: 'Öğrenci',
                ar: 'أَهْلًا بِكُمْ يَا أُسْتَاذُ',
                tr: 'Hoş bulduk hocam.',
              },
            ],
          }
        : { summary }),
      notesText,
      quiz: {
        q: quizQuestion,
        options: quizOptions,
        correctIndex,
      },
    };

    db.lessons.push(newLesson);
    return newLesson;
  });

  return NextResponse.json({ lesson: created }, { status: 201 });
}
