<?php
/**
 * API Kirim Catatan / Komunikasi dalam Laporan Masalah
 * Monitoring AC - UNIMUS
 */

require_once __DIR__ . "/config.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    sendResponse(false, "Metode request harus POST", null, 405);
}

$data = getRequestData();

$laporanId = (int)($data["laporan_id"] ?? $data["id"] ?? 0);
$userId    = (int)($data["user_id"] ?? 0);
$pesan     = trim((string)($data["pesan"] ?? ""));

if ($laporanId <= 0 || $userId <= 0 || $pesan === "") {
    sendResponse(false, "laporan_id, user_id, dan pesan wajib diisi", null, 400);
}

// 1. Ambil data user
$stmtUser = mysqli_prepare($conn, "SELECT nama, role FROM users WHERE id = ? LIMIT 1");
mysqli_stmt_bind_param($stmtUser, "i", $userId);
mysqli_stmt_execute($stmtUser);
$resUser = mysqli_stmt_get_result($stmtUser);

if (!$resUser || mysqli_num_rows($resUser) === 0) {
    mysqli_stmt_close($stmtUser);
    sendResponse(false, "User tidak ditemukan", null, 404);
}

$user = mysqli_fetch_assoc($resUser);
mysqli_stmt_close($stmtUser);

// 2. Ambil data laporan
$stmtLap = mysqli_prepare($conn, "SELECT nomor_tiket, ac_id, user_id, teknisi_id, admin_id, status FROM laporan_masalah WHERE id = ? LIMIT 1");
mysqli_stmt_bind_param($stmtLap, "i", $laporanId);
mysqli_stmt_execute($stmtLap);
$resLap = mysqli_stmt_get_result($stmtLap);

if (!$resLap || mysqli_num_rows($resLap) === 0) {
    mysqli_stmt_close($stmtLap);
    sendResponse(false, "Laporan tidak ditemukan", null, 404);
}

$laporan = mysqli_fetch_assoc($resLap);
mysqli_stmt_close($stmtLap);

$senderRole = strtolower(trim((string)($user["role"] ?? "")));
if (!in_array($senderRole, ["administrator", "petugas", "teknisi"], true)) {
    sendResponse(false, "Diskusi 2 arah hanya tersedia untuk Admin dan Teknisi yang bertugas", null, 403);
}
if ($senderRole !== "administrator" && (int)($laporan["teknisi_id"] ?? 0) !== (int)$userId) {
    sendResponse(false, "Hanya teknisi yang ditugaskan yang dapat mengirim pesan diskusi pada laporan ini", null, 403);
}

// 3. Tambahkan ke riwayat komunikasi
$ok = addLaporanLog(
    $conn,
    $laporanId,
    $userId,
    $user["role"],
    $user["nama"],
    "Catatan Komunikasi",
    $pesan,
    $laporan["status"],
    $laporan["status"]
);

if ($ok) {
    $tiketLabel = $laporan["nomor_tiket"] ?: ("#" . $laporanId);
    // Notifikasi 2 arah hanya antara Admin dan Teknisi yang ditugaskan (tidak dikirim ke Pelapor)
    if ($senderRole === "administrator") {
        if (!empty($laporan["teknisi_id"])) {
            createNotification(
                $conn,
                (int)$laporan["teknisi_id"],
                "Pesan Admin ({$tiketLabel})",
                "Admin ({$user['nama']}): \"{$pesan}\"",
                "info",
                $laporanId,
                (int)$laporan["ac_id"]
            );
        }
    } else {
        notifyAdmins(
            $conn,
            "Pesan Teknisi ({$tiketLabel})",
            "Teknisi {$user['nama']}: \"{$pesan}\"",
            "info",
            $laporanId,
            (int)$laporan["ac_id"]
        );
    }

    sendResponse(true, "Catatan berhasil ditambahkan", [
        "laporan_id" => $laporanId,
        "user_id"    => $userId,
        "nama"       => $user["nama"],
        "pesan"      => $pesan,
        "created_at" => date("Y-m-d H:i:s")
    ]);
} else {
    sendResponse(false, "Gagal menyimpan catatan", null, 500);
}
?>

