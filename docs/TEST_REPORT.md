# Laporan Hasil Pengujian & Verifikasi Sistem (Pertemuan 11)

Tanggal Audit: 12 Desember 2026  
Proyek: **Sistem Informasi Monitoring & Manajemen AC Kampus UNIMUS**

## 1. Pengujian Statis & Build yang Dijalankan Langsung

| No | Jenis Pengujian | Perintah / Target | Hasil Aktual | Status |
| :--- | :--- | :--- | :--- | :--- |
| 1 | PHP Syntax Lint | `php -l` pada `api/*.php` (PHP 8.1.25) | **33 / 33 file PHP** bebas syntax error (termasuk `config.php`, `db_migrate.php`, `create_laporan_masalah.php`, `assign_teknisi.php`, `submit_hasil_perbaikan.php`, `validate_hasil_perbaikan.php`) | **Lulus** |
| 2 | Web Linter | `npm run lint` (`oxlint`) di `MonitoringACWeb` | **0 error**, 7 warning (*unused variables*) pada 27 file dalam 44 ms | **Lulus** |
| 3 | Web Production Build | `npm run build` (`vite v8.2.2`) di `MonitoringACWeb` | **Berhasil** (`114 modules transformed`, `dist/index.html`, CSS 69.19 kB, JS 424.48 kB dalam 1.10 s) | **Lulus** |
| 4 | Audit Kredensial & IP Hardcoded | Pemindaian sumber kode (`api/`, `database/`, `MonitoringACWeb/`, `MonitoringACApp/`) | Kredensial teks biasa pada `db_migrate.php`, komentar `monitoring_ac.sql`, fallback sandi di `config.php`, dan IP lokal hardcoded di `MonitoringACApp/services/api.js` telah dibersihkan / dipindahkan ke environment variable (`.env.example`) | **Lulus** |

## 2. Pengujian Fungsional & Integrasi (Berbasis Bukti Proyek)

| No | Skenario Uji | Komponen Terlibat | Hasil & Bukti | Tindak Lanjut |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Pelaporan Masalah + Unggah Foto | `LaporkanMasalahScreen.js` -> `api/create_laporan_masalah.php` -> `uploads/laporan/` | **Berhasil pada uji sebelumnya** — mendukung Base64 dan multipart; bukti foto tersimpan di `uploads/laporan/` (4 file uji) & antarmuka mobile terdokumentasi di `docs/screenshots/` | Aktifkan Apache/MySQL XAMPP untuk demo langsung saat presentasi |
| 2 | Alur Validasi Bertingkat (Web <-> Mobile) | `assign_teknisi.php` -> `submit_hasil_perbaikan.php` -> `validate_hasil_perbaikan.php` | **Dalam Proses** — seluruh endpoint API & modal UI tersedia, namun uji regresi lintas-perangkat (termasuk pengembalian `perlu_perbaikan_ulang`) masih dijadwalkan ulang setelah konfigurasi `.env` IP lokal | Jalankan uji *end-to-end* terpadu bersama dosen/mitra |
| 3 | Scan QR Kamera Live Mobile | `MonitoringACApp/components/QRScannerModal.js` | **Belum Selesai** — modal saat ini memakai pencarian/input kode manual dan animasi scan; `expo-camera` belum diintegrasikan | Tambahkan `expo-camera` pada tahap pengembangan berikutnya |
