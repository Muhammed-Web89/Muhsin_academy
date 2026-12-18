import { connection, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { isStudentPaid, readDb } from '@/lib/db';
import { generateLessonPdfBuffer } from '@/lib/pdf-generator';

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  await connection();
  const user = await getSessionUser();

  if (!user) {
    return NextResponse.json(
      { error: 'Ders notunu indirmek için giriş yapmalısınız.' },
      { status: 401 }
    );
  }

  if (user.role === 'student' && !isStudentPaid(user)) {
    return NextResponse.json(
      { error: 'Ders notlarına erişim için aktif üyelik gereklidir.' },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const db = readDb();
  const lesson = db.lessons.find((l) => l.id === id);

  if (!lesson) {
    return NextResponse.json({ error: 'Ders bulunamadı.' }, { status: 404 });
  }

  const pdfBuffer = generateLessonPdfBuffer(lesson);
  const safeSlug = lesson.id.replace(/[^a-zA-Z0-9_-]/g, '');

  return new NextResponse(new Uint8Array(pdfBuffer), {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="muhsin-academy-${safeSlug}.pdf"`,
      'Cache-Control': 'no-store',
    },
  });
}
