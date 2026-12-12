<?php
/**
 * API Perbarui Data Pengguna (User Management)
 * Monitoring AC - UNIMUS
 */

require_once __DIR__ . "/config.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    sendResponse(false, "Metode request harus POST", null, 405);
}

$data = getRequestData();

$id       = (int)($data["id"] ?? 0);
$nama     = trim((string)($data["nama"] ?? ""));
$username = trim((string)($data["username"] ?? ""));
$nim      = trim((string)($data["nim"] ?? ""));
$role     = trim(strtolower((string)($data["role"] ?? "")));
$status   = trim((string)($data["status"] ?? "Aktif"));
$password = (string)($data["password"] ?? "");

if ($id <= 0) {
    sendResponse(false, "ID pengguna tidak valid", null, 400);
}

if ($nama === "") {
    sendResponse(false, "Nama pengguna wajib diisi", null, 400);
}

$roleValid = ["administrator", "petugas", "mahasiswa"];
if (!in_array($role, $roleValid, true)) {
    sendResponse(false, "Role pengguna tidak valid (pilih: administrator, petugas, atau mahasiswa)", null, 400);
}

if ($status !== "Aktif" && $status !== "Nonaktif") {
    $status = "Aktif";
}

// Cek keberadaan user
$cekUser = mysqli_prepare($conn, "SELECT id, username, nim, role FROM users WHERE id = ? LIMIT 1");
mysqli_stmt_bind_param($cekUser, "i", $id);
mysqli_stmt_execute($cekUser);
$resUser = mysqli_stmt_get_result($cekUser);

if (!$resUser || mysqli_num_rows($resUser) === 0) {
    mysqli_stmt_close($cekUser);
    sendResponse(false, "Pengguna tidak ditemukan", null, 404);
}
$currentUser = mysqli_fetch_assoc($resUser);
mysqli_stmt_close($cekUser);

// Atur field sesuai role
if ($role === "mahasiswa") {
    if ($nim === "") {
        sendResponse(false, "NIM wajib diisi untuk Mahasiswa", null, 400);
    }
    $username = null;
} else {
    if ($username === "") {
        sendResponse(false, "Username wajib diisi untuk " . $role, null, 400);
    }
    $nim = null;
}

// Cek duplikasi username pada user lain
if ($username !== null) {
    $cekU = mysqli_prepare($conn, "SELECT id FROM users WHERE LOWER(username) = LOWER(?) AND id != ? LIMIT 1");
    mysqli_stmt_bind_param($cekU, "si", $username, $id);
    mysqli_stmt_execute($cekU);
    $resU = mysqli_stmt_get_result($cekU);
    if ($resU && mysqli_num_rows($resU) > 0) {
        mysqli_stmt_close($cekU);
        sendResponse(false, "Username '$username' sudah digunakan pengguna lain", null, 409);
    }
    mysqli_stmt_close($cekU);
}

// Cek duplikasi NIM pada user lain
if ($nim !== null) {
    $cekN = mysqli_prepare($conn, "SELECT id FROM users WHERE nim = ? AND id != ? LIMIT 1");
    mysqli_stmt_bind_param($cekN, "si", $nim, $id);
    mysqli_stmt_execute($cekN);
    $resN = mysqli_stmt_get_result($cekN);
    if ($resN && mysqli_num_rows($resN) > 0) {
        mysqli_stmt_close($cekN);
        sendResponse(false, "NIM '$nim' sudah terdaftar pada pengguna lain", null, 409);
    }
    mysqli_stmt_close($cekN);
}

// Update dengan atau tanpa ganti password
if ($password !== "") {
    if (strlen($password) < 4) {
        sendResponse(false, "Password baru minimal 4 karakter", null, 400);
    }
    $hash = password_hash($password, PASSWORD_DEFAULT);
    $sql = mysqli_prepare(
        $conn,
        "UPDATE users 
         SET nama = ?, username = ?, nim = ?, role = ?, status = ?, password_hash = ?, updated_at = NOW() 
         WHERE id = ?"
    );
    mysqli_stmt_bind_param($sql, "ssssssi", $nama, $username, $nim, $role, $status, $hash, $id);
} else {
    $sql = mysqli_prepare(
        $conn,
        "UPDATE users 
         SET nama = ?, username = ?, nim = ?, role = ?, status = ?, updated_at = NOW() 
         WHERE id = ?"
    );
    mysqli_stmt_bind_param($sql, "sssssi", $nama, $username, $nim, $role, $status, $id);
}

if (!mysqli_stmt_execute($sql)) {
    $err = mysqli_stmt_error($sql);
    mysqli_stmt_close($sql);
    sendResponse(false, "Gagal memperbarui pengguna: " . $err, null, 500);
}
mysqli_stmt_close($sql);

sendResponse(true, "Data pengguna '$nama' berhasil diperbarui", [
    "id"       => $id,
    "nama"     => $nama,
    "username" => $username,
    "nim"      => $nim,
    "role"     => $role,
    "status"   => $status
]);
?>
