import { NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebaseAdmin';

export const dynamic = 'force-dynamic';

/**
 * Endpoint publik khusus statistik agregat untuk halaman landing.
 * Hanya mengembalikan total berat plastik & total BBM (tanpa detail log).
 */
export async function GET() {
  try {
    const db = getAdminDb();
    const snapshot = await db.ref('log_activity').get();

    let totalWaste = 0;
    let totalFuel = 0;

    if (snapshot.exists()) {
      const data = snapshot.val() as Record<string, { berat_kg?: unknown; bbm_liter?: unknown }>;
      Object.values(data).forEach((entry) => {
        totalWaste += Number(entry?.berat_kg) || 0;
        totalFuel += Number(entry?.bbm_liter) || 0;
      });
    }

    return NextResponse.json(
      { totalWaste, totalFuel },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
        },
      }
    );
  } catch (error) {
    console.error('[API GET /api/stats/public]', error);
    return NextResponse.json({ totalWaste: 0, totalFuel: 0 }, { status: 200 });
  }
}
