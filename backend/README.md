# Backend CRM

Backend API untuk aplikasi Kawal Sampai DEAL, dibangun dengan Laravel 12, PHP 8.4, dan Laravel Sanctum. Data lokal secara bawaan menggunakan SQLite.

## Fitur API

- Autentikasi dan token akses.
- Pengelolaan pengguna, pelanggan/prospek, produk, KPI, target harian, dan progres sales.
- Ringkasan pelanggan serta laporan progres dalam format PDF, CSV, atau Word.
- Endpoint API tersedia di bawah prefiks `/api`; sebagian besar endpoint operasional memerlukan autentikasi.

## Menjalankan lokal

Persyaratan: PHP 8.4 dengan ekstensi GD, Composer, dan SQLite.

Dari direktori `backend`, jalankan:

```powershell
composer install
Copy-Item .env.example .env
php -r "file_exists('database/database.sqlite') || touch('database/database.sqlite');"
php artisan key:generate
php artisan migrate
php artisan serve
```

API lokal berjalan di `http://localhost:8000/api`. Jika memakai database selain SQLite, sesuaikan konfigurasi `DB_*` di `.env` sebelum menjalankan migrasi.

## Pengembangan dan pengujian

```powershell
php artisan test
```

Rute API didefinisikan di `routes/api.php`; perubahan struktur database dikelola melalui `database/migrations`.
