import { ref, onValue, set, update, push, query, limitToLast, get, orderByChild, equalTo, orderByKey, startAt, endAt } from "firebase/database";
import { db } from "./firebase";
import type { Batch } from "./types";

// ─── Readable Session ID Generator ───────────────────────────────────────────
/**
 * Generate human-readable session ID:
 * Format: SESI-{YYYYMMDD}-{HHMM}-{SEQ3}-{username}
 * Example: SESI-20260926-0830-001-admin
 *
 * SEQ = jumlah sesi yang sudah ada hari ini + 1 (dihitung dari batches Firebase)
 */
async function generateSessionId(username: string): Promise<string> {
  const now = new Date();
  // WIB = UTC+7
  const wib = new Date(now.getTime() + 7 * 60 * 60 * 1000);
  const YYYY = wib.getUTCFullYear();
  const MM   = String(wib.getUTCMonth() + 1).padStart(2, '0');
  const DD   = String(wib.getUTCDate()).padStart(2, '0');
  const HH   = String(wib.getUTCHours()).padStart(2, '0');
  const mm   = String(wib.getUTCMinutes()).padStart(2, '0');
  const dateStr = `${YYYY}${MM}${DD}`;

  // Hitung berapa sesi yang sudah ada hari ini untuk menentukan nomor urut
  let seq = 1;
  try {
    const snap = await get(ref(db, 'batches'));
    if (snap.exists()) {
      const all = snap.val() as Record<string, any>;
      // Hitung sesi yang dimulai pada hari yang sama (WIB)
      const todayCount = Object.values(all).filter((b: any) => {
        if (!b.startTs) return false;
        const bWib = new Date(b.startTs + 7 * 60 * 60 * 1000);
        const bDate = `${bWib.getUTCFullYear()}${String(bWib.getUTCMonth() + 1).padStart(2, '0')}${String(bWib.getUTCDate()).padStart(2, '0')}`;
        return bDate === dateStr;
      }).length;
      seq = todayCount + 1;
    }
  } catch (_) { /* gunakan seq = 1 jika query gagal */ }

  // Bersihkan username: ambil maks 12 karakter, hanya huruf/angka
  const safeUser = (username || 'user').replace(/[^a-zA-Z0-9]/g, '').slice(0, 12).toLowerCase() || 'user';
  const seqStr = String(seq).padStart(3, '0');

  return `SESI-${dateStr}-${HH}${mm}-${seqStr}-${safeUser}`;
}
// ─────────────────────────────────────────────────────────────────────────────

// Tipe data yang diharapkan dari Firebase
export interface MonitoringData {
  suhu: number;
  tekanan: number;
  status: string;
}

export interface ConfigData {
  overheat_limit: number;
  warning_percent: number;
  push_enabled?: boolean;
}

const PUSH_CHARS = '-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz';
function decodePushId(id: string): number {
  let time = 0;
  for (let i = 0; i < 8; i++) {
    time = time * 64 + PUSH_CHARS.indexOf(id.charAt(i));
  }
  return time;
}

/**
 * Dengarkan perubahan data di node /sensor_data secara realtime (mengambil data terbaru).
 * Akan memicu status "null" (Kosong/Mati) jika tidak ada data baru selama > 15 detik.
 */
export function listenToMonitoring(callback: (data: MonitoringData | null) => void) {
  const monitoringRef = query(ref(db, 'sensor_data'), limitToLast(1));
  
  let timeoutId: NodeJS.Timeout;

  const resetTimeout = () => {
    if (timeoutId) clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      callback(null);
    }, 15000);
  };

  const unsubscribe = onValue(monitoringRef, (snapshot) => {
    resetTimeout();
    if (snapshot.exists()) {
      const dataObj = snapshot.val();
      const key = Object.keys(dataObj)[0];
      
      // Deteksi instan: jika data terakhir umurnya > 15 detik, langsung buang!
      const dataTimestamp = decodePushId(key);
      if (Date.now() - dataTimestamp > 15000) {
        callback(null);
        return;
      }

      const data = dataObj[key];
      const mappedData: MonitoringData = {
        suhu: data.temperature_c || 0,
        tekanan: data.pressure_bar || 0,
        status: data.status || 'IDLE'
      };

      callback(mappedData);
    } else {
      callback(null);
    }
  }, (error) => {
    console.error("Error listening to monitoring:", error);
    callback(null);
  });

  return () => {
    unsubscribe();
    if (timeoutId) clearTimeout(timeoutId);
  };
}

