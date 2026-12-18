import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { updateDb } from '@/lib/db';

interface AttendanceBody {
  sessionId?: unknown;
  studentId?: unknown;
  status?: unknown;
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
      { error: 'Yalnızca eğitmenler yoklama alabilir.' },
      { status: 403 }
    );
  }

  let body: AttendanceBody;
  try {
    body = (await request.json()) as AttendanceBody;
  } catch {
    return NextResponse.json(
      { error: 'Geçersiz JSON istek gövdesi.' },
      { status: 400 }
    );
  }

  const sessionId =
    typeof body.sessionId === 'string' ? body.sessionId.trim() : '';
  const studentId =
    typeof body.studentId === 'string' ? body.studentId.trim() : '';
  const rawStatus = body.status;

  if (
    !sessionId ||
    !studentId ||
    (rawStatus !== 'present' &&
      rawStatus !== 'absent' &&
      rawStatus !== 'excused')
  ) {
    return NextResponse.json(
      {
        error:
          'Geçerli sessionId, studentId ve status ("present" | "absent" | "excused") zorunludur.',
      },
      { status: 400 }
    );
  }

  const attendanceStatus: 'present' | 'absent' | 'excused' = rawStatus;

  const record = updateDb((db) => {
    const existing = db.attendance.find(
      (a) => a.sessionId === sessionId && a.studentId === studentId
    );
    const nowIso = new Date().toISOString();
    if (existing) {
      existing.status = attendanceStatus;
      existing.markedAt = nowIso;
      return existing;
    }

    const created = {
      sessionId,
      studentId,
      status: attendanceStatus,
      markedAt: nowIso,
    };
    db.attendance.push(created);
    return created;
  });

  return NextResponse.json({ attendance: record });
}
