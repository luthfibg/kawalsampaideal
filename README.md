# Kawal Sampai DEAL — CRM

Aplikasi CRM untuk membantu tim sales mengelola prospek dan pelanggan, memantau aktivitas serta KPI, dan melihat laporan penjualan.

## Fitur

- Pengelolaan tim sales, prospek, pelanggan, dan produk.
- Pemantauan KPI, target harian, dan progres tindak lanjut.
- Dashboard pipeline sales dan laporan progres yang dapat diekspor.
- Login dengan akses fitur berdasarkan peran pengguna.

## Teknologi

- Frontend: React, Vite, dan Tailwind CSS.
- Backend: Laravel 12, PHP 8.4, dan SQLite (konfigurasi bawaan).

## Menjalankan secara lokal

Pastikan PHP 8.4, Composer, dan Node.js/npm sudah tersedia. Jalankan backend dari terminal pertama:

```powershell
cd backend
composer install
Copy-Item .env.example .env
php -r "file_exists('database/database.sqlite') || touch('database/database.sqlite');"
php artisan key:generate
php artisan migrate
php artisan serve
```

Jalankan frontend dari terminal kedua:

```powershell
cd frontend
npm install
npm run dev
```

Frontend tersedia di `http://localhost:5173` dan secara default menggunakan API backend di `http://localhost:8000/api`. Untuk mengganti alamat API, atur `VITE_API_URL` di `frontend/.env.development`.
