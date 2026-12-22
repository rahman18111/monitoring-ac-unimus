<?php
/**
 * Konfigurasi Database & Helper API Monitoring AC
 * Universitas Muhammadiyah Semarang
 */

// ==========================================
// TIMEZONE & HEADERS (CORS & JSON)
// ==========================================
date_default_timezone_set("Asia/Jakarta");

// Header CORS
if (!headers_sent()) {
    header("Access-Control-Allow-Origin: *");
    header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
    header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With, Accept");
    header("Content-Type: application/json; charset=UTF-8");
}

// Tangani Preflight Request OPTIONS
if (isset($_SERVER["REQUEST_METHOD"]) && $_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit();
}

// ==========================================
// KONFIGURASI DATABASE
// ==========================================
// Mendukung konfigurasi lokal default maupun environment / sandi database khusus
$host = getenv("DB_HOST") ?: "localhost";
$user = getenv("DB_USER") ?: "root";
$pass = getenv("DB_PASS") !== false ? getenv("DB_PASS") : "";
$db   = getenv("DB_NAME") ?: "monitoring_ac";
$port = (int)(getenv("DB_PORT") ?: 3306);

// ==========================================
// KONEKSI DATABASE
// ==========================================
mysqli_report(MYSQLI_REPORT_OFF);

$conn = @mysqli_connect($host, $user, $pass, $db, $port);

if (!$conn) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Gagal terhubung ke database MySQL. Pastikan MySQL di XAMPP aktif dan sandi/nama database sesuai.",
        "error"   => mysqli_connect_error(),
        "config"  => [
            "host" => $host,
            "user" => $user,
            "database" => $db,
            "port" => $port
        ]
    ], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    exit();
}

// Set Charset
mysqli_set_charset($conn, "utf8mb4");

// ==========================================
// AUTO-MIGRATION (SCHEMA & FITUR BARU)
// ==========================================
require_once __DIR__ . "/db_migrate.php";
if (function_exists('runMonitoringACMigration')) {
    runMonitoringACMigration($conn);
}

// ==========================================
// HELPER FUNCTIONS
// ==========================================

/**
 * Kirim respons JSON terstandarisasi
 */
if (!function_exists('sendResponse')) {
    function sendResponse($success, $message, $data = null, $statusCode = 200, $extra = []) {
        http_response_code($statusCode);
        $payload = array_merge([
            "success" => (bool)$success,
            "message" => (string)$message
        ], $extra);

        if ($data !== null) {
            $payload["data"] = $data;
        }

        echo json_encode($payload, JSON_UNESCAPED_UNICODE);
        exit();
    }
}

/**
 * Ambil input JSON dari request body atau $_POST
 */
if (!function_exists('getRequestData')) {
    function getRequestData() {
        $raw = file_get_contents("php://input");
        if (empty($raw) && php_sapi_name() === 'cli') {
            $raw = @file_get_contents("php://stdin");
        }
        $json = json_decode($raw, true);
        if (is_array($json)) {
            return $json;
        }
        if (!empty($_POST)) {
            return $_POST;
        }
        return [];
    }
}

/**
 * Verifikasi password pengguna dengan dukungan bcrypt dan fallback otomatis upgrade
 */
if (!function_exists('verifyAndUpgradePassword')) {
    function verifyAndUpgradePassword($inputPassword, $storedHash, $userId = null, $conn = null) {
        if (empty($storedHash) || empty($inputPassword)) {
            return false;
        }

        // 1. Standar password_verify (Bcrypt / Argon2)
        if (password_verify($inputPassword, $storedHash)) {
            return true;
        }

        // 2. Fallback migrasi: jika di database masih berupa teks biasa atau hash lama
        $isMatch = ($storedHash === $inputPassword) ||
                   ($storedHash === md5($inputPassword)) ||
                   ($storedHash === sha1($inputPassword));

        if ($isMatch && $userId && $conn) {
            // Upgrade otomatis ke hash standar bcrypt
            $newHash = password_hash($inputPassword, PASSWORD_DEFAULT);
            $stmt = mysqli_prepare($conn, "UPDATE users SET password_hash = ? WHERE id = ?");
            if ($stmt) {
                mysqli_stmt_bind_param($stmt, "si", $newHash, $userId);
                mysqli_stmt_execute($stmt);
                mysqli_stmt_close($stmt);
            }
        }

        return $isMatch;
    }
}

