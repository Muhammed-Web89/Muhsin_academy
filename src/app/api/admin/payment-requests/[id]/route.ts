import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { sanitizeUser, updateDb } from '@/lib/db';

interface ReviewPaymentBody {
  action?: unknown;
}

export async function POST(
  request: Request,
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
      { error: 'Yalnızca yöneticiler ödeme bildirimlerini onaylayabilir.' },
      { status: 403 }
    );
  }

  let body: ReviewPaymentBody;
  try {
    body = (await request.json()) as ReviewPaymentBody;
  } catch {
    return NextResponse.json(
      { error: 'Geçersiz JSON istek gövdesi.' },
      { status: 400 }
    );
  }

  const action = body.action;
  if (action !== 'approve' && action !== 'reject') {
    return NextResponse.json(
      { error: 'Geçerli action ("approve" | "reject") zorunludur.' },
      { status: 400 }
    );
  }

  const { id } = await context.params;
  const nowIso = new Date().toISOString();

  const outcome = updateDb((db) => {
    const reqRecord = db.paymentRequests.find((r) => r.id === id);
    if (!reqRecord) return null;

    reqRecord.status = action === 'approve' ? 'approved' : 'rejected';
    reqRecord.reviewedAt = nowIso;

    const student = db.users.find((u) => u.id === reqRecord.userId);
    if (student && action === 'approve') {
      student.paymentStatus = 'paid';
      student.planId = reqRecord.planId;
      student.paidUntil = new Date(
        Date.now() + 30 * 24 * 60 * 60 * 1000
      ).toISOString();
    }

    return {
      paymentRequest: reqRecord,
      student: student ? sanitizeUser(student) : null,
    };
  });

  if (!outcome) {
    return NextResponse.json(
      { error: 'Ödeme bildirimi bulunamadı.' },
      { status: 404 }
    );
  }

  return NextResponse.json(outcome);
}
