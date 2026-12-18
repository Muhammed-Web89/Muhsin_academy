import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { updateDb } from '@/lib/db';

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getSessionUser();
  if (!admin) {
    return NextResponse.json(
      { error: 'Oturum açmanız gerekiyor.' },
      { status: 401 }
    );
  }
  if (admin.role !== 'admin') {
    return NextResponse.json(
      { error: 'Yalnızca yöneticiler ders silebilir.' },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const removed = updateDb((db) => {
    const idx = db.lessons.findIndex((l) => l.id === id);
    if (idx === -1) return false;
    db.lessons.splice(idx, 1);
    db.progress = db.progress.filter((p) => p.lessonId !== id);
    db.homeworks = db.homeworks.filter((h) => h.lessonId !== id);
    return true;
  });

  if (!removed) {
    return NextResponse.json({ error: 'Ders bulunamadı.' }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
