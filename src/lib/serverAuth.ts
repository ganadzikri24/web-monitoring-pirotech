import { NextResponse } from 'next/server';
import { getAdminAuth } from '@/lib/firebaseAdmin';
import type { DecodedIdToken } from 'firebase-admin/auth';

export type ValidRole = 'admin' | 'operator';

export interface AuthContext {
  uid: string;
  email: string;
  role: ValidRole;
  username: string;
  token: DecodedIdToken;
}

const VALID_ROLES = new Set<string>(['admin', 'operator']);

/**
 * Validasi karakter username agar aman untuk Firebase RTDB key
 * (tidak mengandung . # $ [ ] / atau spasi).
 */
export const USERNAME_REGEX = /^[a-z0-9_-]{3,30}$/;

/**
 * Validasi ID/key umum agar aman untuk Firebase RTDB path segment.
 */
export const SAFE_KEY_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;

export function isValidRole(role: unknown): role is ValidRole {
  return typeof role === 'string' && VALID_ROLES.has(role);
}

/**
 * Verifikasi Firebase ID Token dari header Authorization: Bearer <token>.
 * Wajib memiliki custom claim role ('admin' atau 'operator').
 * Akun hasil self-signup tanpa claim role akan ditolak (403).
 */
export async function requireAuthorizedUser(
  request: Request
): Promise<{ auth: AuthContext; error?: never } | { auth?: never; error: NextResponse }> {
  const authHeader = request.headers.get('authorization') || request.headers.get('Authorization');

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return {
      error: NextResponse.json(
        { error: 'Autentikasi diperlukan.' },
        { status: 401 }
      ),
    };
  }

  const idToken = authHeader.slice(7).trim();
  if (!idToken) {
    return {
      error: NextResponse.json(
        { error: 'Token autentikasi tidak valid.' },
        { status: 401 }
      ),
    };
  }

  try {
    const adminAuth = getAdminAuth();
    // checkRevoked = true agar akun yang dihapus/dinonaktifkan langsung ditolak
    const decoded = await adminAuth.verifyIdToken(idToken, true);

    const role = decoded.role;
    if (!isValidRole(role)) {
      return {
        error: NextResponse.json(
          { error: 'Akun tidak memiliki hak akses yang sah. Hubungi Admin.' },
          { status: 403 }
        ),
      };
    }

    return {
      auth: {
        uid: decoded.uid,
        email: decoded.email || '',
        role,
        username: typeof decoded.username === 'string' ? decoded.username : '',
        token: decoded,
      },
    };
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code || '';
    if (code === 'auth/id-token-revoked' || code === 'auth/user-disabled') {
      return {
        error: NextResponse.json(
          { error: 'Sesi Anda telah dicabut atau akun dinonaktifkan.' },
          { status: 401 }
        ),
      };
    }
    return {
      error: NextResponse.json(
        { error: 'Token tidak valid atau telah kedaluwarsa.' },
        { status: 401 }
      ),
    };
  }
}

/**
 * Verifikasi bahwa pemanggil adalah Admin yang sah.
 */
export async function requireAdmin(
  request: Request
): Promise<{ auth: AuthContext; error?: never } | { auth?: never; error: NextResponse }> {
  const result = await requireAuthorizedUser(request);
  if (result.error) {
    return result;
  }

  if (result.auth.role !== 'admin') {
    return {
      error: NextResponse.json(
        { error: 'Akses ditolak. Hanya Admin yang diizinkan.' },
        { status: 403 }
      ),
    };
  }

  return result;
}

/**
 * Simple in-memory sliding-window rate limiter per key (misal IP).
 * Efektif untuk single-instance & proteksi dasar di serverless warm instances.
 */
const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const entry = rateLimitStore.get(key);

  // Bersihkan entri kedaluwarsa secara berkala agar memori tidak membengkak
  if (rateLimitStore.size > 5000) {
    for (const [k, v] of rateLimitStore.entries()) {
      if (v.resetAt <= now) rateLimitStore.delete(k);
    }
  }

  if (!entry || entry.resetAt <= now) {
    rateLimitStore.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSec: 0 };
  }

  if (entry.count >= maxRequests) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }

  entry.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return request.headers.get('x-real-ip') || 'unknown';
}
