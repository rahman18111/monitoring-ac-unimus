# Sistem Monitoring & Manajemen AC Kampus UNIMUS

Aplikasi terintegrasi **Web Administrator** dan **Mobile Multi-Role** untuk pelaporan kerusakan AC, penugasan teknisi, validasi perbaikan bertingkat, serta pemantauan jadwal servis berkala 90 hari pada **Subbagian Rumah Tangga & Sarana Prasarana (Sarpras) Universitas Muhammadiyah Semarang (UNIMUS)**.

Disusun sebagai proyek **Capstone TI** — Mata Kuliah *Manajemen Wirausaha Proyek Teknologi Informasi*, Program Studi S1 Informatika, Fakultas Ilmu Komputer dan Teknologi Digital (FIKTD) UNIMUS.

## Tim Pengembang (Kelompok Sinova)

| No | Nama | NIM | Peran |
| :--- | :--- | :--- | :--- |
| 1 | Aang Abdul Rahman (Ketua) | 13182410181 | Scrum Master, Project Manager & QA Integration |
| 2 | Devani | 13182410149 | Product Owner, UI/UX & Mobile Developer (React Native Expo) |
| 3 | Rika Ardita | 13182410114 | Web Front-End Developer (React.js + Vite) |
| 4 | Salsabila Melandri | 13182410113 | Backend & Database Engineer (REST API PHP & MySQL) |

---

## Arsitektur Sistem

Sistem mengusung arsitektur **1 Centralized Backend + 2 Client Platforms** dengan komunikasi HTTP JSON/REST dan penyimpanan media foto lokal:

![Diagram Arsitektur Monitoring AC UNIMUS](docs/architecture_diagram.png)

* **Client Web (`MonitoringACWeb`):** React.js + Vite untuk Admin Sarpras (Dashboard KPI, Data Master AC, Generator QR Code, Jadwal Servis 90 Hari, Verifikasi/Disposisi & Validasi Akhir Laporan, Rekap Bulanan, Manajemen User).
* **Client Mobile (`MonitoringACApp`):** React Native (Expo) dengan *Dynamic Bottom Navigation* untuk 3 peran (*Mahasiswa/Civitas*, *Teknisi*, dan *Administrator*).
* **Backend API (`/api`):** 30+ endpoint RESTful PHP (`mysqli`) dengan *auto-migration* skema database (`api/db_migrate.php`) dan penyimpanan bukti foto (`uploads/laporan/`).
* **Database (`/database/monitoring_ac.sql`):** MySQL `monitoring_ac` (Revisi V2) dengan 6 tabel terintegrasi: `users`, `ac`, `laporan_masalah`, `riwayat_ac`, `riwayat_laporan_komunikasi`, dan `notifikasi`.

---

## Struktur Direktori

```text
MonitoringAC/
├── api/                         # Backend RESTful API PHP & auto-migration
├── database/                    # Skema SQL & seed data (monitoring_ac.sql)
├── docs/                        # Diagram arsitektur, tangkapan layar, & laporan pengujian
├── MonitoringACApp/             # Aplikasi Mobile React Native (Expo)
├── MonitoringACWeb/             # Web Portal Admin (React.js + Vite)
├── uploads/laporan/             # Direktori penyimpanan foto aduan & perbaikan
├── DFD_Monitoring_AC.drawio     # Diagram Alir Data (DFD)
├── ERD_Monitoring_AC.drawio     # Entity Relationship Diagram (ERD)
├── Presentasi_UIUX_Monitoring_AC_UNIMUS.pptx
└── index.php                    # Redirect ke portal Web Admin
```

---

## Kebutuhan Sistem

* **XAMPP** (Apache & MySQL / MariaDB, PHP >= 8.1)
* **Node.js** (>= 18 LTS) & `npm`
* **Expo Go** / Android Emulator (untuk pengujian aplikasi mobile)

---

## Cara Konfigurasi & Menjalankan

