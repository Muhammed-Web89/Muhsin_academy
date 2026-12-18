import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { sanitizeUser, updateDb } from '@/lib/db';

interface BillingUpdateBody {
  paymentStatus?: unknown;
  planId?: unknown;
}

export async function PATCH(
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
      { error: 'Yalnızca yöneticiler ücretlendirme durumunu değiştirebilir.' },
      { status: 403 }
    );
  }

  let body: BillingUpdateBody;
  try {
    body = (await request.json()) as BillingUpdateBody;
  } catch {
    return NextResponse.json(
      { error: 'Geçersiz JSON istek gövdesi.' },
      { status: 400 }
    );
  }

  const status = body.paymentStatus;
  if (status !== 'paid' && status !== 'unpaid' && status !== 'overdue') {
    return NextResponse.json(
      {
        error:
          'Geçerli paymentStatus ("paid" | "unpaid" | "overdue") zorunludur.',
      },
      { status: 400 }
    );
  }

  const { id } = await context.params;
  const updated = updateDb((db) => {
    const target = db.users.find((u) => u.id === id);
    if (!target || target.role !== 'student') return null;

    target.paymentStatus = status;
    if (status === 'paid') {
      target.planId =
        body.planId === 'recorded' || body.planId === 'full'
          ? body.planId
          : target.planId || 'full';
      target.paidUntil = new Date(
        Date.now() + 30 * 24 * 60 * 60 * 1000
      ).toISOString();
    } else {
      target.planId = null;
      target.paidUntil = null;
    }

    return sanitizeUser(target);
  });

  if (!updated) {
    return NextResponse.json(
      { error: 'Öğrenci kaydı bulunamadı.' },
      { status: 404 }
    );
  }

  return NextResponse.json({ user: updated });
}
