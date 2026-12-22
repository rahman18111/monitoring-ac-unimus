# Laporan Hasil Pengujian & Verifikasi Sistem (Pembaruan Terkini)

Tanggal Audit: 22 Desember 2026  
Proyek: **Sistem Informasi Monitoring & Manajemen AC Kampus UNIMUS**

## 1. Pengujian Statis & Build

| No | Jenis Pengujian | Perintah / Target | Hasil Aktual | Status |
| :--- | :--- | :--- | :--- | :--- |
| 1 | PHP Syntax Lint | `php -l` pada `api/*.php` (PHP 8.1.25) | Seluruh file PHP (termasuk `config.php`, `db_migrate.php`, `delete_ac.php`, `add_ac.php`, `update_ac.php`, `service_ac.php`, `submit_hasil_perbaikan.php`, `validate_temuan_biaya.php`, `validate_hasil_perbaikan.php`) bebas syntax error | **Lulus** |
| 2 | Web Linter & Build | `npm run lint` (`oxlint`) & `npm run build` di `MonitoringACWeb` | **0 error**, build produksi `dist/` sukses | **Lulus** |
| 3 | Mobile App Linter | `oxlint` pada `MonitoringACApp/services`, `utils`, `components`, `screens` | **0 error** setelah integrasi `expo-camera`, validasi biaya komponen, dan penghapusan IP hardcoded | **Lulus** |
| 4 | Audit Keamanan, Migrasi & Schema | `services/api.js`, `api/config.php`, `api/db_migrate.php`, `database/monitoring_ac.sql` | IP fallback `192.168.143.101` dihapus (memakai `EXPO_PUBLIC_SERVER_IP` & deteksi LAN otomatis), auto-migration memakai cache versi `schema_migrations`, validasi role AC seragam (`mahasiswa`/`pelapor` diblokir, `petugas`/`teknisi` dibatasi), default status awal selaras `'Menunggu Validasi Admin'` | **Lulus** |

## 2. Pengujian Fungsional & Integrasi

| No | Skenario Uji | Komponen Terlibat | Hasil & Catatan | Tindak Lanjut |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Scan QR Kamera Live + Verifikasi QR | `QRScannerModal.js` (`expo-camera`) -> `submit_hasil_perbaikan.php` (`a.qr_code`) | Pemindai QR kamera live + izin kamera + input manual/galeri terintegrasi, dan query `SELECT` di `submit_hasil_perbaikan.php` kini menyertakan `a.qr_code` untuk validasi akurat | Uji pemindaian kamera fisik langsung pada perangkat Android/iOS melalui Expo Go |
| 2 | Validasi Akhir Status Unit AC | `validate_hasil_perbaikan.php` | Status akhir unit AC (`Beroperasi`, `Perlu Service`, `Rusak`) diturunkan secara akurat dari `kondisi_setelah_perbaikan` saat Admin menyetujui laporan | Terverifikasi melalui uji alur API |
| 3 | Validasi Temuan & Estimasi Biaya Komponen (Opsional) | `DetailLaporanMobileModal.js` -> `submit_hasil_perbaikan.php` (`ajukan_temuan_biaya`) -> `validate_temuan_biaya.php` -> `DetailLaporanModal.jsx` | Teknisi dapat mengajukan komponen pengganti, alasan, estimasi biaya (Rp), dan foto bukti (`Menunggu Validasi Temuan & Biaya`); Admin dapat menyetujui (lanjut ke `Dalam Perbaikan`) atau menolak/meminta penyesuaian dengan catatan wajib, notifikasi *in-app*, dan pencatatan di `riwayat_laporan_komunikasi` & `riwayat_ac` | Terverifikasi melalui uji alur API |
| 4 | Isolasi Notifikasi Pelapor, Chat 2 Arah Admin↔Teknisi, 3 Teknisi & Heads-Up Toast | `submit_hasil_perbaikan.php`, `validate_temuan_biaya.php`, `validate_hasil_perbaikan.php`, `send_komunikasi_laporan.php`, `get_laporan_detail.php`, `App.js`, `LoginScreen.js`, `ProfileScreen.js`, `MainScreen.js`, `WhatsAppToast.js`, `Layout.jsx` | Pelapor hanya mendapat notifikasi validasi/penugasan/penolakan & selesai; 3 teknisi aktif (`rojak`, `mahfud`, `harjo`); auto-login & pengingat akun per role aktif; chat 2 arah + pop-up toast mengambang gaya WhatsApp berjalan di Web & Mobile | Terverifikasi via uji integrasi API end-to-end |