/**
 * Dengarkan perubahan data spesifik di node /config
 */
export function listenToConfig(callback: (data: ConfigData | null) => void) {
  const configRef = ref(db, 'config');
  const unsubscribe = onValue(configRef, (snapshot) => {
    if (snapshot.exists()) {
      callback(snapshot.val() as ConfigData);
    } else {
      // Default jika belum ada config di DB
      callback({ overheat_limit: 50, warning_percent: 90 });
    }
  }, (error) => {
    console.error("Error listening to config:", error);
    callback(null);
  });

  return unsubscribe;
}

export async function updateConfig(updates: Partial<ConfigData>) {
  try {
    await update(ref(db, 'config'), updates);
    return true;
  } catch (error) {
    console.error("Error updating config:", error);
    return false;
  }
}

/**
 * Dengarkan perubahan data spesifik di node /control/buzzer.
 */
export function listenToBuzzer(callback: (isOn: boolean) => void) {
  const buzzerRef = ref(db, 'control/buzzer');
  
  const unsubscribe = onValue(buzzerRef, (snapshot) => {
    if (snapshot.exists()) {
      callback(!!snapshot.val());
    } else {
      callback(false);
    }
  }, (error) => {
    console.error("Error listening to buzzer:", error);
    callback(false);
  });

  return unsubscribe;
}

/**
 * Ubah status buzzer di Firebase
 */
export async function setBuzzerState(isOn: boolean) {
  const buzzerRef = ref(db, 'control/buzzer');
  try {
    await set(buzzerRef, isOn);
    return true;
  } catch (error) {
    console.error("Error setting buzzer state:", error);
    return false;
  }
}

// ============================================
// LOGIC BATCH (LOG AKTIVITAS) DI FIREBASE
// ============================================

export async function getRunningFirebaseBatch(): Promise<(Batch & { id: string; originalStartTs?: number }) | null> {
  const batchesRef = query(ref(db, 'batches'), orderByChild('status'), equalTo('running'));
  const snap1 = await get(batchesRef);
  if (snap1.exists()) {
    const val = snap1.val();
    const id = Object.keys(val)[0];
    return { ...val[id], id };
  }
  
  const pausedRef = query(ref(db, 'batches'), orderByChild('status'), equalTo('paused'));
  const snap2 = await get(pausedRef);
  if (snap2.exists()) {
    const val = snap2.val();
    const id = Object.keys(val)[0];
    return { ...val[id], id };
  }
  return null;
}

/**
 * Realtime listener untuk batch yang sedang berjalan atau paused.
 * Mendengarkan perubahan di /batches secara realtime, bukan polling.
 */
export function listenToRunningBatch(callback: (batch: (Batch & { id: string; originalStartTs?: number }) | null) => void) {
  const batchesRef = ref(db, 'batches');
  
  const unsubscribe = onValue(batchesRef, (snapshot) => {
    if (!snapshot.exists()) {
      callback(null);
      return;
    }
    
    const allBatches = snapshot.val();
    // Cari batch yang running atau paused
    for (const id of Object.keys(allBatches)) {
      const b = allBatches[id];
      const status = typeof b.status === 'string' ? b.status.toLowerCase() : '';
      if (status === 'running' || status === 'paused') {
        
        // NORMALISASI: Tangani perbedaan nama field dari App Mobile
        let fallbackStartTs = 0;
        if (id.startsWith('-')) {
           const PUSH_CHARS = '-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz';
           let time = 0;
           for (let i = 0; i < 8; i++) {
             time = time * 64 + PUSH_CHARS.indexOf(id.charAt(i));
           }
           fallbackStartTs = time;
        } else {
           fallbackStartTs = Date.now(); 
        }

        const startTs = Number(b.startTs || b.startTime || b.start_time || b.timestamp || fallbackStartTs);
        
        const normalizedBatch = {
          ...b,
          id,
          status,
          startTs,
          originalStartTs: Number(b.originalStartTs || b.startTs || startTs),
          wasteKg: Number(b.wasteKg || b.weight || b.berat || b.waste_kg || 0),
          plasticType: String(b.plasticType || b.plastic_type || b.type || b.jenis || "mix"),
          accumulatedMs: Number(b.accumulatedMs || b.elapsed || 0)
        };

        callback(normalizedBatch as any);
        return;
      }
    }
    callback(null);
  }, (error) => {
    console.error("Error listening to batches:", error);
    callback(null);
  });
  
  return unsubscribe;
}