/**
 * Catat peristiwa ke Riwayat AC terpusat secara permanen
 */
if (!function_exists('addACHistory')) {
    function addACHistory($conn, $acId, $jenisPeristiwa, $judul, $deskripsi, $extra = []) {
        if (!$conn || empty($acId)) return false;

        $laporanId      = !empty($extra["laporan_id"]) ? (int)$extra["laporan_id"] : null;
        $nomorTiket     = $extra["nomor_tiket"] ?? null;
        $lokasi         = $extra["lokasi"] ?? null;
        $kondisiSebelum = $extra["kondisi_sebelum"] ?? null;
        $kondisiSesudah = $extra["kondisi_sesudah"] ?? null;
        $tindakan       = $extra["tindakan"] ?? null;
        $komponen       = $extra["komponen_diganti"] ?? null;
        $teknisiId      = !empty($extra["teknisi_id"]) ? (int)$extra["teknisi_id"] : null;
        $namaTeknisi    = $extra["nama_teknisi"] ?? null;
        $adminId        = !empty($extra["admin_id"]) ? (int)$extra["admin_id"] : null;
        $namaAdmin      = $extra["nama_admin"] ?? null;
        $fotoSebelum    = $extra["foto_sebelum"] ?? null;
        $fotoSesudah    = $extra["foto_sesudah"] ?? null;
        $catatan        = $extra["catatan"] ?? null;
        $statusValidasi = !empty($extra["status_validasi"]) ? $extra["status_validasi"] : "Tervalidasi";

        // Jika lokasi belum ada, ambil otomatis dari data unit AC
        if (empty($lokasi)) {
            $q = mysqli_query($conn, "SELECT gedung, lantai, ruangan FROM ac WHERE id = " . (int)$acId . " LIMIT 1");
            if ($q && $r = mysqli_fetch_assoc($q)) {
                $lokasi = "Gedung {$r['gedung']}, Lantai {$r['lantai']}, Ruang {$r['ruangan']}";
            }
        }

        // Ambil nomor tiket otomatis jika ada laporan_id
        if (empty($nomorTiket) && $laporanId) {
            $qTik = mysqli_query($conn, "SELECT nomor_tiket FROM laporan_masalah WHERE id = " . (int)$laporanId . " LIMIT 1");
            if ($qTik && $rTik = mysqli_fetch_assoc($qTik)) {
                $nomorTiket = $rTik["nomor_tiket"];
            }
        }

        $stmt = mysqli_prepare($conn, "INSERT INTO riwayat_ac 
            (ac_id, laporan_id, nomor_tiket, jenis_peristiwa, judul, deskripsi, lokasi, kondisi_sebelum, kondisi_sesudah, 
             tindakan, komponen_diganti, teknisi_id, nama_teknisi, admin_id, nama_admin, foto_sebelum, foto_sesudah, catatan, status_validasi, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())");
        
        if (!$stmt) return false;

        mysqli_stmt_bind_param(
            $stmt,
            "iissssssssssiisssss",
            $acId,
            $laporanId,
            $nomorTiket,
            $jenisPeristiwa,
            $judul,
            $deskripsi,
            $lokasi,
            $kondisiSebelum,
            $kondisiSesudah,
            $tindakan,
            $komponen,
            $teknisiId,
            $namaTeknisi,
            $adminId,
            $namaAdmin,
            $fotoSebelum,
            $fotoSesudah,
            $catatan,
            $statusValidasi
        );

        $ok = mysqli_stmt_execute($stmt);
        mysqli_stmt_close($stmt);
        return $ok;
    }
}

/**
 * Catat alur log progres & komunikasi tiket laporan
 */
if (!function_exists('addLaporanLog')) {
    function addLaporanLog($conn, $laporanId, $userId, $role, $namaUser, $tahap, $pesan, $statusSebelum = null, $statusSesudah = null, $lampiran = null) {
        if (!$conn || empty($laporanId)) return false;

        $stmt = mysqli_prepare($conn, "INSERT INTO riwayat_laporan_komunikasi 
            (laporan_id, user_id, role, nama_user, tahap, status_sebelum, status_sesudah, pesan, lampiran, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())");
        
        if (!$stmt) return false;

        mysqli_stmt_bind_param($stmt, "iisssssss", $laporanId, $userId, $role, $namaUser, $tahap, $statusSebelum, $statusSesudah, $pesan, $lampiran);
        $ok = mysqli_stmt_execute($stmt);
        mysqli_stmt_close($stmt);
        return $ok;
    }
}

/**
 * Buat notifikasi pengguna
 */
if (!function_exists('createNotification')) {
    function createNotification($conn, $userId, $judul, $pesan, $tipe = 'info', $laporanId = null, $acId = null) {
        if (!$conn || empty($userId)) return false;

        $laporanId = !empty($laporanId) ? (int)$laporanId : null;
        $acId      = !empty($acId) ? (int)$acId : null;

        $stmt = mysqli_prepare($conn, "INSERT INTO notifikasi 
            (user_id, laporan_id, ac_id, judul, pesan, tipe, is_read, created_at)
            VALUES (?, ?, ?, ?, ?, ?, 0, NOW())");
        
        if (!$stmt) return false;

        mysqli_stmt_bind_param($stmt, "iiisss", $userId, $laporanId, $acId, $judul, $pesan, $tipe);
        $ok = mysqli_stmt_execute($stmt);
        mysqli_stmt_close($stmt);
        return $ok;
    }
}

/**
 * Validasi peran pemanggil untuk aksi mutasi data AC secara konsisten
 */
if (!function_exists('enforceAcMutationRole')) {
    function enforceAcMutationRole($data, $aksi = "", $allowTeknisi = true) {
        $callerRole = strtolower(trim((string)($data["role"] ?? $data["user_role"] ?? "")));
        if ($callerRole === "mahasiswa" || $callerRole === "pelapor") {
            sendResponse(false, "Pelapor tidak memiliki izin untuk mengubah atau mengelola data unit AC", null, 403);
        }
        if ($callerRole === "petugas" || $callerRole === "teknisi") {
            if (!$allowTeknisi) {
                sendResponse(false, "Teknisi tidak memiliki izin untuk aksi ini. Hanya Administrator yang berwenang.", null, 403);
            }
            $newStatus = strtolower(trim((string)($data["status"] ?? "")));
            if (
                in_array($aksi, ["selesai_service", "selesai_perbaikan", "update_data"], true) ||
                $newStatus === "beroperasi"
            ) {
                sendResponse(false, "Teknisi tidak diizinkan mengubah data master AC atau menetapkan status Beroperasi secara langsung tanpa validasi Administrator", null, 403);
            }
        }
    }
}

/**
 * Kirim notifikasi ke seluruh Administrator
 */
if (!function_exists('notifyAdmins')) {
    function notifyAdmins($conn, $judul, $pesan, $tipe = 'info', $laporanId = null, $acId = null) {
        if (!$conn) return false;
        $res = mysqli_query($conn, "SELECT id FROM users WHERE role = 'administrator' AND status = 'Aktif'");
        if ($res) {
            while ($admin = mysqli_fetch_assoc($res)) {
                createNotification($conn, (int)$admin["id"], $judul, $pesan, $tipe, $laporanId, $acId);
            }
        }
        return true;
    }
}
?>