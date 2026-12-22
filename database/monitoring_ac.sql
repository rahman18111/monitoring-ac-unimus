-- ==========================================================
-- Database Schema for Monitoring AC (Sistem Monitoring AC)
-- Universitas Muhammadiyah Semarang (UNIMUS)
-- Revisi V2: Sistem Riwayat Terpusat, QR Code, Validasi Bertingkat, Notifikasi
-- ==========================================================

CREATE DATABASE IF NOT EXISTS `monitoring_ac` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `monitoring_ac`;

-- --------------------------------------------------------
-- Table structure for table `users`
-- --------------------------------------------------------

CREATE TABLE IF NOT EXISTS `users` (
  `id` INT(10) UNSIGNED NOT NULL AUTO_INCREMENT,
  `username` VARCHAR(100) DEFAULT NULL,
  `nim` VARCHAR(30) DEFAULT NULL,
  `nama` VARCHAR(150) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` ENUM('administrator','petugas','mahasiswa') NOT NULL DEFAULT 'mahasiswa',
  `status` ENUM('Aktif','Nonaktif') NOT NULL DEFAULT 'Aktif',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_users_username` (`username`),
  UNIQUE KEY `idx_users_nim` (`nim`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for table `ac`
-- --------------------------------------------------------

CREATE TABLE IF NOT EXISTS `ac` (
  `id` INT(10) UNSIGNED NOT NULL AUTO_INCREMENT,
  `kode_ac` VARCHAR(100) NOT NULL,
  `qr_code` VARCHAR(255) DEFAULT NULL,
  `gedung` VARCHAR(100) NOT NULL,
  `lantai` VARCHAR(50) NOT NULL,
  `ruangan` VARCHAR(100) NOT NULL,
  `merk` VARCHAR(100) NOT NULL,
  `kapasitas` VARCHAR(50) NOT NULL,
  `kondisi_awal` VARCHAR(100) NOT NULL DEFAULT 'Baik',
  `status` ENUM('Beroperasi','Perlu Service','Service','Rusak') NOT NULL DEFAULT 'Beroperasi',
  `tanggal_masuk` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `tanggal_mulai_operasi` DATE DEFAULT NULL,
  `tanggal_service_terakhir` DATE DEFAULT NULL,
  `tanggal_mulai_service` DATE DEFAULT NULL,
  `tanggal_selesai_service` DATE DEFAULT NULL,
  `tanggal_service_berikutnya` DATE DEFAULT NULL,
  `interval_service` INT(10) UNSIGNED NOT NULL DEFAULT 90,
  `terakhir_update` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_ac_kode` (`kode_ac`),
  KEY `idx_ac_status` (`status`),
  KEY `idx_ac_service_berikutnya` (`tanggal_service_berikutnya`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for table `laporan_masalah`
-- --------------------------------------------------------

CREATE TABLE IF NOT EXISTS `laporan_masalah` (
  `id` INT(10) UNSIGNED NOT NULL AUTO_INCREMENT,
  `nomor_tiket` VARCHAR(60) DEFAULT NULL,
  `user_id` INT(10) UNSIGNED NOT NULL,
  `ac_id` INT(10) UNSIGNED NOT NULL,
  `jenis_masalah` VARCHAR(150) NOT NULL,
  `deskripsi` TEXT DEFAULT NULL,
  `foto` VARCHAR(255) DEFAULT NULL,
  `status` VARCHAR(60) NOT NULL DEFAULT 'Menunggu Validasi Admin',
  `catatan_petugas` TEXT DEFAULT NULL,
  `teknisi_id` INT(10) UNSIGNED DEFAULT NULL,
  `admin_id` INT(10) UNSIGNED DEFAULT NULL,
  `instruksi_admin` TEXT DEFAULT NULL,
  `catatan_pemeriksaan` TEXT DEFAULT NULL,
  `tindakan_perbaikan` TEXT DEFAULT NULL,
  `komponen_diganti` TEXT DEFAULT NULL,
  `kondisi_setelah_perbaikan` VARCHAR(100) DEFAULT NULL,
  `foto_sebelum` VARCHAR(255) DEFAULT NULL,
  `foto_sesudah` VARCHAR(255) DEFAULT NULL,
  `catatan_teknisi` TEXT DEFAULT NULL,
  `catatan_revisi_admin` TEXT DEFAULT NULL,
  `temuan_komponen` TEXT DEFAULT NULL,
  `temuan_alasan` TEXT DEFAULT NULL,
  `estimasi_biaya` DECIMAL(15,2) DEFAULT NULL,
  `foto_temuan` VARCHAR(255) DEFAULT NULL,
  `status_validasi_temuan` VARCHAR(50) DEFAULT NULL,
  `catatan_validasi_temuan` TEXT DEFAULT NULL,
  `tanggal_pengajuan_temuan` DATETIME DEFAULT NULL,
  `tanggal_validasi_temuan` DATETIME DEFAULT NULL,
  `tanggal_lapor` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `tanggal_ditugaskan` DATETIME DEFAULT NULL,
  `tanggal_mulai_pemeriksaan` DATETIME DEFAULT NULL,
  `tanggal_mulai_pengerjaan` DATETIME DEFAULT NULL,
  `tanggal_lapor_selesai_teknisi` DATETIME DEFAULT NULL,
  `tanggal_validasi_admin` DATETIME DEFAULT NULL,
  `tanggal_selesai` DATETIME DEFAULT NULL,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_laporan_user` (`user_id`),
  KEY `idx_laporan_ac` (`ac_id`),
  KEY `idx_laporan_status` (`status`),
  KEY `idx_laporan_tanggal` (`tanggal_lapor`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for table `riwayat_ac` (Sistem Riwayat Terpusat)
-- --------------------------------------------------------

CREATE TABLE IF NOT EXISTS `riwayat_ac` (
  `id` INT(10) UNSIGNED NOT NULL AUTO_INCREMENT,
  `ac_id` INT(10) UNSIGNED NOT NULL,
  `laporan_id` INT(10) UNSIGNED DEFAULT NULL,
  `jenis_peristiwa` VARCHAR(100) NOT NULL,
  `judul` VARCHAR(255) NOT NULL,
  `deskripsi` TEXT NOT NULL,
  `lokasi` VARCHAR(255) DEFAULT NULL,
  `kondisi_sebelum` VARCHAR(100) DEFAULT NULL,
  `kondisi_sesudah` VARCHAR(100) DEFAULT NULL,
  `tindakan` TEXT DEFAULT NULL,
  `komponen_diganti` TEXT DEFAULT NULL,
  `teknisi_id` INT(10) UNSIGNED DEFAULT NULL,
  `nama_teknisi` VARCHAR(150) DEFAULT NULL,
  `admin_id` INT(10) UNSIGNED DEFAULT NULL,
  `nama_admin` VARCHAR(150) DEFAULT NULL,
  `foto_sebelum` VARCHAR(255) DEFAULT NULL,
  `foto_sesudah` VARCHAR(255) DEFAULT NULL,
  `catatan` TEXT DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_riwayat_ac` (`ac_id`),
  KEY `idx_riwayat_laporan` (`laporan_id`),
  KEY `idx_riwayat_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for table `riwayat_laporan_komunikasi` (Audit Trail & Diskusi)
-- --------------------------------------------------------

CREATE TABLE IF NOT EXISTS `riwayat_laporan_komunikasi` (
  `id` INT(10) UNSIGNED NOT NULL AUTO_INCREMENT,
  `laporan_id` INT(10) UNSIGNED NOT NULL,
  `user_id` INT(10) UNSIGNED NOT NULL,
  `role` VARCHAR(50) NOT NULL,
  `nama_user` VARCHAR(150) NOT NULL,
  `tahap` VARCHAR(100) NOT NULL,
  `status_sebelum` VARCHAR(100) DEFAULT NULL,
  `status_sesudah` VARCHAR(100) DEFAULT NULL,
  `pesan` TEXT NOT NULL,
  `lampiran` VARCHAR(255) DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_komunikasi_laporan` (`laporan_id`),
  KEY `idx_komunikasi_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for table `notifikasi`
-- --------------------------------------------------------

CREATE TABLE IF NOT EXISTS `notifikasi` (
  `id` INT(10) UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT(10) UNSIGNED NOT NULL,
  `laporan_id` INT(10) UNSIGNED DEFAULT NULL,
  `ac_id` INT(10) UNSIGNED DEFAULT NULL,
  `judul` VARCHAR(200) NOT NULL,
  `pesan` TEXT NOT NULL,
  `tipe` VARCHAR(50) NOT NULL DEFAULT 'info',
  `is_read` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_notifikasi_user` (`user_id`),
  KEY `idx_notifikasi_read` (`is_read`),
  KEY `idx_notifikasi_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Seed Data for table `users`
-- Akun demo pengembangan (seluruh password disimpan sebagai hash Bcrypt).
-- Jangan sertakan kredensial produksi atau kata sandi teks biasa di repositori.
-- --------------------------------------------------------

INSERT INTO `users` (`id`, `username`, `nim`, `nama`, `password_hash`, `role`, `status`) VALUES
(1, 'Admin1', NULL, 'Admin 1 (Sarpras)', '$2y$10$i2mZzQvXoF67sN7Xb9q2eeN29.N2u0H6mN4fB7t9k3v6m9L2n8s3W', 'administrator', 'Aktif'),
(2, 'Admin2', NULL, 'Admin 2 (Sarpras)', '$2y$10$wK1mZzQvXoF67sN7Xb9q2eeN29.N2u0H6mN4fB7t9k3v6m9L2n8s3W', 'administrator', 'Aktif'),
(3, 'Teknisi1', NULL, 'Teknisi 1', '$2y$10$TjGZqM17vP7zC.41g5zGceP2zC/7zK8w7t4tV1u0h6w1j3k5l7m9.', 'petugas', 'Aktif'),
(4, 'Teknisi2', NULL, 'Teknisi 2', '$2y$10$bJ7mZzQvXoF67sN7Xb9q2eeN29.N2u0H6mN4fB7t9k3v6m9L2n8s3W', 'petugas', 'Aktif'),
(5, '13182420181', '13182420181', 'Mahasiswa 13182420181', '$2y$10$eR9mZzQvXoF67sN7Xb9q2eeN29.N2u0H6mN4fB7t9k3v6m9L2n8s3W', 'mahasiswa', 'Aktif'),
(6, 'Rojak', NULL, 'Rojak (Teknisi)', '$2y$10$TjGZqM17vP7zC.41g5zGceP2zC/7zK8w7t4tV1u0h6w1j3k5l7m9.', 'petugas', 'Aktif')
ON DUPLICATE KEY UPDATE `status` = VALUES(`status`);

-- --------------------------------------------------------
-- Seed Data for table `ac`
-- --------------------------------------------------------

INSERT INTO `ac` (`id`, `kode_ac`, `qr_code`, `gedung`, `lantai`, `ruangan`, `merk`, `kapasitas`, `kondisi_awal`, `status`, `tanggal_masuk`, `tanggal_mulai_operasi`, `tanggal_service_terakhir`, `tanggal_mulai_service`, `tanggal_selesai_service`, `tanggal_service_berikutnya`, `interval_service`, `terakhir_update`) VALUES
(1, 'AC FT 123', 'AC FT 123', 'REKTORAT', '5', '503', 'Daikin', '30', 'Baik', 'Beroperasi', '2026-08-13 14:09:04', '2026-08-13', NULL, NULL, NULL, '2026-11-11', 90, '2026-08-13 14:09:04'),
(2, 'AC FTKK', 'AC FTKK', 'GSG', '1', '103', 'Daikin', '30', 'Baik', 'Beroperasi', '2026-08-13 14:11:38', '2026-08-13', '2026-08-13', '2026-08-13', '2026-08-13', '2026-11-11', 90, '2026-08-13 14:20:27'),
(3, 'AC FTIK', 'AC FTIK', 'GKB 2', '2', '206', 'Daikin', '30', 'Baik', 'Beroperasi', '2026-08-13 14:12:02', '2026-08-13', '2026-08-13', '2026-08-13', '2026-08-13', '2026-11-11', 90, '2026-08-13 14:20:20'),
(4, 'AC AKUATIK', 'AC AKUATIK', 'REKTORAT', '4', '409', 'Daikin', '30', 'Baik', 'Beroperasi', '2026-09-01 15:57:41', '2026-09-01', '2026-09-02', '2026-09-02', '2026-09-02', '2026-12-01', 90, '2026-09-02 09:57:16')
ON DUPLICATE KEY UPDATE `kode_ac` = VALUES(`kode_ac`);

-- --------------------------------------------------------
-- Seed Data for table `riwayat_ac`
-- --------------------------------------------------------

INSERT INTO `riwayat_ac` (`id`, `ac_id`, `laporan_id`, `jenis_peristiwa`, `judul`, `deskripsi`, `lokasi`, `kondisi_sebelum`, `kondisi_sesudah`, `tindakan`, `komponen_diganti`, `teknisi_id`, `nama_teknisi`, `admin_id`, `nama_admin`, `foto_sebelum`, `foto_sesudah`, `catatan`, `created_at`) VALUES
(1, 1, NULL, 'Pemasangan Baru', 'Pemasangan Unit AC Pertama Kali', 'Unit AC AC FT 123 (Daikin 30 PK) resmi dipasang di Gedung REKTORAT, Lantai 5, Ruang 503.', 'Gedung REKTORAT, Lantai 5, Ruang 503', 'Baru', 'Beroperasi', 'Instalasi pipa tembaga, unit indoor, outdoor blower, dan kelistrikan.', NULL, NULL, NULL, 1, 'Admin 1 (Sarpras)', NULL, NULL, 'Unit AC didaftarkan ke dalam sistem inventaris sarpras UNIMUS.', '2026-08-13 14:09:04'),
(2, 2, NULL, 'Pemasangan Baru', 'Pemasangan Unit AC Pertama Kali', 'Unit AC AC FTKK (Daikin 30 PK) resmi dipasang di Gedung GSG, Lantai 1, Ruang 103.', 'Gedung GSG, Lantai 1, Ruang 103', 'Baru', 'Beroperasi', 'Instalasi unit baru dan uji operasional kompresor.', NULL, NULL, NULL, 1, 'Admin 1 (Sarpras)', NULL, NULL, 'Unit baru berfungsi prima.', '2026-08-13 14:11:38'),
(3, 2, NULL, 'Servis Rutin Berkala', 'Servis Rutin Pemeliharaan AC Selesai', 'Pemeliharaan rutin berkala unit AC FTKK di Gedung GSG, Lantai 1, Ruang 103.', 'Gedung GSG, Lantai 1, Ruang 103', 'Perlu Service', 'Beroperasi', 'Pembersihan filter udara, pencucian evaporator & kondensor, pengecekan ampere & freon.', 'Tidak ada (hanya pembersihan)', 6, 'Rojak (Teknisi)', 1, 'Admin 1 (Sarpras)', NULL, NULL, 'Suhu dingin normal 18°C, aliran udara lancar.', '2026-08-13 14:20:27'),
(4, 3, NULL, 'Pemasangan Baru', 'Pemasangan Unit AC Pertama Kali', 'Unit AC AC FTIK (Daikin 30 PK) resmi dipasang di Gedung GKB 2, Lantai 2, Ruang 206.', 'Gedung GKB 2, Lantai 2, Ruang 206', 'Baru', 'Beroperasi', 'Pemasangan braket outdoor dan unit indoor.', NULL, NULL, NULL, 1, 'Admin 1 (Sarpras)', NULL, NULL, 'Unit AC terpasang sesuai standar.', '2026-08-13 14:12:02'),
(5, 4, NULL, 'Pemasangan Baru', 'Pemasangan Unit AC Pertama Kali', 'Unit AC AC AKUATIK (Daikin 30 PK) resmi dipasang di Gedung REKTORAT, Lantai 4, Ruang 409.', 'Gedung REKTORAT, Lantai 4, Ruang 409', 'Baru', 'Beroperasi', 'Instalasi kompresor dan pipa pembuangan air.', NULL, NULL, NULL, 1, 'Admin 1 (Sarpras)', NULL, NULL, 'Pemasangan selesai.', '2026-09-01 15:57:41'),
(6, 4, NULL, 'Servis Rutin Berkala', 'Servis Rutin Pemeliharaan AC Selesai', 'Pemeliharaan rutin berkala unit AC AKUATIK di Gedung REKTORAT, Lantai 4, Ruang 409.', 'Gedung REKTORAT, Lantai 4, Ruang 409', 'Perlu Service', 'Beroperasi', 'Pencucian filter, flush saluran drainase pembuangan air, pengisian freon R32.', 'Freon R32 (Refill)', 3, 'Teknisi 1', 1, 'Admin 1 (Sarpras)', NULL, NULL, 'Drainase lancar, tidak ada kebocoran air lagi.', '2026-09-02 09:57:16')
ON DUPLICATE KEY UPDATE `ac_id` = VALUES(`ac_id`);
