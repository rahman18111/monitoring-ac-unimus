<?php
/**
 * API Ambil Seluruh Data Pengguna (User Management)
 * Monitoring AC - UNIMUS
 */

require_once __DIR__ . "/config.php";

$search = isset($_GET["search"]) ? trim((string)$_GET["search"]) : "";
$role   = isset($_GET["role"]) ? trim(strtolower((string)$_GET["role"])) : "semua";
$status = isset($_GET["status"]) ? trim((string)$_GET["status"]) : "semua";

$query = "SELECT id, username, nim, nama, role, status, created_at, updated_at FROM users WHERE 1=1";
$params = [];
$types  = "";

if ($role !== "" && $role !== "semua") {
    $query .= " AND role = ?";
    $params[] = $role;
    $types .= "s";
}

if ($status !== "" && strtolower($status) !== "semua") {
    $query .= " AND status = ?";
    $params[] = $status;
    $types .= "s";
}

if ($search !== "") {
    $like = "%" . $search . "%";
    $query .= " AND (nama LIKE ? OR username LIKE ? OR nim LIKE ?)";
    $params[] = $like;
    $params[] = $like;
    $params[] = $like;
    $types .= "sss";
}

$query .= " ORDER BY id ASC";

$stmt = mysqli_prepare($conn, $query);

if (!empty($params)) {
    mysqli_stmt_bind_param($stmt, $types, ...$params);
}

mysqli_stmt_execute($stmt);
$result = mysqli_stmt_get_result($stmt);

$users = [];
if ($result) {
    while ($row = mysqli_fetch_assoc($result)) {
        $users[] = [
            "id"         => (int)$row["id"],
            "username"   => $row["username"],
            "nim"        => $row["nim"],
            "nama"       => $row["nama"],
            "role"       => $row["role"],
            "status"     => $row["status"],
            "created_at" => $row["created_at"],
            "updated_at" => $row["updated_at"]
        ];
    }
}
mysqli_stmt_close($stmt);

sendResponse(true, "Data pengguna berhasil diambil", $users);
?>
