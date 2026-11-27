# 📘 DOKUMEN ARSITEKTUR DAN PERANCANGAN PERANGKAT LUNAK (SOFTWARE ARCHITECTURE & DESIGN DOCUMENT)
# SISTEM MONITORING & PENGENDALIAN ALAT PIROLISIS SAMPAH PLASTIK (PiRoTech)

---

**Informasi Proyek:**
- **Nama Sistem:** PiRoTech (Sistem Pemantauan dan Kendali Reaktor Pirolisis Plastik Berbasis IoT & Web Cloud)
- **Institusi Pengembang:** Sekolah Vokasi IPB University
- **Lokasi Implementasi:** Laboratorium / Fasilitas Pengolahan Kelurahan Mulyaharja, Kota Bogor
- **Versi Dokumen:** 2.0 (Edisi Arsitektur Terbaru & Terverifikasi Kode Aktif)
- **Status Basis Kode:** Next.js 16.3 (App Router), React 19, Firebase Realtime Database & Auth, ESP32 Dual-Core FreeRTOS C++

---

## DAFTAR ISI
1. [Gambaran Umum & Identifikasi Sistem](#1-gambaran-umum--identifikasi-sistem)
2. [Arsitektur Perangkat Lunak (Software Architecture)](#2-arsitektur-perangkat-lunak-software-architecture)
   - 2.1. Arsitektur Tingkat Tinggi (High-Level System Architecture)
   - 2.2. Arsitektur Multi-Domain & Edge Routing (Middleware Routing Pattern)
   - 2.3. Arsitektur Komputasi Tertanam IoT (Dual-Core FreeRTOS Firmware Pattern)
   - 2.4. Arsitektur Komputasi Frontend & State Management
   - 2.5. Matriks Tumpukan Teknologi (Technology Stack Matrix)
3. [UML Use Case Diagram & Deskripsi Use Case (Use Case Descriptions)](#3-uml-use-case-diagram--deskripsi-use-case)
   - 3.1. Diagram Use Case (Mermaid)
   - 3.2. Aktor Sistem
   - 3.3. Spesifikasi & Deskripsi Rinci Seluruh Use Case
4. [UML Activity Diagrams (Diagram Aktivitas)](#4-uml-activity-diagrams-diagram-aktivitas)
   - 4.1. Alur 1: Autentikasi Pengguna & Resolusi Identitas Multi-Domain
   - 4.2. Alur 2: Siklus Hidup Proses Batch Pirolisis (Mulai, Jeda, Lanjut, Selesai)
   - 4.3. Alur 3: Deteksi Keselamatan Suhu & Kendali Aktuator Buzzer
   - 4.4. Alur 4: Pengambilan Data Histori Sesi, Deteksi Anomali Gap, & Downsampling
   - 4.5. Alur 5: Manajemen Pengguna & Penetapan Peran (Custom Claims)
5. [UML Class Diagram & Struktur Komponen](#5-uml-class-diagram--struktur-komponen)
   - 5.1. Diagram Kelas Sistem (Mermaid)
   - 5.2. Spesifikasi Kelas, Tipe Data, dan Relasi Modul
6. [UML Sequence Diagrams (Diagram Interaksi Sekuensial)](#6-uml-sequence-diagrams-diagram-interaksi-sekuensial)
   - 6.1. Sekuens 1: Pengiriman Telemetri Real-Time & Pengecekan Ambang Batas Sensor
   - 6.2. Sekuens 2: Inisiasi dan Terminasi Sesi Pengolahan Sampah
   - 6.3. Sekuens 3: Permintaan Detail Sesi Analitik & Export CSV
7. [Perancangan Basis Data & Entity Relationship Diagram (ERD)](#7-perancangan-basis-data--entity-relationship-diagram-erd)
   - 7.1. Diagram Hubungan Entitas (ERD NoSQL Mermaid)
   - 7.2. Kamus Data Lengkap Firebase Realtime Database (RTDB Schema Dictionary)
   - 7.3. Aturan Keamanan Database (Firebase Security Rules Specification)
   - 7.4. Atribut Keamanan Autentikasi (Firebase Authentication & Custom Claims)
8. [Dokumentasi Antarmuka Pemrograman Aplikasi (API Documentation)](#8-dokumentasi-antarmuka-pemrograman-aplikasi-api-documentation)
   - 8.1. Next.js Internal API Endpoints (REST Handlers)
   - 8.2. Firebase Realtime Database REST Endpoints (IoT Microcontroller Direct Access)
9. [Perancangan Dashboard & Antarmuka Pengguna (UI/UX Specification)](#9-perancangan-dashboard--antarmuka-pengguna-uiux-specification)
   - 9.1. Peta Situs & Pembagian Ruang Lingkup Rute
   - 9.2. Struktur Layar Aplikasi Landing (`pirotech.id`)
   - 9.3. Struktur Layar Aplikasi Monitoring (`monitoring.pirotech.id`)
   - 9.4. Sistem Token Desain & Palet Warna (Design Tokens)
10. [Algoritma Khusus & Formulasi Matematis Sistem](#10-algoritma-khusus--formulasi-matematis-sistem)
    - 10.1. Formulasi Estimasi Hasil Pirolisis & Konversi BBM
    - 10.2. Algoritma Transformasi Push-Key Firebase ke Bounding Rentang Waktu (Time-Range Bounding)
    - 10.3. Algoritma Deteksi Gap Waktu & Anomali Sensor Data
    - 10.4. Algoritma Downsampling Agregasi Data per Menit (Downsampling Resolution)

---

## 1. GAMBARAN UMUM & IDENTIFIKASI SISTEM

PiRoTech adalah sistem cerdas terintegrasi perangkat keras (*hardware IoT*) dan perangkat lunak (*cloud web application*) yang dirancang untuk mengotomasi pemantauan, pengendalian, analisis hasil, serta pelaporan pada reaktor konversi sampah plastik menjadi bahan bakar minyak (BBM) sintetis melalui proses pirolisis termal tanpa oksigen.

Sistem ini memecahkan tantangan kritis dalam operasional pirolisis konvensional:
1. **Risiko Keselamatan Kerja & Kerusakan Termal:** Monitoring suhu secara analog rentan terhadap keterlambatan respon. PiRoTech menghadirkan telemetri suhu real-time dengan latensi sub-detik, alarm buzzer otomatis di unit fisik, serta notifikasi bahaya *overheat* langsung ke perangkat pengguna.
2. **Estimasi Hasil yang Akurat:** Perhitungan volume BBM hasil olahan plastik (PET, HDPE, LDPE, PP, PS, Campuran) dihitung secara instan berdasarkan karakteristik densitas dan laju yield masing-masing jenis resin.
3. **Akuntabilitas & Audit Data:** Setiap batch pembakaran dicatat dengan identitas unik (`SESI-YYYYMMDD-HHMM-SEQ-USER`), merekam suhu rata-rata, suhu puncak, durasi bersih, dan histori telemetri per detik dengan algoritma pendeteksi putus koneksi (*gap anomaly detection*).
4. **Arsitektur Dual-Site Terpisah:** Pemisahan antara portal informasi publik (`pirotech.id`) dan konsol operasional monitoring berkeamanan tinggi (`monitoring.pirotech.id`) dalam satu basis kode menggunakan *Next.js Edge Middleware*.

---

## 2. ARSITEKTUR PERANGKAT LUNAK (SOFTWARE ARCHITECTURE)

### 2.1. Arsitektur Tingkat Tinggi (High-Level System Architecture)

PiRoTech mengadopsi pola arsitektur **Edge-to-Cloud Distributed Reactive Architecture**, memadukan pemrosesan tepi pada mikrokontroler dengan pemrosesan awan tanpa server (*serverless cloud*) dan aplikasi web reaktif.

```mermaid
flowchart TB
    subgraph EDGE_LAYER ["LAPISAN TEPI / PERANGKAT KERAS (HARDWARE LAYER)"]
        TC["Sensor Termokopel K-Type (MAX6675)"] -->|SPI Bus| ESP_C1["ESP32 Core 1: TaskSafetyControl"]
        ESP_C1 -->|I2C Bus| OLED["OLED SSD1306 128x64"]
        ESP_C1 -->|GPIO 25| BUZZER["Piezo Electric Buzzer"]
        ESP_C1 <==>|FreeRTOS Mutex Data Sync| ESP_C0["ESP32 Core 0: TaskNetworkCloud"]
        ESP_C0 -->|WiFi 802.11 b/g/n| INTERNET((Jaringan Internet))
    end

    subgraph CLOUD_LAYER ["LAPISAN CLOUD & BACKEND AS A SERVICE (FIREBASE BaaS)"]
        INTERNET -->|HTTPS REST POST| RTDB_SENSOR["/sensor_data (Telemetri Realtime)"]
        INTERNET -->|HTTPS REST GET| RTDB_CONFIG["/config (Ambang Suhu) & /control (Buzzer)"]
        
        subgraph FIREBASE_SERVICES ["Firebase Managed Cloud"]
            RTDB_SENSOR
            RTDB_CONFIG
            RTDB_BATCHES["/batches (Sesi Aktif & Arsip)"]
            RTDB_LOGS["/log_activity (Riwayat Selesai)"]
            RTDB_USERS["/pirotech/usernames (Mapping Akun)"]
            RTDB_NOTIF["/notifications (Notifikasi Sistem)"]
            F_AUTH["Firebase Authentication (Custom Claims)"]
            F_FCM["Firebase Cloud Messaging (FCM Push)"]
            F_FUNC["Cloud Functions (onValueCreated Trigger)"]
        end
    end

    subgraph SERVER_LAYER ["LAPISAN APLIKASI SERVER (NEXT.JS APP ROUTER)"]
        EDGE_ROUTER["Edge Middleware (Host Header Inspection)"]
        API_USERS["API Route: /api/users & /api/users/[uid]"]
        API_AUTH["API Route: /api/auth/lookup"]
        API_SESSIONS["API Route: /api/sessions/[logId]/data"]
        ADMIN_SDK["Firebase Admin SDK (Privileged Backend Service)"]
        
        API_USERS --> ADMIN_SDK
        API_AUTH --> ADMIN_SDK
        API_SESSIONS --> ADMIN_SDK
        ADMIN_SDK <==> FIREBASE_SERVICES
    end

    subgraph CLIENT_LAYER ["LAPISAN KLIEN & ANTARMUKA PENGGUNA (FRONTEND SPA/SSR)"]
        BROWSER_PUBLIC["Pengunjung Publik (pirotech.id)"]
        BROWSER_OPERATOR["Operator Mesin (monitoring.pirotech.id)"]
        BROWSER_ADMIN["Administrator Sistem (monitoring.pirotech.id)"]
        
        BROWSER_PUBLIC -->|HTTP Request| EDGE_ROUTER
        BROWSER_OPERATOR -->|HTTP Request| EDGE_ROUTER
        BROWSER_ADMIN -->|HTTP Request| EDGE_ROUTER
        
        EDGE_ROUTER -->|Route to (landing)| BROWSER_PUBLIC
        EDGE_ROUTER -->|Route to (monitoring)| BROWSER_OPERATOR
        EDGE_ROUTER -->|Route to (monitoring)| BROWSER_ADMIN
        
        BROWSER_OPERATOR <==>|WebSocket / Realtime SDK Listener| RTDB_SENSOR
        BROWSER_OPERATOR <==>|WebSocket / Realtime SDK Listener| RTDB_BATCHES
        BROWSER_ADMIN <==>|WebSocket / Realtime SDK Listener| RTDB_CONFIG
        BROWSER_ADMIN <==>|REST Client Fetch| API_USERS
        BROWSER_ADMIN <==>|REST Client Fetch| API_SESSIONS
    end
```

---

### 2.2. Arsitektur Multi-Domain & Edge Routing (Middleware Routing Pattern)

Sistem menggunakan berkas `src/middleware.ts` untuk mengimplementasikan *Host Header Routing*. Ini memungkinkan satu pendeployan aplikasi Next.js melayani dua domain independen dengan keamanan terisolasi:

1. **Domain Publik (`pirotech.id` / `www.pirotech.id`):**
   - Menangani konten promosi, profil tim Sekolah Vokasi IPB, panduan teknis pirolisis plastik, dan form pesan publik (`/hubungi`).
   - Apabila pengguna mencoba mengakses rute monitoring (misalnya `/overview`, `/dashboard`), middleware secara otomatis melakukan pengalihan permanen (HTTP 307/308) ke `https://monitoring.pirotech.id{pathname}`.
2. **Domain Konsol Monitoring (`monitoring.pirotech.id`):**
   - Menangani autentikasi operator/admin, dashboard telemetri, tabel histori data, panel konfigurasi, dan manajemen pengguna.
   - Mengakses root URL (`/`) pada domain ini secara otomatis dialihkan ke `/overview` jika sudah terautentikasi atau `/login` via guard layout.
   - Akses ke rute landing seperti `/panduan` dari domain monitoring dialihkan kembali ke `https://pirotech.id/panduan`.
3. **Environment Development (Localhost Bypass):**
   - Middleware memeriksa nilai hostname. Jika terdeteksi `localhost`, `127.0.0.1`, atau subnet `192.168.x.x`, mekanisme pembatasan domain dinonaktifkan, sehingga pengembang dapat menguji seluruh rute pada satu port lokal.

---

### 2.3. Arsitektur Komputasi Tertanam IoT (Dual-Core FreeRTOS Firmware Pattern)

Mikrokontroler ESP32 diprogram dengan arsitektur multi-tasking memanfaatkan sistem operasi real-time **FreeRTOS** (`docs/pirotech_fixed.ino`). Tugas dibagi secara ketat antar dua inti pemrosesan independen untuk menjamin keselamatan perangkat:

- **Core 1 — `TaskSafetyControl` (Prioritas Tinggi: 2, Siklus: 300 ms):**
  - Mengambil data suhu dari IC MAX6675 melalui jalur SPI Hardware (Pin 5, 18, 19).
  - Melakukan validasi kegagalan sensor (`isnan(tempSuhu)`).
  - Mengambil data konfigurasi ambang batas (`globalOverheatLimit`) dan izin buzzer (`globalBuzzerEnabled`) menggunakan sinkronisasi aman `xSemaphoreTake(dataMutex, portMAX_DELAY)`.
  - Mengendalikan Pin GPIO 25 (Buzzer): jika terjadi *sensor error*, membunyikan pola 500 ms; jika terjadi *overheat*, membunyikan pola cepat 100 ms (hanya jika `globalBuzzerEnabled == true`).
  - Merender informasi visual ke layar OLED SSD1306 128x64 dengan algoritma perataan tengah (*auto-centering text*).
- **Core 0 — `TaskNetworkCloud` (Prioritas Menengah: 1, Siklus: 2.000 ms):**
  - Mengelola konektivitas nirkabel WiFi 802.11 dengan auto-reconnect.
  - Membuka koneksi aman TLS/HTTPS menggunakan `WiFiClientSecure` (`setInsecure()` untuk efisiensi handshake).
  - Mengirim data telemetri ke `POST /sensor_data.json` dengan payload JSON menyertakan server timestamp `".sv": "timestamp"`.
  - Melakukan polling konfigurasi `GET /pirotech/config.json` untuk memperbarui nilai batas suhu lokal.
  - Melakukan polling status buzzer `GET /control/buzzer.json` dengan paradigma *fail-open* (buzzer tetap aktif kecuali jika server secara eksplisit mengembalikan string `"false"`).

---

### 2.4. Arsitektur Komputasi Frontend & State Management

Frontend dibangun berbasis **React 19 & Next.js 16 (App Router)** menggunakan arsitektur modular tanpa ketergantungan pada pustaka state global yang berat (seperti Redux). Pola reaktivitas yang diterapkan:

1. **Reactivity via Firebase Realtime Listeners:**
   - Komponen menggunakan fungsi kustom di `src/lib/firebaseUtils.ts` (`listenToMonitoring`, `listenToRunningBatch`, `listenToBuzzer`, `listenToConfig`, `listenToNotifications`).
   - Setiap listener mengembalikan fungsi *cleanup* (`unsubscribe`) yang dijalankan pada fase unmount komponen di dalam `useEffect`.
2. **Disconnection Detection Watchdog:**
   - Fungsi `listenToMonitoring` dilengkapi timer watchdog 15 detik. Jika tidak ada payload baru dari ESP32 dalam rentang waktu tersebut, state langsung di-fallback ke `null`, memicu UI menampilkan status **PERANGKAT MATI (Koneksi Terputus)** berwarna merah.
3. **Module-Level In-Memory Caching:**
   - Komponen `LogActivityTable` menerapkan *caching* tingkat modul dengan Time-To-Live (TTL) 60 detik. Data histori yang telah diambil tetap berada di memori saat berpindah halaman, mencegah *flicker loading* berulang saat operator bernavigasi bolak-balik antara Overview, Dashboard, dan Log Activity.
   - Cache dibatalkan secara cerdas (`invalidateLogCache()`) setiap kali ada sesi pembakaran yang diselesaikan, log dihapus, atau data baru disinkronisasi.
4. **Role & Auth Provider Guard:**
   - Custom hook `useRole` (`src/lib/useRole.ts`) mendengarkan perubahan status token `auth.onIdTokenChanged`, menguraikan token JWT hasil verifikasi, mengekstrak `claims.role` (`admin` / `operator`) dan `claims.username`, serta memproteksi rute pada level layout (`src/app/(monitoring)/layout.tsx`).

---

### 2.5. Matriks Tumpukan Teknologi (Technology Stack Matrix)

| Komponen Arsitektur | Teknologi / Pustaka | Versi | Peran & Alasan Pemilihan |
|---|---|---|---|
| **Framework Web** | Next.js | 16.3.0 | Framework full-stack dengan App Router, React Server Components (RSC), Edge Middleware, dan bundling Turbopack berkecepatan tinggi. |
| **Core UI Library** | React | 19.2.8 | Library frontend reaktif generasi terbaru dengan arsitektur rendering asinkron. |
| **Bahasa Pemrograman** | TypeScript | ^5.0.0 | Static typing komprehensif menjamin *type safety* pada pemetaan payload sensor, klaim otentikasi, dan kalkulasi yield. |
| **Styling Engine** | Tailwind CSS | ^4.0.0 | Engine styling modern berbasis CSS variables native (`@theme inline`), mendukung dark mode dinamis dan transisi halus. |
| **Visualisasi Data** | Recharts | ^3.10.1 | Library visualisasi grafik berbasis SVG reaktif, digunakan untuk grafik telemetri suhu real-time dan histori area downsampled. |
| **Animasi & Interaksi** | Framer Motion | ^13.0.0 | Animasi deklaratif untuk visualisasi simulasi skala berat sampah, pengisian jeriken BBM, dan status banner. |
| **Ikonografi** | Lucide React | ^1.28.0 | Koleksi ikon SVG modern dan ringan berlisensi terbuka. |
| **Tema Gelap/Terang** | next-themes | ^0.4.6 | Manajemen tema sistem bebas efek *hydration mismatch*. |
| **Database Real-Time** | Firebase RTDB | ^12.17.1 (Client) | Basis data NoSQL real-time berbasis WebSocket dengan latensi sangat rendah untuk transmisi data sensor IoT. |
| **Autentikasi & Otorisasi**| Firebase Auth | ^12.17.1 (Client) | Autentikasi berbasis JWT token dengan dukungan kustom claims (`role: admin/operator`, `username`). |
| **Privileged Server SDK** | Firebase Admin SDK | ^14.2.0 | Pustaka hak akses administratif server-side untuk membuat akun, menghapus data batch, dan manajemen user. |
| **Mikrokontroler IoT** | Espressif ESP32 | NodeMCU-32S | Mikrokontroler 32-bit dual-core 240 MHz dilengkapi WiFi 2.4 GHz dan dukungan FreeRTOS native. |
| **Sensor Suhu Tinggi** | MAX6675 + Termokopel K | - | IC konverter analog-ke-digital dengan kompensasi cold-junction, mampu membaca suhu 0°C s.d. 1024°C (akurasi 0.25°C). |
| **Display Lokal Tepi** | SSD1306 OLED 0.96" | 128x64 px | Layar grafis I2C hemat energi untuk menampilkan status suhu dan WiFi langsung pada panel fisik reaktor. |
| **Alarm Keselamatan** | Active Piezo Buzzer | 5V DC | Transduser audio untuk alarm akustik kegagalan sensor atau suhu berlebih. |

---

## 3. UML USE CASE DIAGRAM & DESKRIPSI USE CASE

### 3.1. Diagram Use Case (Mermaid)

```mermaid
%%{init: {'theme': 'neutral'}}%%
graph LR
    subgraph AKTOR ["AKTOR SISTEM"]
        A_PUBLIC["Pengunjung / Publik"]
        A_OP["Operator Alat Pirolisis"]
        A_ADM["Administrator Sistem"]
        A_IOT["Mikrokontroler ESP32 (IoT)"]
    end

    subgraph SISTEM_PIROTECH ["SISTEM PERANGKAT LUNAK PIROTECH"]
        %% Public Use Cases
        UC_PUB1("UC-01: Melihat Informasi Landing & Profil")
        UC_PUB2("UC-02: Membaca Panduan & Edukasi Pirolisis")
        UC_PUB3("UC-03: Mengirim Pesan Hubungi Kami")
        
        %% Operator & Admin Auth
        UC_AUTH1("UC-04: Login Sistem (Email / Username)")
        UC_AUTH2("UC-05: Logout Sistem")
        UC_AUTH3("UC-06: Mengubah Password Sendiri")
        
        %% Operational Batch
        UC_OP1("UC-07: Menginput Sampah & Simulasi Estimasi")
        UC_OP2("UC-08: Memulai Sesi Batch Pembakaran")
        UC_OP3("UC-09: Menjeda & Melanjutkan Batch")
        UC_OP4("UC-10: Menghentikan Sesi & Auto-Logging")
        UC_OP5("UC-11: Memantau Telemetri Suhu Real-Time")
        UC_OP6("UC-12: Mengaktifkan/Membisukan Buzzer")
        UC_OP7("UC-13: Melihat Log Aktivitas & Detail Sesi")
        UC_OP8("UC-14: Mengunduh Data Sensor Mentah (CSV)")
        UC_OP9("UC-15: Melihat Notifikasi Operasional")

        %% Admin Specific
        UC_ADM1("UC-16: Mengatur Ambang Batas Overheat & Warning")
        UC_ADM2("UC-17: Mengelola Akun Pengguna (CRUD User)")
        UC_ADM3("UC-18: Menghapus Log Aktivitas (Batch Delete)")
        UC_ADM4("UC-19: Memfilter & Menghapus Notifikasi Masal")

        %% IoT Edge Specific
        UC_IOT1("UC-20: Mengirim Data Telemetri Suhu")
        UC_IOT2("UC-21: Membaca Konfigurasi Batas & Status Buzzer")
        UC_IOT3("UC-22: Membunyikan Alarm Lokal Saat Darurat")
    end

    %% Relasi Public
    A_PUBLIC --> UC_PUB1
    A_PUBLIC --> UC_PUB2
    A_PUBLIC --> UC_PUB3

    %% Relasi Operator
    A_OP --> UC_AUTH1
    A_OP --> UC_AUTH2
    A_OP --> UC_AUTH3
    A_OP --> UC_OP1
    A_OP --> UC_OP2
    A_OP --> UC_OP3
    A_OP --> UC_OP4
    A_OP --> UC_OP5
    A_OP --> UC_OP6
    A_OP --> UC_OP7
    A_OP --> UC_OP8
    A_OP --> UC_OP9

    %% Relasi Admin (Inherits Operator)
    A_ADM --> UC_AUTH1
    A_ADM --> UC_AUTH2
    A_ADM --> UC_AUTH3
    A_ADM --> UC_OP1
    A_ADM --> UC_OP2
    A_ADM --> UC_OP3
    A_ADM --> UC_OP4
    A_ADM --> UC_OP5
    A_ADM --> UC_OP6
    A_ADM --> UC_OP7
    A_ADM --> UC_OP8
    A_ADM --> UC_OP9
    A_ADM --> UC_ADM1
    A_ADM --> UC_ADM2
    A_ADM --> UC_ADM3
    A_ADM --> UC_ADM4

    %% Relasi IoT
    A_IOT --> UC_IOT1
    A_IOT --> UC_IOT2
    A_IOT --> UC_IOT3
```

---

### 3.2. Aktor Sistem

1. **Pengunjung / Publik (Guest):** Pengguna eksternal tanpa otentikasi yang mengakses portal informasi umum melalui domain `pirotech.id`.
2. **Operator Alat:** Personel operasional di lapangan yang bertanggung jawab menimbang sampah, menginput jenis plastik, mengoperasikan siklus pembakaran pada dashboard web, dan memantau suhu.
3. **Administrator:** Pengelola teknis sistem dengan hak istimewa penuh: mengatur parameter sensitivitas suhu, membuat dan menonaktifkan akun operator, membersihkan log anomali, dan mengelola konfigurasi sistem.
4. **Mikrokontroler ESP32 (IoT Edge Actor):** Subsistem otomasi mandiri yang membaca sensor fisik, mengirim data ke awan, dan mengeksekusi alarm keselamatan di lokasi fisik mesin.

---

### 3.3. Spesifikasi & Deskripsi Rinci Seluruh Use Case

#### UC-04: Login Sistem (Email / Username)
| Atribut | Deskripsi |
|---|---|
| **ID & Nama** | **UC-04: Login Sistem** |
| **Aktor** | Operator, Administrator |
| **Deskripsi** | Pengguna memasukkan kredensial berupa email resmi atau *username unik* beserta kata sandi untuk mendapatkan akses ke konsol monitoring. |
| **Prasyarat** | Pengguna telah memiliki akun terdaftar di Firebase Auth dengan klaim peran (*custom claim*). Halaman `/login` telah terbuka. |
| **Kondisi Akhir** | Pengguna berhasil terotentikasi, JWT token diterbitkan, sesi lokal disimpan, dan dialihkan ke `/overview`. |
| **Alur Utama** | 1. Pengguna membuka portal `monitoring.pirotech.id/login`.<br>2. Pengguna memasukkan username atau email dan kata sandi.<br>3. Sistem memeriksa apakah input mengandung karakter `@`.<br>4. *Jika tidak mengandung `@` (login dengan username):* Frontend memanggil `GET /api/auth/lookup?username={username}`.<br>5. Server mengembalikan alamat email terkait dari node `/pirotech/usernames/{username}`.<br>6. Frontend memanggil pustaka Firebase Client `signInWithEmailAndPassword(auth, email, password)`.<br>7. Firebase menerbitkan JWT token yang memuat klaim `role` dan `username`.<br>8. Sistem mencatat notifikasi riwayat login ke `/notifications`.<br>9. Sistem mengalihkan pengguna ke `/overview`. |
| **Alur Alternatif** | 4a. Username tidak terdaftar pada node `/pirotech/usernames`: API mengembalikan HTTP 404. Sistem menampilkan peringatan *"Username atau kata sandi salah"*, proses berhenti.<br>6a. Kata sandi salah: Firebase Auth menolak request dengan galat `auth/invalid-credential`. Sistem menampilkan pesan kesalahan visual. |

#### UC-07 & UC-08: Input Sampah, Estimasi & Memulai Batch
| Atribut | Deskripsi |
|---|---|
| **ID & Nama** | **UC-08: Memulai Sesi Batch Pembakaran** |
| **Aktor** | Operator, Administrator |
| **Deskripsi** | Operator memasukkan parameter berat sampah plastik (kg) dan memilih jenis resin untuk memicu estimasi otomatis yield BBM dan menginisiasi sesi batch pembakaran reaktor di Firebase. |
| **Prasyarat** | Pengguna telah login; tidak ada batch lain yang berstatus `running` atau `paused`. |
| **Kondisi Akhir** | Node `/batches/{sessionId}` terbuat dengan status `running`; notifikasi pembakaran disiarkan ke semua pengguna. |
| **Alur Utama** | 1. Operator mengakses halaman `/overview`.<br>2. Operator menginput berat (misal `15` kg) dan mengklik kartu jenis plastik (misal `HDPE`).<br>3. Sistem secara otomatis menghitung estimasi volume BBM, residu, dan nilai ekonomi secara reaktif.<br>4. Operator menekan tombol *"Mulai Pembakaran"* dan mengonfirmasi dialog.<br>5. Sistem memvalidasi ke Firebase apakah ada batch aktif via `getRunningFirebaseBatch()`.<br>6. Sistem memanggil `generateSessionId()` untuk menghasilkan ID sesi berformat `SESI-YYYYMMDD-HHMM-SEQ-username`.<br>7. Sistem menulis dokumen batch baru ke `/batches/{sessionId}` dengan properti `startTs`, `originalStartTs`, `wasteKg`, `plasticType`, `status: "running"`, dan `startedBy`.<br>8. Sistem memicu fungsi `pushNotification()` ke `/notifications` bertipe `info`.<br>9. Timer durasi pembakaran (`ProcessTimer`) mulai berjalan secara serentak di semua layar klien. |
| **Alur Alternatif** | 5a. Terdeteksi ada batch yang belum ditutup (`running`/`paused`): Sistem menampilkan alert error *"Pembakaran sudah berjalan! Tidak bisa memulai pembakaran baru."* Tombol dinonaktifkan. |

#### UC-10: Menghentikan Sesi & Auto-Logging
| Atribut | Deskripsi |
|---|---|
| **ID & Nama** | **UC-10: Menghentikan Sesi & Auto-Logging** |
| **Aktor** | Operator, Administrator |
| **Deskripsi** | Operator mengakhiri proses pirolisis yang sedang berjalan. Sistem mengakumulasi durasi bersih, melakukan query ke data sensor untuk menghitung suhu rata-rata dan maksimum, lalu menyimpan rekapitulasi permanen ke riwayat log. |
| **Prasyarat** | Terdapat batch aktif (`running` atau `paused`). |
| **Kondisi Akhir** | Dokumen batch ditandai `completed`, entri log baru tersimpan di `/log_activity/{batchId}`, cache log di-invalidation. |
| **Alur Utama** | 1. Operator menekan tombol *"Selesai Pembakaran"* pada halaman Overview.<br>2. Sistem menghitung total akumulasi milidetik berjalan (`accumulatedMs`).<br>3. Sistem memperbarui `/batches/{batchId}` dengan `status: "completed"`, `endTs: Date.now()`.<br>4. Sistem mengeksekusi fungsi analitik sensor: menggunakan `originalStartTs` dan waktu selesai saat ini, sistem mengonversi kedua nilai timestamp menjadi *start push-key* dan *end push-key*.<br>5. Sistem melakukan query ke `/sensor_data` dengan parameter `orderByKey().startAt(startId).endAt(endId)`.<br>6. Sistem mengiterasi seluruh titik pembacaan suhu, menghitung `suhu_avg` dan mencari `suhu_max`.<br>7. Sistem memformat tanggal lokal ke zona waktu WIB (`YYYY-MM-DD HH:mm:ss`).<br>8. Sistem menulis rekapitulasi lengkap ke node `/log_activity/{batchId}`.<br>9. Sistem memicu invalidasi cache tabel log (`invalidateLogCache()`) dan mengirim notifikasi sukses. |
| **Alur Alternatif** | 5a. Sensor data kosong (misal perangkat IoT mati selama sesi): `suhu_avg` dan `suhu_max` dicatat sebagai `0` tanpa menyebabkan sistem crash. |

#### UC-11 & UC-12: Monitoring Suhu & Kendali Buzzer
| Atribut | Deskripsi |
|---|---|
| **ID & Nama** | **UC-11 & UC-12: Monitoring Suhu & Kendali Silent Buzzer** |
| **Aktor** | Operator, Administrator |
| **Deskripsi** | Pengguna memantau grafik fluktuasi suhu reaktor secara real-time dan dapat menonaktifkan atau mengaktifkan alarm suara buzzer fisik dari jarak jauh melalui antarmuka web. |
| **Prasyarat** | Pengguna telah login ke `/dashboard`. |
| **Kondisi Akhir** | Grafik terbarui setiap pembacaan baru; status node `/control/buzzer` berubah dan disinkronkan ke mikrokontroler. |
| **Alur Utama** | 1. Pengguna membuka `/dashboard`.<br>2. Komponen `RealtimeChart` dan indikator suhu berlangganan (*listen*) ke `/sensor_data` (limit 1 titik terbaru) via `listenToMonitoring`.<br>3. Jika suhu melewati batas ambang aman, antarmuka memunculkan *banner floating warning* kuning atau merah *critical*.<br>4. Pengguna melihat kartu kontrol buzzer: menampilkan status **AKTIF** (warna hijau) atau **SILENT** (warna abu-abu).<br>5. Pengguna mengklik tombol toggle buzzer.<br>6. Sistem melakukan *optimistic UI update*, kemudian memanggil `setBuzzerState(!buzzer)` yang mengubah nilai boolean di node `/control/buzzer`.<br>7. Mikrokontroler ESP32 pada Core 0 melakukan polling `GET /control/buzzer.json`, mendeteksi nilai `false`, dan mematikan sinyal GPIO 25 pada Core 1.<br>8. Sistem mencatat notifikasi perubahan mode buzzer di panel notifikasi. |
| **Alur Alternatif** | 6a. Gagal memperbarui Firebase (ketiadaan koneksi): Komponen membatalkan pembaruan optimistik dan mengembalikan toggle ke posisi semula. |

#### UC-14: Mengunduh Data Sensor Mentah (CSV) dengan Deteksi Anomali
| Atribut | Deskripsi |
|---|---|
| **ID & Nama** | **UC-14: Mengunduh Data Sensor Mentah & Histori Analitik** |
| **Aktor** | Operator, Administrator |
| **Deskripsi** | Pengguna membuka modal detail suatu sesi dari tabel Log Activity, melihat grafik area suhu downsampled per menit, dan mengunduh seluruh data telemetri mentah dalam format CSV berstandar internasional dengan penandaan anomali data gap. |
| **Prasyarat** | Pengguna telah login; data sesi bersangkutan tersimpan di `/log_activity`. |
| **Kondisi Akhir** | Berkas CSV bernama `sensor_data_raw_{logId}.csv` terunduh ke sistem file lokal pengguna. |
| **Alur Utama** | 1. Pengguna membuka `/log-activity` dan mengklik baris sesi.<br>2. Komponen `SessionDetailModal` melakukan HTTP GET ke `/api/sessions/{logId}/data` menyertakan `Authorization: Bearer {idToken}`.<br>3. Server Next.js memvalidasi log, menghitung bounds rentang push-key, mendeteksi gap waktu > 30 detik (disisipkan sebagai titik anomali `status: "NO_DATA"`), dan melakukan agregasi downsampling.<br>4. Modal menampilkan grafik suhu sesi.<br>5. Pengguna menekan tombol *"Export CSV"*.<br>6. Sistem membentuk string CSV dengan header: `timestamp_key, time_readable_wib, time_wib, temperature_c, status, device_id, is_anomaly`.<br>7. Sistem menyematkan tanda kutip pengaman (`"'..."`) pada data berawalan minus (`-`) untuk mencegah *Excel Formula Injection*.<br>8. Objek Blob dibuat dan diunduh otomatis oleh peramban web. |

#### UC-17: Pengelolaan Akun Pengguna (CRUD User oleh Admin)
| Atribut | Deskripsi |
|---|---|
| **ID & Nama** | **UC-17: Manajemen Pengguna & Penetapan Peran** |
| **Aktor** | Administrator |
| **Deskripsi** | Administrator membuat akun pengguna baru, menentukan peran (`admin` atau `operator`), menetapkan *username unik*, serta dapat menghapus akun operator dari sistem. |
| **Prasyarat** | Pengguna login dengan klaim `role === "admin"`. Tab pengguna di `/profil?tab=pengguna` dibuka. |
| **Kondisi Akhir** | Akun terdaftar di Firebase Auth, Custom Claims tersimpan, mapping username tersimpan di `/pirotech/usernames`. |
| **Alur Utama** | 1. Admin membuka halaman profil dan berpindah ke tab *"Manajemen Pengguna"*.<br>2. Sistem memanggil `GET /api/users` dan menampilkan tabel seluruh akun terdaftar beserta tanggal pembuatan dan perannya.<br>3. Admin mengisi form penambahan akun: Email, Username (tanpa spasi), Password, dan Peran.<br>4. Admin menekan tombol *"Buat Pengguna"*.<br>5. Frontend mengirim payload JSON ke `POST /api/users`.<br>6. Server memeriksa keunikan username di node `/pirotech/usernames/{username}`.<br>7. Server mengeksekusi `auth.createUser()` pada Firebase Admin SDK.<br>8. Server menyematkan Custom User Claims `{ role, username }` pada UID yang dibuat.<br>9. Server menyimpan mapping username ke email pada `/pirotech/usernames/{username}`.<br>10. Tabel pengguna otomatis memuat ulang data terbaru. |
| **Alur Alternatif** | 6a. Username sudah digunakan akun lain: Server mengembalikan HTTP 400 *"Username sudah digunakan oleh akun lain"*. Form menampilkan galat visual.<br>3b. Penghapusan akun: Admin menekan ikon tempat sampah pada baris pengguna. Sistem mengirim `DELETE /api/users/{uid}`. Server menghapus mapping username di RTDB lalu menghapus objek user di Firebase Auth. |

---

## 4. UML ACTIVITY DIAGRAMS (DIAGRAM AKTIVITAS)

### 4.1. Alur 1: Autentikasi Pengguna & Resolusi Identitas Multi-Domain

```mermaid
%%{init: {'theme': 'neutral'}}%%
flowchart TD
    START([Mulai]) --> INPUT[Pengguna Menginput Username/Email & Password di /login]
    INPUT --> CHECK_AT{Apakah Input Mengandung Karakter '@'?}
    
    CHECK_AT -- Tidak (Username) --> LOOKUP[Panggil GET /api/auth/lookup?username=...]
    LOOKUP --> CHECK_DB{Username Ada di /pirotech/usernames?}
    CHECK_DB -- Tidak --> ERR_USER[Tampilkan Galat: Username Tidak Ditemukan] --> END_FAIL([Selesai - Gagal])
    CHECK_DB -- Ya --> RESOLVE_EMAIL[Dapatkan Email Terkait dari RTDB] --> FIREBASE_AUTH
    
    CHECK_AT -- Ya (Email) --> FIREBASE_AUTH[Panggil signInWithEmailAndPassword Firebase Auth]
    
    FIREBASE_AUTH --> VERIFY_PASS{Kredensial Valid?}
    VERIFY_PASS -- Tidak --> ERR_PASS[Tampilkan Galat: Password Salah / Akun Tidak Ada] --> END_FAIL
    VERIFY_PASS -- Ya --> GET_TOKEN[Terbitkan JWT ID Token]
    
    GET_TOKEN --> EXTRACT_CLAIMS[Ekstrak Custom Claims: role & username]
    EXTRACT_CLAIMS --> RECORD_NOTIF[Tulis Entri Log Login ke /notifications]
    RECORD_NOTIF --> REDIRECT[Alihkan Pengguna ke /overview]
    REDIRECT --> END_SUCCESS([Selesai - Berhasil Masuk])
```

---

### 4.2. Alur 2: Siklus Hidup Proses Batch Pirolisis

```mermaid
%%{init: {'theme': 'neutral'}}%%
flowchart TD
    START([Mulai]) --> INPUT_DATA[Operator Input Berat Sampah kg & Pilih Jenis Resin di /overview]
    INPUT_DATA --> CALC_EST[Sistem Menghitung Estimasi Yield BBM, Residu, & Reduksi Emisi]
    CALC_EST --> CLICK_START[Operator Menekan Tombol 'Mulai Pembakaran']
    
    CLICK_START --> CHECK_RUNNING{Ada Batch Berstatus 'running' atau 'paused'?}
    CHECK_RUNNING -- Ya --> REJECT_START[Tolak Permintaan: Batch Sedang Berjalan] --> WAIT_ACTION
    CHECK_RUNNING -- Tidak --> GEN_ID[Generate Session ID: SESI-YYYYMMDD-HHMM-SEQ-USER]
    
    GEN_ID --> WRITE_BATCH[Tulis Dokumen ke /batches/sessionId status='running']
    WRITE_BATCH --> EMIT_START_NOTIF[Kirim Notifikasi: Pembakaran Dimulai]
    EMIT_START_NOTIF --> RUN_TIMER[Nyalakan ProcessTimer di Seluruh Klien]
    
    RUN_TIMER --> WAIT_ACTION{Menunggu Aksi Operator}
    
    WAIT_ACTION -- Klik Jeda --> PAUSE_BATCH[Hitung Tambahan Waktu & Update /batches/sessionId status='paused']
    PAUSE_BATCH --> WAIT_ACTION
    
    WAIT_ACTION -- Klik Lanjutkan --> RESUME_BATCH[Update startTs Baru & status='running']
    RESUME_BATCH --> WAIT_ACTION
    
    WAIT_ACTION -- Klik Selesai Pembakaran --> STOP_BATCH[Hitung Total Durasi Bersih accumulatedMs]
    STOP_BATCH --> UPDATE_BATCH_STATUS[Update /batches/sessionId status='completed']
    
    UPDATE_BATCH_STATUS --> CONVERT_BOUNDS[Konversi originalStartTs & endTs ke Push-Key Bounds]
    CONVERT_BOUNDS --> QUERY_SENSOR[Query /sensor_data dengan orderByKey & startAt/endAt]
    QUERY_SENSOR --> AGGREGATE[Hitung Suhu Rata-rata & Suhu Maksimum]
    
    AGGREGATE --> FORMAT_WIB[Format Waktu Penyelesaian ke String WIB UTC+7]
    FORMAT_WIB --> SAVE_LOG[Tulis Hasil ke /log_activity/sessionId]
    SAVE_LOG --> INVALIDATE_CACHE[Panggil invalidateLogCache Tabel Log]
    INVALIDATE_CACHE --> EMIT_STOP_NOTIF[Kirim Notifikasi: Pembakaran Selesai]
    EMIT_STOP_NOTIF --> END_SUCCESS([Selesai])
```

---

### 4.3. Alur 3: Deteksi Keselamatan Suhu & Kendali Aktuator Buzzer

```mermaid
%%{init: {'theme': 'neutral'}}%%
flowchart TD
    subgraph ESP32_CORE1 ["ESP32 Core 1: TaskSafetyControl (Siklus 300 ms)"]
        S_START([Mulai Siklus]) --> READ_TC[Baca Sensor MAX6675 via SPI]
        READ_TC --> CHECK_NAN{isnan tempSuhu?}
        
        CHECK_NAN -- Ya --> SENSOR_FAULT[Set tempError = true]
        CHECK_NAN -- Tidak --> TAKE_MUTEX[Ambil Data Mutex dari Memori Bersama]
        
        TAKE_MUTEX --> EVAL_LIMIT{tempSuhu >= globalOverheatLimit?}
        EVAL_LIMIT -- Ya --> SET_OVERHEAT[isOverheat = true]
        EVAL_LIMIT -- Tidak --> SET_NORMAL[isOverheat = false]
        
        SENSOR_FAULT --> CHECK_BUZZ_EN1{globalBuzzerEnabled?}
        CHECK_BUZZ_EN1 -- True --> BEEP_SLOW[Buzzer Bunyi Interval 500 ms]
        CHECK_BUZZ_EN1 -- False --> BEEP_MUTE1[Buzzer Senyap]
        
        SET_OVERHEAT --> CHECK_BUZZ_EN2{globalBuzzerEnabled?}
        CHECK_BUZZ_EN2 -- True --> BEEP_FAST[Buzzer Bunyi Interval Cepat 100 ms]
        CHECK_BUZZ_EN2 -- False --> BEEP_MUTE2[Buzzer Senyap Mode Mute]
        
        SET_NORMAL --> BEEP_OFF[Buzzer Diam OFF]
        
        BEEP_SLOW --> RENDER_OLED[Render Status & Suhu ke Layar OLED 128x64]
        BEEP_FAST --> RENDER_OLED
        BEEP_MUTE1 --> RENDER_OLED
        BEEP_MUTE2 --> RENDER_OLED
        BEEP_OFF --> RENDER_OLED
        RENDER_OLED --> S_DELAY[Delay 300 ms] --> S_START
    end

    subgraph ESP32_CORE0 ["ESP32 Core 0: TaskNetworkCloud (Siklus 2000 ms)"]
        N_START([Mulai Siklus Jaringan]) --> POST_TELEMETRY[POST Telemetri ke /sensor_data.json]
        POST_TELEMETRY --> GET_CONFIG[GET /pirotech/config.json]
        GET_CONFIG --> UPDATE_LIMIT[Update globalOverheatLimit via Mutex]
        UPDATE_LIMIT --> GET_BUZZER[GET /control/buzzer.json]
        GET_BUZZER --> CHECK_BUZZ_VAL{Respons == 'false'?}
        CHECK_BUZZ_VAL -- Ya --> SET_BUZZ_DIS[globalBuzzerEnabled = false]
        CHECK_BUZZ_VAL -- Lainnya (true/null) --> SET_BUZZ_EN[globalBuzzerEnabled = true]
        SET_BUZZ_DIS --> N_DELAY[Delay 2000 ms] --> N_START
        SET_BUZZ_EN --> N_DELAY
    end
```

---

### 4.4. Alur 4: Pengambilan Data Histori Sesi, Deteksi Anomali Gap, & Downsampling

```mermaid
%%{init: {'theme': 'neutral'}}%%
flowchart TD
    START([Klien Membuka Modal Detail Sesi]) --> REQ_API[Kirim GET /api/sessions/logId/data]
    REQ_API --> FETCH_LOG[Server Ambil Dokumen /log_activity/logId]
    
    FETCH_LOG --> LOG_EXISTS{Entri Ditemukan?}
    LOG_EXISTS -- Tidak --> RET_404[Kembalikan HTTP 404 Not Found] --> END_FAIL([Gagal])
    LOG_EXISTS -- Ya --> CALC_KEYS[Hitung Push-Key Bounds: startKey & endKey]
    
    CALC_KEYS --> FETCH_SENSOR[Query /sensor_data startAt startKey & endAt endKey]
    FETCH_SENSOR --> HAS_SENSOR{Data Sensor Ditemukan?}
    
    HAS_SENSOR -- Tidak --> RET_EMPTY[Kembalikan Array Kosong] --> END_SUCCESS([Selesai])
    HAS_SENSOR -- Ya --> PARSE_DATA[Iterasi dan Bangun Array rawRows]
    
    PARSE_DATA --> SORT_RAW[Urutkan rawRows Berdasarkan timestampMs ASC]
    SORT_RAW --> DETECT_GAPS[Looping Evaluasi Jarak Antar Titik: gapMs = curr - prev]
    
    DETECT_GAPS --> CHECK_GAP{gapMs > 30000 ms (30 Detik)?}
    CHECK_GAP -- Ya --> INSERT_ANOMALY[Sisipkan Entri Anomali status='NO_DATA' is_anomaly=true]
    CHECK_GAP -- Tidak --> NEXT_POINT[Lanjut ke Titik Berikutnya]
    INSERT_ANOMALY --> NEXT_POINT
    
    NEXT_POINT --> MERGE_SORT[Gabungkan Data Normal & Anomali, Urutkan Ulang]
    MERGE_SORT --> GROUP_MINUTES[Kelompokkan Data Berdasarkan Menit Relatif dari Awal Sesi]
    
    GROUP_MINUTES --> COMPUTE_DOWNSAMPLE[Hitung avgTemp, minTemp, maxTemp per Menit]
    COMPUTE_DOWNSAMPLE --> RESPOND_JSON[Kembalikan JSON: session, downsampled, raw, totalAnomalies]
    RESPOND_JSON --> RENDER_MODAL[Modal Merender Grafik Area & Tabel Telemetri]
    RENDER_MODAL --> END_SUCCESS
```

---

### 4.5. Alur 5: Manajemen Pengguna & Penetapan Peran (Custom Claims)

```mermaid
%%{init: {'theme': 'neutral'}}%%
flowchart TD
    START([Admin Membuka /profil?tab=pengguna]) --> FETCH_USERS[Panggil GET /api/users]
    FETCH_USERS --> LIST_USERS[Firebase Admin auth.listUsers Mengembalikan Daftar Akun]
    LIST_USERS --> RENDER_TABLE[Tampilkan Tabel Pengguna Beserta Role & Username]
    
    RENDER_TABLE --> SUBMIT_FORM[Admin Submit Form Pembuatan Pengguna Baru]
    SUBMIT_FORM --> VALIDATE_INPUT{Username Berisi Spasi?}
    VALIDATE_INPUT -- Ya --> ERR_SPACE[Kembalikan HTTP 400: Username Tidak Boleh Mengandung Spasi] --> END_FAIL([Gagal])
    VALIDATE_INPUT -- Tidak --> CHECK_DB_USER{Cek /pirotech/usernames/username}
    
    CHECK_DB_USER -- Ditemukan --> ERR_DUP[Kembalikan HTTP 400: Username Sudah Digunakan] --> END_FAIL
    CHECK_DB_USER -- Tidak Ditemukan --> CREATE_AUTH[Eksekusi admin.auth.createUser email, password]
    
    CREATE_AUTH --> SET_CLAIMS[Eksekusi setCustomUserClaims uid, { role, username }]
    SET_CLAIMS --> WRITE_MAPPING[Tulis ke /pirotech/usernames/username = email]
    WRITE_MAPPING --> RESPOND_SUCCESS[Kembalikan HTTP 201 Created]
    RESPOND_SUCCESS --> REFRESH_LIST[Tabel Pengguna Diperbarui Otomatis]
    REFRESH_LIST --> END_OK([Selesai])
```

---

## 5. UML CLASS DIAGRAM & STRUKTUR KOMPONEN

### 5.1. Diagram Kelas Sistem (Mermaid)

```mermaid
%%{init: {'theme': 'neutral'}}%%
classDiagram
    %% Types & Models
    class Batch {
        +number startTs
        +number? originalStartTs
        +number? endTs
        +number wasteKg
        +number? fuelLiters
        +string? plasticType
        +number? avgTempC
        +number? maxTempC
        +string status
        +number? pausedAt
        +number? accumulatedMs
        +string? startedBy
        +string? sessionId
    }

    class LogActivityEntry {
        +string tanggal
        +number? startTs
        +number? endTs
        +string durasi
        +string? jenis_plastik
        +number? berat_kg
        +number? bbm_liter
        +number? residu_kg
        +number? yield_persen
        +number? suhu_avg
        +number? suhu_max
        +boolean? synced_from_app
    }

    class MonitoringData {
        +number suhu
        +number tekanan
        +string status
    }

    class ConfigData {
        +number overheat_limit
        +number warning_percent
        +boolean? push_enabled
    }

    class NotificationData {
        +string? id
        +string title
        +string message
        +string type
        +number timestamp
        +string? targetId
    }

    class UserData {
        +string uid
        +string email
        +string displayName
        +string role
        +string username
        +string creationTime
        +string lastSignInTime
    }

    %% Service Modules
    class FirebaseUtils {
        <<service>>
        +generateSessionId(username: string) Promise~string~
        +listenToMonitoring(callback: function) function
        +listenToConfig(callback: function) function
        +updateConfig(updates: Partial) Promise~boolean~
        +listenToBuzzer(callback: function) function
        +setBuzzerState(isOn: boolean) Promise~boolean~
        +getRunningFirebaseBatch() Promise~Batch~
        +listenToRunningBatch(callback: function) function
        +startFirebaseBatch(weight, type, userId, username) Promise~Batch~
        +pauseFirebaseBatch(batchId, accumulatedMs) Promise~boolean~
        +resumeFirebaseBatch(batchId) Promise~boolean~
        +stopFirebaseBatch(batchId, ms, liters, weight, type, origStart) Promise~boolean~
        +syncMissingLogs() Promise~void~
        +pushNotification(title, msg, type, targetId) Promise~void~
        +listenToNotifications(limit, uid, email, isAdmin, cb) function
    }

    class Calculations {
        <<service>>
        +calculateEstimatedYield(weightKg, plasticTypeId) YieldResult
        +calculateEconomicValue(fuelLiters) number
        +calculateEmissionsSaved(weightKg) number
    }

    class PushIdTimeRange {
        <<utility>>
        +timestampToStartKey(timestampMs: number) string
        +timestampToEndKey(timestampMs: number) string
        +pushKeyToTimestamp(pushKey: string) number
        +getTimeRangeBoundsFromLogActivity(log: LogActivityEntry) BoundsResult
    }

    class UseRoleHook {
        <<hook>>
        +UserRole role
        +string username
        +boolean loading
        +boolean isAdmin
        +User? user
    }

    %% UI Components
    class OverviewPage {
        +state weight
        +state type
        +state batch
        +handleStart()
        +handlePause()
        +handleResume()
        +handleStop()
    }

    class DashboardPage {
        +state runningBatch
        +state monitoringData
        +state config
        +state showWarning
    }

    class LogActivityTable {
        +state batches
        +state selectedLogs
        +state isSelectionMode
        +loadBatches(forceRefresh)
        +handleDeleteSelected()
    }

    class SessionDetailModal {
        +string logId
        +state data
        +handleExportCSV()
    }

    class BuzzerControl {
        +state buzzer
        +handleToggle()
    }

    class ThresholdConfig {
        +state overheatLimit
        +handleSave()
    }

    %% Relationships
    FirebaseUtils ..> Batch : manages
    FirebaseUtils ..> LogActivityEntry : writes
    FirebaseUtils ..> MonitoringData : streams
    FirebaseUtils ..> ConfigData : syncs
    FirebaseUtils ..> NotificationData : manages
    
    OverviewPage --> FirebaseUtils : calls
    OverviewPage --> Calculations : invokes
    OverviewPage --> UseRoleHook : uses
    
    DashboardPage --> FirebaseUtils : listens
    DashboardPage --> UseRoleHook : uses
    DashboardPage --> BuzzerControl : renders
    
    LogActivityTable --> FirebaseUtils : reads/deletes
    LogActivityTable --> SessionDetailModal : opens
    
    SessionDetailModal --> PushIdTimeRange : depends on server
    ThresholdConfig --> FirebaseUtils : updates
```

---

### 5.2. Spesifikasi Kelas, Tipe Data, dan Relasi Modul

1. **`Batch`:** Mengabstraksi status proses pirolisis yang sedang berlangsung pada reaktor. Memiliki relasi logis satu-ke-satu dengan dokumen di `/batches/{sessionId}`. Menyimpan penanda waktu mulai awal (`originalStartTs`) yang tidak berubah meskipun proses sempat dijeda (*paused*).
2. **`LogActivityEntry`:** Merepresentasikan arsip permanen dari sesi yang telah selesai ditutup di node `/log_activity/{batchId}`. Digunakan oleh halaman tabel histori dan modal detail analitik.
3. **`FirebaseUtils`:** Modul *Facade* yang merangkum interaksi tingkat rendah dengan Firebase Realtime Database SDK. Berisi logika normalisasi skema data (mengatasi variasi penamaan variabel dari aplikasi seluler lawas).
4. **`PushIdTimeRange`:** Komponen algoritma murni yang memanipulasi struktur push-key Firebase 64-karakter untuk query rentang waktu `startAt` dan `endAt` dengan presisi tinggi.

---

## 6. UML SEQUENCE DIAGRAMS (DIAGRAM INTERAKSI SEKUENSIAL)

### 6.1. Sekuens 1: Pengiriman Telemetri Real-Time & Pengecekan Ambang Batas Sensor

```mermaid
%%{init: {'theme': 'neutral'}}%%
sequenceDiagram
    autonumber
    participant SENSOR as MAX6675 SPI
    participant C1 as ESP32 Core 1 (Safety)
    participant C0 as ESP32 Core 0 (Network)
    participant RTDB as Firebase Realtime Database
    participant CLIENT as Browser Klien (Dashboard)

    loop Setiap 300 ms
        C1->>SENSOR: Baca Nilai Suhu Celcius
        SENSOR-->>C1: Nilai float tempSuhu
        Note over C1: Evaluasi kondisi Overheat atau Sensor Error
    end

    loop Setiap 2000 ms
        C0->>C1: Ambil Snapshot Suhu Terakhir via Mutex
        C1-->>C0: globalSuhuC
        C0->>RTDB: POST /sensor_data.json {"temperature_c": X, ".sv": "timestamp"}
        RTDB-->>C0: HTTP 200 OK
        
        C0->>RTDB: GET /pirotech/config.json
        RTDB-->>C0: {"overheat_limit": 50, ...}
        C0->>C1: Update globalOverheatLimit via Mutex
        
        C0->>RTDB: GET /control/buzzer.json
        RTDB-->>C0: "true" / "false"
        C0->>C1: Update globalBuzzerEnabled via Mutex
    end

    RTDB--)CLIENT: onValue Push Pembacaan Terakhir (limitToLast 1)
    Note over CLIENT: Evaluasi Suhu terhadap Ambang Batas Lokal
    alt Suhu >= Warning Threshold dan < Overheat Limit
        CLIENT->>CLIENT: Tampilkan Floating Warning Bar Kuning
        CLIENT->>RTDB: pushNotification("Peringatan Suhu", warning)
    else Suhu >= Overheat Limit
        CLIENT->>CLIENT: Tampilkan Alert Overheat Merah Berkedip
        CLIENT->>RTDB: pushNotification("Suhu Kritis", critical)
    end
```

---

### 6.2. Sekuens 2: Inisiasi dan Terminasi Sesi Pengolahan Sampah

```mermaid
%%{init: {'theme': 'neutral'}}%%
sequenceDiagram
    autonumber
    actor OP as Operator Mesin
    participant OV as OverviewPage
    participant FU as FirebaseUtils
    participant RTDB as Firebase Realtime Database
    participant TM as ProcessTimer (Shared)

    OP->>OV: Input 15 Kg HDPE -> Klik "Mulai Pembakaran"
    OV->>FU: startFirebaseBatch(15, "2", uid, "operator1")
    FU->>RTDB: GET /batches (Hitung Jumlah Sesi Hari Ini)
    RTDB-->>FU: todayCount = 2
    FU->>FU: generateSessionId -> "SESI-20261021-0930-003-operator1"
    FU->>RTDB: SET /batches/SESI-20261021-0930-003-operator1 (status: "running")
    RTDB-->>FU: Berhasil Tersimpan
    FU->>RTDB: PUSH /notifications (Pembakaran Dimulai)
    RTDB--)TM: onValue Update runningBatch
    TM->>TM: Timer Berjalan (00:00:01...)

    Note over OP, TM: Proses Pirolisis Berlangsung...

    OP->>OV: Klik "Selesai Pembakaran"
    OV->>FU: stopFirebaseBatch(batchId, totalMs, fuelLiters, 15, "2", originalStartTs)
    FU->>RTDB: UPDATE /batches/batchId (status: "completed", endTs: now)
    
    FU->>FU: Konversi originalStartTs & now ke Push-Key Range
    FU->>RTDB: GET /sensor_data?orderBy="$key"&startAt=startId&endAt=endId
    RTDB-->>FU: Record Data Sensor Selama Sesi
    FU->>FU: Hitung suhu_avg dan suhu_max
    FU->>FU: Format Waktu Lokal WIB (YYYY-MM-DD HH:mm:ss)
    
    FU->>RTDB: SET /log_activity/batchId (Rekapitulasi Lengkap)
    RTDB-->>FU: Sukses Tersimpan
    FU->>FU: invalidateLogCache()
    FU->>RTDB: PUSH /notifications (Pembakaran Selesai)
    OV-->>OP: Notifikasi Sukses & Reset Form Input
```

---

### 6.3. Sekuens 3: Permintaan Detail Sesi Analitik & Export CSV

```mermaid
%%{init: {'theme': 'neutral'}}%%
sequenceDiagram
    autonumber
    actor USER as Pengguna (Operator/Admin)
    participant UI as SessionDetailModal
    participant API as /api/sessions/[logId]/data
    participant RTDB as Firebase Realtime Database

    USER->>UI: Klik Baris Log Aktivitas
    UI->>UI: Ambil auth.currentUser.getIdToken()
    UI->>API: GET /api/sessions/SESI-XXX/data [Bearer Token]
    
    API->>RTDB: GET /log_activity/SESI-XXX.json?auth=token
    RTDB-->>API: Data Log Activity (startTs, endTs, durasi, berat_kg)
    
    API->>API: Hitung push-key startKey & endKey
    API->>RTDB: GET /sensor_data.json?orderBy="$key"&startAt=startKey&endAt=endKey
    RTDB-->>API: Raw Sensor Records
    
    API->>API: Urutkan rawRows Berdasarkan Timestamp
    loop Deteksi Gap Anomali
        Note over API: Jika gap waktu antar record > 30 detik: Sisipkan titik is_anomaly=true
    end
    API->>API: Hitung Downsampling per Menit Relatif (avgTemp, minTemp, maxTemp)
    API-->>UI: JSON { session, downsampled, raw, totalReadings, totalAnomalies }
    
    UI->>UI: Render Grafik Area Downsampled & Tabel Raw
    
    USER->>UI: Klik "Export CSV"
    UI->>UI: Format CSV String & Sanitasi Formula Injection ("'...")
    UI-->>USER: Unduh sensor_data_raw_SESI-XXX.csv
```

---

## 7. PERANCANGAN BASIS DATA & ENTITY RELATIONSHIP DIAGRAM (ERD)

### 7.1. Diagram Hubungan Entitas (ERD NoSQL Mermaid)

Basis data yang digunakan adalah **Firebase Realtime Database (RTDB)** yang berkarakteristik NoSQL Hirarki JSON. Hubungan relasional antar-node dimodelkan melalui *Foreign Keys* (seperti `sessionId`, `uid`, dan `batchId`):

```mermaid
%%{init: {'theme': 'neutral'}}%%
erDiagram
    USERS ||--o{ BATCHES : "memulai (startedBy)"
    USERS ||--o{ NOTIFICATIONS : "menerima (targetId)"
    USERS ||--o{ USERNAME_MAPPING : "memiliki (1-to-1)"
    BATCHES ||--|| LOG_ACTIVITY : "dikonversi menjadi (1-to-1 via batchId)"
    BATCHES ||--o{ SENSOR_DATA : "mencakup rentang waktu (startTs s/d endTs)"

    USERS {
        string uid PK "Firebase Auth UID"
        string email "Email Akun"
        string role "admin | operator"
        string username "Alphanumeric Unique Handle"
        timestamp createdAt "Waktu Registrasi"
    }

    USERNAME_MAPPING {
        string username PK "Lowercase Username Node Key"
        string email "Email Asosiasi untuk Auth"
    }

    BATCHES {
        string sessionId PK "SESI-YYYYMMDD-HHMM-SEQ-USER"
        timestamp startTs "Waktu Mulai Berjalan Terakhir"
        timestamp originalStartTs "Waktu Mulai Pertama Kali (Kekal)"
        timestamp endTs "Waktu Selesai Proses"
        float wasteKg "Berat Sampah Terolah"
        string plasticType "1 | 2 | 4 | 5 | 6 | mix"
        string status "running | paused | completed | aborted"
        int accumulatedMs "Total Durasi Bersih Aktif (ms)"
        timestamp pausedAt "Waktu Terakhir Dijeda"
        float fuelLiters "Volume BBM Terestimasi"
        string startedBy "Username/UID Pemrakarsa"
    }

    LOG_ACTIVITY {
        string batchId PK "Sama dengan Batch sessionId"
        string tanggal "Waktu Selesai (Format WIB)"
        timestamp startTs "Timestamp Mulai Epoch UTC"
        timestamp endTs "Timestamp Selesai Epoch UTC"
        float berat_kg "Berat Sampah (kg)"
        string jenis_plastik "PET | HDPE | LDPE | PP | PS | MIX"
        float bbm_liter "Volume BBM (Liter)"
        string durasi "Durasi Terformat HH:MM:SS"
        float suhu_avg "Suhu Rata-rata (°C)"
        float suhu_max "Suhu Puncak Terbaca (°C)"
        boolean synced_from_app "Penanda Sinkronisasi Cadangan"
    }

    SENSOR_DATA {
        string pushId PK "Firebase Push-Key (Encodes Epoch Ms)"
        string device_id "Identifier Hardware (ESP32-01)"
        float temperature_c "Pembacaan Suhu Celcius"
        float pressure_bar "Pembacaan Tekanan Bar (Opsional)"
        string status "running | idle"
        timestamp timestamp "Server Value Timestamp"
    }

    CONFIG {
        float overheat_limit "Batas Suhu Kritis Alarm (°C)"
        int warning_percent "Persentase Pemicu Warning (Default 90%)"
        boolean push_enabled "Status Notifikasi Push"
    }

    CONTROL {
        boolean buzzer "Izin Operasional Buzzer (Fail-Open)"
    }

    NOTIFICATIONS {
        string pushId PK "Firebase Push ID"
        string title "Judul Pemberitahuan"
        string message "Isi Informasi Notifikasi"
        string type "info | warning | critical | success"
        string targetId "all | admin | specific UID"
        timestamp timestamp "Epoch Milliseconds"
    }
```

---

### 7.2. Kamus Data Lengkap Firebase Realtime Database (RTDB Schema Dictionary)

#### 1. Node `/sensor_data` (Telemetri Suhu Berfrekuensi Tinggi)
- **Struktur Key:** `pushId` (string 20 karakter yang dihasilkan oleh Firebase `push()`). 8 karakter pertama mengkodekan waktu presisi milidetik.
- **Kamus Properti:**
  | Field | Tipe Data | Nullable | Deskripsi & Contoh Nilai |
  |---|---|---|---|
  | `device_id` | `string` | Tidak | ID unik mikrokontroler pengirim. Contoh: `"ESP32-01"`. |
  | `temperature_c` | `number` | Tidak | Nilai suhu pembacaan termokopel (°C). Contoh: `354.25`. |
  | `pressure_bar` | `number` | Ya | Tekanan internal bejana reaktor. Contoh: `0.0`. |
  | `status` | `string` | Tidak | Status operasional mikrokontroler. Contoh: `"running"`. |
  | `timestamp` | `number / object`| Ya | Waktu server Firebase (`{".sv": "timestamp"}`). |

#### 2. Node `/batches` (Status Operasional Batch Berjalan & Arsip)
- **Struktur Key:** `sessionId` berformat *human-readable*: `SESI-{YYYYMMDD}-{HHMM}-{SEQ3}-{username}`. Contoh: `SESI-20261021-0830-001-admin`.
- **Kamus Properti:**
  | Field | Tipe Data | Nullable | Deskripsi & Contoh Nilai |
  |---|---|---|---|
  | `sessionId` | `string` | Tidak | Identitas unik sesi yang mudah dibaca operator. |
  | `startTs` | `number` | Tidak | Timestamp (ms) saat batch dijalankan atau terakhir di-resume. |
  | `originalStartTs`| `number` | Tidak | Timestamp (ms) absolut pertama kali pembakaran diinisiasi. |
  | `endTs` | `number` | Ya | Timestamp (ms) penyelesaian proses. `null` jika masih berjalan. |
  | `wasteKg` | `number` | Tidak | Berat muatan sampah plastik (kg). Contoh: `12.5`. |
  | `plasticType` | `string` | Tidak | ID kode resin plastik (`"1"`, `"2"`, `"4"`, `"5"`, `"6"`, `"mix"`). |
  | `status` | `string` | Tidak | Status proses: `"running"`, `"paused"`, `"completed"`, `"aborted"`. |
  | `accumulatedMs` | `number` | Tidak | Total akumulasi waktu bersih mesin menyala dalam milidetik. |
  | `pausedAt` | `number` | Ya | Timestamp saat tombol jeda ditekan. `null` saat berjalan. |
  | `fuelLiters` | `number` | Ya | Estimasi volume bahan bakar cair (Liter). Contoh: `8.45`. |
  | `startedBy` | `string` | Tidak | Nama operator atau UID yang memulai proses. |

#### 3. Node `/log_activity` (Rekapitulasi Riwayat Pembakaran Selesai)
- **Struktur Key:** Sama persis dengan `batchId` dari node `/batches`.
- **Kamus Properti:**
  | Field | Tipe Data | Nullable | Deskripsi & Contoh Nilai |
  |---|---|---|---|
  | `tanggal` | `string` | Tidak | Waktu penyelesaian berformat WIB: `"YYYY-MM-DD HH:mm:ss"`. |
  | `startTs` | `number` | Ya | Epoch milidetik awal sesi pembakaran. |
  | `endTs` | `number` | Ya | Epoch milidetik akhir sesi pembakaran. |
  | `berat_kg` | `number` | Tidak | Bobot total sampah plastik (kg). |
  | `jenis_plastik` | `string` | Tidak | Label resin plastik: `"PET"`, `"HDPE"`, `"LDPE"`, `"PP"`, `"PS"`, `"MIX"`. |
  | `bbm_liter` | `number` | Tidak | Volume BBM yang dihasilkan (Liter). |
  | `durasi` | `string` | Tidak | String durasi bersih operasional `"HH:MM:SS"`. Contoh: `"01:45:22"`. |
  | `suhu_avg` | `number` | Tidak | Rata-rata suhu reaktor selama proses (°C). Contoh: `385.4`. |
  | `suhu_max` | `number` | Tidak | Suhu tertinggi yang sempat dicapai reaktor (°C). Contoh: `442.0`. |
  | `synced_from_app`| `boolean`| Ya | Flag penanda jika log dibuat melalui prosedur sinkronisasi otomatis. |

#### 4. Node `/config` (Konfigurasi Ambang Keselamatan)
- **Kamus Properti:**
  | Field | Tipe Data | Nullable | Deskripsi & Nilai Bawaan |
  |---|---|---|---|
  | `overheat_limit` | `number` | Tidak | Ambang batas suhu kritis (°C). Bawaan: `50.0` (uji) / `450.0` (lapangan). |
  | `warning_percent`| `number` | Tidak | Persentase dari limit overheat untuk memicu peringatan awal. Bawaan: `90` (%). |
  | `push_enabled` | `boolean` | Ya | Status izin pengiriman notifikasi push ke perangkat klien. Bawaan: `true`. |

#### 5. Node `/control` (Kontrol Aktuator Fisik)
- **Kamus Properti:**
  | Field | Tipe Data | Nullable | Deskripsi |
  |---|---|---|---|
  | `buzzer` | `boolean` | Tidak | Nilai boolean pengendali suara buzzer. `true` = buzzer aktif; `false` = mode senyap (*silent mode*). |

#### 6. Node `/notifications` (Log Notifikasi & Riwayat Peringatan)
- **Struktur Key:** Firebase Auto Push-ID.
- **Kamus Properti:**
  | Field | Tipe Data | Nullable | Deskripsi |
  |---|---|---|---|
  | `title` | `string` | Tidak | Judul notifikasi. Contoh: `"Suhu Kritis (Overheat)"`. |
  | `message` | `string` | Tidak | Pesan detail notifikasi beserta nilai numerik parameter. |
  | `type` | `string` | Tidak | Kategori: `"info"`, `"warning"`, `"critical"`, `"success"`. |
  | `targetId` | `string` | Ya | Target audiens: `"all"` (semua), `"admin"`, atau UID spesifik pengguna. |
  | `timestamp` | `number` | Tidak | Epoch milidetik saat notifikasi diterbitkan. |

#### 7. Node `/pirotech/usernames` (Direktori Resolusi Username)
- **Struktur Key:** Username dalam format huruf kecil tanpa spasi (`lowercase`).
- **Value:** String alamat email pengguna terkait (contoh: `"admin@pirotech.id"`). Digunakan untuk mendukung fitur autentikasi ganda (Email atau Username).

---

### 7.3. Aturan Keamanan Database (Firebase Security Rules Specification)

Berkas `firebase.rules.json` mengatur hak akses granular berbasis token autentikasi dan peran (*custom claims*):

```json
{
  "rules": {
    "sensor_data": {
      ".read": "auth != null",
      ".write": true
    },
    "log_activity": {
      ".read": "auth != null",
      ".write": "auth != null && (auth.token.role === 'admin' || auth.token.role === 'operator')"
    },
    "batches": {
      ".read": "auth != null",
      ".write": "auth != null && (auth.token.role === 'admin' || auth.token.role === 'operator')"
    },
    "config": {
      ".read": "auth != null",
      ".write": "auth != null && auth.token.role === 'admin'"
    },
    "control": {
      ".read": true,
      ".write": "auth != null"
    },
    "notifications": {
      ".read": "auth != null",
      ".write": "auth != null"
    },
    "users": {
      ".read": "auth != null",
      "$uid": {
        ".write": "auth != null && (auth.uid === $uid || auth.token.role === 'admin')"
      }
    },
    "pirotech": {
      "usernames": {
        ".read": true,
        ".write": "auth != null && auth.token.role === 'admin'"
      },
      "config": {
        ".read": true,
        ".write": "auth != null && auth.token.role === 'admin'"
      }
    }
  }
}
```

*Prinsip Keamanan Kritis:*
1. Node `/sensor_data` mengizinkan `.write: true` agar mikrokontroler ESP32 berdaya rendah dapat mengirim data telemetri secara cepat melalui REST HTTPS tanpa overhead enkripsi token JWT yang membebani memori heap mikro. Namun, pembacaan `.read` diwajibkan telah terotentikasi (`auth != null`).
2. Node `/config` hanya dapat diubah oleh pengguna yang memiliki klaim token `auth.token.role === 'admin'`.
3. Node `/control` dapat dibaca secara publik oleh ESP32 untuk polling status buzzer, tetapi hanya dapat ditulis oleh pengguna yang telah login ke sistem.

---

### 7.4. Atribut Keamanan Autentikasi (Firebase Authentication & Custom Claims)

Setiap pengguna diidentifikasi menggunakan objek token JWT Firebase Auth yang diperkaya dengan atribut kustom (*Custom User Claims*):

| Kunci Klaim | Tipe Data | Nilai yang Diizinkan | Fungsi Otorisasi |
|---|---|---|---|
| `role` | `string` | `'admin'`, `'operator'` | Menentukan level hak akses. Admin memiliki wewenang mengelola pengguna, menghapus log, dan mengubah konfigurasi suhu. Operator dibatasi pada kontrol operasional batch dan monitoring. |
| `username` | `string` | String alfanumerik huruf kecil | Mengikat akun dengan handle username unik. Memungkinkan login tanpa memasukkan alamat email. |

---

## 8. DOKUMENTASI ANTARMUKA PEMROGRAMAN APLIKASI (API DOCUMENTATION)

### 8.1. Next.js Internal API Endpoints (REST Handlers)

#### 1. `GET /api/auth/lookup`
- **Tujuan:** Mencari alamat email pengguna berdasarkan *username* untuk mendukung proses login fleksibel.
- **Autentikasi:** Publik (dipanggil sebelum login).
- **Query Parameters:**
  | Parameter | Tipe | Wajib | Deskripsi |
  |---|---|---|---|
  | `username` | `string` | Ya | Username yang ingin dicari (case-insensitive). |
- **Contoh Permintaan:**
  ```http
  GET /api/auth/lookup?username=operator_lapangan HTTP/1.1
  Host: monitoring.pirotech.id
  ```
- **Respons Sukses (HTTP 200 OK):**
  ```json
  {
    "email": "operator1@pirotech.id"
  }
  ```
- **Respons Galat (HTTP 404 Not Found):**
  ```json
  {
    "error": "Username tidak ditemukan"
  }
  ```

---

#### 2. `GET /api/sessions/[logId]/data`
- **Tujuan:** Mengambil histori telemetri sensor teragregasi dan data mentah untuk sesi tertentu dengan pendeteksian celah waktu putus (*gap anomaly*).
- **Autentikasi:** Diperlukan Bearer Token JWT pada Header `Authorization`.
- **URL Path Parameter:**
  | Parameter | Tipe | Deskripsi |
  |---|---|---|
  | `logId` | `string` | ID sesi batch pembakaran (contoh: `SESI-20261021-0830-001-admin`). |
- **Contoh Permintaan:**
  ```http
  GET /api/sessions/SESI-20261021-0830-001-admin/data HTTP/1.1
  Host: monitoring.pirotech.id
  Authorization: Bearer eyJhbGciOiJSUzI1NiIs...
  ```
- **Logika Internal:**
  1. Mengambil entri `/log_activity/{logId}` dari Realtime Database.
  2. Menghitung *push-key bounds* (`startKey` dan `endKey`) berdasarkan `startTs` dan `endTs`.
  3. Mengambil titik sensor dari `/sensor_data` menggunakan query `orderBy="$key"&startAt={startKey}&endAt={endKey}`.
  4. Mendeteksi jeda waktu (*gap*) antar pembacaan: jika selisih > 30.000 ms, disisipkan rekaman anomali (`status: "NO_DATA"`, `is_anomaly: true`).
  5. Mengelompokkan data per menit relatif dari awal sesi dan menghitung suhu rata-rata, minimum, dan maksimum.
- **Respons Sukses (HTTP 200 OK):**
  ```json
  {
    "session": {
      "tanggal": "2026-10-21 10:15:30",
      "berat_kg": 15,
      "jenis_plastik": "HDPE",
      "bbm_liter": 11.04,
      "durasi": "01:15:00",
      "suhu_avg": 392.4,
      "suhu_max": 448.2
    },
    "downsampled": [
      {
        "minuteLabel": "09:00",
        "relativeMinute": 0,
        "avgTemp": 32.5,
        "minTemp": 30.0,
        "maxTemp": 35.0,
        "count": 12
      },
      {
        "minuteLabel": "09:01",
        "relativeMinute": 1,
        "avgTemp": 48.2,
        "minTemp": 36.0,
        "maxTemp": 62.1,
        "count": 12
      }
    ],
    "raw": [
      {
        "key": "-ODx123abc456",
        "timestampMs": 1729501200000,
        "timeLabel": "09:00:00",
        "time_readable_wib": "2026-10-21 09:00:00",
        "temperature_c": 32.5,
        "status": "running",
        "device_id": "ESP32-01"
      }
    ],
    "totalReadings": 450,
    "totalAnomalies": 0
  }
  ```

---

#### 3. `GET /api/users` & `POST /api/users`
- **Tujuan:** Mendapatkan daftar seluruh akun (GET) dan mendaftarkan pengguna baru dengan Custom Claims (POST).
- **Autentikasi:** Hak akses Administrator (diproteksi melalui Admin SDK).
- **Payload Pembuatan Pengguna (POST):**
  ```json
  {
    "email": "teknisi_bogor@pirotech.id",
    "password": "PasswordKuat123!",
    "role": "operator",
    "username": "teknisi_bogor"
  }
  ```
- **Respons Sukses (HTTP 201 Created):**
  ```json
  {
    "message": "Akun berhasil dibuat!",
    "uid": "usr_98a7sd8f6asdf"
  }
  ```

---

#### 4. `PATCH /api/users/[uid]` & `DELETE /api/users/[uid]`
- **Tujuan:** Memperbarui klaim peran/username (PATCH) atau menghapus akun beserta pembersihan mapping username di RTDB (DELETE).
- **Path Parameter:** `uid` (Firebase User ID).

---

### 8.2. Firebase Realtime Database REST Endpoints (IoT Microcontroller Direct Access)

Mikrokontroler ESP32 berkomunikasi langsung dengan Firebase RTDB melalui REST API bawaan:

1. **`POST https://{DB_HOST}/sensor_data.json`**
   - **Header:** `Content-Type: application/json`
   - **Body:**
     ```json
     {
       "device_id": "ESP32-01",
       "temperature_c": 348.50,
       "status": "running",
       "timestamp": { ".sv": "timestamp" }
     }
     ```
2. **`GET https://{DB_HOST}/pirotech/config.json`**
   - **Mengembalikan:** Objek konfigurasi ambang batas untuk sinkronisasi nilai `overheat_limit`.
3. **`GET https://{DB_HOST}/control/buzzer.json`**
   - **Mengembalikan:** String `"true"` atau `"false"`. Digunakan Core 0 untuk mengaktifkan atau mematikan alarm lokal.

---

## 9. PERANCANGAN DASHBOARD & ANTARMUKA PENGGUNA (UI/UX SPECIFICATION)

### 9.1. Peta Situs & Pembagian Ruang Lingkup Rute

```
Aplikasi Web PiRoTech (Multi-Domain Architecture)
│
├── [Domain Publik: pirotech.id] (src/app/(landing))
│   ├── / .................................... Beranda (Hero, 3D Product, Kalkulator, Galeri)
│   ├── /panduan ............................. Pusat Bantuan (Aturan Plastik, Bahaya Foil, Prosedur)
│   └── /hubungi ............................. Form Kontak Pengunjung (Email FormSubmit.co)
│
└── [Domain Konsol: monitoring.pirotech.id] (src/app/(monitoring))
    ├── /login ............................... Form Autentikasi Pengguna (Email / Username)
    ├── /overview ............................ Ringkasan Operasional, Form Input Sampah, Estimasi BBM, Kontrol Batch
    ├── /dashboard ........................... Telemetri Suhu Real-Time, Indikator Status, Grafik Reaktif, Saklar Buzzer
    ├── /log-activity ........................ Tabel Riwayat Pembakaran, Modal Analitik, Ekspor CSV, Batch Delete
    ├── /pengaturan .......................... Konfigurasi Ambang Suhu Kritis, Sensitivitas Peringatan (Admin)
    ├── /profil .............................. Profil Akun Pribadi, Ganti Password, Tab Manajemen Pengguna (Admin)
    └── /notifikasi .......................... Pusat Notifikasi Sistem, Filter Multi-Kategori, Pembersihan Log
```

---

### 9.2. Struktur Layar Aplikasi Landing (`pirotech.id`)

1. **Beranda (`/`):**
   - **Hero Section:** Menampilkan slogan *"Ubah Sampah Plastik Menjadi Bahan Bakar Cair"*, tombol Call to Action (CTA) ke Panduan dan Login, serta visualisasi 3D reaktor interaktif (`Product3DPreview`).
   - **Live Statistics Strip:** Menampilkan angka total sampah yang telah terolah (kg) dan total BBM yang telah dihasilkan (liter) yang disinkronkan secara langsung dari node `/log_activity`.
   - **Proses Konversi Animatif:** Komponen `WasteToFuelAnimation` yang mengilustrasikan perubahan sampah plastik menjadi gas terdistilasi dan cairan solar sintetis.
   - **Kalkulator Hasil Mandiri:** Komponen `CalculatorSection` yang memungkinkan calon mitra memasukkan estimasi sampah plastik harian dan menghitung potensi nilai rupiah serta reduksi emisi karbon.
   - **Galeri Implementasi:** Dokumentasi foto implementasi alat di lapangan pada fasilitas mitra.
2. **Panduan Penggunaan (`/panduan`):**
   - **Peringatan Bahaya Lapisan Metal (*Metalized Film*):** Panduan visual komprehensif melarang keras penggunaan kemasan foil/sachet aluminium karena dapat menyumbat kondensor dan tidak menghasilkan bahan bakar.
   - **Kategori Plastik yang Direkomendasikan:** Klasifikasi resin PET, HDPE, LDPE, PP, PS.
   - **Langkah Operasional Standar (SOP):** Tata cara penyiapan, pemanasan reaktor, penampungan BBM, dan pembersihan kerak residu.
3. **Hubungi Kami (`/hubungi`):**
   - Form kontak terintegrasi dengan endpoint *FormSubmit* menuju alamat `pirotechsvipb@gmail.com`.
   - Informasi alamat institusi Sekolah Vokasi IPB University.

---

### 9.3. Struktur Layar Aplikasi Monitoring (`monitoring.pirotech.id`)

#### 1. Layar Overview (`/overview`)
- **Kolom Kiri — Input Sampah:**
  - Input numerik bobot sampah dalam satuan kilogram.
  - *Visual Resin Picker:* Tombol pilihan bergambar untuk jenis plastik PET, HDPE, LDPE, PP, PS, dan Campuran (Mix).
  - Indikator simulasi kapasitas bejana pirolisis (`WasteScaleAnimation`).
- **Kolom Kanan — Kartu Estimasi Hasil:**
  - Estimasi volume bahan bakar cair (Liter) divisualisasikan dalam bentuk animasi tumpukan jeriken 5-liter (`EstimationCard`).
  - Estimasi residu padat (karbon aktif/arang sisa).
  - Tombol Kontrol Batch Pembakaran (`StartProcessButton`): Menampilkan status dinamis (*Mulai Pembakaran*, *Jeda*, *Lanjutkan*, *Selesai*).
- **Bagian Bawah — Panel Statistik Global:**
  - Kartu rata-rata rasio yield (liter/kg), total nilai ekonomis (Rupiah), dan akumulasi reduksi emisi karbon dioksida (kg CO₂).

#### 2. Layar Dashboard Monitoring (`/dashboard`)
- **Grid Indikator Utama:**
  - *Suhu Saat Ini:* Tampilan angka besar (°C) dengan indikator status ambang batas (*Dalam Ambang Aman*, *Warning*, atau *Overheat*).
  - *Status Operasional:* Badge berwarna dinamis (`IDLE` abu-abu, `HEATING` amber, `PYROLYSIS` hijau, `COOLING` biru, `PAUSED` kuning, `PERANGKAT MATI` merah).
  - *Durasi Pembakaran:* Jam digital (`ProcessTimer`) yang menghitung durasi aktif secara persisten.
- **Grafik Suhu Reaktor Real-Time:**
  - Menggunakan `ResponsiveContainer` Recharts. Menampilkan 20 titik pembacaan suhu terakhir yang diperbarui otomatis setiap payload baru masuk dari Firebase.
- **Panel Silent Buzzer:**
  - Tombol fisik bundar besar dengan status toggle **AKTIF** (lingkaran hijau berdenyut) atau **SILENT** (lingkaran abu-abu bersilang). Mengatur kontrol izin bunyi buzzer pada unit fisik mesin.

#### 3. Layar Log Aktivitas (`/log-activity`)
- **Fitur Tabel Histori:**
  - Pencarian berdasarkan tanggal, ID batch, atau jenis plastik.
  - Kolom: Tanggal Selesai (WIB), Jenis Plastik, Berat (kg), BBM Dihasilkan (L), Durasi, Suhu Rata-rata, Suhu Maksimum, dan Tombol Tindakan.
  - *Mode Seleksi (Khusus Admin):* Memilih beberapa baris sekaligus untuk penghapusan masal (*batch deletion*) dengan sinkronisasi penghapusan dokumen sumber di `/batches` untuk mencegah auto-sync ulang.
- **Modal Detail Sesi (`SessionDetailModal`):**
  - Grafik area fluktuasi suhu selama sesi berlangsung (menggunakan data ter-downsampling).
  - Ringkasan anomali koneksi (jumlah titik data hilang saat perangkat mati).
  - Tombol *"Export CSV"* untuk mengunduh berkas rekaman per-detik.

#### 4. Layar Pengaturan Sistem (`/pengaturan`)
- **Form Konfigurasi Ambang Batas Suhu:**
  - Pengaturan nilai numerik batas suhu kritis (*Overheat Limit* dalam °C).
- **Form Sensitivitas Alarm:**
  - Pengaturan persentase batas *Warning* (contoh: 90% dari batas overheat).
  - Saklar pengiriman *Push Notification* ke browser operator.

#### 5. Layar Profil & Manajemen Pengguna (`/profil`)
- **Tab Profil Pengguna:**
  - Pembaruan nama pengguna dan penggantian kata sandi dengan verifikasi *current password*.
- **Tab Manajemen Pengguna (Khusus Admin):**
  - Tabel daftar seluruh pengguna terdaftar di Firebase Auth beserta status perannya.
  - Form pembuatan pengguna baru dengan validasi username unik tanpa spasi.
  - Tombol penghapusan akun pengguna.

#### 6. Layar Notifikasi (`/notifikasi`)
- Filter notifikasi berdasarkan kategori (*Semua*, *Info*, *Warning*, *Critical*, *Success*).
- Filter rentang waktu (*Hari Ini*, *7 Hari Terakhir*, *Bulan Ini*).
- Fitur seleksi dan penghapusan riwayat notifikasi untuk admin.

---

### 9.4. Sistem Token Desain & Palet Warna (Design Tokens)

Sistem menggunakan palet warna bertema kelestarian lingkungan (*Eco-Forest & Earth Tone*) yang diimplementasikan pada berkas `src/app/globals.css`:

```css
/* Palet Warna Terverifikasi PiRoTech */
:root {
  /* Mode Terang (Default) */
  --brand-green:     #4D8942;  /* Warna Identitas Utama (Forest Green) */
  --brand-green700:  #3E6E36;  /* Deep Forest Green (Header & Kontras Tinggi) */
  --brand-green50:   #E9F3E7;  /* Soft Green Tint (Background Kartu/Badge) */
  --brand-sage:      #687C63;  /* Sage Green (Teks Sekunder & Label) */
  --brand-sage50:    #EEF2EF;  /* Soft Sage (Border & Separator) */
  --brand-tan:       #CFBB99;  /* Aksen Hangat (Bumi) */
  --brand-bone:      #E5D7C4;  /* Aksen Netral */
  --app-bg:          #F1F5F0;  /* Background Utama Aplikasi */
  --card-bg:         #FFFFFF;  /* Background Kontainer Kartu */
  --card-border:     #EEF2EF;  /* Garis Batas Kartu */
}

.dark {
  /* Mode Gelap (Dark Mode) */
  --brand-green:     #5FA852;  /* Hijau Cerah untuk Kontras Gelap */
  --brand-green700:  #7BC46E;  /* Hijau Aksen Teks Mode Gelap */
  --brand-green50:   #1A2B1A;  /* Latar Hijau Gelap */
  --brand-sage:      #8A9B86;  /* Abu-abu Kehijauan */
  --app-bg:          #0F1A0F;  /* Deep Night Green Background */
  --card-bg:         #1A2B1A;  /* Background Kartu Mode Gelap */
  --card-border:     #2A3D2A;  /* Garis Batas Mode Gelap */
}
```

---

## 10. ALGORITMA KHUSUS & FORMULASI MATEMATIS SISTEM

### 10.1. Formulasi Estimasi Hasil Pirolisis & Konversi BBM

Perhitungan estimasi hasil pada berkas `src/lib/calculations.ts` didasarkan pada data empiris penelitian pirolisis termal sampah plastik Sekolah Vokasi IPB:

#### 1. Karakteristik Yield per Jenis Resin Plastik
| Kode Resin | Nama Plastik | Contoh Sampah | Rentang Yield | Rata-rata Yield ($Y_{avg}$) |
|---|---|---|---|---|
| **1** | PET | Botol Air Mineral | 30% – 40% | **35.0%** ($0.35$) |
| **2** | HDPE | Botol Susu, Tutup Galon | 55% – 65% | **60.0%** ($0.60$) |
| **4** | LDPE | Kantong Kresek, Bubble Wrap | 50% – 60% | **55.0%** ($0.55$) |
| **5** | PP | Tutup Botol, Wadah Makanan | 50% – 60% | **55.0%** ($0.55$) |
| **6** | PS | Styrofoam, Kemasan Cup | 60% – 70% | **65.0%** ($0.65$) |
| **mix** | Campuran | Sampah Plastik Rumah Tangga | 40% – 55% | **47.5%** ($0.475$) |

#### 2. Konstanta Fisika dan Ekonomi
- Densitas Bahan Bakar Pirolisis Minimum ($\rho_{min}$): $0.78 \text{ kg/liter}$
- Densitas Bahan Bakar Pirolisis Maksimum ($\rho_{max}$): $0.85 \text{ kg/liter}$
- Densitas Rata-rata Bahan Bakar Cair ($\rho_{avg}$):
  $$\rho_{avg} = \frac{0.78 + 0.85}{2} = 0.815 \text{ kg/liter}$$
- Nilai Ekonomis Solar Pirolisis ($P_{BBM}$): $\text{Rp } 6.800 \text{ / liter}$
- Faktor Reduksi Emisi Pembakaran Terbuka ($EF_{CO2}$): $2.9 \text{ kg CO}_2 \text{ per kg plastik}$
- Estimasi Residu Padat Char ($F_{residu}$): $10\% \text{ dari berat awal } (0.10)$

#### 3. Rumus Matematis
1. **Massa Bahan Bakar Cair ($M_{fuel}$):**
   $$M_{fuel} = W_{plastik} \times Y_{avg} \quad (\text{kg})$$
2. **Volume Bahan Bakar Cair ($V_{fuel}$):**
   $$V_{fuel} = \frac{M_{fuel}}{\rho_{avg}} = \frac{W_{plastik} \times Y_{avg}}{0.815} \quad (\text{Liter})$$
3. **Massa Residu Padat ($M_{residu}$):**
   $$M_{residu} = W_{plastik} \times 0.10 \quad (\text{kg})$$
4. **Potensi Pendapatan Ekonomi ($E_{val}$):**
   $$E_{val} = V_{fuel} \times 6.800 \quad (\text{Rupiah})$$
5. **Reduksi Emisi Karbon ($CO2_{saved}$):**
   $$CO2_{saved} = W_{plastik} \times 2.9 \quad (\text{kg CO}_2)$$

---

### 10.2. Algoritma Transformasi Push-Key Firebase ke Bounding Rentang Waktu (Time-Range Bounding)

Untuk melakukan query data telemetri historis dengan cepat tanpa perlu membuat indeks sekunder di Firebase RTDB, sistem menggunakan algoritma deterministik pada berkas `src/lib/pushIdTimeRange.ts`:

1. **Struktur Push-Key Firebase:**
   Push-key terdiri atas 20 karakter alfanumerik. 8 karakter pertama mengkodekan milidetik timestamp sejak Unix Epoch menggunakan 64 karakter kamus:
   $$\text{PUSH\_CHARS} = \text{"-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ\_abcdefghijklmnopqrstuvwxyz"}$$
2. **Encoding Timestamp ke Prefix:**
   ```typescript
   function timestampToPushKeyPrefix(timestampMs: number): string {
     let now = timestampMs;
     let id = "";
     for (let i = 7; i >= 0; i--) {
       id = PUSH_CHARS[now % 64] + id;
       now = Math.floor(now / 64);
     }
     return id;
   }
   ```
3. **Pembentukan Kunci Batas Minimum & Maksimum:**
   - **`startKey`:** 8 karakter prefix waktu + 12 karakter `'0'` (karakter berbobot terendah setelah tanda minus):
     $$\text{startKey} = \text{prefix}(timestampMs) + \text{"000000000000"}$$
   - **`endKey`:** 8 karakter prefix waktu + 12 karakter `'z'` (karakter berbobot tertinggi dalam alfabet push-key):
     $$\text{endKey} = \text{prefix}(timestampMs) + \text{"zzzzzzzzzzzz"}$$
4. **Eksekusi Query RTDB:**
   Query dieksekusi dengan efisiensi $O(\log N)$ memanfaatkan indeks internal kunci (`$key`):
   ```
   /sensor_data.json?orderBy="$key"&startAt="{startKey}"&endAt="{endKey}"
   ```

---

### 10.3. Algoritma Deteksi Gap Waktu & Anomali Sensor Data

Saat mengekstrak rekaman data sesi pada endpoint `/api/sessions/[logId]/data`, sistem memindai interval pengiriman data untuk mengidentifikasi kondisi mikrokontroler mati atau kehilangan koneksi:

```typescript
const GAP_THRESHOLD_MS = 30_000; // Ambang batas 30 detik (interval normal ESP32 adalah ~2 detik)
const anomalyRows: RawRow[] = [];

for (let i = 1; i < rawRows.length; i++) {
  const prev = rawRows[i - 1];
  const curr = rawRows[i];
  const gapMs = curr.timestampMs - prev.timestampMs;

  if (gapMs > GAP_THRESHOLD_MS) {
    // Tentukan titik tengah jeda waktu sebagai penanda anomali
    const midTs = Math.round((prev.timestampMs + curr.timestampMs) / 2);
    const relMinAnomaly = Math.floor((midTs - startMs) / 60_000);

    anomalyRows.push({
      key: `ANOMALY-${midTs}`,
      timestampMs: midTs,
      timeLabel: toWIBLabel(midTs, "HH:MM:SS"),
      time_readable_wib: toWIBLabel(midTs, "YYYY-MM-DD HH:MM:SS"),
      temperature_c: null,       // Suhu null agar garis grafik terputus visual
      status: "NO_DATA",         // Status eksplisit ketiadaan data
      device_id: "ANOMALY",
      is_anomaly: true,
    });
  }
}
```

---

### 10.4. Algoritma Downsampling Agregasi Data per Menit (Downsampling Resolution)

Untuk menjaga performa rendering grafik pada browser saat sesi pembakaran berlangsung lama (misalnya 4 jam = ~7.200 titik data mentah), server Next.js menerapkan *downsampling bucketing* per menit relatif:

1. **Pembagian Bucket Waktu:**
   Untuk setiap titik pembacaan ke-$i$, hitung menit relatif terhadap awal sesi ($t_{start}$):
   $$m_{rel} = \left\lfloor \frac{t_i - t_{start}}{60.000} \right\rfloor$$
2. **Kalkulasi Agregasi:**
   Kumpulkan seluruh nilai suhu dalam menit yang sama $M(m_{rel}) = [T_1, T_2, \dots, T_k]$:
   - **Suhu Rata-rata:**
     $$T_{avg} = \frac{1}{k} \sum_{j=1}^{k} T_j$$
   - **Suhu Minimum:**
     $$T_{min} = \min(T_1, T_2, \dots, T_k)$$
   - **Suhu Maksimum:**
     $$T_{max} = \max(T_1, T_2, \dots, T_k)$$
   - **Jumlah Sampel ($k$):** Merefleksikan kestabilan frekuensi sampling mikrokontroler.

---

## 11. KESIMPULAN & PETUNJUK PEMELIHARAAN (MAINTENANCE GUIDE)

Dokumen ini merepresentasikan spesifikasi perangkat lunak sistem **PiRoTech** yang berlaku secara presisi dan sesuai dengan seluruh basis kode terkini di repositori. 

### Panduan Ringkas Pengembang (Developer Quickstart):
1. **Menjalankan Server Lokal:**
   ```bash
   npm run dev
   ```
2. **Mendaftarkan Akun Administrator Pertama Kali:**
   Gunakan skrip Node.js administratif:
   ```bash
   node tools/set-admin.js <email-pengguna>
   ```
3. **Penyebaran (*Deployment*):**
   - Pastikan variabel lingkungan `NEXT_PUBLIC_LANDING_URL` (`https://pirotech.id`) dan `NEXT_PUBLIC_MONITORING_URL` (`https://monitoring.pirotech.id`) telah dikonfigurasi di penyedia hosting (Vercel/Cloudflare).
   - Sinkronisasi aturan keamanan dengan mengunggah `firebase.rules.json` ke Firebase Console.
