import type { NextRequest } from "next/server";
import {
  getTimeRangeBoundsFromLogActivity,
  pushKeyToTimestamp,
  type LogActivityEntry,
} from "@/lib/pushIdTimeRange";

export const dynamic = 'force-dynamic';

const DB_BASE_URL =
  process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL ||
  "https://prikitiw-18dde-default-rtdb.asia-southeast1.firebasedatabase.app";

// ────────────────────────────────────────────────────────────────────────────
// Types
// ────────────────────────────────────────────────────────────────────────────

interface RawSensorEntry {
  device_id: string;
  temperature_c: number;
  pressure_bar?: number;
  status: string;
  timestamp?: number; // server timestamp dari ESP32 (.sv)
}

interface DownsampledMinute {
  minuteLabel: string; // "HH:MM" dalam WIB
  relativeMinute: number; // menit ke-N dari awal sesi
  avgTemp: number;
  minTemp: number;
  maxTemp: number;
  count: number;
}

interface RawRow {
  key: string;
  timestampMs: number;
  timeLabel: string;        // "HH:MM:SS" dalam WIB
  time_readable_wib: string; // "YYYY-MM-DD HH:MM:SS" dalam WIB — untuk Opsi A
  temperature_c: number | null;
  status: string;
  device_id: string;
  is_anomaly?: boolean;     // true jika ini adalah data gap (perangkat mati)
}

// ────────────────────────────────────────────────────────────────────────────
// Helpers
// ────────────────────────────────────────────────────────────────────────────

function toWIBLabel(tsMs: number, format: "HH:MM" | "HH:MM:SS" | "YYYY-MM-DD HH:MM:SS"): string {
  const d = new Date(tsMs + 7 * 3600 * 1000); // shift ke WIB (UTC+7)
  const y = d.getUTCFullYear();
  const mo = String(d.getUTCMonth() + 1).padStart(2, "0");
  const da = String(d.getUTCDate()).padStart(2, "0");
  const h = String(d.getUTCHours()).padStart(2, "0");
  const m = String(d.getUTCMinutes()).padStart(2, "0");
  const s = String(d.getUTCSeconds()).padStart(2, "0");
  if (format === "YYYY-MM-DD HH:MM:SS") return `${y}-${mo}-${da} ${h}:${m}:${s}`;
  if (format === "HH:MM") return `${h}:${m}`;
  return `${h}:${m}:${s}`;
}

function avg(arr: number[]): number {
  if (arr.length === 0) return 0;
  return Math.round((arr.reduce((a, b) => a + b, 0) / arr.length) * 100) / 100;
}

