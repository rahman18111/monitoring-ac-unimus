<?php
/**
 * API Login Pengguna (Mahasiswa, Petugas / Teknisi, Administrator)
 * Monitoring AC - UNIMUS
 */

require_once __DIR__ . "/config.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    sendResponse(false, "Metode request harus POST", null, 405);
}

$data = getRequestData();

// Mengambil identifier login (bisa dikirim via 'login', 'username', atau 'nim')
$login = trim((string)($data["login"] ?? $data["username"] ?? $data["nim"] ?? ""));
$password = (string)($data["password"] ?? "");
$selectedRoleRaw = strtolower(trim((string)($data["selected_role"] ?? $data["expected_role"] ?? "")));

function normalizeLoginRole($role) {
    $r = strtolower(trim((string)$role));
    $map = [
        "admin"         => "administrator",
        "administrator" => "administrator",
        "teknisi"       => "petugas",
        "petugas"       => "petugas",
        "pelapor"       => "mahasiswa",
        "mahasiswa"     => "mahasiswa",
    ];
    return $map[$r] ?? $r;
}

function getLoginRoleLabel($normalizedRole) {
    $labels = [
        "administrator" => "Admin",
        "petugas"       => "Teknisi",
        "mahasiswa"     => "Pelapor",
    ];
    return $labels[$normalizedRole] ?? "Pengguna";
}

// Validasi input
if ($login === "") {
    sendResponse(false, "NIM atau Username wajib diisi", null, 400);
}

if ($password === "") {
    sendResponse(false, "Password wajib diisi", null, 400);
}

// Query pencarian user berdasarkan username ATAU nim
$sql = mysqli_prepare(
    $conn,
    "SELECT id, username, nim, nama, password_hash, role, status
     FROM users
     WHERE LOWER(username) = LOWER(?) OR nim = ?
     LIMIT 1"
);

if (!$sql) {
    sendResponse(false, "Gagal menyiapkan query login: " . mysqli_error($conn), null, 500);
}

mysqli_stmt_bind_param($sql, "ss", $login, $login);

if (!mysqli_stmt_execute($sql)) {
    sendResponse(false, "Gagal menjalankan query login: " . mysqli_stmt_error($sql), null, 500);
}

$result = mysqli_stmt_get_result($sql);

if (!$result || mysqli_num_rows($result) === 0) {
    mysqli_stmt_close($sql);
    sendResponse(false, "NIM atau Username tidak ditemukan", null, 401);
}

$user = mysqli_fetch_assoc($result);
mysqli_stmt_close($sql);

// Cek status akun
if (strtolower($user["status"]) !== "aktif") {
    sendResponse(false, "Akun Anda saat ini dinonaktifkan. Silakan hubungi administrator.", null, 403);
}

// Cek dan validasi password (dengan fallback & auto re-hash)
$isPasswordValid = verifyAndUpgradePassword($password, $user["password_hash"], $user["id"], $conn);

if (!$isPasswordValid) {
    sendResponse(false, "Password yang Anda masukkan salah", null, 401);
}

$actualRole = normalizeLoginRole(!empty($user["role"]) ? $user["role"] : "petugas");

// Tolak login jika tab akses yang dipilih tidak sesuai dengan peran akun di database
if ($selectedRoleRaw !== "") {
    $expectedRole = normalizeLoginRole($selectedRoleRaw);
    if ($actualRole !== $expectedRole) {
        $actualLabel = getLoginRoleLabel($actualRole);
        $expectedLabel = getLoginRoleLabel($expectedRole);
        sendResponse(
            false,
            "Akses ditolak. Akun ini terdaftar sebagai {$actualLabel} dan tidak dapat masuk melalui menu {$expectedLabel}.",
            null,
            403
        );
    }
}

// Sukses login
$userData = [
    "id"       => (int)$user["id"],
    "username" => $user["username"],
    "nim"      => $user["nim"],
    "nama"     => $user["nama"],
    "role"     => !empty($user["role"]) ? $user["role"] : "petugas",
    "status"   => $user["status"]
];

sendResponse(true, "Login berhasil", $userData, 200, [
    "user" => $userData
]);
?>