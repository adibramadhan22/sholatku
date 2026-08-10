# 🕌 SholatKu

Aplikasi web jadwal sholat harian modern — dashboard real-time, arah kiblat, kalender Islam, doa harian, Al-Qur'an digital, dzikir, artikel Islami, dan panel admin lengkap.

## Tech Stack

| Layer      | Teknologi |
|------------|-----------|
| Frontend   | React 18, React Router 6, Tailwind CSS, Vite |
| Backend    | Node.js, Express |
| Database   | PostgreSQL 13+ (via [`pg`](https://node-postgres.com/)) |
| Auth       | JWT (access + refresh token), bcrypt, Google Sign-In |
| API Eksternal | [Aladhan API](https://aladhan.com/prayer-times-api) (jadwal sholat, kiblat, Hijriah), [equran.id](https://equran.id) (Al-Qur'an & audio murottal), [wilayah Indonesia](https://www.emsifa.com/api-wilayah-indonesia/) (provinsi/kota/kecamatan) |

## Struktur Proyek

```
Project 3/
├─ database/
│  └─ schema.sql            # Skema database PostgreSQL lengkap + relasi + seed admin
├─ server/                  # Backend Express (ESM)
│  └─ src/
│     ├─ config/db.js       # Koneksi pool PostgreSQL (pg)
│     ├─ middleware/        # auth, rateLimiter, sanitize, validate, errorHandler
│     ├─ models/            # Data access layer (SQL murni via pg)
│     ├─ controllers/       # Logika bisnis per resource
│     ├─ routes/            # Definisi REST endpoint
│     ├─ seed/               # migrate.js & seed.js
│     ├─ app.js              # Express app + middleware chain
│     └─ server.js           # Entry point
└─ client/                  # Frontend React + Vite
   └─ src/
      ├─ api/                # axios instance + endpoint wrappers + API eksternal
      ├─ context/            # Auth, Theme, Settings, Toast
      ├─ hooks/              # usePrayerTimes, useGeolocation, useDeviceOrientation, dll
      ├─ components/         # Komponen UI reusable
      ├─ layouts/            # MainLayout, AuthLayout, AdminLayout
      └─ pages/              # Halaman publik + admin/
```

## Fitur

- **Dashboard**: tanggal Hijriah & Masehi, deteksi lokasi GPS otomatis (fallback pilih provinsi/kota/kecamatan manual), jam real-time, countdown ke waktu sholat berikutnya.
- **Jadwal Sholat**: Subuh–Isya dengan highlight waktu berjalan, navigasi tanggal, tabel jadwal bulanan.
- **Notifikasi Adzan**: aktif/nonaktif, pilih suara, pengingat N menit sebelum waktu sholat, bunyi saat waktu tiba (browser Notification API + Web Audio).
- **Arah Kiblat**: kompas animasi berbasis sensor perangkat + derajat kiblat presisi dari Aladhan API.
- **Kalender Islam**: grid bulanan dengan tanggal Hijriah, hari besar, puasa sunnah/wajib, hari tasyrik.
- **Doa Harian & Dzikir**: Arab, Latin, terjemahan Indonesia; dzikir pagi/petang/setelah sholat + tasbih digital.
- **Al-Qur'an**: 114 surat, audio murottal per ayat, pencarian, bookmark ayat (perlu login).
- **Artikel Islami**: daftar & detail artikel dengan pencarian dan kategori.
- **Profil & Pengaturan**: edit profil, ubah kata sandi, tema terang/gelap, bahasa, format waktu, metode perhitungan, mazhab Ashar, lokasi default, volume adzan.
- **Autentikasi**: JWT (access token di memori + refresh token httpOnly cookie), login email/password, Google Sign-In.
- **Panel Admin**: kelola artikel, doa, dzikir, pengumuman, kirim notifikasi broadcast, kelola pengguna (role, status aktif, hapus), statistik dashboard.

## Keamanan

- JWT access token (15 menit) + refresh token (7 hari, httpOnly cookie, disimpan hash di DB agar dapat dicabut).
- Password di-hash dengan **bcrypt** (12 salt rounds).
- **express-validator** untuk validasi form di setiap endpoint yang menerima input.
- **sanitize-html** untuk membersihkan seluruh input teks dari HTML/script (mitigasi XSS), dengan whitelist tag terbatas khusus konten artikel.
- **express-rate-limit**: limiter umum (200 req/15 menit) + limiter ketat untuk login/register (10 req/15 menit) guna mencegah brute force.
- **Helmet** untuk HTTP security headers, **CORS** dibatasi ke origin frontend dengan kredensial.
- Middleware `requireAuth` / `requireAdmin` melindungi endpoint privat & admin.

## Persiapan & Instalasi

### 1. Prasyarat
- Node.js ≥ 18
- PostgreSQL ≥ 13

### 2. Clone & Install
```bash
npm install          # menginstal root + workspaces (server & client)
```

### 3. Konfigurasi Environment
```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```
Sesuaikan `server/.env` (kredensial PostgreSQL, JWT secret, Google Client ID) dan `client/.env` (`VITE_GOOGLE_CLIENT_ID` bila ingin mengaktifkan Google Login).

### 4. Migrasi & Seed Database
```bash
npm run db:migrate    # membuat database "sholatku" (jika belum ada) beserta seluruh tabel
npm run db:seed       # mengisi doa harian, dzikir, dan kalender hari besar Islam
```
`db:migrate` terhubung dulu ke database maintenance (`DB_MAINTENANCE_DB`, default `postgres`) untuk membuat database `sholatku` bila belum ada — PostgreSQL tidak mengizinkan `CREATE DATABASE` digabung dalam skrip multi-statement — lalu menjalankan seluruh `database/schema.sql` pada database tersebut. Bisa juga dijalankan manual:
```bash
createdb sholatku
psql -d sholatku -f database/schema.sql
```

Akun admin default dibuat otomatis oleh `schema.sql`:
- Email: `admin@sholatku.app`
- Password: `Admin123!` (segera ganti setelah login pertama)

### 5. Jalankan Aplikasi (mode development)
```bash
npm run dev            # menjalankan server (port 5000) & client (port 5173) bersamaan
```
Buka `http://localhost:5173`.

### 6. Build Produksi
```bash
npm run build           # build frontend ke client/dist
npm run start            # jalankan backend (mode production)
```
Deploy `client/dist` sebagai static hosting (Nginx/Vercel/Netlify) dan `server/` sebagai Node service (PM2/Docker), atau sajikan `client/dist` langsung dari Express dengan menambahkan `express.static` di `app.js`.

## Ringkasan REST API

Base URL: `/api`

| Resource | Endpoint | Keterangan |
|---|---|---|
| Auth | `POST /auth/register`, `POST /auth/login`, `POST /auth/google`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me` | |
| Users | `PUT /users/profile`, `PUT /users/password` | perlu login |
| Prayers | `GET /prayers/today`, `GET /prayers/by-address`, `GET /prayers/calendar`, `GET /prayers/qibla`, `POST /prayers/log`, `GET /prayers/log` | proxy + cache Aladhan API |
| Duas | `GET /duas`, `GET/POST/PUT/DELETE /duas/admin...` | CRUD admin |
| Dzikir | `GET /dzikir`, `POST/PUT/DELETE /dzikir/:id` | CRUD admin |
| Bookmarks | `GET/POST/DELETE /bookmarks` | perlu login |
| Articles | `GET /articles`, `GET /articles/:slug`, `POST/PUT/DELETE /articles/:id` | admin untuk tulis |
| Notifications | `GET /notifications`, `PATCH /notifications/:id/read`, `POST /notifications/admin/send` | |
| Settings | `GET/PUT /settings` | perlu login |
| Announcements | `GET /announcements`, admin CRUD di `/admin/announcements` | |
| Islamic Events | `GET /islamic-events`, admin CRUD di `/admin/islamic-events` | |
| Admin | `GET /admin/stats`, `GET /admin/users`, `PATCH /admin/users/:id/role`, `PATCH /admin/users/:id/active`, `DELETE /admin/users/:id` | role `admin` wajib |

Semua respons mengikuti format `{ success, message?, data, ... }`.

## Database

Lihat [`database/schema.sql`](database/schema.sql) untuk skema lengkap. Tabel utama: `users`, `settings`, `prayers`, `prayer_logs`, `duas`, `dzikir`, `bookmarks`, `articles`, `announcements`, `notifications`, `islamic_events`, `refresh_tokens` — seluruhnya berelasi ke `users` via foreign key dengan `ON DELETE CASCADE`/`SET NULL` sesuai konteks.

## Catatan

- Suara adzan pada `Pengaturan` saat ini disimulasikan dengan nada pengingat (Web Audio) karena proyek tidak menyertakan berkas audio berhak cipta. Tambahkan file MP3 Anda sendiri ke `client/public/audio/` dan sambungkan di `useAdzanScheduler.js` untuk suara adzan sesungguhnya.
- Google Login memerlukan `VITE_GOOGLE_CLIENT_ID` (client) dan `GOOGLE_CLIENT_ID` (server) dari [Google Cloud Console](https://console.cloud.google.com/apis/credentials).
