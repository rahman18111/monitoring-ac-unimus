# MonitoringACWeb — Portal Administrator Sarpras UNIMUS

Frontend Web berbasis **React.js + Vite** untuk Administrator Subbagian Sarana dan Prasarana (Sarpras) UNIMUS.

## Fitur Utama
* **Login Terproteksi (`LoginAdmin.jsx`):** Hanya akun dengan peran `administrator` yang diizinkan masuk.
* **Dashboard KPI (`Dashboard.jsx`):** Ringkasan kondisi unit AC (*Beroperasi*, *Perlu Service*, *Service*, *Rusak*) dan aktivitas terbaru.
* **Data Master AC & QR Code (`DataAC.jsx`, `AddAC.jsx`, `QRCodeModal.jsx`):** CRUD unit AC, filter bertingkat (Gedung, Lantai, Ruangan), dan pembuatan QR Code unit.
* **Pemantauan Servis 90 Hari (`ServiceAC.jsx`, `ACHistoryModal.jsx`):** Pelacakan siklus servis berkala 90 hari dan riwayat teknis per unit.
* **Pusat Validasi & Disposisi Aduan (`LaporanMasalah.jsx`, `DetailLaporanModal.jsx`):** Melihat bukti foto dari mahasiswa, menerima/menolak aduan, menugaskan teknisi, dan memvalidasi hasil perbaikan akhir.
* **Rekap Laporan & Manajemen User (`Laporan.jsx`, `ManajemenUser.jsx`):** Rekapitulasi bulanan dan pengelolaan akun pengguna.

## Menjalankan Secara Lokal
1. Pastikan Apache & MySQL XAMPP aktif dan folder `MonitoringAC` berada di `htdocs`.
2. Jalankan perintah berikut di direktori `MonitoringACWeb`:
   ```bash
   npm install
   npm run dev
   ```
3. Buka `http://localhost:5173`. Pengaturan `baseURL` otomatis mengarah ke `http://127.0.0.1/MonitoringAC/api/` (lihat `src/services/api.js`).

## Build & Lint
```bash
npm run lint
npm run build
```
