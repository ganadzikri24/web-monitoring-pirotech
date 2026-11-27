import { NextResponse } from 'next/server';
import { getAdminAuth, getAdminDb } from '@/lib/firebaseAdmin';
import { requireAdmin, isValidRole, USERNAME_REGEX } from '@/lib/serverAuth';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const guard = await requireAdmin(request);
  if (guard.error) return guard.error;

  try {
    const auth = getAdminAuth();
    const listUsersResult = await auth.listUsers(1000);
    const users = listUsersResult.users.map((userRecord) => ({
      uid: userRecord.uid,
      email: userRecord.email,
      displayName: userRecord.displayName || '',
      role: userRecord.customClaims?.role || 'unassigned',
      username: userRecord.customClaims?.username || '',
      creationTime: userRecord.metadata.creationTime,
      lastSignInTime: userRecord.metadata.lastSignInTime,
    }));
    return NextResponse.json(users);
  } catch (error) {
    console.error('[API GET /api/users]', error);
    return NextResponse.json({ error: 'Gagal memuat daftar pengguna.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const guard = await requireAdmin(request);
  if (guard.error) return guard.error;

  try {
    const body = await request.json();
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body?.password === 'string' ? body.password : '';
    const role = body?.role ?? 'operator';
    const rawUsername = typeof body?.username === 'string' ? body.username.trim().toLowerCase() : '';

    if (!email || !password) {
      return NextResponse.json({ error: 'Email dan password wajib diisi.' }, { status: 400 });
    }

    if (password.length < 8) {
      return NextResponse.json({ error: 'Password minimal 8 karakter.' }, { status: 400 });
    }

    if (!isValidRole(role)) {
      return NextResponse.json({ error: 'Role tidak valid. Pilih admin atau operator.' }, { status: 400 });
    }

    if (rawUsername && !USERNAME_REGEX.test(rawUsername)) {
      return NextResponse.json(
        { error: 'Username harus 3-30 karakter dan hanya boleh huruf kecil, angka, underscore (_), atau strip (-).' },
        { status: 400 }
      );
    }

    const auth = getAdminAuth();
    const db = getAdminDb();

    if (rawUsername) {
      const usernameRef = db.ref(`pirotech/usernames/${rawUsername}`);
      const snap = await usernameRef.get();
      if (snap.exists()) {
        return NextResponse.json({ error: 'Username sudah digunakan oleh akun lain.' }, { status: 400 });
      }
    }

    const userRecord = await auth.createUser({
      email,
      password,
    });

    const claims: Record<string, string> = { role };
    if (rawUsername) {
      claims.username = rawUsername;
    }
    await auth.setCustomUserClaims(userRecord.uid, claims);

    if (rawUsername) {
      await db.ref(`pirotech/usernames/${rawUsername}`).set(email);
    }

    return NextResponse.json(
      {
        message: 'Akun berhasil dibuat!',
        uid: userRecord.uid,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error('[API POST /api/users]', error);
    const code = (error as { code?: string })?.code || '';
    if (code === 'auth/email-already-exists') {
      return NextResponse.json({ error: 'Email sudah terdaftar.' }, { status: 400 });
    }
    if (code === 'auth/invalid-email') {
      return NextResponse.json({ error: 'Format email tidak valid.' }, { status: 400 });
    }
    if (code === 'auth/weak-password') {
      return NextResponse.json({ error: 'Password terlalu lemah.' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Gagal membuat akun.' }, { status: 500 });
  }
}
