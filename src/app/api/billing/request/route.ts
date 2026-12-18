import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { PaymentRequestRecord, PlanId, PLANS } from '@/lib/academy-types';
import { getSessionUser } from '@/lib/auth';
import { sanitizeUser, updateDb } from '@/lib/db';

interface BillingBody {
  planId?: unknown;
  method?: unknown;
  referenceNote?: unknown;
}

function isPlanId(val: unknown): val is PlanId {
  return val === 'recorded' || val === 'full';
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: 'Ödeme işlemi için oturum açmanız gerekiyor.' },
      { status: 401 }
    );
  }

  if (user.role !== 'student') {
    return NextResponse.json(
      { error: 'Yalnızca öğrenci hesapları paket seçebilir.' },
      { status: 403 }
    );
  }

  let body: BillingBody;
  try {
    body = (await request.json()) as BillingBody;
  } catch {
    return NextResponse.json(
      { error: 'Geçersiz JSON istek gövdesi.' },
      { status: 400 }
    );
  }

  const planId = body.planId;
  const method =
    body.method === 'card_sandbox' ? 'card_sandbox' : 'bank_transfer';
  const referenceNote =
    typeof body.referenceNote === 'string' && body.referenceNote.trim()
      ? body.referenceNote.trim()
      : method === 'card_sandbox'
        ? 'Kart Ödemesi (Test/Sandbox)'
        : 'Havale / EFT Dekont Bildirimi';

  if (!isPlanId(planId)) {
    return NextResponse.json(
      { error: 'Geçerli bir eğitim paketi seçin ("recorded" veya "full").' },
      { status: 400 }
    );
  }

  const plan = PLANS[planId];
  const nowIso = new Date().toISOString();

  const outcome = updateDb((db) => {
    const dbUser = db.users.find((u) => u.id === user.id);
    if (!dbUser) return null;

    const reqRecord: PaymentRequestRecord = {
      id: `pay-${crypto.randomUUID().slice(0, 8)}`,
      userId: dbUser.id,
      userName: dbUser.name,
      userEmail: dbUser.email,
      planId,
      amountTry: plan.priceTry,
      method,
      referenceNote,
      status: method === 'card_sandbox' ? 'approved' : 'pending',
      createdAt: nowIso,
      reviewedAt: method === 'card_sandbox' ? nowIso : null,
    };

    db.paymentRequests.unshift(reqRecord);

    if (method === 'card_sandbox') {
      dbUser.paymentStatus = 'paid';
      dbUser.planId = planId;
      dbUser.paidUntil = new Date(
        Date.now() + 30 * 24 * 60 * 60 * 1000
      ).toISOString();
    }

    return {
      user: sanitizeUser(dbUser),
      paymentRequest: reqRecord,
    };
  });

  if (!outcome) {
    return NextResponse.json(
      { error: 'Kullanıcı kaydı bulunamadı.' },
      { status: 404 }
    );
  }

  return NextResponse.json(outcome, { status: 201 });
}
