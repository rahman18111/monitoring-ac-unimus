<?php
/**
 * Seeder / Helper: Buat Akun Mahasiswa Default
 * Monitoring AC - UNIMUS
 */

require_once __DIR__ . "/config.php";

$data = getRequestData();
$nim      = trim((string)($data["nim"] ?? "123"));
$nama     = trim((string)($data["nama"] ?? "Rahman"));
$password = (string)($data["password"] ?? "a123");

$passwordHash = password_hash($password, PASSWORD_DEFAULT);

$cek = mysqli_prepare($conn, "SELECT id FROM users WHERE nim = ? LIMIT 1");
mysqli_stmt_bind_param($cek, "s", $nim);
mysqli_stmt_execute($cek);
$result = mysqli_stmt_get_result($cek);

if ($result && mysqli_num_rows($result) > 0) {
    $row = mysqli_fetch_assoc($result);
    // Update password hash dan pastikan status aktif
    $update = mysqli_prepare($conn, "UPDATE users SET password_hash = ?, role = 'mahasiswa', status = 'Aktif', nama = ? WHERE id = ?");
    mysqli_stmt_bind_param($update, "ssi", $passwordHash, $nama, $row["id"]);
    mysqli_stmt_execute($update);
    mysqli_stmt_close($update);
    mysqli_stmt_close($cek);

    sendResponse(true, "Akun mahasiswa NIM '$nim' sudah ada dan berhasil diperbarui passwordnya", [
        "nim"      => $nim,
        "nama"     => $nama,
        "password" => $password,
        "role"     => "mahasiswa"
    ]);
}
mysqli_stmt_close($cek);

$sql = mysqli_prepare(
    $conn,
    "INSERT INTO users (username, nim, nama, password_hash, role, status, created_at, updated_at)
     VALUES (NULL, ?, ?, ?, 'mahasiswa', 'Aktif', NOW(), NOW())"
);

mysqli_stmt_bind_param($sql, "sss", $nim, $nama, $passwordHash);

if (!mysqli_stmt_execute($sql)) {
    $err = mysqli_stmt_error($sql);
    mysqli_stmt_close($sql);
    sendResponse(false, "Gagal membuat akun mahasiswa: " . $err, null, 500);
}

mysqli_stmt_close($sql);

sendResponse(true, "Akun mahasiswa berhasil dibuat", [
    "nim"      => $nim,
    "nama"     => $nama,
    "password" => $password,
    "role"     => "mahasiswa"
], 201);
?>