import { NextResponse } from 'next/server';
import { getAdminAuth, getAdminDb } from '@/lib/firebaseAdmin';
import {
  requireAdmin,
  requireAuthorizedUser,
  isValidRole,
  USERNAME_REGEX,
  SAFE_KEY_REGEX,
} from '@/lib/serverAuth';

export const dynamic = 'force-dynamic';

export async function DELETE(request: Request, props: { params: Promise<{ uid: string }> }) {
  const guard = await requireAdmin(request);
  if (guard.error) return guard.error;

  try {
    const { uid } = await props.params;
    if (!uid || !SAFE_KEY_REGEX.test(uid)) {
      return NextResponse.json({ error: 'User ID tidak valid.' }, { status: 400 });
    }

    if (uid === guard.auth.uid) {
      return NextResponse.json(
        { error: 'Tidak dapat menghapus akun Anda sendiri.' },
        { status: 400 }
      );
    }

    const auth = getAdminAuth();
    const db = getAdminDb();

    const userRecord = await auth.getUser(uid);
    const username = userRecord.customClaims?.username;

    if (typeof username === 'string' && USERNAME_REGEX.test(username)) {
      await db.ref(`pirotech/usernames/${username}`).remove();
    }

    await auth.deleteUser(uid);

    return NextResponse.json({ message: 'Pengguna berhasil dihapus.' });
  } catch (error: unknown) {
    console.error('[API DELETE /api/users/[uid]]', error);
    if ((error as { code?: string })?.code === 'auth/user-not-found') {
      return NextResponse.json({ error: 'Pengguna tidak ditemukan.' }, { status: 404 });
    }
    return NextResponse.json({ error: 'Gagal menghapus pengguna.' }, { status: 500 });
  }
}

export async function PATCH(request: Request, props: { params: Promise<{ uid: string }> }) {
  const guard = await requireAuthorizedUser(request);
  if (guard.error) return guard.error;

  try {
    const { uid } = await props.params;
    if (!uid || !SAFE_KEY_REGEX.test(uid)) {
      return NextResponse.json({ error: 'User ID tidak valid.' }, { status: 400 });
    }

    const body = await request.json();
    const { role, username } = body ?? {};

    const isAdmin = guard.auth.role === 'admin';
    const isSelf = guard.auth.uid === uid;

    // Non-admin hanya boleh mengubah profil (username) miliknya sendiri
    if (!isAdmin && !isSelf) {
      return NextResponse.json(
        { error: 'Akses ditolak. Anda hanya dapat mengubah profil Anda sendiri.' },
        { status: 403 }
      );
    }

    // Perubahan role HANYA diizinkan untuk Admin
    if (role !== undefined) {
      if (!isAdmin) {
        return NextResponse.json(
          { error: 'Akses ditolak. Hanya Admin yang dapat mengubah role.' },
          { status: 403 }
        );
      }
      if (!isValidRole(role)) {
        return NextResponse.json(
          { error: 'Role tidak valid. Pilih admin atau operator.' },
          { status: 400 }
        );
      }
      if (isSelf && role !== 'admin') {
        return NextResponse.json(
          { error: 'Tidak dapat menurunkan role akun Admin Anda sendiri.' },
          { status: 400 }
        );
      }
    }

    const auth = getAdminAuth();
    const db = getAdminDb();

    const userRecord = await auth.getUser(uid);
    const existingClaims = userRecord.customClaims || {};
    const newClaims: Record<string, unknown> = { ...existingClaims };

    if (role !== undefined) {
      newClaims.role = role;
    }

    if (username !== undefined) {
      const normalized = typeof username === 'string' ? username.trim().toLowerCase() : '';

      if (normalized && !USERNAME_REGEX.test(normalized)) {
        return NextResponse.json(
          { error: 'Username harus 3-30 karakter dan hanya boleh huruf kecil, angka, underscore (_), atau strip (-).' },
          { status: 400 }
        );
      }

      if (normalized && normalized !== existingClaims.username) {
        const usernameRef = db.ref(`pirotech/usernames/${normalized}`);
        const snap = await usernameRef.get();
        if (snap.exists()) {
          return NextResponse.json(
            { error: 'Username sudah digunakan oleh akun lain.' },
            { status: 400 }
          );
        }
      }

      if (typeof existingClaims.username === 'string' && USERNAME_REGEX.test(existingClaims.username)) {
        await db.ref(`pirotech/usernames/${existingClaims.username}`).remove();
      }

      if (normalized) {
        await db.ref(`pirotech/usernames/${normalized}`).set(userRecord.email);
        newClaims.username = normalized;
      } else {
        delete newClaims.username;
      }
    }

    await auth.setCustomUserClaims(uid, newClaims);

    return NextResponse.json({ message: 'Profil berhasil diperbarui.', claims: newClaims });
  } catch (error: unknown) {
    console.error('[API PATCH /api/users/[uid]]', error);
    if ((error as { code?: string })?.code === 'auth/user-not-found') {
      return NextResponse.json({ error: 'Pengguna tidak ditemukan.' }, { status: 404 });
    }
    return NextResponse.json({ error: 'Gagal memperbarui profil.' }, { status: 500 });
  }
}
