import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { jwtVerify, SignJWT } from 'jose';
import { UserRole } from './academy-types';
import { readDb, UserRecord } from './db';

export const SESSION_COOKIE_NAME = 'muhsin_session';
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

function getAuthSecret(): Uint8Array {
  const raw =
    process.env.AUTH_SECRET?.trim() ||
    'muhsin-academy-local-dev-secret-change-in-prod';
  return new TextEncoder().encode(raw);
}

export async function signSessionToken(
  userId: string,
  role: UserRole
): Promise<string> {
  return new SignJWT({ sub: userId, role })
    .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(getAuthSecret());
}

export async function verifySessionToken(
  token: string
): Promise<{ userId: string; role: UserRole } | null> {
  try {
    const { payload } = await jwtVerify(token, getAuthSecret(), {
      algorithms: ['HS256'],
    });
    const userId = typeof payload.sub === 'string' ? payload.sub : null;
    const role = payload.role;
    if (
      !userId ||
      (role !== 'student' && role !== 'teacher' && role !== 'admin')
    ) {
      return null;
    }
    return { userId, role };
  } catch {
    return null;
  }
}

/** Reads the current session cookie and fetches the fresh user record from DB. */
export async function getSessionUser(): Promise<UserRecord | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const verified = await verifySessionToken(token);
  if (!verified) return null;

  const db = readDb();
  const user = db.users.find((u) => u.id === verified.userId);
  return user ?? null;
}

export function setSessionCookie(response: NextResponse, token: string): void {
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
}
