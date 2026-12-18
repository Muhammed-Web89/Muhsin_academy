import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { PaymentStatus, PlanId } from '@/lib/academy-types';
import { getSessionUser } from '@/lib/auth';
import { hashPassword, sanitizeUser, updateDb, UserRecord } from '@/lib/db';

interface CreateUserBody {
  name?: unknown;
  email?: unknown;
  password?: unknown;
  role?: unknown;
  level?: unknown;
  paymentStatus?: unknown;
  planId?: unknown;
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
      { error: 'Yalnızca yöneticiler yeni kullanıcı ekleyebilir.' },
      { status: 403 }
    );
  }

  let body: CreateUserBody;
  try {
    body = (await request.json()) as CreateUserBody;
  } catch {
    return NextResponse.json(
      { error: 'Geçersiz JSON istek gövdesi.' },
      { status: 400 }
    );
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email =
    typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const role = body.role === 'teacher' ? 'teacher' : 'student';
  const level =
    typeof body.level === 'string' && body.level.trim()
      ? body.level.trim()
      : role === 'teacher'
        ? 'Arapça & İslami Bilimler'
        : 'Seviye 1 · Kitap 1A';

  if (!name || !email || !email.includes('@') || password.length < 6) {
    return NextResponse.json(
      {
        error:
          'Geçerli ad soyad, e-posta ve en az 6 karakterlik şifre girilmelidir.',
      },
      { status: 400 }
    );
  }

  const paymentStatus: PaymentStatus =
    role === 'teacher'
      ? 'paid'
      : body.paymentStatus === 'paid'
        ? 'paid'
        : body.paymentStatus === 'overdue'
          ? 'overdue'
          : 'unpaid';

  const planId: PlanId | null =
    role === 'teacher'
      ? 'full'
      : paymentStatus === 'paid'
        ? body.planId === 'recorded'
          ? 'recorded'
          : 'full'
        : null;

  const paidUntil =
    role === 'student' && paymentStatus === 'paid'
      ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
      : null;

  const outcome = updateDb((db) => {
    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      return { conflict: true as const };
    }

    const newUser: UserRecord = {
      id: `usr-${crypto.randomUUID().slice(0, 8)}`,
      name,
      email,
      passwordHash: hashPassword(password),
      role,
      level,
      paymentStatus,
      planId,
      paidUntil,
      createdAt: new Date().toISOString(),
    };

    db.users.push(newUser);
    return { conflict: false as const, user: sanitizeUser(newUser) };
  });

  if (outcome.conflict) {
    return NextResponse.json(
      { error: 'Bu e-posta adresi zaten kayıtlı.' },
      { status: 409 }
    );
  }

  return NextResponse.json({ user: outcome.user }, { status: 201 });
}
