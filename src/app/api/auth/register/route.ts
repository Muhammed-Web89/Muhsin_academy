import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { setSessionCookie, signSessionToken } from '@/lib/auth';
import { hashPassword, sanitizeUser, updateDb, UserRecord } from '@/lib/db';

interface RegisterBody {
  name?: unknown;
  email?: unknown;
  password?: unknown;
  level?: unknown;
}

export async function POST(request: Request) {
  let body: RegisterBody;
  try {
    body = (await request.json()) as RegisterBody;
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
  const level =
    typeof body.level === 'string' && body.level.trim()
      ? body.level.trim()
      : 'Seviye 1 · Kitap 1A';

  if (!name || !email || !email.includes('@')) {
    return NextResponse.json(
      { error: 'Geçerli bir ad soyad ve e-posta adresi girin.' },
      { status: 400 }
    );
  }

  if (password.length < 6) {
    return NextResponse.json(
      { error: 'Şifreniz en az 6 karakter olmalıdır.' },
      { status: 400 }
    );
  }

  const outcome = updateDb((db) => {
    const exists = db.users.some((u) => u.email.toLowerCase() === email);
    if (exists) return { conflict: true as const };

    const newUser: UserRecord = {
      id: `usr-${crypto.randomUUID().slice(0, 8)}`,
      name,
      email,
      passwordHash: hashPassword(password),
      role: 'student',
      level,
      paymentStatus: 'unpaid',
      planId: null,
      paidUntil: null,
      createdAt: new Date().toISOString(),
    };

    db.users.push(newUser);
    return { conflict: false as const, user: newUser };
  });

  if (outcome.conflict) {
    return NextResponse.json(
      { error: 'Bu e-posta adresi ile kayıtlı bir hesap zaten var.' },
      { status: 409 }
    );
  }

  const token = await signSessionToken(outcome.user.id, outcome.user.role);
  const response = NextResponse.json(
    { user: sanitizeUser(outcome.user) },
    { status: 201 }
  );
  setSessionCookie(response, token);
  return response;
}
