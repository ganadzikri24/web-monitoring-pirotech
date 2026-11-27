# 📑 DOKUMENTASI LENGKAP SISTEM PIROTECH
## Sistem Monitoring, Analisis, dan Kendali Reaktor Pirolisis Sampah Plastik Berbasis IoT & Cloud Web

---

**Informasi Sistem & Dokumen:**
- **Nama Sistem:** PiRoTech (*Plastic Pyrolysis Technology & IoT Cloud System*)
- **Institusi Pengembang:** Tim Peneliti & Pengembang Sekolah Vokasi IPB University
- **Lokasi Implementasi:** Fasilitas Pengolahan Sampah Kelurahan Mulyaharja, Kota Bogor, Jawa Barat
- **Versi Dokumen:** 3.0 (Edisi Master Komprehensif & Terverifikasi Basis Kode Aktif)
- **Tujuan Dokumen:** Dokumentasi teknis menyeluruh (Tech Stack, Keseluruhan Alur Sistem, Basis Data, dan API) untuk keperluan audit sistem, standardisasi operasional, dan pengembangan lanjutan.

---

## DAFTAR ISI
1. [Gambaran Umum Sistem & Arsitektur Solusi](#1-gambaran-umum-sistem--arsitektur-solusi)
2. [Tech Stack Komprehensif (Teknologi, Framework, & Hardware)](#2-tech-stack-komprehensif-teknologi-framework--hardware)
   - 2.1. Lapisan Antarmuka & Klien (Frontend Web Application)
   - 2.2. Lapisan Server & Edge Routing (Backend & Middleware)
   - 2.3. Lapisan Komputasi Cloud & Basis Data (Backend as a Service - BaaS)
   - 2.4. Lapisan Perangkat Keras & Komputasi Tepi (Hardware & Embedded IoT)
   - 2.5. Protokol Komunikasi & Format Pertukaran Data
   - 2.6. Matriks Dependensi & Pustaka Pihak Ketiga
3. [Arsitektur Tingkat Tinggi Sistem (High-Level Architecture)](#3-arsitektur-tingkat-tinggi-sistem-high-level-architecture)
4. [Arsitektur Multi-Domain & Edge Routing](#4-arsitektur-multi-domain--edge-routing)
5. [Arsitektur Komputasi Tepi IoT (Dual-Core FreeRTOS)](#5-arsitektur-komputasi-tepi-iot-dual-core-freertos)
6. [Keseluruhan Alur Sistem (End-to-End System Workflows)](#6-keseluruhan-alur-sistem-end-to-end-system-workflows)
   - 6.1. Alur 1: Pembacaan Sensor, Pengendalian Alarm Fisik, & Tampilan Lokal (Hardware Safety Loop)
   - 6.2. Alur 2: Pengiriman Data Telemetri & Ingesti Real-Time Cloud
   - 6.3. Alur 3: Pemantauan Real-Time & Deteksi Putus Koneksi (Frontend Watchdog 15 Detik)
   - 6.4. Alur 4: Autentikasi Pengguna & Otorisasi Hak Akses (Dual Identifier & Custom Claims)
   - 6.5. Alur 5: Siklus Hidup Proses Batch Pirolisis (Lifecycle Operasional)
   - 6.6. Alur 6: Deteksi Ambang Batas Keselamatan & Kendali Buzzer Jarak Jauh
   - 6.7. Alur 7: Pengambilan Histori Data Sesi, Time-Range Bounding, Deteksi Gap, Downsampling, & Ekspor CSV
   - 6.8. Alur 8: Layanan Informasi Publik, Kalkulator Hasil, & Pelaporan
7. [Perancangan & Dokumentasi Basis Data (Database Architecture)](#7-perancangan--dokumentasi-basis-data-database-architecture)
   - 7.1. Model Data NoSQL Firebase Realtime Database
   - 7.2. Diagram Hubungan Entitas Logis (Entity Relationship Diagram - ERD)
   - 7.3. Kamus Data Lengkap (Complete Data Dictionary) Seluruh Node RTDB
   - 7.4. Aturan Keamanan Basis Data (Firebase Security Rules Specification)
   - 7.5. Atribut Otorisasi & Klaim Pengguna (Custom Claims Specification)
8. [Dokumentasi Lengkap Antarmuka Pemrograman Aplikasi (API Specification)](#8-dokumentasi-lengkap-antarmuka-pemrograman-aplikasi-api-specification)
   - 8.1. Next.js Internal Route Handlers (Server REST Endpoints)
     - 8.1.1. `GET /api/auth/lookup`
     - 8.1.2. `GET /api/sessions/[logId]/data`
     - 8.1.3. `GET /api/users`
     - 8.1.4. `POST /api/users`
     - 8.1.5. `PATCH /api/users/[uid]`
     - 8.1.6. `DELETE /api/users/[uid]`
     - 8.1.7. `GET /api/debug/env`
   - 8.2. Firebase Realtime Database REST Endpoints (IoT & Direct Access)
     - 8.2.1. `POST /sensor_data.json` (Pengiriman Telemetri ESP32)
     - 8.2.2. `GET /pirotech/config.json` (Polling Ambang Batas Suhu)
     - 8.2.3. `GET /control/buzzer.json` (Polling Status Buzzer Fail-Open)
     - 8.2.4. `GET /log_activity/{logId}.json` (Pengambilan Metadata Sesi)
     - 8.2.5. `GET /sensor_data.json?orderBy="$key"&...` (Query Rentang Waktu)
   - 8.3. Firebase Cloud Functions (Background Triggers)
     - 8.3.1. `notifyBatchStart` (`onValueCreated /pirotech/latest/startTs`)
9. [Formulasi Matematis & Algoritma Khusus Sistem](#9-formulasi-matematis--algoritma-khusus-sistem)
   - 9.1. Formulasi Estimasi Hasil Pirolisis & Konversi BBM
   - 9.2. Algoritma Transformasi Push-Key ke Bounding Rentang Waktu (Time-Range Bounding)
   - 9.3. Algoritma Deteksi Gap Waktu & Anomali Sensor Data
   - 9.4. Algoritma Downsampling Agregasi Data per Menit
   - 9.5. Algoritma Human-Readable Session ID Generator
10. [Konfigurasi Lingkungan, Variabel Sistem, & Panduan Deployment](#10-konfigurasi-lingkungan-variabel-sistem--panduan-deployment)

---

## 1. GAMBARAN UMUM SISTEM & ARSITEKTUR SOLUSI

**PiRoTech** adalah ekosistem teknologi terpadu yang memadukan komputasi tertanam (*Embedded IoT*), komputasi awan reaktif (*Reactive Cloud Backend*), dan aplikasi web modern (*Modern Responsive Web Application*) untuk mengotomasi, memantau, menganalisis, serta mengendalikan proses pirolisis sampah plastik menjadi Bahan Bakar Minyak (BBM) sintetis ramah lingkungan.

### Latar Belakang Masalah
1. **Risiko Bahaya Suhu Tinggi Tanpa Pengawasan:** Proses pirolisis berlangsung pada suhu ekstrem (300°C – 450°C). Keterlambatan respon operator terhadap kondisi *overheating* berisiko menyebabkan kebakaran, ledakan uap gas, dan kerusakan fatal pada reaktor.
2. **Ketiadaan Data Historis Akurat:** Pada metode konvensional, pencatatan suhu dilakukan manual di buku log, sehingga rentan human-error dan tidak dapat dianalisis secara saintifik.
3. **Ketidakpastian Hasil Produk:** Pengolahan jenis plastik berbeda (PET, HDPE, LDPE, PP, PS) memiliki rasio yield yang berbeda drastis. Operator kesulitan memprediksi volume bahan bakar cair yang akan diperoleh.

### Solusi yang Dihadirkan PiRoTech
- **Monitoring Suhu Real-Time Latensi Rendah:** Transmisi data dari termokopel K-Type melalui ESP32 ke Firebase Realtime Database dan diteruskan via WebSocket ke dashboard web dengan latensi sub-detik.
- **Keselamatan Bertingkat (Multi-Tier Safety):** 
  - *Tier 1 (Tepi/Hardware):* Pengendalian buzzer lokal langsung oleh Core 1 ESP32 tanpa tergantung koneksi internet.
  - *Tier 2 (Cloud & Web):* Peringatan visual ambang batas (Normal, Warning, Overheat) dan tombol kendali jarak jauh (*Silent Mode*) dengan prinsip *fail-open*.
  - *Tier 3 (Push Notification):* Peringatan darurat otomatis ke browser dan perangkat operator via Firebase Cloud Messaging.
- **Audit Sesi & Algoritma Analitik:** Setiap sesi pembakaran diberi ID terstruktur unik (`SESI-YYYYMMDD-HHMM-SEQ-USER`), mencatat durasi bersih, suhu rata-rata, suhu puncak, volume BBM, serta dilengkapi algoritma pendeteksi putus koneksi (*gap detection*) dan kompresi data (*downsampling*).
- **Arsitektur Dual-Site Terpadu:** Satu basis kode Next.js melayani portal publik (`pirotech.id`) dan konsol monitoring berkeamanan tinggi (`monitoring.pirotech.id`) melalui *Host Header Edge Routing*.

---

## 2. TECH STACK KOMPREHENSIF (TEKNOLOGI, FRAMEWORK, & HARDWARE)

Sistem PiRoTech dirancang dengan prinsip **kestabilan tinggi**, **kecepatan transmisi data**, dan **tampilan modern bertaraf premium**.

```mermaid
mindmap
  root((Tech Stack PiRoTech))
    Frontend Layer
      Next.js 16.3 App Router
      React 19.2
      TypeScript 5
      Tailwind CSS v4
      Recharts 3.10
      Framer Motion 13
      Lucide React
      next-themes
    Backend & Middleware Layer
      Next.js Route Handlers
      Edge Middleware Host Routing
      Node.js 20+ Runtime
      Firebase Admin SDK 14.2
    Cloud Services BaaS
      Firebase Realtime Database
      Firebase Authentication
      Firebase Cloud Functions v2
      Firebase Cloud Messaging
    IoT & Hardware Layer
      Espressif ESP32 Dual-Core
      FreeRTOS RTOS Native
      MAX6675 Thermocouple K-Type
      SSD1306 OLED I2C 128x64
      Active Piezo Buzzer 5V
      WiFiClientSecure TLS 1.2
```

### 2.1. Lapisan Antarmuka & Klien (Frontend Web Application)
| Komponen | Pustaka / Teknologi | Versi | Peran & Alasan Pemilihan |
|---|---|---|---|
| **Web Framework** | Next.js (App Router) | 16.3.0 | Arsitektur modern berbasis React Server Components (RSC), routing terisolasi, Turbopack, dan performa tinggi. |
| **Core UI Engine** | React | 19.2.8 | Pustaka rendering reaktif generasi terbaru dengan optimasi asynchronous rendering. |
| **Bahasa Pemrograman** | TypeScript | ^5.0.0 | Memberikan tipe statis ketat (*type safety*) pada parsing sensor, payload API, kalkulasi yield, dan token klaim pengguna. |
| **Styling Framework** | Tailwind CSS | ^4.0.0 | Framework utilitas CSS generasi ke-4 dengan integrasi CSS variables native, rendering instan, dan dukungan tema terang/gelap terpadu. |
| **Visualisasi Grafik** | Recharts | ^3.10.1 | Library grafik berbasis SVG reaktif untuk menampilkan grafik telemetri real-time 20 titik dan area histori downsampling sesi. |
| **Animasi & Interaksi** | Framer Motion | ^13.0.0 | Animasi deklaratif untuk visualisasi timbangan sampah, pengisian jeriken BBM, dan status banner dinamis. |
| **Ikonografi** | Lucide React | ^1.28.0 | Paket ikon SVG modern, ringan, dan konsisten. |
| **Tema Gelap/Terang** | next-themes | ^0.4.6 | Manajemen tema bebas flicker hidrasi (*hydration mismatch*). |
| **Utility Kelas CSS** | clsx | ^2.1.1 | Penggabungan kelas CSS kondisional yang efisien. |

### 2.2. Lapisan Server & Edge Routing (Backend & Middleware)
| Komponen | Teknologi | Peran & Implementasi |
|---|---|---|
| **Edge Middleware** | `src/middleware.ts` | Berjalan pada lapisan tepi (*edge network*) untuk memeriksa header `host` dan mengarahkan lalu lintas antara domain publik (`pirotech.id`) dan domain konsol (`monitoring.pirotech.id`). |
| **API Route Handlers** | Next.js Server Endpoints | Endpoint REST internal (`src/app/api/...`) untuk layanan autentikasi lookup, penarikan histori sensor ber-downsampling, dan operasi CRUD akun administrator. |
| **Server SDK** | `firebase-admin` (v14.2.0) | Pustaka dengan hak akses penuh (*privileged service account*) untuk mengelola pengguna Firebase Auth, menetapkan Custom Claims, dan melakukan query administratif. |

### 2.3. Lapisan Komputasi Cloud & Basis Data (Backend as a Service - BaaS)
| Layanan Cloud | Penyedia | Fungsi dalam Sistem |
|---|---|---|
| **Firebase Realtime Database** | Google Cloud (Asia Southeast 1) | Basis data NoSQL berorientasi dokumen pohon (JSON Tree) dengan kapabilitas sinkronisasi WebSocket dua arah otomatis dan protokol REST HTTP/HTTPS. |
| **Firebase Authentication** | Google Cloud | Manajemen identitas terenkripsi berbasis standar JSON Web Token (JWT) yang diperkaya dengan atribut kustom (*Custom Claims: role & username*). |
| **Firebase Cloud Functions (v2)** | Google Cloud Run / Functions | Eksekusi serverless berbasis event database (`onValueCreated`) untuk memicu notifikasi batch baru. |
| **Firebase Cloud Messaging (FCM)** | Google Cloud | Layanan push notification ke browser admin dan perangkat bergerak. |

### 2.4. Lapisan Perangkat Keras & Komputasi Tepi (Hardware & Embedded IoT)
| Komponen Fisik | Spesifikasi Teknis | Fungsi dalam Mesin Pirolisis |
|---|---|---|
| **Mikrokontroler** | ESP32 NodeMCU-32S (Xtensa Dual-Core 32-bit @ 240MHz, 520KB SRAM) | Otak komputasi tepi yang menjalankan dua tugas independen secara simultan menggunakan FreeRTOS. |
| **Sensor Suhu Tinggi** | MAX6675 Cold-Junction K-Thermocouple Converter | Membaca suhu bejana reaktor dari 0.0°C hingga 1024.0°C dengan resolusi 0.25°C melalui antarmuka SPI. |
| **Layar Penampil Tepi** | OLED SSD1306 0.96 inci (128x64 piksel, I2C Bus) | Menampilkan nilai suhu aktual, status koneksi Wi-Fi, dan status keselamatan secara lokal di panel fisik mesin. |
| **Aktuator Alarm** | Active Piezo Electric Buzzer 5V DC (Pin GPIO 25) | Memberikan sinyal audio darurat (alarm kegagalan sensor atau suhu berlebih). |
| **Sistem Operasi Tepi** | FreeRTOS (Native ESP32 IDF/Arduino) | Memisahkan tugas keselamatan kritis (*Core 1*) dari tugas jaringan internet (*Core 0*) dengan sinkronisasi Mutex. |

### 2.5. Protokol Komunikasi & Format Pertukaran Data
1. **SPI (Serial Peripheral Interface):** Komunikasi sinkronus master-slave berkecepatan tinggi antara ESP32 dengan IC MAX6675 (Pin SCK: 5, CS: 19, SO: 18).
2. **I2C (Inter-Integrated Circuit):** Jalur data dua kawat (SDA: Pin 22, SCL: Pin 21) berkecepatan 400 kHz antara ESP32 dengan modul penampil OLED SSD1306.
3. **HTTPS / TLS 1.2 (Direct REST):** Komunikasi aman antara ESP32 Core 0 dengan Firebase RTDB melalui port 443 menggunakan `WiFiClientSecure` dan `HTTPClient`.
4. **WebSocket (WSS):** Saluran persisten dua arah (*full-duplex*) antara browser klien dengan Firebase Realtime Database untuk streaming telemetri suhu dan batch status.
5. **JSON (JavaScript Object Notation):** Format standar pertukaran payload data pada seluruh komunikasi API dan database.

---

## 3. ARSITEKTUR TINGKAT TINGGI SISTEM (HIGH-LEVEL ARCHITECTURE)

Sistem PiRoTech menerapkan pola **Edge-to-Cloud Reactive Architecture**:

```mermaid
flowchart TB
    subgraph HARDWARE_LAYER ["1. LAPISAN TEPI / PERANGKAT KERAS (HARDWARE LAYER)"]
        TC["Termokopel K-Type (MAX6675)"] -->|Jalur SPI (Pin 5, 18, 19)| CORE1["ESP32 Core 1: TaskSafetyControl<br/>(Prioritas 2, Siklus 300 ms)"]
        CORE1 -->|I2C (Pin 21, 22)| OLED["OLED Display SSD1306 128x64"]
        CORE1 -->|GPIO 25| BUZZER["Piezo Electric Buzzer 5V"]
        CORE1 <==>|FreeRTOS Mutex (dataMutex)| CORE0["ESP32 Core 0: TaskNetworkCloud<br/>(Prioritas 1, Siklus 2000 ms)"]
        CORE0 -->|WiFi 802.11 b/g/n| INTERNET((Jaringan Internet))
    end

    subgraph CLOUD_LAYER ["2. LAPISAN CLOUD & BaaS (FIREBASE INFRASTRUCTURE)"]
        INTERNET -->|HTTPS POST| RTDB_SENSORS["/sensor_data<br/>(Telemetri Real-Time)"]
        INTERNET -->|HTTPS GET| RTDB_CONFIG["/pirotech/config<br/>(Ambang Overheat)"]
        INTERNET -->|HTTPS GET| RTDB_BUZZER["/control/buzzer<br/>(Saklar Mute)"]

        subgraph RTDB_NODES ["Firebase Realtime Database (prikitiw-18dde)"]
            RTDB_SENSORS
            RTDB_CONFIG
            RTDB_BUZZER
            RTDB_BATCHES["/batches<br/>(Sesi Aktif & Terjadwal)"]
            RTDB_LOGS["/log_activity<br/>(Arsip Selesai)"]
            RTDB_USERNAMES["/pirotech/usernames<br/>(Lookup Akun)"]
            RTDB_NOTIFS["/notifications<br/>(Log Peringatan)"]
        end

        RTDB_BATCHES -.->|Database Trigger| CLOUD_FUNC["Cloud Function: notifyBatchStart"]
        CLOUD_FUNC -->|FCM Push| FCM_SERVICE["Firebase Cloud Messaging"]
        AUTH_SERVICE["Firebase Authentication<br/>(JWT + Custom Claims: role, username)"]
    end

    subgraph BACKEND_LAYER ["3. LAPISAN SERVER & EDGE ROUTING (NEXT.JS APP ROUTER)"]
        EDGE_ROUTER["Next.js Edge Middleware<br/>(Host Header Inspection)"]
        API_LOOKUP["/api/auth/lookup"]
        API_SESSIONS["/api/sessions/[logId]/data"]
        API_USERS["/api/users & /api/users/[uid]"]
        ADMIN_SDK["Firebase Admin SDK<br/>(Privileged Service Account)"]

        API_LOOKUP --> ADMIN_SDK
        API_SESSIONS --> ADMIN_SDK
        API_USERS --> ADMIN_SDK
        ADMIN_SDK <==> RTDB_NODES
        ADMIN_SDK <==> AUTH_SERVICE
    end

    subgraph FRONTEND_LAYER ["4. LAPISAN KLIEN / PENGGUNA (FRONTEND SPA & SSR)"]
        CLIENT_PUBLIC["Publik / Pengunjung Web<br/>(pirotech.id)"]
        CLIENT_OPERATOR["Operator Lapangan<br/>(monitoring.pirotech.id)"]
        CLIENT_ADMIN["Administrator Sistem<br/>(monitoring.pirotech.id)"]

        CLIENT_PUBLIC -->|HTTP Request| EDGE_ROUTER
        CLIENT_OPERATOR -->|HTTP Request| EDGE_ROUTER
        CLIENT_ADMIN -->|HTTP Request| EDGE_ROUTER

        EDGE_ROUTER -->|Render| PAGE_LANDING["Portal Landing, Kalkulator, & Panduan"]
        EDGE_ROUTER -->|Render| PAGE_MONITORING["Konsol Overview, Dashboard, & Log Activity"]

        PAGE_MONITORING <==>|WebSocket Realtime Listener| RTDB_SENSORS
        PAGE_MONITORING <==>|WebSocket Realtime Listener| RTDB_BATCHES
        PAGE_MONITORING <==>|WebSocket Realtime Listener| RTDB_BUZZER
        PAGE_MONITORING <==>|Fetch REST| API_SESSIONS
        PAGE_MONITORING <==>|Fetch REST| API_USERS
    end
```

---

## 4. ARSITEKTUR MULTI-DOMAIN & EDGE ROUTING

Sistem memanfaatkan berkas `src/middleware.ts` untuk menjalankan perutean berbasis domain (*Host Header Routing*). Melalui pendekatan ini, satu pendeployan aplikasi Next.js tunggal dapat menyajikan dua domain berbeda dengan tata letak (*layout*) dan izin keamanan terpisah:

```mermaid
flowchart TD
    REQ[Permintaan Masuk dari Browser] --> CHECK_TYPE{Apakah Rute API atau Berkas Statis?}
    CHECK_TYPE -- Ya (/api, /_next, *.png) --> ALLOW[Lewatkan Tanpa Perubahan: NextResponse.next]
    CHECK_TYPE -- Tidak --> CHECK_ENV{Apakah Host Development?<br/>localhost / 127.0.0.1 / 192.168.x.x}
    
    CHECK_ENV -- Ya (Lokal) --> ALLOW
    CHECK_ENV -- Tidak (Produksi) --> HOST_CHECK{Evaluasi Header Host}

    HOST_CHECK -- pirotech.id / www.pirotech.id --> DOMAIN_LANDING{Apakah Mengakses Rute Monitoring?<br/>/overview, /dashboard, /login, dll.}
    DOMAIN_LANDING -- Ya --> REDIR_MONITORING[Redirect HTTP 307 ke<br/>https://monitoring.pirotech.id{pathname}]
    DOMAIN_LANDING -- Tidak (/, /panduan, /hubungi) --> ALLOW

    HOST_CHECK -- monitoring.pirotech.id --> DOMAIN_MONITOR{Evaluasi Pathname}
    DOMAIN_MONITOR -- Pathname == '/' --> REDIR_OVERVIEW[Redirect HTTP 307 ke<br/>https://monitoring.pirotech.id/overview]
    DOMAIN_MONITOR -- Pathname == /panduan atau /hubungi --> REDIR_LANDING[Redirect HTTP 307 ke<br/>https://pirotech.id{pathname}]
    DOMAIN_MONITOR -- Rute Monitoring Sah --> ALLOW
```

### Konfigurasi Variabel Lingkungan Multi-Domain:
```env
NEXT_PUBLIC_LANDING_URL="https://pirotech.id"
NEXT_PUBLIC_MONITORING_URL="https://monitoring.pirotech.id"
```

---

## 5. ARSITEKTUR KOMPUTASI TEPI IOT (DUAL-CORE FREERTOS)

Pada firmware ESP32 (`docs/pirotech_fixed.ino`), sistem memanfaatkan **FreeRTOS** dengan memisahkan tugas keselamatan fisik dan tugas transmisi internet ke dalam dua inti CPU yang terisolasi. Hal ini menjamin bahwa kegagalan jaringan internet atau keterlambatan server Firebase **TIDAK AKAN PERNAH** menghambat respon alarm darurat di unit fisik reaktor.

```mermaid
sequenceDiagram
    autonumber
    participant SENSOR as MAX6675 (Termokopel K)
    participant C1 as Core 1: TaskSafetyControl (300 ms)
    participant MUTEX as FreeRTOS dataMutex
    participant C0 as Core 0: TaskNetworkCloud (2000 ms)
    participant OLED as Layar OLED SSD1306
    participant BUZZER as Buzzer Fisik (Pin 25)
    participant RTDB as Firebase Realtime Database

    Note over C1, SENSOR: Loop Prioritas 2 (Keselamatan Kritis)
    C1->>SENSOR: thermocouple.readCelsius() via SPI Bus
    SENSOR-->>C1: Mengembalikan nilai float suhu (suhuC)
    C1->>MUTEX: xSemaphoreTake(dataMutex, portMAX_DELAY)
    C1->>MUTEX: Simpan globalSuhuC = suhuC, globalSensorError = isnan(suhuC)
    MUTEX-->>C1: Ambil globalOverheatLimit & globalBuzzerEnabled
    C1->>MUTEX: xSemaphoreGive(dataMutex)

    alt Sensor Putus / Rusak (isnan == true)
        C1->>BUZZER: Bunyikan Alarm Putus (Interval 500 ms) jika Buzzer Enabled
        C1->>OLED: Tampilkan "Suhu: ERR" & "ERR: SENSOR PUTUS"
    else Suhu >= Overheat Limit (Kritis)
        C1->>BUZZER: Bunyikan Alarm Kritis (Interval 100 ms) jika Buzzer Enabled
        C1->>OLED: Tampilkan Suhu Aktual & "WARN: OVERHEAT!"
    else Kondisi Normal
        C1->>BUZZER: Matikan Buzzer (LOW)
        C1->>OLED: Tampilkan Suhu Aktual & "System: Normal (OK)"
    end

    Note over C0, RTDB: Loop Prioritas 1 (Transmisi Jaringan)
    C0->>MUTEX: xSemaphoreTake(dataMutex, portMAX_DELAY)
    MUTEX-->>C0: Salin suhuKirim & sensorError
    C0->>MUTEX: xSemaphoreGive(dataMutex)

    opt Jika Sensor Tidak Error
        C0->>RTDB: POST /sensor_data.json {"temperature_c": suhu, "timestamp": {".sv":"timestamp"}}
        RTDB-->>C0: HTTP 200 OK (Data Tersimpan)
    end

    C0->>RTDB: GET /pirotech/config.json
    RTDB-->>C0: HTTP 200 OK {"overheat_limit": 450}
    C0->>MUTEX: Perbarui globalOverheatLimit = 450

    C0->>RTDB: GET /control/buzzer.json
    RTDB-->>C0: HTTP 200 OK "true" atau "false"
    Note over C0: Prinsip Fail-Open: Hanya bernilai false jika string eksplisit "false"
    C0->>MUTEX: Perbarui globalBuzzerEnabled = false/true
```

---

## 6. KESELURUHAN ALUR SISTEM (END-TO-END SYSTEM WORKFLOWS)

### 6.1. Alur 1: Pembacaan Sensor, Pengendalian Alarm Fisik, & Tampilan Lokal
1. **Inisialisasi Perangkat (Booting):**
   - Serial monitor aktif pada baudrate 115200 bps.
   - Pin GPIO 25 (Buzzer) diatur sebagai `OUTPUT` dengan status awal `LOW` (mati).
   - Bus I2C diinisialisasi pada pin SDA 22 dan SCL 21. Layar OLED menampilkan teks *"Booting RTOS..."*.
   - Objek `dataMutex` dibuat menggunakan `xSemaphoreCreateMutex()`.
   - Tugas `TaskSafetyControl` dipasangkan ke Core 1 (prioritas 2, stack 4096 byte).
   - Tugas `TaskNetworkCloud` dipasangkan ke Core 0 (prioritas 1, stack 8192 byte).
2. **Siklus Keselamatan Core 1 (Setiap 300 ms):**
   - Membaca suhu dari IC MAX6675 melalui jalur SPI Hardware (Pin 5, 18, 19).
   - Melakukan validasi numerik `isnan(tempSuhu)`.
   - Mengambil konfigurasi ambang batas terbaru (`globalOverheatLimit`) dan status kendali buzzer (`globalBuzzerEnabled`) di bawah perlindungan Mutex.
   - Evaluasi kondisi darurat:
     - Jika sensor putus: interval alarm = 500 ms (jika buzzer aktif).
     - Jika suhu $\ge$ limit overheat: interval alarm = 100 ms (jika buzzer aktif).
     - Jika suhu aman: interval alarm = 0 (buzzer dimatikan).
   - Menghitung posisi horizontal tengah (*auto-centering algorithm*) dan merender teks visual ke layar OLED SSD1306 setiap 500 ms.

---

### 6.2. Alur 2: Pengiriman Data Telemetri & Ingesti Real-Time Cloud
1. **Siklus Jaringan Core 0 (Setiap 2.000 ms):**
   - Memeriksa konektivitas Wi-Fi `WIFI_SSID`. Jika terputus, menjalankan siklus rekoneksi otomatis hingga 20 kali percobaan.
   - Mengambil data suhu aktual dari memori bersama via Mutex.
   - Menyusun payload JSON telemetri:
     ```json
     {
       "device_id": "ESP32-01",
       "temperature_c": 348.50,
       "status": "running",
       "timestamp": { ".sv": "timestamp" }
     }
     ```
   - Mengirim request HTTP POST menggunakan `WiFiClientSecure` ke endpoint:
     `https://prikitiw-18dde-default-rtdb.asia-southeast1.firebasedatabase.app/sensor_data.json`
   - Server Firebase RTDB secara otomatis membuat push-key 20 karakter yang mengkodekan epoch timestamp server, menyimpan dokumen, dan menyiarkan perubahan data melalui protokol WebSocket ke seluruh klien web yang sedang mendengarkan.

---

### 6.3. Alur 3: Pemantauan Real-Time & Deteksi Putus Koneksi (Frontend Watchdog)
Untuk mencegah operator tertipu oleh angka suhu statis ketika alat tiba-tiba mati atau kehilangan sinyal Wi-Fi, frontend mengimplementasikan **Watchdog Timer 15 Detik**:

```mermaid
flowchart TD
    START[Frontend Membuka /dashboard] --> SUB[Pasang Listener Firebase RTDB: query limitToLast 1 pada /sensor_data]
    SUB --> TIMER_START[Mulai Watchdog Timer 15 Detik]
    
    FIREBASE_EVENT{Apakah Ada Payload Baru Masuk?}
    FIREBASE_EVENT -- Ya --> RESET_TIMER[Reset Watchdog Timer 15 Detik]
    RESET_TIMER --> DECODE_KEY[Ekstrak Push-Key: Decode 8 Karakter Pertama ke Timestamp Ms]
    DECODE_KEY --> EVAL_AGE{Apakah Selisih Waktu<br/>Date.now - DataTimestamp > 15.000 ms?}
    
    EVAL_AGE -- Ya (Data Usang) --> DISCONNECT_STATE[Kirim Callback null ke State UI]
    EVAL_AGE -- Tidak (Data Segar) --> UPDATE_STATE[Petakan Data ke State: suhu, tekanan, status]
    UPDATE_STATE --> RENDER_NORMAL[Render UI Hijau/Normal & Tambah Titik ke Grafik Recharts]

    FIREBASE_EVENT -- Tidak Ada Data Selama > 15 Detik --> TIMER_EXPIRES[Watchdog Timer Berakhir]
    TIMER_EXPIRES --> DISCONNECT_STATE
    DISCONNECT_STATE --> RENDER_DEAD[Render UI Merah: STATUS PERANGKAT MATI / KONEKSI TERPUTUS]
```

---

### 6.4. Alur 4: Autentikasi Pengguna & Otorisasi Hak Akses (Dual Identifier)
Sistem mendukung login menggunakan **Email** maupun **Username** fleksibel tanpa spasi:

```mermaid
sequenceDiagram
    autonumber
    actor USER as Operator / Administrator
    participant UI as Halaman Login (/login)
    participant API as Route: /api/auth/lookup
    participant RTDB as Firebase RTDB (/pirotech/usernames)
    participant FA as Firebase Authentication Client
    participant HOOK as Custom Hook useRole (onIdTokenChanged)
    participant LAYOUT as Protected Layout Guard

    USER->>UI: Masukkan Identifier (Username atau Email) & Password
    alt Identifier Berupa Email (Mengandung karakter '@')
        UI->>FA: signInWithEmailAndPassword(auth, email, password)
    else Identifier Berupa Username (Tanpa '@')
        UI->>API: GET /api/auth/lookup?username={username}
        API->>RTDB: snap = get(ref('pirotech/usernames/{username}'))
        alt Username Ditemukan
            RTDB-->>API: Mengembalikan Alamat Email Terkait
            API-->>UI: HTTP 200 { email: "admin@pirotech.id" }
            UI->>FA: signInWithEmailAndPassword(auth, email, password)
        else Username Tidak Ditemukan
            RTDB-->>API: snap.exists() == false
            API-->>UI: HTTP 404 { error: "Username tidak ditemukan" }
            UI-->>USER: Tampilkan Pesan Error Merah di Layar
        end
    end

    FA-->>UI: Autentikasi Berhasil, Diterbitkan JWT ID Token
    FA->>HOOK: onIdTokenChanged memicu decoding Token
    HOOK->>HOOK: Ekstrak Custom Claims: token.role ('admin'|'operator'), token.username
    HOOK-->>LAYOUT: Set State User Terautentikasi & Role
    LAYOUT->>UI: Izinkan Akses Masuk ke /overview atau /dashboard
```

---

### 6.5. Alur 5: Siklus Hidup Proses Batch Pirolisis (Lifecycle Operasional)

Siklus pengolahan pirolisis dikendalikan secara presisi melalui empat tahapan utama:

```mermaid
stateDiagram-v2
    [*] --> Standby: Reaktor Bersih & Siap
    Standby --> FormInput: Operator Mengakses /overview
    FormInput --> SimulasiHasil: Input Bobot (kg) & Pilih Jenis Resin (PET/HDPE/LDPE/PP/PS/Mix)
    SimulasiHasil --> Running: Klik 'Mulai Pembakaran' (startFirebaseBatch)
    
    state Running {
        [*] --> InisiasiID: Generate Human-Readable ID: SESI-YYYYMMDD-HHMM-SEQ-USER
        InisiasiID --> RekamDokumen: Tulis ke /batches/{sessionId} (status='running', startTs, originalStartTs)
        RekamDokumen --> MonitoringAktif: Tampilkan Timer Aktif & Grafik Suhu Realtime
    }

    Running --> Paused: Operator Klik 'Jeda' (pauseFirebaseBatch)
    state Paused {
        RekamJeda: Update /batches/{id} status='paused', simpan pausedAt & accumulatedMs
    }
    Paused --> Running: Operator Klik 'Lanjutkan' (resumeFirebaseBatch)

    Running --> Terminating: Operator Klik 'Selesai' (stopFirebaseBatch)
    state Terminating {
        UpdateBatch: Set status='completed', endTs=now, fuelLiters=hasil
        QueryTelemetri: Query /sensor_data dari originalStartTs s/d endTs via Push-Key Bounding
        HitungAgregasi: Hitung suhu_avg & suhu_max dari seluruh sampel riil
        SimpanHistori: Set /log_activity/{sessionId} (durasi bersih, tanggal WIB, yield)
        InvalidasiCache: Eksekusi invalidateLogCache() di LogActivityTable
    }
    
    Terminating --> Standby: Selesai & Reaktor Siap untuk Batch Berikutnya
```

#### Komponen ID Sesi Human-Readable:
Format: `SESI-{YYYYMMDD}-{HHMM}-{SEQ3}-{username}`
- `YYYYMMDD`: Tanggal pembakaran dalam zona waktu WIB (UTC+7).
- `HHMM`: Jam dan menit saat tombol mulai ditekan.
- `SEQ3`: Nomor urut sesi pada hari tersebut (dimulai dari `001`).
- `username`: Nama operator atau admin pembuat sesi (maksimum 12 karakter alfanumerik).
- *Contoh Riil:* `SESI-20261023-1430-001-admin`

---

### 6.6. Alur 6: Deteksi Ambang Batas Keselamatan & Kendali Buzzer Jarak Jauh
1. **Evaluasi Ambang Batas Suhu di Dashboard:**
   - Komponen `src/components/ThresholdConfig.tsx` dan `src/app/(monitoring)/dashboard/page.tsx` membaca data suhu dari `/sensor_data` dan nilai konfigurasi batas dari `/config`:
     - $T_{aktual} < (\text{overheat\_limit} \times \frac{\text{warning\_percent}}{100})$: **Status Normal (Aman / Hijau)**.
     - $(\text{overheat\_limit} \times \frac{\text{warning\_percent}}{100}) \le T_{aktual} < \text{overheat\_limit}$: **Status Warning (Peringatan / Kuning)**. Memicu notifikasi in-app kategori `warning`.
     - $T_{aktual} \ge \text{overheat\_limit}$: **Status Overheat (Bahaya Kritis / Merah)**. Memicu notifikasi in-app kategori `critical` dan alarm lokal pada unit fisik.
2. **Kendali Tombol Buzzer di Dashboard (`BuzzerControl.tsx`):**
   - Operator dapat menonaktifkan suara bising alarm pada unit fisik (misalnya saat pengujian terkontrol) dengan mengklik tombol toggle **Silent Mode**.
   - Fungsi `setBuzzerState(false)` menulis nilai boolean ke node Firebase RTDB `/control/buzzer`.
   - ESP32 Core 0 yang melakukan polling berkala setiap 2 detik membaca endpoint `GET /control/buzzer.json`.
   - Jika menerima payload `"false"`, firmware mengatur `globalBuzzerEnabled = false`. Core 1 segera menghentikan pulsa PWM pin GPIO 25, dan layar OLED memperbarui teks status menjadi `"WARN: OVERHEAT (MUTE)"`.

---

### 6.7. Alur 7: Pengambilan Histori Data Sesi, Time-Range Bounding, Deteksi Gap, Downsampling, & Ekspor CSV
Saat operator mengklik salah satu baris log pada `/log-activity`, sistem menjalankan alur pemrosesan data historis tingkat tinggi:

```mermaid
sequenceDiagram
    autonumber
    actor USER as Operator / Peneliti
    participant MODAL as Modal Analitik (SessionDetailModal)
    participant API as Route: /api/sessions/[logId]/data
    participant RTDB as Firebase Realtime Database
    participant ALGO as Mesin Algoritma Next.js

    USER->>MODAL: Klik Tombol Detail Sesi pada Baris Tabel
    MODAL->>API: GET /api/sessions/{logId}/data (Header Authorization: Bearer JWT)
    API->>RTDB: GET /log_activity/{logId}.json
    RTDB-->>API: Mengembalikan data sesi (startTs, endTs, durasi, berat, jenis)

    API->>ALGO: Hitung startKey & endKey menggunakan timestampToPushKeyPrefix()
    Note over ALGO: startKey = prefix(startTs) + "000000000000"<br/>endKey = prefix(endTs) + "zzzzzzzzzzzz"
    
    API->>RTDB: GET /sensor_data.json?orderBy="$key"&startAt={startKey}&endAt={endKey}
    RTDB-->>API: Mengembalikan seluruh rekaman titik sensor mentah dalam rentang sesi

    API->>ALGO: Jalankan Algoritma Deteksi Gap Waktu (Ambang Batas 30.000 ms)
    Note over ALGO: Jika selisih waktu antar titik > 30 detik,<br/>sisipkan rekaman anomali: status="NO_DATA", is_anomaly=true
    
    API->>ALGO: Jalankan Algoritma Downsampling 1-Menit
    Note over ALGO: Kelompokkan data ke bucket menit relatif (relMinute).<br/>Hitung avgTemp, minTemp, maxTemp per menit.

    ALGO-->>API: Susun payload akhir { session, downsampled, raw, totalReadings, totalAnomalies }
    API-->>MODAL: HTTP 200 OK (Data Terstruktur)

    MODAL->>MODAL: Render Grafik Area Fluktuasi Suhu (Recharts) & Indikator Anomali Gap
    opt Pengguna Membutuhkan File Spreadsheet
        USER->>MODAL: Klik Tombol "Export CSV"
        MODAL->>MODAL: Format seluruh array raw ke string format CSV RFC 4180
        MODAL-->>USER: Unduh otomatis file: "riwayat-sesi-{logId}.csv"
    end
```

---

### 6.8. Alur 8: Layanan Informasi Publik, Kalkulator Hasil, & Pelaporan
1. **Portal Publik (`pirotech.id`):**
   - Menampilkan visualisasi model reaktor 3D interaktif (`Product3DPreview`).
   - Menyajikan data statistik langsung (*Live Total Impact*): akumulasi total sampah terolah (kg) dan total liter BBM yang dihasilkan dari pembacaan agregat `/log_activity`.
   - **Kalkulator Potensi Mandiri (`CalculatorSection`):** Pengunjung dapat memilih jenis sampah plastik harian dan menghitung estimasi volume BBM, nilai rupiah berdasarkan harga acuan Rp 6.800/liter, dan reduksi emisi karbon $2.9\text{ kg CO}_2/\text{kg plastik}$.
2. **Pusat Panduan Teknis (`/panduan`):**
   - Panduan klasifikasi plastik yang aman diolah (PET, HDPE, LDPE, PP, PS).
   - Edukasi bahaya kemasan berlapis aluminium foil (*metalized film*) yang berisiko menyumbat pipa kondensor dan merusak reaktor.
3. **Formulir Kontak Pengunjung (`/hubungi`):**
   - Pengunjung dapat mengirim pesan kemitraan yang diproses secara langsung melalui integrasi backend form email ke alamat `pirotechsvipb@gmail.com`.

---

## 7. PERANCANGAN & DOKUMENTASI BASIS DATA (DATABASE ARCHITECTURE)

Sistem PiRoTech menggunakan **Firebase Realtime Database (RTDB)** yang berbasis model data hierarki NoSQL JSON Tree terdistribusi.

### 7.1. Model Data NoSQL Firebase Realtime Database
Struktur hierarki pohon data utama sistem digambarkan sebagai berikut:

```
prikitiw-18dde-default-rtdb (Root)
│
├── sensor_data
│   └── {pushId} ───────────────────────────── [Telemetri instan ESP32 per 2 detik]
│       ├── device_id: string
│       ├── temperature_c: number
│       ├── pressure_bar: number (opsional)
│       ├── status: string
│       └── timestamp: number (server epoch ms)
│
├── batches
│   └── {sessionId} ────────────────────────── [Status operasional sesi aktif/jeda]
│       ├── startTs: number
│       ├── originalStartTs: number
│       ├── endTs: number (opsional)
│       ├── wasteKg: number
│       ├── plasticType: string
│       ├── status: "running" | "paused" | "completed" | "aborted"
│       ├── accumulatedMs: number
│       ├── pausedAt: number | null
│       ├── fuelLiters: number (opsional)
│       ├── sessionId: string
│       └── startedBy: string
│
├── log_activity
│   └── {sessionId} ────────────────────────── [Rekapitulasi permanen sesi selesai]
│       ├── tanggal: string ("YYYY-MM-DD HH:mm:ss" WIB)
│       ├── startTs: number (UTC ms)
│       ├── endTs: number (UTC ms)
│       ├── berat_kg: number
│       ├── jenis_plastik: string
│       ├── bbm_liter: number
│       ├── durasi: string ("HH:MM:SS")
│       ├── suhu_avg: number
│       ├── suhu_max: number
│       └── synced_from_app: boolean (opsional)
│
├── config
│   ├── overheat_limit: number (default 450.0 atau 50.0 untuk uji)
│   ├── warning_percent: number (default 90)
│   └── push_enabled: boolean
│
├── control
│   └── buzzer: boolean (true = bunyi, false = bisu)
│
├── notifications
│   └── {pushId} ───────────────────────────── [Riwayat notifikasi & event sistem]
│       ├── title: string
│       ├── message: string
│       ├── type: "info" | "warning" | "critical" | "success"
│       ├── targetId: "all" | string (UID pengguna)
│       └── timestamp: number (epoch ms)
│
├── pirotech
│   ├── usernames
│   │   └── {username_lowercase}: string (email pengguna)
│   ├── config
│   │   └── overheat_limit: number
│   ├── commands
│   │   └── {pushId} ───────────────────────── [Perintah aktuator pending/eksekusi]
│   └── notifications
│       └── history ────────────────────────── [Log event internal]
│
├── users
│   └── {uid} ──────────────────────────────── [Data profil tambahan pengguna]
│
└── contact
    └── messages ───────────────────────────── [Arsip pesan formulir hubungi kami]
```

---

### 7.2. Diagram Hubungan Entitas Logis (Entity Relationship Diagram - ERD)

Walaupun Firebase RTDB merupakan basis data NoSQL non-relasional (*schemaless*), secara logis entitas data dalam PiRoTech memiliki relasi keterikatan identitas yang kuat:

```mermaid
erDiagram
    USERS ||--o{ BATCHES : "memulai & mengoperasikan"
    USERS ||--o{ NOTIFICATIONS : "menerima peringatan"
    USERNAMES ||--|| USERS : "memetakan username ke email"
    BATCHES ||--|| LOG_ACTIVITY : "ditransformasikan saat selesai (1-to-1 via sessionId)"
    BATCHES ||--o{ SENSOR_DATA : "mencakup rentang waktu (startTs s/d endTs)"
    CONFIG ||--o{ SENSOR_DATA : "mengevaluasi batas suhu"
    CONTROL ||--|| SENSOR_DATA : "mengendalikan buzzer saat darurat"

    USERS {
        string uid PK "Firebase User ID"
        string email "Alamat Email Terverifikasi"
        string displayName "Nama Lengkap Operator/Admin"
        string role "Custom Claim: admin atau operator"
        string username "Handle Pengguna Unik Tanpa Spasi"
        timestamp creationTime "Waktu Pendaftaran Akun"
        timestamp lastSignInTime "Waktu Terakhir Masuk"
    }

    USERNAMES {
        string username_lowercase PK "Key: Username Huruf Kecil"
        string email FK "Value: Alamat Email Tertaut"
    }

    BATCHES {
        string sessionId PK "Key: SESI-YYYYMMDD-HHMM-SEQ-USER"
        number startTs "Timestamp Sesi Aktif Saat Ini (ms)"
        number originalStartTs "Waktu Pertama Kali Dimulai (ms)"
        number endTs "Waktu Sesi Berakhir (ms)"
        number wasteKg "Berat Sampah Plastik yang Diinput (kg)"
        string plasticType "Kode/Jenis Resin Plastik (1, 2, 4, 5, 6, mix)"
        string status "Status: running, paused, completed, aborted"
        number accumulatedMs "Akumulasi Waktu Bersih Mesin Berjalan (ms)"
        number pausedAt "Timestamp Saat Tombol Jeda Ditekan"
        number fuelLiters "Estimasi Hasil Bahan Bakar Cair (L)"
        string startedBy FK "Username atau UID Operator Pembuat"
    }

    LOG_ACTIVITY {
        string sessionId PK "Key: Sama Persis dengan Batches sessionId"
        string tanggal "Waktu Penyelesaian Format WIB YYYY-MM-DD HH:mm:ss"
        number startTs "Epoch Mulai Sesi (ms) untuk Query Bounding"
        number endTs "Epoch Selesai Sesi (ms) untuk Query Bounding"
        number berat_kg "Bobot Sampah Plastik Total (kg)"
        string jenis_plastik "Label Resin: PET, HDPE, LDPE, PP, PS, MIX"
        number bbm_liter "Volume BBM Sintetis yang Dihasilkan (Liter)"
        string durasi "Durasi Bersih Operasional HH:MM:SS"
        number suhu_avg "Rata-rata Suhu Reaktor Selama Proses (°C)"
        number suhu_max "Suhu Tertinggi yang Sempat Dicapai (°C)"
        boolean synced_from_app "Flag Sinkronisasi Otomatis"
    }

    SENSOR_DATA {
        string pushId PK "Firebase Lexicographical Push-ID (20 Karakter)"
        string device_id "Pengenal Fisik Alat (ESP32-01)"
        number temperature_c "Nilai Suhu Reaktor Terbaca (°C)"
        number pressure_bar "Nilai Tekanan Bejana (opsional)"
        string status "Status Kerja Mesin (running, idle, dll)"
        number timestamp "Server Epoch Timestamp (ms)"
    }

    CONFIG {
        number overheat_limit "Batas Suhu Kritis Pemicu Alarm (°C)"
        number warning_percent "Persentase Peringatan Dini (%)"
        boolean push_enabled "Izin Pengiriman Notifikasi Push"
    }

    CONTROL {
        boolean buzzer "Saklar Bunyi Buzzer (true: On, false: Mute)"
    }

    NOTIFICATIONS {
        string pushId PK "Firebase Push-ID"
        string title "Judul Notifikasi"
        string message "Deskripsi Detail Kejadian"
        string type "Kategori: info, warning, critical, success"
        string targetId "Sasaran: 'all' atau UID Spesifik"
        number timestamp "Waktu Notifikasi Diterbitkan (ms)"
    }
```

---

### 7.3. Kamus Data Lengkap (Complete Data Dictionary)

#### 1. Node `/sensor_data` (Arsip Titik Telemetri Real-Time)
- **Deskripsi:** Menyimpan seluruh data sampel yang dikirim mikrokontroler setiap ~2 detik.
- **Format Key:** Firebase Auto Push-ID (contoh: `-ODx8Z9A1b2c3d4e5f6g`).
- **Kamus Properti:**
  | Properti | Tipe Data | Nullable | Deskripsi | Contoh Nilai |
  |---|---|---|---|---|
  | `device_id` | `string` | Tidak | ID unik perangkat keras pengirim data. | `"ESP32-01"` |
  | `temperature_c` | `number` | Tidak | Suhu terukur oleh termokopel K-Type (°C). | `348.50` |
  | `pressure_bar` | `number` | Ya | Tekanan reaktor dalam satuan bar. | `1.02` |
  | `status` | `string` | Tidak | Status operasional mikrokontroler. | `"running"` |
  | `timestamp` | `number` | Ya | Epoch milidetik waktu server Firebase (`.sv`). | `1729689000123` |

#### 2. Node `/batches` (Siklus Hidup Sesi Pembakaran Aktif/Jeda)
- **Deskripsi:** Mengontrol status dan akumulasi waktu pembakaran yang sedang berjalan atau dijeda.
- **Format Key:** Readable Session ID (contoh: `SESI-20261023-1430-001-admin`).
- **Kamus Properti:**
  | Properti | Tipe Data | Nullable | Deskripsi | Contoh Nilai |
  |---|---|---|---|---|
  | `sessionId` | `string` | Tidak | ID sesi terstruktur human-readable. | `"SESI-20261023-1430-001-admin"` |
  | `startTs` | `number` | Tidak | Waktu mulai/resume terakhir (ms). | `1729689000000` |
  | `originalStartTs`| `number`| Tidak | Waktu asli pertama kali sesi dimulai (tidak pernah berubah). | `1729685400000` |
  | `endTs` | `number` | Ya | Waktu sesi dihentikan (ms). | `1729692600000` |
  | `wasteKg` | `number` | Tidak | Bobot sampah plastik yang diproses (kg). | `15.0` |
  | `plasticType` | `string` | Tidak | Kode jenis resin plastik (`"1"`, `"2"`, `"4"`, `"5"`, `"6"`, `"mix"`). | `"2"` (HDPE) |
  | `status` | `string` | Tidak | Status proses (`"running"`, `"paused"`, `"completed"`, `"aborted"`). | `"running"` |
  | `accumulatedMs` | `number` | Tidak | Total waktu bersih mesin bekerja aktif di luar jeda (ms). | `5420000` |
  | `pausedAt` | `number` | Ya | Timestamp saat proses dijeda (ms). Bernilai `null` jika berjalan. | `1729689500000` |
  | `fuelLiters` | `number` | Ya | Estimasi volume bahan bakar cair yang dihasilkan (Liter). | `11.04` |
  | `startedBy` | `string` | Tidak | Username atau UID pengguna yang menginisiasi batch. | `"admin"` |

#### 3. Node `/log_activity` (Arsip Rekapitulasi Riwayat Sesi Selesai)
- **Deskripsi:** Menyimpan rekaman riwayat pembakaran yang telah selesai untuk tabel log, audit, dan ekspor.
- **Format Key:** Sama persis dengan `sessionId` dari node `/batches`.
- **Kamus Properti:**
  | Properti | Tipe Data | Nullable | Deskripsi | Contoh Nilai |
  |---|---|---|---|---|
  | `tanggal` | `string` | Tidak | Waktu selesai dalam format WIB: `"YYYY-MM-DD HH:mm:ss"`. | `"2026-10-23 16:30:00"` |
  | `startTs` | `number` | Ya | Epoch milidetik awal sesi pembakaran (UTC ms). | `1729685400000` |
  | `endTs` | `number` | Ya | Epoch milidetik akhir sesi pembakaran (UTC ms). | `1729692600000` |
  | `berat_kg` | `number` | Tidak | Bobot total sampah plastik (kg). | `15.0` |
  | `jenis_plastik` | `string` | Tidak | Label resin plastik: `"PET"`, `"HDPE"`, `"LDPE"`, `"PP"`, `"PS"`, `"MIX"`. | `"HDPE"` |
  | `bbm_liter` | `number` | Tidak | Total volume bahan bakar sintetis yang dihasilkan (Liter). | `11.04` |
  | `durasi` | `string` | Tidak | Durasi bersih operasional dalam format `"HH:MM:SS"`. | `"01:30:20"` |
  | `suhu_avg` | `number` | Tidak | Rata-rata suhu reaktor selama pembakaran (°C). | `385.4` |
  | `suhu_max` | `number` | Tidak | Suhu tertinggi yang tercatat selama pembakaran (°C). | `442.0` |
  | `synced_from_app`|`boolean`| Ya | Penanda jika log disinkronkan otomatis dari batch yang belum terarsip. | `true` |

#### 4. Node `/config` (Konfigurasi Ambang Batas Operasional)
- **Deskripsi:** Parameter konfigurasi keselamatan yang dapat diubah administrator dari menu `/pengaturan`.
- **Kamus Properti:**
  | Properti | Tipe Data | Nullable | Deskripsi & Nilai Bawaan | Contoh Nilai |
  |---|---|---|---|---|
  | `overheat_limit` | `number` | Tidak | Ambang batas suhu kritis (°C). Bawaan: `450.0` (lapangan) / `50.0` (uji). | `450.0` |
  | `warning_percent`| `number` | Tidak | Persentase dari limit overheat untuk memicu status peringatan (%). | `90` |
  | `push_enabled` | `boolean` | Ya | Izin pengiriman notifikasi push ke peramban. Bawaan: `true`. | `true` |

#### 5. Node `/control` (Kontrol Aktuator Fisik)
- **Deskripsi:** Status saklar aktuator fisik yang dibaca oleh mikrokontroler.
- **Kamus Properti:**
  | Properti | Tipe Data | Nullable | Deskripsi | Contoh Nilai |
  |---|---|---|---|---|
  | `buzzer` | `boolean` | Tidak | Saklar izin bunyi buzzer fisik. `true` = aktif; `false` = mode hening/mute. | `true` |

#### 6. Node `/notifications` (Pusat Notifikasi & Log Kejadian Sistem)
- **Deskripsi:** Daftar pesan notifikasi sistem yang muncul di panel bel notifikasi dan halaman `/notifikasi`.
- **Format Key:** Firebase Auto Push-ID.
- **Kamus Properti:**
  | Properti | Tipe Data | Nullable | Deskripsi | Contoh Nilai |
  |---|---|---|---|---|
  | `title` | `string` | Tidak | Judul notifikasi. | `"Suhu Kritis (Overheat)"` |
  | `message` | `string` | Tidak | Isi pesan rinci beserta parameter nilai. | `"Suhu reaktor mencapai 452.1°C!"` |
  | `type` | `string` | Tidak | Kategori notifikasi: `"info"`, `"warning"`, `"critical"`, `"success"`. | `"critical"` |
  | `targetId` | `string` | Ya | Sasaran notifikasi: `"all"` (semua), atau UID pengguna tertentu. | `"all"` |
  | `timestamp` | `number` | Tidak | Epoch milidetik saat notifikasi diterbitkan. | `1729689100000` |

#### 7. Node `/pirotech/usernames` (Direktori Resolusi Username ke Email)
- **Deskripsi:** Indeks pemetaan username huruf kecil ke email terdaftar untuk mendukung fitur login fleksibel.
- **Format Key:** `{username}` (semua huruf kecil tanpa spasi).
- **Format Value:** `string` (alamat email pengguna, contoh: `"admin@pirotech.id"`).

---

### 7.4. Aturan Keamanan Basis Data (Firebase Security Rules Specification)

Berkas `firebase.rules.json` mengatur otorisasi akses granular pada setiap simpul basis data:

```json
{
  "rules": {
    "pirotech": {
      "latest": {
        ".read": true,
        ".write": "auth != null && auth.token.iot === true"
      },
      "readings": {
        ".read": true,
        ".write": "auth != null && auth.token.iot === true"
      },
      "batches": {
        ".read": true,
        ".write": "auth != null && (auth.token.role === 'admin' || auth.token.iot === true)"
      },
      "events": {
        ".read": "auth != null",
        ".write": "auth != null"
      },
      "commands": {
        ".read": true,
        ".write": "auth != null && (auth.token.role === 'admin' || auth.token.role === 'operator')"
      },
      "config": {
        ".read": true,
        ".write": "auth != null && auth.token.role === 'admin'"
      },
      "controls": {
        ".read": true,
        ".write": "auth != null && auth.token.role === 'admin'"
      },
      "thresholds": {
        ".read": true,
        ".write": "auth != null && auth.token.role === 'admin'"
      },
      "maintenance": {
        ".read": "auth != null",
        ".write": "auth != null && auth.token.role === 'admin'"
      },
      "controlLog": {
        ".read": "auth != null && auth.token.role === 'admin'",
        ".write": "auth != null && auth.token.role === 'admin'"
      },
      "notifications": {
        ".read": "auth != null",
        ".write": "auth != null"
      },
      "telemetry": {
        ".read": "auth != null",
        ".write": "auth != null && auth.token.iot === true"
      },
      "sessions": {
        ".read": "auth != null",
        ".write": "auth != null && (auth.token.role === 'admin' || auth.token.role === 'operator')"
      }
    },
    "contact": {
      "messages": {
        ".read": "auth != null && auth.token.role === 'admin'",
        ".write": true
      }
    },
    "monitoring": {
      ".read": "auth != null",
      ".write": true
    },
    "control": {
      ".read": true,
      ".write": "auth != null"
    },
    "users": {
      ".read": "auth != null",
      "$uid": {
        ".write": "auth != null && (auth.uid === $uid || auth.token.role === 'admin')"
      }
    },
    "sensor_data": {
      ".read": "auth != null",
      ".write": true
    },
    "log_activity": {
      ".read": "auth != null",
      ".write": "auth != null && (auth.token.role === 'admin' || auth.token.role === 'operator')"
    },
    "notifications": {
      ".read": "auth != null",
      ".write": "auth != null"
    }
  }
}
```

#### Matriks Hak Akses Peran (Access Control Matrix):
| Node Database | Publik / Pengunjung | ESP32 IoT Hardware | Operator Lapangan | Administrator Sistem |
|---|---|---|---|---|
| `/sensor_data` | - | Write (REST POST) | Read (Real-Time) | Read (Real-Time) |
| `/batches` | - | - | Read & Write (Lifecycle) | Read & Write (Lifecycle) |
| `/log_activity` | - | - | Read & Write | Read, Write, & Batch Delete |
| `/config` | - | Read (Polling) | Read | Read & Write (Ubah Batas) |
| `/control/buzzer` | - | Read (Polling) | Read & Write (Toggle) | Read & Write (Toggle) |
| `/notifications` | - | - | Read & Write | Read, Write, & Hapus Log |
| `/pirotech/usernames` | Read (Lookup) | - | - | Read & Write (Sinkron Akun)|
| `/contact/messages` | Write (Kirim Pesan) | - | - | Read (Lihat Pesan Masuk) |

---

### 7.5. Atribut Otorisasi & Klaim Pengguna (Custom Claims Specification)

Setiap pengguna yang diautentikasi oleh Firebase Auth diberikan token JWT dengan atribut tambahan (*Custom User Claims*):

| Kunci Klaim | Tipe Data | Nilai yang Sah | Fungsi Otorisasi |
|---|---|---|---|
| `role` | `string` | `'admin'`, `'operator'` | Mengatur hak akses menu navigasi dan operasi destruktif. Admin memiliki wewenang penuh (CRUD akun, hapus log masal, ubah batas suhu). Operator dibatasi pada pemantauan dan pengendalian batch operasional. |
| `username` | `string` | String alfanumerik huruf kecil | Mengikat akun dengan pengenal unik tanpa spasi untuk lookup login dan penandaan sesi pembakaran (`startedBy`). |

---

## 8. DOKUMENTASI LENGKAP ANTARMUKA PEMROGRAMAN APLIKASI (API SPECIFICATION)

### 8.1. Next.js Internal Route Handlers (Server REST Endpoints)

#### 8.1.1. `GET /api/auth/lookup`
- **Tujuan:** Mencari alamat email pengguna berdasarkan *username* untuk mendukung proses login dua arah.
- **Autentikasi:** Terbuka untuk umum (dipanggil oleh form login sebelum autentikasi).
- **Query Parameter:**
  | Parameter | Tipe | Wajib | Deskripsi |
  |---|---|---|---|
  | `username` | `string` | Ya | Username pengguna yang ingin dicari (case-insensitive). |
- **Contoh Request:**
  ```http
  GET /api/auth/lookup?username=admin HTTP/1.1
  Host: monitoring.pirotech.id
  ```
- **Response Sukses (HTTP 200 OK):**
  ```json
  {
    "email": "admin@pirotech.id"
  }
  ```
- **Response Galat (HTTP 400 Bad Request):**
  ```json
  {
    "error": "Username wajib diisi"
  }
  ```
- **Response Galat (HTTP 404 Not Found):**
  ```json
  {
    "error": "Username tidak ditemukan"
  }
  ```

---

#### 8.1.2. `GET /api/sessions/[logId]/data`
- **Tujuan:** Mengambil rekaman data mentah dan data ter-downsampling per menit untuk sesi tertentu beserta deteksi gap waktu (*disconnection anomaly*).
- **Autentikasi:** Diperlukan Bearer Token JWT pada Header `Authorization`.
- **Path Parameter:**
  | Parameter | Tipe | Wajib | Deskripsi |
  |---|---|---|---|
  | `logId` | `string` | Ya | ID sesi pembakaran (contoh: `SESI-20261023-1430-001-admin`). |
- **Header:**
  ```http
  Authorization: Bearer <FIREBASE_ID_TOKEN>
  ```
- **Contoh Request:**
  ```http
  GET /api/sessions/SESI-20261023-1430-001-admin/data HTTP/1.1
  Host: monitoring.pirotech.id
  Authorization: Bearer eyJhbGciOiJSUzI1NiIs...
  ```
- **Logika Eksekusi Server:**
  1. Mengambil dokumen `/log_activity/{logId}` dari Firebase RTDB.
  2. Menghitung `startKey` dan `endKey` dari `startTs` dan `endTs` menggunakan algoritma Base64 Push-Key Prefix.
  3. Menjalankan query range `/sensor_data.json?orderBy="$key"&startAt={startKey}&endAt={endKey}`.
  4. Memindai data mentah untuk mendeteksi gap waktu $\Delta t > 30.000\text{ ms}$. Jika ditemukan gap, menyisipkan baris penanda:
     ```json
     {
       "key": "ANOMALY-1729689100000",
       "timestampMs": 1729689100000,
       "timeLabel": "14:31:40",
       "time_readable_wib": "2026-10-23 14:31:40",
       "temperature_c": null,
       "status": "NO_DATA",
       "device_id": "ANOMALY",
       "is_anomaly": true
     }
     ```
  5. Melakukan agregasi downsampling ke bucket per-menit relatif ($m_{rel} = \lfloor (t - startMs) / 60000 \rfloor$).
- **Response Sukses (HTTP 200 OK):**
  ```json
  {
    "session": {
      "tanggal": "2026-10-23 16:30:00",
      "berat_kg": 15.0,
      "jenis_plastik": "HDPE",
      "bbm_liter": 11.04,
      "durasi": "01:30:20",
      "suhu_avg": 385.4,
      "suhu_max": 442.0
    },
    "downsampled": [
      {
        "minuteLabel": "14:30",
        "relativeMinute": 0,
        "avgTemp": 32.5,
        "minTemp": 30.0,
        "maxTemp": 35.0,
        "count": 15
      },
      {
        "minuteLabel": "14:31",
        "relativeMinute": 1,
        "avgTemp": 48.2,
        "minTemp": 36.0,
        "maxTemp": 62.1,
        "count": 15
      }
    ],
    "raw": [
      {
        "key": "-ODx123abc456",
        "timestampMs": 1729685400000,
        "timeLabel": "14:30:00",
        "time_readable_wib": "2026-10-23 14:30:00",
        "temperature_c": 32.5,
        "status": "running",
        "device_id": "ESP32-01"
      }
    ],
    "totalReadings": 2700,
    "totalAnomalies": 0
  }
  ```

---

#### 8.1.3. `GET /api/users`
- **Tujuan:** Mengambil daftar seluruh pengguna terdaftar di Firebase Auth (khusus Administrator).
- **Autentikasi:** Hak akses Administrator (Firebase Admin SDK).
- **Response Sukses (HTTP 200 OK):**
  ```json
  [
    {
      "uid": "usr_98a7sd8f6asdf",
      "email": "admin@pirotech.id",
      "displayName": "Kepala Lab Mulyaharja",
      "role": "admin",
      "username": "admin",
      "creationTime": "2026-09-01T08:00:00.000Z",
      "lastSignInTime": "2026-10-23T14:00:00.000Z"
    },
    {
      "uid": "usr_12b3cd4e5f6g",
      "email": "operator1@pirotech.id",
      "displayName": "Operator Shift Pagi",
      "role": "operator",
      "username": "operator_pagi",
      "creationTime": "2026-09-10T09:30:00.000Z",
      "lastSignInTime": "2026-10-23T13:45:00.000Z"
    }
  ]
  ```

---

#### 8.1.4. `POST /api/users`
- **Tujuan:** Mendaftarkan akun operator atau admin baru, menetapkan custom claims, dan mencatat pemetaan username unik.
- **Autentikasi:** Hak akses Administrator.
- **Request Body (JSON):**
  ```json
  {
    "email": "teknisi_baru@pirotech.id",
    "password": "PasswordKuat123!",
    "role": "operator",
    "username": "teknisi_bogor"
  }
  ```
- **Validasi Server:**
  - `email` dan `password` wajib diisi.
  - `username` tidak boleh mengandung karakter spasi.
  - `username` dicek ke `/pirotech/usernames/{username}`. Jika sudah ada, mengembalikan galat HTTP 400.
- **Response Sukses (HTTP 201 Created):**
  ```json
  {
    "message": "Akun berhasil dibuat!",
    "uid": "usr_789xyz123"
  }
  ```
- **Response Galat (HTTP 400 Bad Request):**
  ```json
  {
    "error": "Username sudah digunakan oleh akun lain"
  }
  ```

---

#### 8.1.5. `PATCH /api/users/[uid]`
- **Tujuan:** Memperbarui peran (`role`) atau nama pengguna (`username`) pada akun yang telah ada.
- **Path Parameter:** `uid` (Firebase User ID).
- **Request Body (JSON):**
  ```json
  {
    "role": "admin",
    "username": "teknisi_senior"
  }
  ```
- **Logika Server:**
  - Mengambil data pengguna saat ini.
  - Jika `username` berubah, menghapus mapping lama dari `/pirotech/usernames/{oldUsername}` dan menyimpan mapping baru ke `/pirotech/usernames/{newUsername}`.
  - Menetapkan kembali Custom Claims pengguna menggunakan `auth.setCustomUserClaims()`.
- **Response Sukses (HTTP 200 OK):**
  ```json
  {
    "message": "Profil berhasil diperbarui",
    "claims": {
      "role": "admin",
      "username": "teknisi_senior"
    }
  }
  ```

---

#### 8.1.6. `DELETE /api/users/[uid]`
- **Tujuan:** Menghapus akun pengguna dari Firebase Authentication secara permanen serta membersihkan pemetaan username dari Realtime Database.
- **Path Parameter:** `uid` (Firebase User ID).
- **Response Sukses (HTTP 200 OK):**
  ```json
  {
    "message": "Pengguna berhasil dihapus"
  }
  ```

---

#### 8.1.7. `GET /api/debug/env`
- **Tujuan:** Diagnosis status konfigurasi variabel lingkungan dan koneksi Firebase Admin SDK saat deployment (khusus debugging).
- **Response Sukses (HTTP 200 OK):**
  ```json
  {
    "envCheck": {
      "NEXT_PUBLIC_FIREBASE_PROJECT_ID": "✅ SET",
      "NEXT_PUBLIC_FIREBASE_DATABASE_URL": "✅ SET",
      "FIREBASE_CLIENT_EMAIL": "✅ SET",
      "FIREBASE_PRIVATE_KEY": "✅ SET (1700 chars, starts with: -----BEGIN PRIVATE KEY-----...)"
    },
    "adminTest": "✅ SUCCESS - found 2 user(s)",
    "nodeEnv": "production"
  }
  ```

---

### 8.2. Firebase Realtime Database REST Endpoints (IoT & Direct Access)

Mikrokontroler ESP32 berkomunikasi langsung dengan Firebase RTDB melalui REST API:

#### 8.2.1. `POST https://{DB_HOST}/sensor_data.json`
- **Tujuan:** Mengirimkan titik data telemetri baru dari mikrokontroler.
- **Header:** `Content-Type: application/json`
- **Request Payload:**
  ```json
  {
    "device_id": "ESP32-01",
    "temperature_c": 348.50,
    "status": "running",
    "timestamp": { ".sv": "timestamp" }
  }
  ```
- **Response Sukses (HTTP 200 OK):**
  ```json
  {
    "name": "-ODx8Z9A1b2c3d4e5f6g"
  }
  ```
  *(Nilai `name` adalah Firebase push-key 20 karakter yang baru saja dibuat).*

#### 8.2.2. `GET https://{DB_HOST}/pirotech/config.json`
- **Tujuan:** Core 0 ESP32 mengambil nilai konfigurasi batas suhu kritis terbaru.
- **Response Sukses (HTTP 200 OK):**
  ```json
  {
    "overheat_limit": 450.0,
    "warning_percent": 90,
    "push_enabled": true
  }
  ```

#### 8.2.3. `GET https://{DB_HOST}/control/buzzer.json`
- **Tujuan:** Core 0 ESP32 membaca status tombol mode hening (Silent Mode).
- **Response Sukses (HTTP 200 OK):**
  `true` atau `false` (sebagai string JSON murni).
- **Prinsip Keamanan Fail-Open:** Firmware ESP32 hanya mematikan buzzer jika menerima string `"false"`. Jika respon bernilai `null`, kosong, atau terjadi galat koneksi HTTP, status alarm **tetap aktif (enabled)** demi keselamatan fisik mesin.

#### 8.2.4. `GET https://{DB_HOST}/log_activity/{logId}.json?auth={idToken}`
- **Tujuan:** Mengambil ringkasan metadata sesi pembakaran yang telah selesai.

#### 8.2.5. `GET https://{DB_HOST}/sensor_data.json?orderBy="$key"&startAt="{startKey}"&endAt="{endKey}"&auth={idToken}`
- **Tujuan:** Menarik seluruh sampel telemetri sensor dalam rentang waktu sesi tertentu dengan efisiensi $O(\log N)$ memanfaatkan indeks kunci leksikografis.

---

### 8.3. Firebase Cloud Functions (Background Triggers)

#### 8.3.1. `notifyBatchStart` (`functions/index.js`)
- **Event Trigger:** `onValueCreated("/pirotech/latest/startTs")`
- **Fungsi:** Mendeteksi inisiasi pembakaran baru di lapangan, mengambil token FCM dari seluruh administrator di node `/pirotech/notifications/admins`, dan mengirimkan push notification:
  - **Judul:** *"Proses Pirolisis Dimulai"*
  - **Pesan:** *"Batch baru telah dimulai. Pantau suhu dan status proses di dashboard."*

---

## 9. FORMULASI MATEMATIS & ALGORITMA KHUSUS SISTEM

### 9.1. Formulasi Estimasi Hasil Pirolisis & Konversi BBM
Perhitungan estimasi pada berkas `src/lib/calculations.ts` didasarkan pada data empiris penelitian pirolisis termal sampah plastik Sekolah Vokasi IPB:

#### 1. Karakteristik Yield per Jenis Resin Plastik:
| Kode | Nama Plastik | Sampah Representatif | Rentang Yield | Rata-rata Yield ($Y_{avg}$) |
|---|---|---|---|---|
| **1** | PET | Botol Air Mineral | 30% – 40% | **35.0%** ($0.35$) |
| **2** | HDPE | Botol Sampo, Tutup Galon | 55% – 65% | **60.0%** ($0.60$) |
| **4** | LDPE | Kantong Kresek, Wrapping Film | 50% – 60% | **55.0%** ($0.55$) |
| **5** | PP | Tutup Botol, Wadah Makanan | 50% – 60% | **55.0%** ($0.55$) |
| **6** | PS | Styrofoam, Cup Makanan | 60% – 70% | **65.0%** ($0.65$) |
| **mix** | Campuran | Sampah Plastik Domestik Campur | 40% – 55% | **47.5%** ($0.475$) |

#### 2. Konstanta Fisika dan Ekonomi:
- Densitas Bahan Bakar Pirolisis Minimum ($\rho_{min}$): $0.78\text{ kg/liter}$
- Densitas Bahan Bakar Pirolisis Maksimum ($\rho_{max}$): $0.85\text{ kg/liter}$
- Densitas Rata-rata Bahan Bakar Cair ($\rho_{avg}$):
  $$\rho_{avg} = \frac{0.78 + 0.85}{2} = 0.815\text{ kg/liter}$$
- Nilai Ekonomis BBM Pirolisis ($P_{BBM}$): $\text{Rp } 6.800\text{ / liter}$
- Faktor Reduksi Emisi Pembakaran Bebas ($EF_{CO2}$): $2.9\text{ kg CO}_2\text{ per kg plastik}$
- Fraksi Residu Padat Char ($F_{residu}$): $10\%\text{ dari berat awal } (0.10)$

#### 3. Rumus Matematis Sistem:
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

### 9.2. Algoritma Transformasi Push-Key ke Bounding Rentang Waktu
Untuk melakukan query data telemetri historis dengan cepat tanpa perlu membuat indeks sekunder di Firebase RTDB, sistem menggunakan algoritma deterministik pada berkas `src/lib/pushIdTimeRange.ts`:

1. **Struktur Push-Key Firebase:**
   Push-key terdiri atas 20 karakter alfanumerik. 8 karakter pertama mengkodekan milidetik timestamp sejak Unix Epoch menggunakan 64 karakter kamus:
   $$\text{PUSH\_CHARS} = \text{"-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ\_abcdefghijklmnopqrstuvwxyz"}$$
2. **Encoding Timestamp ke 8-Karakter Prefix:**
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
   - **`startKey`:** 8 karakter prefix waktu + 12 karakter `'0'` (karakter berbobot terendah setelah minus):
     $$\text{startKey} = \text{prefix}(startMs) + \text{"000000000000"}$$
   - **`endKey`:** 8 karakter prefix waktu + 12 karakter `'z'` (karakter berbobot tertinggi dalam alfabet push-key):
     $$\text{endKey} = \text{prefix}(endMs) + \text{"zzzzzzzzzzzz"}$$
4. **Eksekusi Query RTDB:**
   Query dieksekusi dengan efisiensi $O(\log N)$ memanfaatkan indeks internal kunci (`$key`):
   ```
   /sensor_data.json?orderBy="$key"&startAt="{startKey}"&endAt="{endKey}"
   ```

---

### 9.3. Algoritma Deteksi Gap Waktu & Anomali Sensor Data
Saat mengekstrak rekaman data sesi pada endpoint `/api/sessions/[logId]/data`, sistem memindai interval pengiriman data untuk mendeteksi kondisi perangkat mati atau terputus:

```typescript
const GAP_THRESHOLD_MS = 30_000; // Ambang batas jeda 30 detik (interval normal ESP32 adalah ~2 detik)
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
      temperature_c: null,       // Suhu null agar grafik Recharts terputus visual
      status: "NO_DATA",         // Status ketiadaan transmisi
      device_id: "ANOMALY",
      is_anomaly: true,
    });
  }
}
```

---

### 9.4. Algoritma Downsampling Agregasi Data per Menit
Untuk menjaga performa rendering grafik pada browser saat sesi pembakaran berlangsung lama (misalnya 4 jam = ~7.200 titik data mentah), server Next.js menerapkan *downsampling bucketing* per menit relatif:

1. **Pembagian Bucket Waktu:**
   Untuk setiap titik pembacaan ke-$i$, hitung menit relatif terhadap awal sesi ($t_{start}$):
   $$m_{rel} = \left\lfloor \frac{t_i - t_{start}}{60.000} \right\rfloor$$
2. **Kalkulasi Agregasi:**
   Kumpulkan seluruh nilai suhu dalam menit yang sama $M(m_{rel}) = [T_1, T_2, \dots, T_k]$:
   - **Suhu Rata-rata:** $T_{avg} = \frac{1}{k} \sum_{j=1}^{k} T_j$
   - **Suhu Minimum:** $T_{min} = \min(T_1, T_2, \dots, T_k)$
   - **Suhu Maksimum:** $T_{max} = \max(T_1, T_2, \dots, T_k)$
   - **Jumlah Sampel ($k$):** Merefleksikan kestabilan frekuensi transmisi mikrokontroler.

---

### 9.5. Algoritma Human-Readable Session ID Generator
Diterapkan pada `src/lib/firebaseUtils.ts` untuk menghasilkan pengenal sesi yang informatif dan mudah dicari saat audit fisik:

```typescript
async function generateSessionId(username: string): Promise<string> {
  const now = new Date();
  const wib = new Date(now.getTime() + 7 * 60 * 60 * 1000); // Zona Waktu WIB (UTC+7)
  const YYYY = wib.getUTCFullYear();
  const MM   = String(wib.getUTCMonth() + 1).padStart(2, '0');
  const DD   = String(wib.getUTCDate()).padStart(2, '0');
  const HH   = String(wib.getUTCHours()).padStart(2, '0');
  const mm   = String(wib.getUTCMinutes()).padStart(2, '0');
  const dateStr = `${YYYY}${MM}${DD}`;

  // Hitung jumlah sesi yang telah tercatat pada tanggal yang sama
  let seq = 1;
  try {
    const snap = await get(ref(db, 'batches'));
    if (snap.exists()) {
      const all = snap.val() as Record<string, any>;
      const todayCount = Object.values(all).filter((b: any) => {
        if (!b.startTs) return false;
        const bWib = new Date(b.startTs + 7 * 60 * 60 * 1000);
        const bDate = `${bWib.getUTCFullYear()}${String(bWib.getUTCMonth() + 1).padStart(2, '0')}${String(bWib.getUTCDate()).padStart(2, '0')}`;
        return bDate === dateStr;
      }).length;
      seq = todayCount + 1;
    }
  } catch (_) {}

  const safeUser = (username || 'user').replace(/[^a-zA-Z0-9]/g, '').slice(0, 12).toLowerCase() || 'user';
  const seqStr = String(seq).padStart(3, '0');

  return `SESI-${dateStr}-${HH}${mm}-${seqStr}-${safeUser}`;
}
```

---

## 10. KONFIGURASI LINGKUNGAN, VARIABEL SISTEM, & PANDUAN DEPLOYMENT

### 10.1. Daftar Variabel Lingkungan (`.env.local`)
```env
# Mode Pengujian (Opsional)
NEXT_PUBLIC_USE_MOCK_AUTH=false

# Kredensial Firebase Client SDK
NEXT_PUBLIC_FIREBASE_API_KEY="AIzaSyBomWLQLJ_ZUX_ut2q5zPbHMHoG9IeZLxA"
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="prikitiw-18dde.firebaseapp.com"
NEXT_PUBLIC_FIREBASE_DATABASE_URL="https://prikitiw-18dde-default-rtdb.asia-southeast1.firebasedatabase.app"
NEXT_PUBLIC_FIREBASE_PROJECT_ID="prikitiw-18dde"
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET="prikitiw-18dde.firebasestorage.app"
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID="1099365248426"
NEXT_PUBLIC_FIREBASE_APP_ID="1:1099365248426:web:573bcbaf795ef7ccb2cfd3"
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID="G-C58E1BF3KF"

# Kredensial Firebase Admin SDK (Privileged Server-Side Service Account)
FIREBASE_CLIENT_EMAIL="firebase-adminsdk-fbsvc@prikitiw-18dde.iam.gserviceaccount.com"
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"

# Konfigurasi Domain Multi-Site (Produksi)
NEXT_PUBLIC_LANDING_URL="https://pirotech.id"
NEXT_PUBLIC_MONITORING_URL="https://monitoring.pirotech.id"
```

### 10.2. Petunjuk Menjalankan Sistem Secara Lokal:
1. **Instalasi Dependensi:**
   ```bash
   npm install
   ```
2. **Menjalankan Server Pengembangan (Next.js Turbopack):**
   ```bash
   npm run dev
   ```
   Aplikasi dapat diakses pada `http://localhost:3000`. Pada lingkungan lokal, middleware mengizinkan seluruh rute tanpa pembatasan domain.
3. **Mendaftarkan Akun Administrator Pertama Kali:**
   ```bash
   node tools/set-admin.js <email-pengguna>
   ```
4. **Verifikasi Build Produksi:**
   ```bash
   npm run build
   ```

---

*Dokumen ini merupakan spesifikasi arsitektur resmi dan lengkap dari Sistem PiRoTech Sekolah Vokasi IPB University.*