// ────────────────────────────────────────────────────────────────────────────
// Route Handler
// ────────────────────────────────────────────────────────────────────────────

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ logId: string }> }
) {
  // 1. Baca logId dari dynamic segment
  const { logId } = await params;

  // 2. Ambil idToken dari header Authorization (jika ada)
  const authHeader = request.headers.get("Authorization");
  let idToken = "";
  if (authHeader?.startsWith("Bearer ")) {
    idToken = authHeader.slice(7);
  }

  try {
    const authQuery = idToken ? `?auth=${idToken}` : "";
    const authParam = idToken ? `&auth=${idToken}` : "";

    // 3. Fetch data log_activity entry
    const logRes = await fetch(
      `${DB_BASE_URL}/log_activity/${encodeURIComponent(logId)}.json${authQuery}`
    );

    if (!logRes.ok) {
      return Response.json(
        { error: "Failed to fetch log_activity entry", status: logRes.status },
        { status: logRes.status }
      );
    }

    const logEntry: LogActivityEntry | null = await logRes.json();
    if (!logEntry) {
      return Response.json({ error: "Log entry not found" }, { status: 404 });
    }

    // 4. Hitung push-key bounds dari tanggal + durasi
    const { startKey, endKey, startMs } =
      getTimeRangeBoundsFromLogActivity(logEntry);

    // 5. Query sensor_data dengan orderByKey + range
    const sensorUrl =
      `${DB_BASE_URL}/sensor_data.json` +
      `?orderBy="$key"` +
      `&startAt="${startKey}"` +
      `&endAt="${endKey}"` +
      authParam;

    const sensorRes = await fetch(sensorUrl);

    if (!sensorRes.ok) {
      return Response.json(
        { error: "Failed to fetch sensor_data", status: sensorRes.status },
        { status: sensorRes.status }
      );
    }

    const rawData: Record<string, RawSensorEntry> | null =
      await sensorRes.json();

    if (!rawData) {
      // Tidak ada data sensor dalam rentang ini
      return Response.json({
        session: logEntry,
        downsampled: [],
        raw: [],
        totalReadings: 0,
      });
    }

    // 6. Proses: bangun raw rows dan grup per-menit untuk downsampling
    const rawRows: RawRow[] = [];
    // Map: menit-ke-N → array nilai
    const minuteGroups = new Map<
      number,
      { temps: number[]; ts: number }
    >();

    for (const [key, entry] of Object.entries(rawData)) {
      // Decode timestamp dari push-key
      const tsMs = pushKeyToTimestamp(key);

      // Hitung menit relatif dari awal sesi
      const relMinute = Math.floor((tsMs - startMs) / 60_000);

      rawRows.push({
        key,
        timestampMs: tsMs,
        timeLabel: toWIBLabel(tsMs, "HH:MM:SS"),
        time_readable_wib: toWIBLabel(tsMs, "YYYY-MM-DD HH:MM:SS"),
        temperature_c: entry.temperature_c,
        status: entry.status,
        device_id: entry.device_id,
      });

      if (!minuteGroups.has(relMinute)) {
        minuteGroups.set(relMinute, { temps: [], ts: tsMs, hasAnomaly: false });
      }
      const group = minuteGroups.get(relMinute)!;
      group.temps.push(entry.temperature_c);
    }

    // Urutkan raw berdasarkan timestamp
    rawRows.sort((a, b) => a.timestampMs - b.timestampMs);

    // ── Deteksi gap (perangkat mati) dan sisipkan entri anomali ──────────────
    // Hitung interval median pengiriman data (biasanya ~5 detik)
    // Gap dianggap anomali jika > 30 detik atau > 6× interval rata-rata
    const GAP_THRESHOLD_MS = 30_000; // 30 detik
    const anomalyRows: RawRow[] = [];

    for (let i = 1; i < rawRows.length; i++) {
      const prev = rawRows[i - 1];
      const curr = rawRows[i];
      const gapMs = curr.timestampMs - prev.timestampMs;

      if (gapMs > GAP_THRESHOLD_MS) {
        // Titik tengah gap — representasi waktu perangkat mati
        const midTs = Math.round((prev.timestampMs + curr.timestampMs) / 2);
        const relMinAnomaly = Math.floor((midTs - startMs) / 60_000);
        const anomalyKey = `ANOMALY-${midTs}`;

        anomalyRows.push({
          key: anomalyKey,
          timestampMs: midTs,
          timeLabel: toWIBLabel(midTs, "HH:MM:SS"),
          time_readable_wib: toWIBLabel(midTs, "YYYY-MM-DD HH:MM:SS"),
          temperature_c: null,
          status: "NO_DATA",
          device_id: "ANOMALY",
          is_anomaly: true,
        });

        // Tandai menit anomali di downsampling juga
        if (!minuteGroups.has(relMinAnomaly)) {
          minuteGroups.set(relMinAnomaly, { temps: [], ts: midTs, hasAnomaly: true });
        } else {
          minuteGroups.get(relMinAnomaly)!.hasAnomaly = true;
        }
      }
    }

    // Gabungkan data normal + anomali, lalu urutkan ulang
    const allRows = [...rawRows, ...anomalyRows].sort((a, b) => a.timestampMs - b.timestampMs);

    // 7. Bangun downsampled array
    const downsampled: DownsampledMinute[] = [];
    const sortedMinutes = Array.from(minuteGroups.keys()).sort((a, b) => a - b);

    for (const relMinute of sortedMinutes) {
      const group = minuteGroups.get(relMinute)!;
      const hasRealData = group.temps.length > 0;

      downsampled.push({
        minuteLabel: toWIBLabel(group.ts, "HH:MM"),
        relativeMinute: relMinute,
        avgTemp: hasRealData ? avg(group.temps) : null as any,
        minTemp: hasRealData ? Math.min(...group.temps) : null as any,
        maxTemp: hasRealData ? Math.max(...group.temps) : null as any,
        count: group.temps.length,
        ...(group.hasAnomaly ? { status: "NO_DATA" } : {}),
      });
    }

    // 8. Kembalikan response
    return Response.json({
      session: logEntry,
      downsampled,
      raw: allRows,
      totalReadings: rawRows.length,     // jumlah data real (tidak termasuk anomali)
      totalAnomalies: anomalyRows.length, // jumlah gap yang terdeteksi
    });
  } catch (err) {
    console.error("[API /sessions/[logId]/data]", err);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
