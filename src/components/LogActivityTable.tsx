"use client";

import { Download, Search, Calendar, Trash2 } from "lucide-react";
import { useState, useEffect } from "react";
import { ref, get, update } from "firebase/database";
import { db } from "@/lib/firebase";
import SessionDetailModal from "./SessionDetailModal";
import { useRole } from "@/lib/useRole";

// ─── Module-level cache ───────────────────────────────────────────────────────
// Data cached across navigation so re-visiting Log Activity is instant.
let _cachedBatches: any[] | null = null;
let _cacheTimestamp = 0;
const CACHE_TTL_MS = 60_000; // 60 detik — refresh otomatis jika data sudah lama

function getCachedBatches(): any[] | null {
  if (_cachedBatches && Date.now() - _cacheTimestamp < CACHE_TTL_MS) {
    return _cachedBatches;
  }
  return null;
}

function setCachedBatches(data: any[]) {
  _cachedBatches = data;
  _cacheTimestamp = Date.now();
}

export function invalidateLogCache() {
  _cachedBatches = null;
  _cacheTimestamp = 0;
}
// ─────────────────────────────────────────────────────────────────────────────

export default function LogActivityTable() {
  const [searchTerm, setSearchTerm] = useState("");
  // Inisialisasi langsung dari cache jika ada → tampil instan tanpa loading
  const [batches, setBatches] = useState<any[]>(() => getCachedBatches() ?? []);
  const [loading, setLoading] = useState(() => getCachedBatches() === null);
  const [selectedLogId, setSelectedLogId] = useState<string | null>(null);
  const [selectedLogs, setSelectedLogs] = useState<string[]>([]);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const { isAdmin } = useRole();

  const loadBatches = async (forceRefresh = false) => {
    try {
      // Sinkronisasi otomatis log yang hilang dari app sebelum render
      if (forceRefresh || getCachedBatches() === null) {
        const { syncMissingLogs } = await import("@/lib/firebaseUtils");
        await syncMissingLogs();
      }

      // Jika ada cache valid dan tidak dipaksa refresh, skip fetch
      const cached = getCachedBatches();
      if (!forceRefresh && cached) {
        setBatches(cached);
        setLoading(false);
        return;
      }
      setLoading(true);
      const logRef = ref(db, 'log_activity');
      const snapshot = await get(logRef);
      if (snapshot.exists()) {
        const data = snapshot.val();
        const parsedBatches = Object.keys(data).map(key => ({
          id: key,
          ...data[key]
        }));
        parsedBatches.sort((a, b) => {
           const tA = a.tanggal || "";
           const tB = b.tanggal || "";
           return tB.localeCompare(tA);
        });
        setCachedBatches(parsedBatches);
        setBatches(parsedBatches);
      } else {
        setCachedBatches([]);
        setBatches([]);
      }
    } catch (err) {
      console.error("Error loading log_activity:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBatches();
  }, []);


  const handleDeleteSelected = async () => {
    if (!isAdmin) return;
    if (!confirm(`Hapus ${selectedLogs.length} log terpilih? Tindakan ini tidak dapat dibatalkan.`)) return;

    setIsDeleting(true);
    try {
      const updates: Record<string, null> = {};
      selectedLogs.forEach(id => {
        updates[`log_activity/${id}`] = null;
        updates[`batches/${id}`] = null; // Hapus juga dari source-nya agar tidak di-sync ulang
      });
      await update(ref(db), updates);
      
      // Kirim notifikasi ke admin tentang log yang dihapus
      import("@/lib/firebaseUtils").then(({ pushNotification }) => {
        pushNotification(
          "Penghapusan Log", 
          `Admin menghapus ${selectedLogs.length} riwayat pembakaran.`, 
          "warning", 
          "admin"
        );
      });

      setSelectedLogs([]);
      invalidateLogCache();
      await loadBatches(true);
    } catch (error) {
      console.error("Error deleting logs:", error);
      alert("Terjadi kesalahan saat menghapus log.");
    } finally {
      setIsDeleting(false);
      setIsSelectionMode(false);
    }
  };

  const handleExportTableCSV = () => {
    if (filteredBatches.length === 0) return;

    const headers = ["Waktu Mulai", "Berat Sampah (kg)", "Jenis Plastik", "Hasil BBM (liter)", "Status", "Durasi"];
    const rows = filteredBatches.map(b => [
      formatTanggal(b.tanggal),
      b.berat_kg || "",
      b.jenis_plastik || "",
      b.bbm_liter || "",
      "Selesai",
      b.durasi || ""
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `riwayat_pirolisis.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedLogs(filteredBatches.map(b => b.id));
    } else {
      setSelectedLogs([]);
    }
  };

  const toggleSelectLog = (id: string) => {
    setSelectedLogs(prev => 
      prev.includes(id) ? prev.filter(logId => logId !== id) : [...prev, id]
    );
  };

  // Filter based on search (simplified search by status or type)
  const filteredBatches = batches.filter(batch => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    const type = batch.jenis_plastik || "";
    return type.toLowerCase().includes(term) || "selesai".includes(term);
  });

  const formatTanggal = (tanggalStr?: string) => {
    if (!tanggalStr) return "-";
    // Hapus microsecond jika ada
    return tanggalStr.split('.')[0];
  };

  const formatJamMenitDetik = (durasiStr?: string) => {
    if (!durasiStr) return "-";
    if (/^\d+:\d{2}:\d{2}$/.test(durasiStr)) {
      const parts = durasiStr.split(':');
      const hours = parseInt(parts[0], 10);
      const minutes = parseInt(parts[1], 10);
      const seconds = parseInt(parts[2], 10);
      
      const parts_text = [];
      if (hours > 0) parts_text.push(`${hours} Jam`);
      if (minutes > 0) parts_text.push(`${minutes} Menit`);
      if (seconds > 0 || (hours === 0 && minutes === 0)) parts_text.push(`${seconds} Detik`);
      
      return parts_text.join(' ');
    }
    return durasiStr;
  };

  return (
    <>
      <div className="bg-card-bg rounded-3xl shadow-sm border border-card-border overflow-hidden">
        {/* Table Controls */}
        <div className="p-6 border-b border-card-border flex flex-col md:flex-row gap-4 justify-between items-center bg-input-bg/30">
          <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-brand-sage" />
              <input 
                type="text" 
                placeholder="Cari status / jenis plastik..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full sm:w-64 pl-10 pr-4 py-2.5 rounded-xl border border-input-border bg-card-bg focus:outline-none focus:border-brand-green focus:ring-1 focus:ring-brand-green transition-colors text-sm"
              />
            </div>
            
            <div className="flex items-center gap-2">
              <div className="relative">
                <Calendar className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-brand-sage" />
                <input 
                  type="date" 
                  className="pl-10 pr-4 py-2.5 rounded-xl border border-input-border bg-card-bg focus:outline-none focus:border-brand-green transition-colors text-sm text-brand-sage"
                />
              </div>
              <span className="text-brand-sage text-sm">-</span>
              <div className="relative">
                <Calendar className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-brand-sage" />
                <input 
                  type="date" 
                  className="pl-10 pr-4 py-2.5 rounded-xl border border-input-border bg-card-bg focus:outline-none focus:border-brand-green transition-colors text-sm text-brand-sage"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            {isAdmin && (
              isSelectionMode ? (
                <>
                  <button 
                    onClick={() => {
                      setIsSelectionMode(false);
                      setSelectedLogs([]);
                    }}
                    className="flex items-center gap-2 bg-input-bg hover:bg-input-border text-brand-sage px-4 py-2.5 rounded-xl font-medium transition-colors text-sm shadow-sm justify-center"
                  >
                    Batal
                  </button>
                  {selectedLogs.length > 0 && (
                    <button 
                      onClick={handleDeleteSelected}
                      disabled={isDeleting}
                      className="flex items-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 px-5 py-2.5 rounded-xl font-medium transition-colors text-sm shadow-sm justify-center disabled:opacity-70"
                    >
                      <Trash2 className="w-4 h-4" />
                      {isDeleting ? "Menghapus..." : `Hapus (${selectedLogs.length})`}
                    </button>
                  )}
                </>
              ) : (
                <button 
                  onClick={() => setIsSelectionMode(true)}
                  className="flex items-center gap-2 bg-input-bg hover:bg-input-border text-brand-sage px-5 py-2.5 rounded-xl font-medium transition-colors text-sm shadow-sm justify-center"
                >
                  <Trash2 className="w-4 h-4" />
                  Hapus Log
                </button>
              )
            )}
            <button onClick={handleExportTableCSV} className="flex items-center gap-2 bg-brand-green hover:bg-brand-green700 text-white px-5 py-2.5 rounded-xl font-medium transition-colors text-sm shadow-sm w-full md:w-auto justify-center">
              <Download className="w-4 h-4" />
              Export CSV
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-input-bg/50 text-brand-green700 text-sm">
                {isAdmin && isSelectionMode && (
                  <th className="px-6 py-4 font-semibold border-b border-card-border w-10">
                    <input 
                      type="checkbox" 
                      onChange={handleSelectAll}
                      checked={selectedLogs.length > 0 && selectedLogs.length === filteredBatches.length}
                      className="rounded border-input-border text-brand-green focus:ring-brand-green/20"
                    />
                  </th>
                )}
                <th className="px-6 py-4 font-semibold border-b border-card-border">Waktu Mulai</th>
                <th className="px-6 py-4 font-semibold border-b border-card-border">Berat Sampah (kg)</th>
                <th className="px-6 py-4 font-semibold border-b border-card-border">Jenis Plastik</th>
                <th className="px-6 py-4 font-semibold border-b border-card-border">Hasil BBM (liter)</th>
                <th className="px-6 py-4 font-semibold border-b border-card-border">Suhu Avg/Max (°C)</th>
                <th className="px-6 py-4 font-semibold border-b border-card-border">Status</th>
                <th className="px-6 py-4 font-semibold border-b border-card-border">Durasi</th>
              </tr>
            </thead>
            <tbody className="text-sm text-brand-sage">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <div className="flex items-center justify-center gap-2 text-brand-green">
                      <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Memuat data...
                    </div>
                  </td>
                </tr>
              ) : filteredBatches.length > 0 ? (
                filteredBatches.map((row) => (
                  <tr 
                    key={row.id} 
                    onClick={() => isSelectionMode ? toggleSelectLog(row.id) : setSelectedLogId(row.id)}
                    className="hover:bg-input-bg/50 cursor-pointer transition-colors border-b border-card-border/50 last:border-0"
                  >
                    {isAdmin && isSelectionMode && (
                      <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                        <input 
                          type="checkbox" 
                          checked={selectedLogs.includes(row.id)}
                          onChange={() => toggleSelectLog(row.id)}
                          className="rounded border-input-border text-brand-green focus:ring-brand-green/20"
                        />
                      </td>
                    )}
                    <td className="px-6 py-4 font-medium text-foreground">{formatTanggal(row.tanggal)}</td>
                    <td className="px-6 py-4">{row.berat_kg ?? '-'}</td>
                    <td className="px-6 py-4 uppercase">
                      {row.jenis_plastik === 'mix' ? 'Campuran' : (row.jenis_plastik || '-')}
                    </td>
                    <td className="px-6 py-4 text-brand-green700 font-bold">
                      {row.bbm_liter ? Number(row.bbm_liter).toFixed(2) : '-'}
                    </td>
                    <td className="px-6 py-4 text-brand-green700 font-bold">
                      {(row.suhu_avg !== undefined && row.suhu_max !== undefined && (Number(row.suhu_avg) > 0 || Number(row.suhu_max) > 0))
                        ? `${Number(row.suhu_avg).toFixed(1)} / ${Number(row.suhu_max).toFixed(1)}` 
                        : '-'}
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-brand-green50 text-brand-green">
                        Selesai
                      </span>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs">{formatJamMenitDetik(row.durasi)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-brand-sage">
                    Belum ada data aktivitas yang sesuai.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedLogId && (
        <SessionDetailModal 
          logId={selectedLogId} 
          onClose={() => setSelectedLogId(null)} 
        />
      )}
    </>
  );
}
