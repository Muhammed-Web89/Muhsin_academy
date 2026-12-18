import { connection, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { sanitizeUser } from '@/lib/db';
import { getLiveKitConfig } from '@/lib/livekit-server';

export async function GET() {
  await connection();
  const user = await getSessionUser();
  const lk = getLiveKitConfig();

  return NextResponse.json({
    user: user ? sanitizeUser(user) : null,
    serverConfigured: lk.isConfigured,
  });
}
