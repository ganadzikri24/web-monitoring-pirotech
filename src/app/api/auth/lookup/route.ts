import { NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebaseAdmin';
import { checkRateLimit, getClientIp, USERNAME_REGEX } from '@/lib/serverAuth';

export const dynamic = 'force-dynamic';

// Lookup username → email (untuk login dengan username)
export async function GET(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`lookup:${ip}`, 15, 5 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Terlalu banyak percobaan. Coba lagi beberapa saat.' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSec) } }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const rawUsername = (searchParams.get('username') || '').trim().toLowerCase();

    if (!rawUsername || !USERNAME_REGEX.test(rawUsername)) {
      return NextResponse.json({ error: 'Kredensial tidak valid.' }, { status: 400 });
    }

    const db = getAdminDb();
    const usernameRef = db.ref(`pirotech/usernames/${rawUsername}`);
    const snap = await usernameRef.get();

    if (!snap.exists()) {
      return NextResponse.json({ error: 'Kredensial tidak valid.' }, { status: 404 });
    }

    return NextResponse.json({ email: snap.val() });
  } catch (error) {
    console.error('[API GET /api/auth/lookup]', error);
    return NextResponse.json({ error: 'Terjadi kesalahan sistem.' }, { status: 500 });
  }
}
