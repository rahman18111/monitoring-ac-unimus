<?php
/**
 * API Mengambil Data AC
 * Monitoring AC - UNIMUS
 */

require_once __DIR__ . "/config.php";

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    sendResponse(false, "Metode request harus GET", null, 405);
}

// ==================================================
// UPDATE STATUS AC JATUH TEMPO OTOMATIS
// ==================================================
$sqlStatus = "
    UPDATE ac
    SET
        status = 'Perlu Service',
        terakhir_update = NOW()
    WHERE
        status = 'Beroperasi'
        AND tanggal_service_berikutnya IS NOT NULL
        AND tanggal_service_berikutnya <= CURDATE()
";
mysqli_query($conn, $sqlStatus);

// ==================================================
// FILTER & QUERY AC
// ==================================================
$whereClauses = [];
$params = [];
$paramTypes = "";

// Filter by ID
if (!empty($_GET["id"])) {
    $whereClauses[] = "id = ?";
    $params[] = (int)$_GET["id"];
    $paramTypes .= "i";
}

// Filter by Status
if (!empty($_GET["status"])) {
    $whereClauses[] = "status = ?";
    $params[] = $_GET["status"];
    $paramTypes .= "s";
}

// Filter by Gedung
if (!empty($_GET["gedung"])) {
    $whereClauses[] = "gedung = ?";
    $params[] = $_GET["gedung"];
    $paramTypes .= "s";
}

// Search keyword
if (!empty($_GET["search"])) {
    $keyword = "%" . trim($_GET["search"]) . "%";
    $whereClauses[] = "(kode_ac LIKE ? OR gedung LIKE ? OR ruangan LIKE ? OR merk LIKE ?)";
    $params[] = $keyword;
    $params[] = $keyword;
    $params[] = $keyword;
    $params[] = $keyword;
    $paramTypes .= "ssss";
}

$sql = "
    SELECT
        id,
        kode_ac,
        qr_code,
        gedung,
        lantai,
        ruangan,
        merk,
        kapasitas,
        kondisi_awal,
        status,
        tanggal_masuk,
        tanggal_mulai_operasi,
        tanggal_service_terakhir,
        tanggal_mulai_service,
        tanggal_selesai_service,
        tanggal_service_berikutnya,
        interval_service,
        terakhir_update
    FROM ac
";

if (!empty($whereClauses)) {
    $sql .= " WHERE " . implode(" AND ", $whereClauses);
}

$sql .= " ORDER BY id ASC";

$stmt = mysqli_prepare($conn, $sql);

if (!$stmt) {
    sendResponse(false, "Gagal menyiapkan query data AC: " . mysqli_error($conn), null, 500);
}

if (!empty($params)) {
    mysqli_stmt_bind_param($stmt, $paramTypes, ...$params);
}

if (!mysqli_stmt_execute($stmt)) {
    sendResponse(false, "Gagal mengeksekusi query: " . mysqli_stmt_error($stmt), null, 500);
}

$result = mysqli_stmt_get_result($stmt);
$data = [];

while ($row = mysqli_fetch_assoc($result)) {
    $data[] = [
        "id"                         => (int)$row["id"],
        "kode_ac"                    => $row["kode_ac"],
        "qr_code"                    => $row["qr_code"] ?: $row["kode_ac"],
        "kode"                       => $row["kode_ac"],
        "nama"                       => $row["kode_ac"],
        "gedung"                     => $row["gedung"],
        "lantai"                     => (string)$row["lantai"],
        "ruangan"                    => $row["ruangan"],
        "lokasi"                     => $row["gedung"] . " • Lantai " . $row["lantai"] . " • Ruang " . $row["ruangan"],
        "merk"                       => $row["merk"],
        "kapasitas"                  => $row["kapasitas"],
        "kondisi_awal"               => $row["kondisi_awal"] ?? "Baik",
        "pk"                         => $row["kapasitas"],
        "status"                     => $row["status"],
        "tanggal_masuk"              => $row["tanggal_masuk"],
        "tanggal_mulai_operasi"      => $row["tanggal_mulai_operasi"],
        "tanggal_service_terakhir"   => $row["tanggal_service_terakhir"],
        "tanggal_mulai_service"      => $row["tanggal_mulai_service"],
        "tanggal_selesai_service"    => $row["tanggal_selesai_service"],
        "tanggal_service_berikutnya" => $row["tanggal_service_berikutnya"],
        "interval_service"           => (int)$row["interval_service"],
        "terakhir_update"            => $row["terakhir_update"]
    ];
}

mysqli_stmt_close($stmt);

sendResponse(true, "Data AC berhasil diambil", $data, 200, [
    "total" => count($data)
]);
?>