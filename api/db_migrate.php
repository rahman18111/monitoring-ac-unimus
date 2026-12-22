<?php
/**
 * Auto-migration script for Monitoring AC UNIMUS
 * Memperbarui struktur database MySQL secara aman tanpa menghapus data lama.
 */

define("MONITORING_AC_SCHEMA_VERSION", "2026_12_22_v3");

function runMonitoringACMigration($conn) {
    if (!$conn) return false;

    static $alreadyCheckedInProcess = false;
    if ($alreadyCheckedInProcess) {
        return true;
    }

    // Cek cepat sekali per versi skema agar tidak menjalankan DDL/UPDATE di setiap request API
    $ver = MONITORING_AC_SCHEMA_VERSION;
    $chkVer = @mysqli_query($conn, "SELECT version FROM schema_migrations WHERE version = '" . mysqli_real_escape_string($conn, $ver) . "' LIMIT 1");
    if ($chkVer && mysqli_num_rows($chkVer) > 0) {
        $alreadyCheckedInProcess = true;
        return true;
    }

    mysqli_query(
        $conn,
        "CREATE TABLE IF NOT EXISTS `schema_migrations` (
            `version` VARCHAR(64) NOT NULL,
            `applied_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (`version`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci"
    );

    // 1. Opsional: seed akun awal hanya jika variabel environment MONITORING_AC_SEED_PASS disetel
    // (Mencegah penyimpanan kredensial plaintext di dalam kode sumber / repositori publik)
    $seedPass = getenv("MONITORING_AC_SEED_PASS");
    if ($seedPass !== false && $seedPass !== "") {
        $defaultUsers = [
            ['username' => 'admin',  'nim' => null,  'nama' => 'Administrator',   'role' => 'administrator'],
            ['username' => 'rojak',  'nim' => null,  'nama' => 'Teknisi Rojak',   'role' => 'petugas'],
            ['username' => 'mahfud', 'nim' => null,  'nama' => 'Teknisi Mahfud',  'role' => 'petugas'],
            ['username' => 'harjo',  'nim' => null,  'nama' => 'Teknisi Harjo',   'role' => 'petugas'],
            ['username' => '181',    'nim' => '181', 'nama' => 'Pelapor',         'role' => 'mahasiswa'],
        ];

        $hashPass = password_hash($seedPass, PASSWORD_DEFAULT);
        foreach ($defaultUsers as $u) {
            $stmtChk = mysqli_prepare($conn, "SELECT id FROM users WHERE username = ? LIMIT 1");
            if ($stmtChk) {
                mysqli_stmt_bind_param($stmtChk, "s", $u['username']);
                mysqli_stmt_execute($stmtChk);
                $resChk = mysqli_stmt_get_result($stmtChk);
                $exists = ($resChk && mysqli_num_rows($resChk) > 0);
                mysqli_stmt_close($stmtChk);

                if (!$exists) {
                    $insert = mysqli_prepare($conn, "INSERT INTO users (username, nim, nama, password_hash, role, status) VALUES (?, ?, ?, ?, ?, 'Aktif')");
                    if ($insert) {
                        mysqli_stmt_bind_param($insert, "sssss", $u['username'], $u['nim'], $u['nama'], $hashPass, $u['role']);
                        mysqli_stmt_execute($insert);
                        mysqli_stmt_close($insert);
                    }
                }
            }
        }
    }

    // 2. Modifikasi tabel ac (tambah qr_code & kondisi_awal jika belum ada)
    $colCheck = mysqli_query($conn, "SHOW COLUMNS FROM ac LIKE 'qr_code'");
    if ($colCheck && mysqli_num_rows($colCheck) === 0) {
        mysqli_query($conn, "ALTER TABLE ac ADD COLUMN qr_code VARCHAR(255) NULL AFTER kode_ac");
    }

    $colCheck = mysqli_query($conn, "SHOW COLUMNS FROM ac LIKE 'kondisi_awal'");
    if ($colCheck && mysqli_num_rows($colCheck) === 0) {
        mysqli_query($conn, "ALTER TABLE ac ADD COLUMN kondisi_awal VARCHAR(100) NOT NULL DEFAULT 'Baik' AFTER kapasitas");
    }

    // Pastikan seluruh data AC memiliki qr_code (jika kosong, set default sama dengan kode_ac)
    mysqli_query($conn, "UPDATE ac SET qr_code = kode_ac WHERE qr_code IS NULL OR qr_code = ''");

    // 3. Modifikasi tabel laporan_masalah (status baru dan kolom pendukung alur validasi bertingkat)
    // Tambah nomor_tiket jika belum ada
    $colCheck = mysqli_query($conn, "SHOW COLUMNS FROM laporan_masalah LIKE 'nomor_tiket'");
    if ($colCheck && mysqli_num_rows($colCheck) === 0) {
        mysqli_query($conn, "ALTER TABLE laporan_masalah ADD COLUMN `nomor_tiket` VARCHAR(60) NULL AFTER `id`");
        mysqli_query($conn, "ALTER TABLE laporan_masalah ADD KEY `idx_laporan_nomor_tiket` (`nomor_tiket`)");
    }

    // Ubah kolom status dari ENUM lama ke VARCHAR(60) agar fleksibel mendukung semua tahap
    mysqli_query($conn, "ALTER TABLE laporan_masalah MODIFY COLUMN `status` VARCHAR(60) NOT NULL DEFAULT 'Menunggu Validasi Admin'");

    // Normalisasi status lama ke standar alur workflow resmi
    mysqli_query($conn, "UPDATE laporan_masalah SET status = 'Menunggu Validasi Admin' WHERE status = 'Menunggu' OR status = 'Menunggu Validasi'");
    mysqli_query($conn, "UPDATE laporan_masalah SET status = 'Dalam Perbaikan' WHERE status = 'Sedang Dikerjakan'");

    $lapCols = [
        "admin_id"                      => "INT(10) UNSIGNED NULL AFTER teknisi_id",
        "instruksi_admin"               => "TEXT NULL AFTER catatan_petugas",
        "catatan_pemeriksaan"           => "TEXT NULL AFTER instruksi_admin",
        "tindakan_perbaikan"            => "TEXT NULL AFTER catatan_pemeriksaan",
        "komponen_diganti"              => "TEXT NULL AFTER tindakan_perbaikan",
        "kondisi_setelah_perbaikan"     => "VARCHAR(100) NULL AFTER komponen_diganti",
        "foto_sebelum"                  => "VARCHAR(255) NULL AFTER kondisi_setelah_perbaikan",
        "foto_sesudah"                  => "VARCHAR(255) NULL AFTER foto_sebelum",
        "catatan_teknisi"               => "TEXT NULL AFTER foto_sesudah",
        "catatan_revisi_admin"          => "TEXT NULL AFTER catatan_teknisi",
        "temuan_komponen"               => "TEXT NULL AFTER catatan_revisi_admin",
        "temuan_alasan"                 => "TEXT NULL AFTER temuan_komponen",
        "estimasi_biaya"                => "DECIMAL(15,2) NULL AFTER temuan_alasan",
        "foto_temuan"                   => "VARCHAR(255) NULL AFTER estimasi_biaya",
        "status_validasi_temuan"        => "VARCHAR(50) NULL AFTER foto_temuan",
        "catatan_validasi_temuan"       => "TEXT NULL AFTER status_validasi_temuan",
        "tanggal_pengajuan_temuan"      => "DATETIME NULL AFTER catatan_validasi_temuan",
        "tanggal_validasi_temuan"       => "DATETIME NULL AFTER tanggal_pengajuan_temuan",
        "tanggal_ditugaskan"            => "DATETIME NULL AFTER tanggal_lapor",
        "tanggal_mulai_pemeriksaan"     => "DATETIME NULL AFTER tanggal_ditugaskan",
        "tanggal_mulai_pengerjaan"      => "DATETIME NULL AFTER tanggal_mulai_pemeriksaan",
        "tanggal_lapor_selesai_teknisi" => "DATETIME NULL AFTER tanggal_mulai_pengerjaan",
        "tanggal_validasi_admin"        => "DATETIME NULL AFTER tanggal_lapor_selesai_teknisi"
    ];

    foreach ($lapCols as $col => $def) {
        $check = mysqli_query($conn, "SHOW COLUMNS FROM laporan_masalah LIKE '$col'");
        if ($check && mysqli_num_rows($check) === 0) {
            mysqli_query($conn, "ALTER TABLE laporan_masalah ADD COLUMN $col $def");
        }
    }

    // Isi nomor_tiket untuk tiket lama yang masih kosong
    $emptyTickets = mysqli_query($conn, "SELECT id, tanggal_lapor FROM laporan_masalah WHERE nomor_tiket IS NULL OR nomor_tiket = ''");
    if ($emptyTickets) {
        while ($et = mysqli_fetch_assoc($emptyTickets)) {
            $tgl = !empty($et["tanggal_lapor"]) ? date("Ymd", strtotime($et["tanggal_lapor"])) : date("Ymd");
            $genTicket = "TKT-{$tgl}-" . str_pad($et["id"], 4, "0", STR_PAD_LEFT);
            $updTicket = mysqli_prepare($conn, "UPDATE laporan_masalah SET nomor_tiket = ? WHERE id = ?");
            if ($updTicket) {
                mysqli_stmt_bind_param($updTicket, "si", $genTicket, $et["id"]);
                mysqli_stmt_execute($updTicket);
                mysqli_stmt_close($updTicket);
            }
        }
    }

    // 4. Tabel RIWAYAT AC (Satu Sistem Riwayat Terpusat)
    $createRiwayat = "CREATE TABLE IF NOT EXISTS `riwayat_ac` (
        `id` INT(10) UNSIGNED NOT NULL AUTO_INCREMENT,
        `ac_id` INT(10) UNSIGNED NOT NULL,
        `laporan_id` INT(10) UNSIGNED DEFAULT NULL,
        `nomor_tiket` VARCHAR(60) DEFAULT NULL,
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
        `status_validasi` VARCHAR(50) NOT NULL DEFAULT 'Tervalidasi',
        `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (`id`),
        KEY `idx_riwayat_ac` (`ac_id`),
        KEY `idx_riwayat_laporan` (`laporan_id`),
        KEY `idx_riwayat_validasi` (`status_validasi`),
        KEY `idx_riwayat_created` (`created_at`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci";
    mysqli_query($conn, $createRiwayat);

    // Tambah kolom status_validasi jika belum ada di riwayat_ac
    $chkVal = mysqli_query($conn, "SHOW COLUMNS FROM riwayat_ac LIKE 'status_validasi'");
    if ($chkVal && mysqli_num_rows($chkVal) === 0) {
        mysqli_query($conn, "ALTER TABLE riwayat_ac ADD COLUMN status_validasi VARCHAR(50) NOT NULL DEFAULT 'Tervalidasi' AFTER catatan");
    }

    $chkTicket = mysqli_query($conn, "SHOW COLUMNS FROM riwayat_ac LIKE 'nomor_tiket'");
    if ($chkTicket && mysqli_num_rows($chkTicket) === 0) {
        mysqli_query($conn, "ALTER TABLE riwayat_ac ADD COLUMN nomor_tiket VARCHAR(60) NULL AFTER laporan_id");
    }

    // 5. Tabel RIWAYAT LAPORAN KOMUNIKASI (Timeline Aktivitas & Audit Trail)
    $createKomunikasi = "CREATE TABLE IF NOT EXISTS `riwayat_laporan_komunikasi` (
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
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci";
    mysqli_query($conn, $createKomunikasi);

    // 6. Tabel NOTIFIKASI
    $createNotifikasi = "CREATE TABLE IF NOT EXISTS `notifikasi` (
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
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci";
    mysqli_query($conn, $createNotifikasi);

    // 7. Inisialisasi Riwayat Awal untuk AC yang belum memiliki riwayat sama sekali
    $checkExisting = mysqli_query($conn, "SELECT COUNT(*) as total FROM riwayat_ac");
    $rowCount = 0;
    if ($checkExisting) {
        $row = mysqli_fetch_assoc($checkExisting);
        $rowCount = (int)($row["total"] ?? 0);
    }

    if ($rowCount === 0) {
        $acList = mysqli_query($conn, "SELECT * FROM ac");
        if ($acList) {
            while ($item = mysqli_fetch_assoc($acList)) {
                $acId = (int)$item["id"];
                $kodeAc = $item["kode_ac"];
                $lokasi = "Gedung " . $item["gedung"] . ", Lantai " . $item["lantai"] . ", Ruang " . $item["ruangan"];
                $tglPasang = $item["tanggal_masuk"] ?: date("Y-m-d H:i:s");

                // Riwayat Pemasangan Baru
                $stmt = mysqli_prepare($conn, "INSERT INTO riwayat_ac 
                    (ac_id, jenis_peristiwa, judul, deskripsi, lokasi, kondisi_sebelum, kondisi_sesudah, catatan, status_validasi, created_at)
                    VALUES (?, 'Pemasangan Baru', 'Pemasangan Unit AC Pertama Kali', ?, ?, 'Baru', 'Beroperasi', 'Unit AC didaftarkan ke dalam sistem inventaris sarpras UNIMUS.', 'Tervalidasi', ?)");
                $desc = "Unit AC {$kodeAc} ({$item['merk']} {$item['kapasitas']} PK) resmi dipasang di {$lokasi}.";
                mysqli_stmt_bind_param($stmt, "isss", $acId, $desc, $lokasi, $tglPasang);
                mysqli_stmt_execute($stmt);
                mysqli_stmt_close($stmt);

                // Jika ada catatan service terakhir, tambahkan riwayat servis rutin
                if (!empty($item["tanggal_service_terakhir"])) {
                    $stmtSvc = mysqli_prepare($conn, "INSERT INTO riwayat_ac 
                        (ac_id, jenis_peristiwa, judul, deskripsi, lokasi, kondisi_sebelum, kondisi_sesudah, tindakan, nama_teknisi, status_validasi, created_at)
                        VALUES (?, 'Servis Rutin Berkala', 'Servis Rutin Pemeliharaan AC Selesai', ?, ?, 'Perlu Service', 'Beroperasi', 'Pembersihan filter, cuci evaporator, pengecekan tekanan freon & arus kompresor.', 'Teknisi Sarpras UNIMUS', 'Tervalidasi', ?)");
                    $descSvc = "Pemeliharaan rutin berkala unit {$kodeAc} di {$lokasi}.";
                    $tglSvc = $item["tanggal_service_terakhir"] . " 10:00:00";
                    mysqli_stmt_bind_param($stmtSvc, "isss", $acId, $descSvc, $lokasi, $tglSvc);
                    mysqli_stmt_execute($stmtSvc);
                    mysqli_stmt_close($stmtSvc);
                }
            }
        }
    }

    $verEsc = mysqli_real_escape_string($conn, $ver);
    @mysqli_query($conn, "INSERT IGNORE INTO `schema_migrations` (`version`) VALUES ('{$verEsc}')");
    $alreadyCheckedInProcess = true;

    return true;
}
