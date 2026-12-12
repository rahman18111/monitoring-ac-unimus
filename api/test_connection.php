<?php
/**
 * Test Connection & Diagnostics Endpoint
 * Monitoring AC - UNIMUS
 */

require_once __DIR__ . "/config.php";

$dbNameResult = mysqli_query($conn, "SELECT DATABASE() AS database_name");
$dbNameRow = $dbNameResult ? mysqli_fetch_assoc($dbNameResult) : ["database_name" => $db];

// Cek tabel users
$checkUsers = mysqli_query($conn, "SHOW TABLES LIKE 'users'");
$usersExists = ($checkUsers && mysqli_num_rows($checkUsers) > 0);

$totalUsers = 0;
$userRoles = [];
if ($usersExists) {
    $resCount = mysqli_query($conn, "SELECT COUNT(*) AS total FROM users");
    if ($resCount) {
        $r = mysqli_fetch_assoc($resCount);
        $totalUsers = (int)$r["total"];
    }

    $resRoles = mysqli_query($conn, "SELECT role, COUNT(*) as count FROM users GROUP BY role");
    if ($resRoles) {
        while ($roleRow = mysqli_fetch_assoc($resRoles)) {
            $userRoles[$roleRow["role"] ?: "unassigned"] = (int)$roleRow["count"];
        }
    }
}

// Cek tabel ac
$checkAC = mysqli_query($conn, "SHOW TABLES LIKE 'ac'");
$acExists = ($checkAC && mysqli_num_rows($checkAC) > 0);

$totalAC = 0;
$acStatuses = [];
if ($acExists) {
    $resCount = mysqli_query($conn, "SELECT COUNT(*) AS total FROM ac");
    if ($resCount) {
        $r = mysqli_fetch_assoc($resCount);
        $totalAC = (int)$r["total"];
    }

    $resStat = mysqli_query($conn, "SELECT status, COUNT(*) as count FROM ac GROUP BY status");
    if ($resStat) {
        while ($statRow = mysqli_fetch_assoc($resStat)) {
            $acStatuses[$statRow["status"]] = (int)$statRow["count"];
        }
    }
}

// Ambil IP Server
$serverIp = $_SERVER["SERVER_ADDR"] ?? gethostbyname(gethostname());

sendResponse(true, "Koneksi database berhasil & server API siap melayani request.", [
    "server" => [
        "php_version"    => PHP_VERSION,
        "mysql_version"  => mysqli_get_server_info($conn),
        "server_ip"      => $serverIp,
        "host"           => $host,
        "port"           => $port,
        "user"           => $user,
        "timezone"       => date_default_timezone_get(),
        "server_time"    => date("Y-m-d H:i:s")
    ],
    "database" => [
        "name"           => $dbNameRow["database_name"],
        "connected"      => true,
        "charset"        => mysqli_character_set_name($conn)
    ],
    "tables" => [
        "users" => [
            "exists"     => $usersExists,
            "total_data" => $totalUsers,
            "roles"      => $userRoles
        ],
        "ac" => [
            "exists"     => $acExists,
            "total_data" => $totalAC,
            "statuses"   => $acStatuses
        ]
    ]
], 200);
?>