### 1. Backend PHP & Database MySQL
1. Letakkan folder `MonitoringAC` di dalam direktori `htdocs` XAMPP (`c:\xampp\htdocs\MonitoringAC`).
2. Jalankan layanan **Apache** dan **MySQL** melalui XAMPP Control Panel.
3. Buat database `monitoring_ac` di phpMyAdmin dan impor berkas `database/monitoring_ac.sql`.
4. (Opsional) Konfigurasi database membaca variabel environment `DB_HOST`, `DB_USER`, `DB_PASS`, `DB_NAME`, `DB_PORT` pada `api/config.php` (default lokal XAMPP: `localhost`, `root`, sandi kosong, port `3306`).
5. Verifikasi koneksi dengan membuka `http://127.0.0.1/MonitoringAC/api/test_connection.php`.

### 2. Web Portal Admin (`MonitoringACWeb`)
```bash
cd MonitoringACWeb
npm install
npm run dev
```
Aplikasi Web dapat diakses melalui `http://localhost:5173`. Lihat detail di [MonitoringACWeb/README.md](MonitoringACWeb/README.md).

### 3. Aplikasi Mobile (`MonitoringACApp`)
```bash
cd MonitoringACApp
npm install
cp .env.example .env
# Ubah EXPO_PUBLIC_SERVER_IP pada .env sesuai IP lokal komputer XAMPP Anda
npx expo start
```
Lihat detail di [MonitoringACApp/README.md](MonitoringACApp/README.md).

---

## Daftar Endpoint API Utama

| Kategori | Endpoint | Fungsi |
| :--- | :--- | :--- |
| Diagnostik | `GET /api/test_connection.php` | Cek status koneksi DB & jumlah data tabel |
| Autentikasi | `POST /api/login.php`, `POST /api/login_admin.php` | Login multi-role (Mobile) & khusus Admin (Web) |
| Data AC | `GET /api/get_ac.php`, `POST /api/add_ac.php`, `POST /api/update_ac.php`, `POST /api/delete_ac.php` | CRUD inventaris unit AC & kode QR |
| Servis & Riwayat | `POST /api/service_ac.php`, `POST /api/update_status_service.php`, `GET /api/get_ac_history.php` | Pencatatan servis berkala 90 hari & riwayat unit |
| Aduan & Validasi | `POST /api/create_laporan_masalah.php`, `POST /api/assign_teknisi.php`, `POST /api/submit_hasil_perbaikan.php`, `POST /api/validate_hasil_perbaikan.php` | Alur lengkap pelaporan, disposisi/penolakan, perbaikan teknisi, & validasi akhir |
| Rekap & Notifikasi | `GET /api/get_rekap_bulanan.php`, `GET /api/get_notifikasi.php`, `POST /api/mark_notifikasi_read.php` | Laporan rekap bulanan & notifikasi *in-app* |

---

## Status Evaluasi MVP (Pertemuan 11)

Progres pengembangan MVP saat ini mencapai **65%** (memenuhi target 60–70%):
* **Selesai (Done — 65%):** Autentikasi RBAC 3 role (15%), Manajemen Master AC & QR Generator Web (15%), Pelaporan Masalah + Upload Foto Bukti (20%), Jadwal Servis 90 Hari & Riwayat Terpusat (15%).
* **Dalam Proses (20%):** Pengujian integrasi lintas-perangkat Web–Mobile untuk alur validasi bertingkat dan revisi perbaikan ulang.
* **Belum Selesai / Backlog (15%):** Integrasi `expo-camera` *live barcode scanner* pada `QRScannerModal.js` dan notifikasi eksternal WhatsApp Gateway.

Laporan evaluasi lengkap tersedia pada [docs/Laporan_Evaluasi_MVP_Pertemuan_11.pdf](docs/Laporan_Evaluasi_MVP_Pertemuan_11.pdf) dan ringkasan hasil pengujian pada [docs/TEST_REPORT.md](docs/TEST_REPORT.md).
