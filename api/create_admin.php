<?php
/**
 * Seeder / Helper: Buat Akun Administrator Default
 * Monitoring AC - UNIMUS
 */

require_once __DIR__ . "/config.php";

$data = getRequestData();
$username = trim((string)($data["username"] ?? "admin"));
$nama     = trim((string)($data["nama"] ?? "Administrator"));
$password = (string)($data["password"] ?? "admin123");

$passwordHash = password_hash($password, PASSWORD_DEFAULT);

$cek = mysqli_prepare($conn, "SELECT id FROM users WHERE LOWER(username) = LOWER(?) LIMIT 1");
mysqli_stmt_bind_param($cek, "s", $username);
mysqli_stmt_execute($cek);
$result = mysqli_stmt_get_result($cek);

if ($result && mysqli_num_rows($result) > 0) {
    $row = mysqli_fetch_assoc($result);
    // Update password hash dan pastikan aktif
    $update = mysqli_prepare($conn, "UPDATE users SET password_hash = ?, role = 'administrator', status = 'Aktif', nama = ? WHERE id = ?");
    mysqli_stmt_bind_param($update, "ssi", $passwordHash, $nama, $row["id"]);
    mysqli_stmt_execute($update);
    mysqli_stmt_close($update);
    mysqli_stmt_close($cek);

    sendResponse(true, "Akun administrator '$username' sudah ada dan berhasil diperbarui passwordnya", [
        "username" => $username,
        "password" => $password,
        "role"     => "administrator"
    ]);
}
mysqli_stmt_close($cek);

$sql = mysqli_prepare(
    $conn,
    "INSERT INTO users (username, nim, nama, password_hash, role, status, created_at, updated_at)
     VALUES (?, NULL, ?, ?, 'administrator', 'Aktif', NOW(), NOW())"
);

mysqli_stmt_bind_param($sql, "sss", $username, $nama, $passwordHash);

if (!mysqli_stmt_execute($sql)) {
    $err = mysqli_stmt_error($sql);
    mysqli_stmt_close($sql);
    sendResponse(false, "Gagal membuat admin: " . $err, null, 500);
}

mysqli_stmt_close($sql);

sendResponse(true, "Administrator berhasil dibuat", [
    "username" => $username,
    "password" => $password,
    "role"     => "administrator"
], 201);
?>