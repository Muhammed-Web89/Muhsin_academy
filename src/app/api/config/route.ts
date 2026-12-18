import { connection, NextResponse } from 'next/server';
import { getLiveKitConfig } from '@/lib/livekit-server';

export async function GET() {
  await connection();
  const config = getLiveKitConfig();

  return NextResponse.json({
    serverConfigured: config.isConfigured,
    provider: 'livekit',
    isLocalDev: config.isLocalDev,
  });
}
