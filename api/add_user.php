<?php
require_once __DIR__ . "/config.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    sendResponse(false, "Metode request harus POST", null, 405);
}

$data = getRequestData();

$nama     = trim((string)($data["nama"] ?? ""));
$username = trim((string)($data["username"] ?? ""));
$nim      = trim((string)($data["nim"] ?? ""));
$password = (string)($data["password"] ?? "");
$role     = trim(strtolower((string)($data["role"] ?? "mahasiswa")));
$status   = trim((string)($data["status"] ?? "Aktif"));

if ($nama === "") {
    sendResponse(false, "Nama lengkap wajib diisi", null, 400);
}

$roleValid = ["administrator", "petugas", "mahasiswa"];
if (!in_array($role, $roleValid, true)) {
    sendResponse(false, "Role pengguna tidak valid (pilih: administrator, petugas, atau mahasiswa)", null, 400);
}

if ($status !== "Aktif" && $status !== "Nonaktif") {
    $status = "Aktif";
}

if ($password === "") {
    sendResponse(false, "Password wajib diisi", null, 400);
}

if (strlen($password) < 4) {
    sendResponse(false, "Password minimal 4 karakter", null, 400);
}

// Atur field sesuai role
if ($role === "mahasiswa") {
    if ($nim === "") {
        sendResponse(false, "NIM mahasiswa wajib diisi", null, 400);
    }
    $username = null;
} else {
    if ($username === "") {
        sendResponse(false, "Username untuk " . $role . " wajib diisi", null, 400);
    }
    $nim = null;
}

// Cek duplikasi username
if ($username !== null) {
    $cekUsername = mysqli_prepare($conn, "SELECT id FROM users WHERE LOWER(username) = LOWER(?) LIMIT 1");
    mysqli_stmt_bind_param($cekUsername, "s", $username);
    mysqli_stmt_execute($cekUsername);
    $resU = mysqli_stmt_get_result($cekUsername);
    if ($resU && mysqli_num_rows($resU) > 0) {
        mysqli_stmt_close($cekUsername);
        sendResponse(false, "Username '$username' sudah digunakan", null, 409);
    }
    mysqli_stmt_close($cekUsername);
}

// Cek duplikasi NIM
if ($nim !== null) {
    $cekNim = mysqli_prepare($conn, "SELECT id FROM users WHERE nim = ? LIMIT 1");
    mysqli_stmt_bind_param($cekNim, "s", $nim);
    mysqli_stmt_execute($cekNim);
    $resN = mysqli_stmt_get_result($cekNim);
    if ($resN && mysqli_num_rows($resN) > 0) {
        mysqli_stmt_close($cekNim);
        sendResponse(false, "NIM '$nim' sudah terdaftar", null, 409);
    }
    mysqli_stmt_close($cekNim);
}

// Hash password dengan bcrypt
$passwordHash = password_hash($password, PASSWORD_DEFAULT);

$sql = mysqli_prepare(
    $conn,
    "INSERT INTO users (username, nim, nama, password_hash, role, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())"
);

if (!$sql) {
    sendResponse(false, "Gagal menyiapkan query tambah pengguna: " . mysqli_error($conn), null, 500);
}

mysqli_stmt_bind_param($sql, "ssssss", $username, $nim, $nama, $passwordHash, $role, $status);

if (!mysqli_stmt_execute($sql)) {
    $err = mysqli_stmt_error($sql);
    mysqli_stmt_close($sql);
    sendResponse(false, "Gagal menambahkan pengguna: " . $err, null, 500);
}

$idBaru = mysqli_insert_id($conn);
mysqli_stmt_close($sql);

$get = mysqli_prepare($conn, "SELECT id, username, nim, nama, role, status, created_at, updated_at FROM users WHERE id = ?");
mysqli_stmt_bind_param($get, "i", $idBaru);
mysqli_stmt_execute($get);
$userRow = mysqli_fetch_assoc(mysqli_stmt_get_result($get));
mysqli_stmt_close($get);

sendResponse(true, "Pengguna berhasil ditambahkan", $userRow, 201);
?>