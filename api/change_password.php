<?php
/**
 * API Ganti Sandi / Password Pengguna
 * Monitoring AC - UNIMUS
 */

require_once __DIR__ . "/config.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    sendResponse(false, "Metode request harus POST", null, 405);
}

$data = getRequestData();

$userId      = (int)($data["user_id"] ?? $data["id"] ?? 0);
$oldPassword = (string)($data["old_password"] ?? $data["password_lama"] ?? "");
$newPassword = (string)($data["new_password"] ?? $data["password_baru"] ?? "");

if ($userId <= 0) {
    sendResponse(false, "ID pengguna tidak valid", null, 400);
}

if ($oldPassword === "") {
    sendResponse(false, "Password lama wajib diisi", null, 400);
}

if ($newPassword === "") {
    sendResponse(false, "Password baru wajib diisi", null, 400);
}

if (strlen($newPassword) < 4) {
    sendResponse(false, "Password baru minimal 4 karakter", null, 400);
}

// Ambil user dari database
$sql = mysqli_prepare($conn, "SELECT id, username, nim, nama, password_hash, role, status FROM users WHERE id = ? LIMIT 1");
mysqli_stmt_bind_param($sql, "i", $userId);
mysqli_stmt_execute($sql);
$result = mysqli_stmt_get_result($sql);

if (!$result || mysqli_num_rows($result) === 0) {
    mysqli_stmt_close($sql);
    sendResponse(false, "Pengguna tidak ditemukan", null, 404);
}

$user = mysqli_fetch_assoc($result);
mysqli_stmt_close($sql);

// Verifikasi password lama
$isOldValid = verifyAndUpgradePassword($oldPassword, $user["password_hash"], $user["id"], $conn);

if (!$isOldValid) {
    sendResponse(false, "Password lama yang Anda masukkan salah", null, 401);
}

// Hash password baru
$newHash = password_hash($newPassword, PASSWORD_DEFAULT);

$update = mysqli_prepare($conn, "UPDATE users SET password_hash = ?, updated_at = NOW() WHERE id = ?");
mysqli_stmt_bind_param($update, "si", $newHash, $userId);

if (!mysqli_stmt_execute($update)) {
    $err = mysqli_stmt_error($update);
    mysqli_stmt_close($update);
    sendResponse(false, "Gagal memperbarui password: " . $err, null, 500);
}

mysqli_stmt_close($update);

sendResponse(true, "Password berhasil diperbarui. Silakan gunakan password baru pada login berikutnya.", [
    "id"       => $user["id"],
    "username" => $user["username"],
    "nama"     => $user["nama"]
]);
?>
