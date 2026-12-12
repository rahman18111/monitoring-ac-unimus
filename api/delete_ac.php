<?php
/**
 * API Hapus Unit AC
 * Monitoring AC - UNIMUS
 */

require_once __DIR__ . "/config.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    sendResponse(false, "Metode request harus POST", null, 405);
}

$data = getRequestData();
$id = (int)($data["id"] ?? 0);

$callerRole = strtolower(trim((string)($data["role"] ?? $data["user_role"] ?? "")));
if ($callerRole === "mahasiswa") {
    sendResponse(false, "Mahasiswa tidak memiliki izin untuk menghapus data unit AC", null, 403);
}

if ($id <= 0) {
    sendResponse(false, "ID AC tidak valid", null, 400);
}

// Cek apakah data AC ada
$cek = mysqli_prepare($conn, "SELECT id, kode_ac FROM ac WHERE id = ? LIMIT 1");
mysqli_stmt_bind_param($cek, "i", $id);
mysqli_stmt_execute($cek);
$result = mysqli_stmt_get_result($cek);

if (!$result || mysqli_num_rows($result) === 0) {
    mysqli_stmt_close($cek);
    sendResponse(false, "Data AC tidak ditemukan", null, 404);
}

$ac = mysqli_fetch_assoc($result);
mysqli_stmt_close($cek);

// Hapus AC
$sql = mysqli_prepare($conn, "DELETE FROM ac WHERE id = ?");
mysqli_stmt_bind_param($sql, "i", $id);

if (!mysqli_stmt_execute($sql)) {
    $err = mysqli_stmt_error($sql);
    mysqli_stmt_close($sql);
    sendResponse(false, "Gagal menghapus data AC: " . $err, null, 500);
}

mysqli_stmt_close($sql);

sendResponse(true, "Data AC " . $ac["kode_ac"] . " berhasil dihapus", [
    "id" => $id,
    "kode_ac" => $ac["kode_ac"]
]);
?>