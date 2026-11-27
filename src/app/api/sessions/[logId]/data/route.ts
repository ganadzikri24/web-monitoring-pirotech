import type { NextRequest } from "next/server";
import { getAdminDb } from "@/lib/firebaseAdmin";
import { requireAuthorizedUser, SAFE_KEY_REGEX } from "@/lib/serverAuth";
import {
  getTimeRangeBoundsFromLogActivity,
  pushKeyToTimestamp,
  type LogActivityEntry,
} from "@/lib/pushIdTimeRange";

export const dynamic = 'force-dynamic';

interface RawSensorEntry {
  device_id: string;
  temperature_c: number;
  pressure_bar?: number;
  status: string;
  timestamp?: number;
}

interface DownsampledMinute {
  minuteLabel: string;
  relativeMinute: number;
  avgTemp: number | null;
  minTemp: number | null;
  maxTemp: number | null;
  count: number;
  status?: string;
}

interface RawRow {
  key: string;
  timestampMs: number;
  timeLabel: string;
  time_readable_wib: string;
  temperature_c: number | null;
  status: string;
  device_id: string;
  is_anomaly?: boolean;
}

function toWIBLabel(tsMs: number, format: "HH:MM" | "HH:MM:SS" | "YYYY-MM-DD HH:MM:SS"): string {
  const d = new Date(tsMs + 7 * 3600 * 1000);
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

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ logId: string }> }
) {
  // 1. Verifikasi autentikasi & role sah via Admin SDK
  const guard = await requireAuthorizedUser(request);
  if (guard.error) return guard.error;

  // 2. Validasi logId agar aman dari path traversal
  const { logId } = await params;
  if (!logId || !SAFE_KEY_REGEX.test(logId)) {
    return Response.json({ error: "Invalid log ID" }, { status: 400 });
  }

  try {
    const db = getAdminDb();

    // 3. Fetch data log_activity entry via Admin SDK (tanpa token di URL)
    const logSnap = await db.ref(`log_activity/${logId}`).get();
    if (!logSnap.exists()) {
      return Response.json({ error: "Log entry not found" }, { status: 404 });
    }

    const logEntry = logSnap.val() as LogActivityEntry;

    // 4. Hitung push-key bounds dari tanggal + durasi
    const { startKey, endKey, startMs } =
      getTimeRangeBoundsFromLogActivity(logEntry);

    // 5. Query sensor_data dengan orderByKey + range via Admin SDK
    const sensorSnap = await db
      .ref("sensor_data")
      .orderByKey()
      .startAt(startKey)
      .endAt(endKey)
      .get();

    const rawData: Record<string, RawSensorEntry> | null = sensorSnap.exists()
      ? (sensorSnap.val() as Record<string, RawSensorEntry>)
      : null;

    if (!rawData) {
      return Response.json({
        session: logEntry,
        downsampled: [],
        raw: [],
        totalReadings: 0,
        totalAnomalies: 0,
      });
    }

    // 6. Proses: bangun raw rows dan grup per-menit untuk downsampling
    const rawRows: RawRow[] = [];
    const minuteGroups = new Map<
      number,
      { temps: number[]; ts: number; hasAnomaly: boolean }
    >();

    for (const [key, entry] of Object.entries(rawData)) {
      const tsMs = pushKeyToTimestamp(key);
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

    rawRows.sort((a, b) => a.timestampMs - b.timestampMs);

    const GAP_THRESHOLD_MS = 30_000;
    const anomalyRows: RawRow[] = [];

    for (let i = 1; i < rawRows.length; i++) {
      const prev = rawRows[i - 1];
      const curr = rawRows[i];
      const gapMs = curr.timestampMs - prev.timestampMs;

      if (gapMs > GAP_THRESHOLD_MS) {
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

        if (!minuteGroups.has(relMinAnomaly)) {
          minuteGroups.set(relMinAnomaly, { temps: [], ts: midTs, hasAnomaly: true });
        } else {
          minuteGroups.get(relMinAnomaly)!.hasAnomaly = true;
        }
      }
    }

    const allRows = [...rawRows, ...anomalyRows].sort((a, b) => a.timestampMs - b.timestampMs);

    const downsampled: DownsampledMinute[] = [];
    const sortedMinutes = Array.from(minuteGroups.keys()).sort((a, b) => a - b);

    for (const relMinute of sortedMinutes) {
      const group = minuteGroups.get(relMinute)!;
      const hasRealData = group.temps.length > 0;

      downsampled.push({
        minuteLabel: toWIBLabel(group.ts, "HH:MM"),
        relativeMinute: relMinute,
        avgTemp: hasRealData ? avg(group.temps) : null,
        minTemp: hasRealData ? Math.min(...group.temps) : null,
        maxTemp: hasRealData ? Math.max(...group.temps) : null,
        count: group.temps.length,
        ...(group.hasAnomaly ? { status: "NO_DATA" } : {}),
      });
    }

    return Response.json({
      session: logEntry,
      downsampled,
      raw: allRows,
      totalReadings: rawRows.length,
      totalAnomalies: anomalyRows.length,
    });
  } catch (err) {
    console.error("[API /sessions/[logId]/data]", err);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
