import { NextResponse } from 'next/server';
import { setSessionCookie, signSessionToken } from '@/lib/auth';
import { readDb, sanitizeUser, verifyPassword } from '@/lib/db';

interface LoginBody {
  email?: unknown;
  password?: unknown;
  portal?: unknown;
}

export async function POST(request: Request) {
  let body: LoginBody;
  try {
    body = (await request.json()) as LoginBody;
  } catch {
    return NextResponse.json(
      { error: 'Geçersiz JSON istek gövdesi.' },
      { status: 400 }
    );
  }

  const email =
    typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const portal =
    body.portal === 'teacher' || body.portal === 'admin'
      ? body.portal
      : 'student';

  if (!email || !password) {
    return NextResponse.json(
      { error: 'Lütfen e-posta adresinizi ve şifrenizi girin.' },
      { status: 400 }
    );
  }

  const db = readDb();
  const user = db.users.find((u) => u.email.toLowerCase() === email);

  if (!user || !verifyPassword(password, user.passwordHash)) {
    return NextResponse.json(
      { error: 'E-posta adresi veya şifre hatalı.' },
      { status: 401 }
    );
  }

  if (portal === 'student' && user.role !== 'student') {
    return NextResponse.json(
      {
        error:
          'Bu alan yalnızca öğrenci girişi içindir. Lütfen kendi rolünüze ait giriş adresini kullanın.',
      },
      { status: 403 }
    );
  }

  if (portal === 'teacher' && user.role !== 'teacher' && user.role !== 'admin') {
    return NextResponse.json(
      { error: 'Bu panele yalnızca yetkili eğitmenler giriş yapabilir.' },
      { status: 403 }
    );
  }

  if (portal === 'admin' && user.role !== 'admin') {
    return NextResponse.json(
      { error: 'Bu panele yalnızca sistem yöneticileri giriş yapabilir.' },
      { status: 403 }
    );
  }

  const token = await signSessionToken(user.id, user.role);
  const response = NextResponse.json({ user: sanitizeUser(user) });
  setSessionCookie(response, token);
  return response;
}
