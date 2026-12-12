<?php
/**
 * API Ambil Daftar Notifikasi Pengguna
 * Monitoring AC - UNIMUS
 */

require_once __DIR__ . "/config.php";

$userId = (int)($_GET["user_id"] ?? $_POST["user_id"] ?? 0);

if ($userId <= 0) {
    sendResponse(false, "User ID wajib disertakan", null, 400);
}

$stmt = mysqli_prepare(
    $conn,
    "SELECT n.*, a.kode_ac, a.gedung, a.ruangan 
     FROM notifikasi n
     LEFT JOIN ac a ON n.ac_id = a.id
     WHERE n.user_id = ?
     ORDER BY n.created_at DESC, n.id DESC
     LIMIT 50"
);
mysqli_stmt_bind_param($stmt, "i", $userId);
mysqli_stmt_execute($stmt);
$res = mysqli_stmt_get_result($stmt);

$notifications = [];
$unreadCount = 0;

while ($row = mysqli_fetch_assoc($res)) {
    if ((int)$row["is_read"] === 0) {
        $unreadCount++;
    }
    $notifications[] = $row;
}
mysqli_stmt_close($stmt);

sendResponse(true, "Notifikasi berhasil dimuat", [
    "unread_count"  => $unreadCount,
    "total"         => count($notifications),
    "notifications" => $notifications
]);
?>