export async function startFirebaseBatch(weight: number, type: string, userId: string, username?: string): Promise<Batch & { id: string; originalStartTs?: number }> {
  // Cek ulang apakah sudah ada batch yang berjalan
  const existingBatch = await getRunningFirebaseBatch();
  if (existingBatch) {
    throw new Error("Pembakaran sudah berjalan! Tidak bisa memulai pembakaran baru.");
  }

  const now = Date.now();

  // Buat ID sesi yang readable
  const sessionId = await generateSessionId(username || userId || 'user');

  const newBatch: any = {
    startTs: now,
    originalStartTs: now, // Simpan waktu asli pertama kali dimulai (tidak pernah berubah)
    wasteKg: weight,
    plasticType: type,
    status: "running",
    accumulatedMs: 0,
    sessionId,            // Simpan juga di dalam dokumen untuk referensi
    startedBy: username || userId || 'user',
  };
  
  // Gunakan ID sesi readable sebagai key (bukan push ID)
  const batchRef = ref(db, `batches/${sessionId}`);
  await set(batchRef, newBatch);
  
  return { ...newBatch, id: sessionId };
}

export async function pauseFirebaseBatch(batchId: string, currentAccumulatedMs: number): Promise<boolean> {
  try {
    await update(ref(db, `batches/${batchId}`), {
      status: "paused",
      pausedAt: Date.now(),
      accumulatedMs: currentAccumulatedMs,
    });
    return true;
  } catch (e) {
    console.error(e);
    return false;
  }
}

export async function resumeFirebaseBatch(batchId: string): Promise<boolean> {
  try {
    await update(ref(db, `batches/${batchId}`), {
      status: "running",
      startTs: Date.now(), 
      pausedAt: null,
      // originalStartTs tetap tidak diubah
    });
    return true;
  } catch (e) {
    console.error(e);
    return false;
  }
}

