import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { updateDb } from '@/lib/db';

interface GradeBody {
  grade?: unknown;
  feedback?: unknown;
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
      { error: 'Yalnızca eğitmenler ödev değerlendirebilir.' },
      { status: 403 }
    );
  }

  let body: GradeBody;
  try {
    body = (await request.json()) as GradeBody;
  } catch {
    return NextResponse.json(
      { error: 'Geçersiz JSON istek gövdesi.' },
      { status: 400 }
    );
  }

  const gradeNum = typeof body.grade === 'number' ? body.grade : 100;
  if (!Number.isFinite(gradeNum) || gradeNum < 0 || gradeNum > 100) {
    return NextResponse.json(
      { error: 'Not 0 ile 100 arasında olmalıdır.' },
      { status: 400 }
    );
  }

  const feedback =
    typeof body.feedback === 'string' && body.feedback.trim()
      ? body.feedback.trim()
      : 'Emeğiniz için tebrikler, güzel çalışma.';

  const { id } = await context.params;
  const updated = updateDb((db) => {
    const hw = db.homeworks.find((h) => h.id === id);
    if (!hw) return null;

    hw.grade = Math.round(gradeNum);
    hw.feedback = feedback;
    hw.status = 'graded';
    return hw;
  });

  if (!updated) {
    return NextResponse.json({ error: 'Ödev bulunamadı.' }, { status: 404 });
  }

  return NextResponse.json({ homework: updated });
}
