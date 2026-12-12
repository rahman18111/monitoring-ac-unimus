<?php
/**
 * API Login Web Portal (Administrator & Teknisi)
 * Monitoring AC - UNIMUS
 */

require_once __DIR__ . "/config.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    sendResponse(false, "Metode request harus POST", null, 405);
}

$data = getRequestData();

$username = trim((string)($data["username"] ?? $data["login"] ?? ""));
$password = (string)($data["password"] ?? "");

if ($username === "") {
    sendResponse(false, "Username wajib diisi", null, 400);
}

if ($password === "") {
    sendResponse(false, "Password wajib diisi", null, 400);
}

$sql = mysqli_prepare(
    $conn,
    "SELECT id, username, nim, nama, password_hash, role, status
     FROM users
     WHERE LOWER(username) = LOWER(?) OR nim = ?
     LIMIT 1"
);

if (!$sql) {
    sendResponse(false, "Gagal menyiapkan query: " . mysqli_error($conn), null, 500);
}

mysqli_stmt_bind_param($sql, "ss", $username, $username);
mysqli_stmt_execute($sql);
$result = mysqli_stmt_get_result($sql);

if (!$result || mysqli_num_rows($result) === 0) {
    mysqli_stmt_close($sql);
    sendResponse(false, "Pengguna tidak ditemukan", null, 401);
}

$user = mysqli_fetch_assoc($result);
mysqli_stmt_close($sql);

if (strtolower($user["status"]) !== "aktif") {
    sendResponse(false, "Akun Anda saat ini dinonaktifkan oleh administrator", null, 403);
}

$role = strtolower($user["role"]);

// Portal Web hanya dapat diakses penuh oleh Administrator
if ($role !== "administrator") {
    if ($role === "petugas") {
        sendResponse(false, "Portal Web ini khusus untuk Administrator. Teknisi silakan login melalui Aplikasi Mobile Monitoring AC UNIMUS", null, 403);
    } elseif ($role === "mahasiswa") {
        sendResponse(false, "Portal Web ini khusus untuk Administrator. Mahasiswa silakan login melalui Aplikasi Mobile Monitoring AC UNIMUS", null, 403);
    } else {
        sendResponse(false, "Akun Anda tidak memiliki hak akses Administrator ke portal Web ini", null, 403);
    }
}

// Verifikasi password
$isPasswordValid = verifyAndUpgradePassword($password, $user["password_hash"], $user["id"], $conn);

if (!$isPasswordValid) {
    sendResponse(false, "Password yang Anda masukkan salah", null, 401);
}

$userData = [
    "id"       => (int)$user["id"],
    "username" => $user["username"],
    "nim"      => $user["nim"],
    "nama"     => $user["nama"],
    "role"     => $user["role"],
    "status"   => $user["status"]
];

$roleLabel = ($role === "administrator") ? "Administrator" : "Teknisi AC";
sendResponse(true, "Login $roleLabel berhasil", $userData, 200, [
    "user" => $userData
]);
?>