function formatDuration(ms: number) {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

export async function stopFirebaseBatch(batchId: string, currentAccumulatedMs: number, fuelLiters: number, weightKg: number, type: string, originalStartTs?: number): Promise<boolean> {
  try {
    // 1. Update status batch yang berjalan menjadi completed
    await update(ref(db, `batches/${batchId}`), {
      status: "completed",
      endTs: Date.now(),
      accumulatedMs: currentAccumulatedMs,
      fuelLiters: fuelLiters,
    });
    
    let suhu_avg = 0;
    let suhu_max = 0;

    // Gunakan originalStartTs (waktu pertama kali start, bukan startTs yang di-reset saat resume)
    const queryStartTs = originalStartTs || 0;
    if (queryStartTs > 0) {
      try {
        const LOCAL_PUSH_CHARS = '-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz';
        const genPushId = (ts: number) => {
          let t = ts;
          const timeStampChars = new Array(8);
          for (let i = 7; i >= 0; i--) {
            timeStampChars[i] = LOCAL_PUSH_CHARS.charAt(t % 64);
            t = Math.floor(t / 64);
          }
          return timeStampChars.join('') + '000000000000';
        };

        const startId = genPushId(queryStartTs);
        const endId = genPushId(Date.now());
        const sensorRef = query(ref(db, 'sensor_data'), orderByKey(), startAt(startId), endAt(endId));

        const snap = await get(sensorRef);
        if (snap.exists()) {
          const data = snap.val();
          let sum = 0;
          let count = 0;
          let max = 0;
          Object.values(data).forEach((reading: any) => {
            if (reading && typeof reading.temperature_c === 'number') {
              sum += reading.temperature_c;
              count++;
              if (reading.temperature_c > max) max = reading.temperature_c;
            }
          });
          if (count > 0) {
            suhu_avg = Math.round((sum / count) * 10) / 10;
            suhu_max = Math.round(max * 10) / 10;
          }
        }
      } catch (sensorErr) {
        console.error("Error querying sensor data for suhu avg/max:", sensorErr);
      }
    }

    // 2. Simpan hasil akhir ke log_activity dengan zona waktu WIB (UTC+7)
    const now = new Date();
    const wibTime = new Date(now.getTime() + (7 * 60 * 60 * 1000));
    // Format YYYY-MM-DD HH:mm:ss
    const tanggalStr = wibTime.toISOString().replace('T', ' ').substring(0, 19);
    
    // Map ID plastik ke nama (karena type menyimpan ID seperti "1", "2")
    const plasticNames: Record<string, string> = {
      "1": "PET",
      "2": "HDPE",
      "4": "LDPE",
      "5": "PP",
      "6": "PS",
      "mix": "MIX"
    };
    const jenisPlastikStr = plasticNames[type] || type.toUpperCase();
    
    const logData = {
      tanggal: tanggalStr,         // waktu selesai (WIB), untuk display
      startTs: queryStartTs,       // waktu mulai (UTC ms) — untuk query sensor_data
      endTs: Date.now(),           // waktu selesai (UTC ms) — untuk query sensor_data
      berat_kg: weightKg,
      jenis_plastik: jenisPlastikStr,
      bbm_liter: fuelLiters,
      durasi: formatDuration(currentAccumulatedMs),
      suhu_avg,
      suhu_max
    };
    
    // Gunakan batchId sebagai key log_activity agar ID sesi sama dan bisa langsung di-query
    const logRef = ref(db, `log_activity/${batchId}`);
    await set(logRef, logData);

    // Invalidasi cache log agar tabel langsung refresh data terbaru
    try {
      const { invalidateLogCache } = await import('@/components/LogActivityTable');
      invalidateLogCache();
    } catch (_) { /* ignore jika dipanggil dari server side */ }

    return true;
  } catch (e) {
    console.error(e);
    return false;
  }
}

// ============================================
// SYNC LOGS (Mobile App Fallback)
// ============================================

export async function syncMissingLogs(): Promise<void> {
  try {
    const batchesSnap = await get(ref(db, 'batches'));
    if (!batchesSnap.exists()) return;
    
    const logSnap = await get(ref(db, 'log_activity'));
    const existingLogs = logSnap.exists() ? logSnap.val() : {};
    
    const allBatches = batchesSnap.val();
    let hasUpdates = false;

    for (const batchId of Object.keys(allBatches)) {
      const b = allBatches[batchId];
      const status = typeof b.status === 'string' ? b.status.toLowerCase() : '';
      
      // Jika batch sudah selesai tapi belum ada di log_activity
      if (status === 'completed' && !existingLogs[batchId]) {
        let fallbackStartTs = 0;
        if (batchId.startsWith('-')) {
           const PUSH_CHARS = '-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz';
           let time = 0;
           for (let i = 0; i < 8; i++) {
             time = time * 64 + PUSH_CHARS.indexOf(batchId.charAt(i));
           }
           fallbackStartTs = time;
        }

        const startTs = Number(b.originalStartTs || b.startTs || b.startTime || b.start_time || b.timestamp || fallbackStartTs);
        const endTs = Number(b.endTs || Date.now());
        const weightKg = Number(b.wasteKg || b.weight || b.berat || b.waste_kg || 0);
        const type = String(b.plasticType || b.plastic_type || b.type || b.jenis || "mix");
        let fuelLiters = Number(b.fuelLiters || b.fuel_liters || 0);
        const accumulatedMs = Number(b.accumulatedMs || b.elapsed || (endTs - startTs));

        // Jika fuelLiters 0 (app tidak menghitung), hitung sekarang
        if (fuelLiters === 0 && weightKg > 0) {
          const plasticNames: Record<string, string> = { "1": "PET", "2": "HDPE", "4": "LDPE", "5": "PP", "6": "PS", "mix": "MIX" };
          const jenis = plasticNames[type] || type;
          // Asumsi rata-rata yield 60% dan densitas 0.8
          fuelLiters = Number(((weightKg * 0.6) / 0.8).toFixed(2));
        }

        const plasticNames: Record<string, string> = { "1": "PET", "2": "HDPE", "4": "LDPE", "5": "PP", "6": "PS", "mix": "MIX" };
        const jenisPlastikStr = plasticNames[type] || type.toUpperCase();

        const wibTime = new Date(endTs + (7 * 60 * 60 * 1000));
        const tanggalStr = wibTime.toISOString().replace('T', ' ').substring(0, 19);

        // Format durasi
        const totalSeconds = Math.floor(accumulatedMs / 1000);
        const h = Math.floor(totalSeconds / 3600);
        const m = Math.floor((totalSeconds % 3600) / 60);
        const s = totalSeconds % 60;
        const durasiStr = `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;

        // ── Hitung Suhu Rata-rata dan Maksimum ──
        let suhu_avg = 0;
        let suhu_max = 0;
        if (startTs > 0) {
          try {
            const LOCAL_PUSH_CHARS = '-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz';
            const genPushId = (ts: number) => {
              let t = ts;
              const timeStampChars = new Array(8);
              for (let i = 7; i >= 0; i--) {
                timeStampChars[i] = LOCAL_PUSH_CHARS.charAt(t % 64);
                t = Math.floor(t / 64);
              }
              return timeStampChars.join('') + '000000000000';
            };

            const startId = genPushId(startTs);
            const endId = genPushId(endTs);
            const sensorRef = query(ref(db, 'sensor_data'), orderByKey(), startAt(startId), endAt(endId));

            const snap = await get(sensorRef);
            if (snap.exists()) {
              const data = snap.val();
              let sum = 0;
              let count = 0;
              let max = 0;
              Object.values(data).forEach((reading: any) => {
                if (reading && typeof reading.temperature_c === 'number') {
                  sum += reading.temperature_c;
                  count++;
                  if (reading.temperature_c > max) max = reading.temperature_c;
                }
              });
              if (count > 0) {
                suhu_avg = Math.round((sum / count) * 10) / 10;
                suhu_max = Math.round(max * 10) / 10;
              }
            }
          } catch (sensorErr) {
            console.error("Error querying sensor data for suhu avg/max:", sensorErr);
          }
        }

        const logData = {
          tanggal: tanggalStr,
          startTs: startTs,
          endTs: endTs,
          berat_kg: weightKg,
          jenis_plastik: jenisPlastikStr,
          bbm_liter: fuelLiters,
          durasi: durasiStr,
          suhu_avg: suhu_avg,
          suhu_max: suhu_max,
          synced_from_app: true
        };

        await set(ref(db, `log_activity/${batchId}`), logData);
        hasUpdates = true;
      }
    }
    
    if (hasUpdates) {
      try {
        const { invalidateLogCache } = await import('@/components/LogActivityTable');
        invalidateLogCache();
      } catch (_) {}
    }
  } catch (error) {
    console.error("Error syncing missing logs:", error);
  }
}

// ============================================
// LOGIC NOTIFICATIONS
// ============================================

export interface NotificationData {
  id?: string;
  title: string;
  message: string;
  type: "info" | "warning" | "success" | "critical";
  timestamp: number;
  targetId?: string;
}

export async function pushNotification(title: string, message: string, type: "info" | "warning" | "success" | "critical", targetId: string = "all") {
  try {
    const notifRef = push(ref(db, 'notifications'));
    await set(notifRef, {
      title,
      message,
      type,
      targetId,
      timestamp: Date.now()
    });
  } catch (err) {
    console.error("Error pushing notification:", err);
  }
}

export function listenToNotifications(limit: number, currentUid: string | undefined, currentUserEmail: string | undefined, isAdmin: boolean, callback: (notifs: NotificationData[]) => void) {
  // Ambil lebih banyak jika harus di filter di client agar limit akurat
  const queryLimit = isAdmin ? limit : 1000; 
  const notifQuery = query(ref(db, 'notifications'), limitToLast(queryLimit));
  
  const unsubscribe = onValue(notifQuery, (snapshot) => {
    if (snapshot.exists()) {
      const data = snapshot.val();
      const parsed = Object.keys(data).map(key => ({
        id: key,
        ...data[key]
      })) as NotificationData[];
      
      // Filter logic
      const filtered = parsed.filter(notif => {
        if (isAdmin) return true;
        
        // Sembunyikan SEMUA notifikasi lawas (tanpa targetId) dari user non-admin, 
        // kecuali jika itu peringatan global (suhu) atau event operasional (pembakaran)
        if (!notif.targetId) {
          if (
            notif.type === "warning" || 
            notif.type === "critical" || 
            (notif.title && typeof notif.title === 'string' && notif.title.includes("Pembakaran"))
          ) {
            return true;
          }
          // Jika ini adalah log lawas aktivitas akun, izinkan hanya jika pesannya menyebut email user saat ini
          if (currentUserEmail && notif.message && typeof notif.message === 'string' && notif.message.includes(currentUserEmail)) {
            return true;
          }
          return false;
        }
        
        // Notifikasi global (targetId === "all") 
        if (notif.targetId === "all") return true;
        
        // Notifikasi spesifik untuk user ini
        return notif.targetId === currentUid;
      });

      // Urutkan dari yang terbaru dan ambil sejumlah limit
      filtered.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
      callback(filtered.slice(0, limit));
    } else {
      callback([]);
    }
  }, (error) => {
    console.error("Error listening to notifications:", error);
    // If it's a permission denied error, the user's Firebase rules are blocking them
  });

  return unsubscribe;
}
