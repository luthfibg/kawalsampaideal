# Frontend CRM

Antarmuka web Kawal Sampai DEAL menggunakan React 19, Vite, dan Tailwind CSS. Frontend berkomunikasi dengan backend Laravel melalui API.

## Fitur

- Login dan panel CRM untuk tim sales.
- Pengelolaan sales, prospek/pelanggan, produk, KPI, dan pengaturan.
- Pemantauan laporan dan progres tindak lanjut.
- Menu produk dan KPI dibatasi untuk pengguna administrator.
- Konfigurasi proyek Tauri tersedia untuk menjalankan aplikasi desktop.

## Menjalankan lokal

Persyaratan: Node.js dan npm. Jalankan dari direktori `frontend`:

```powershell
npm install
npm run dev
```

Vite berjalan di `http://localhost:5173`. Alamat API diatur melalui `VITE_API_URL` dalam `.env.development`; nilai bawaan lokal adalah `http://localhost:8000/api`. Pastikan backend berjalan dan akun pengguna sudah tersedia untuk login.

## Perintah

```powershell
npm run build
npm run preview
npm run lint
```

Untuk mode desktop Tauri, gunakan `npm run tauri -- dev` (memerlukan toolchain Rust dan dependensi sistem Tauri). Konfigurasi desktop berada di `src-tauri/tauri.conf.json`.
