<?php
/**
 * API Hapus Pengguna (User Management)
 * Monitoring AC - UNIMUS
 */

require_once __DIR__ . "/config.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    sendResponse(false, "Metode request harus POST", null, 405);
}

$data = getRequestData();
$id = (int)($data["id"] ?? 0);

if ($id <= 0) {
    sendResponse(false, "ID pengguna tidak valid", null, 400);
}

if ($id === 1) {
    sendResponse(false, "Akun Administrator Utama (ID 1) tidak boleh dihapus demi keamanan sistem", null, 403);
}

// Cek pengguna
$cek = mysqli_prepare($conn, "SELECT id, nama, username, role FROM users WHERE id = ? LIMIT 1");
mysqli_stmt_bind_param($cek, "i", $id);
mysqli_stmt_execute($cek);
$res = mysqli_stmt_get_result($cek);

if (!$res || mysqli_num_rows($res) === 0) {
    mysqli_stmt_close($cek);
    sendResponse(false, "Pengguna tidak ditemukan", null, 404);
}
$user = mysqli_fetch_assoc($res);
mysqli_stmt_close($cek);

// Hapus user
$del = mysqli_prepare($conn, "DELETE FROM users WHERE id = ?");
mysqli_stmt_bind_param($del, "i", $id);

if (!mysqli_stmt_execute($del)) {
    $err = mysqli_stmt_error($del);
    mysqli_stmt_close($del);
    sendResponse(false, "Gagal menghapus pengguna: " . $err, null, 500);
}
mysqli_stmt_close($del);

sendResponse(true, "Pengguna '" . $user["nama"] . "' berhasil dihapus dari sistem", [
    "id"   => $id,
    "nama" => $user["nama"]
]);
?>
