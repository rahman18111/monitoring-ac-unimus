# MonitoringACApp — Aplikasi Mobile Multi-Role UNIMUS

Aplikasi mobile berbasis **React Native (Expo)** dengan satu kode aplikasi untuk tiga peran pengguna (*Administrator*, *Teknisi/Petugas*, dan *Mahasiswa/Civitas*).

## Fitur Utama
* **Dynamic Role-Based Navigation (`BottomMenu.js`):** Menu navigasi bawah menyesuaikan peran pengguna secara otomatis setelah login.
* **Mahasiswa / Pelapor (`LaporkanMasalahScreen.js`, `QRScannerModal.js`):** Pemilihan/pencarian unit AC, pengisian jenis kendala, unggah bukti foto kamera/galeri, dan pelacakan status tiket secara langsung.
* **Teknisi Lapangan (`ServiceScreen.js`, `DetailLaporanMobileModal.js`):** Melihat daftar tugas disposisi, memperbarui status servis/perbaikan, dan mengirim bukti foto sebelum–sesudah beserta catatan komponen.
* **Administrator Mobilitas (`AddACScreen.js`, `DataACScreen.js`):** Registrasi unit AC langsung di lapangan dan pemantauan status unit.

## Konfigurasi & Menjalankan
1. Pastikan komputer dan perangkat uji berada pada jaringan Wi-Fi/LAN yang sama dengan server XAMPP.
2. Salin `.env.example` menjadi `.env` dan sesuaikan IP server XAMPP Anda:
   ```env
   EXPO_PUBLIC_SERVER_IP=192.168.x.x
   ```
3. Jalankan aplikasi:
   ```bash
   npm install
   npx expo start
   ```
4. Pindai QR Expo menggunakan aplikasi **Expo Go** atau jalankan pada Android Emulator.
