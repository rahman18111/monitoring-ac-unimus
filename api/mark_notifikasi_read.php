<?php
/**
 * API Tandai Notifikasi Sudah Dibaca
 * Monitoring AC - UNIMUS
 */

require_once __DIR__ . "/config.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    sendResponse(false, "Metode request harus POST", null, 405);
}

$data = getRequestData();

$notifId = (int)($data["notifikasi_id"] ?? $data["id"] ?? 0);
$userId  = (int)($data["user_id"] ?? 0);

if ($notifId > 0) {
    // Tandai satu notifikasi
    $stmt = mysqli_prepare($conn, "UPDATE notifikasi SET is_read = 1 WHERE id = ?");
    mysqli_stmt_bind_param($stmt, "i", $notifId);
    mysqli_stmt_execute($stmt);
    mysqli_stmt_close($stmt);
    sendResponse(true, "Notifikasi ditandai telah dibaca");
} elseif ($userId > 0) {
    // Tandai semua notifikasi untuk user ini
    $stmt = mysqli_prepare($conn, "UPDATE notifikasi SET is_read = 1 WHERE user_id = ?");
    mysqli_stmt_bind_param($stmt, "i", $userId);
    mysqli_stmt_execute($stmt);
    mysqli_stmt_close($stmt);
    sendResponse(true, "Seluruh notifikasi ditandai telah dibaca");
} else {
    sendResponse(false, "Sertakan notifikasi_id atau user_id", null, 400);
}
?>

