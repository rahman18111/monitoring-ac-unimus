<?php
/**
 * API Riwayat Terpusat Pemeliharaan Unit AC
 * Monitoring AC - UNIMUS
 *
 * Parameter:
 * - ac_id (int) ATAU kode_ac (string)
 */

require_once __DIR__ . "/config.php";

$acId   = (int)($_GET["ac_id"] ?? $_POST["ac_id"] ?? 0);
$kodeAc = trim((string)($_GET["kode_ac"] ?? $_POST["kode_ac"] ?? ""));

if ($acId <= 0 && $kodeAc === "") {
    sendResponse(false, "Parameter ac_id atau kode_ac wajib disertakan", null, 400);
}

// 1. Ambil data unit AC
if ($acId > 0) {
    $stmtAc = mysqli_prepare($conn, "SELECT * FROM ac WHERE id = ? LIMIT 1");
    mysqli_stmt_bind_param($stmtAc, "i", $acId);
} else {
    $stmtAc = mysqli_prepare($conn, "SELECT * FROM ac WHERE kode_ac = ? LIMIT 1");
    mysqli_stmt_bind_param($stmtAc, "s", $kodeAc);
}

mysqli_stmt_execute($stmtAc);
$resAc = mysqli_stmt_get_result($stmtAc);

if (!$resAc || mysqli_num_rows($resAc) === 0) {
    mysqli_stmt_close($stmtAc);
    sendResponse(false, "Unit AC tidak ditemukan", null, 404);
}

$ac = mysqli_fetch_assoc($resAc);
mysqli_stmt_close($stmtAc);
$acId = (int)$ac["id"];

// 2. Ambil seluruh riwayat terpusat untuk unit AC ini (diurutkan dari yang terbaru ke terlama)
$stmtHist = mysqli_prepare(
    $conn,
    "SELECT r.*, 
            u_tek.nama AS ref_nama_teknisi,
            u_adm.nama AS ref_nama_admin
     FROM riwayat_ac r
     LEFT JOIN users u_tek ON r.teknisi_id = u_tek.id
     LEFT JOIN users u_adm ON r.admin_id = u_adm.id
     WHERE r.ac_id = ?
     ORDER BY r.created_at DESC, r.id DESC"
);
mysqli_stmt_bind_param($stmtHist, "i", $acId);
mysqli_stmt_execute($stmtHist);
$resHist = mysqli_stmt_get_result($stmtHist);

$historyList = [];
$totalServis = 0;
$totalPerbaikan = 0;
$komponenPernahDiganti = [];

while ($row = mysqli_fetch_assoc($resHist)) {
    // Normalisasi nama teknisi & admin jika ada di ref users
    if (empty($row["nama_teknisi"]) && !empty($row["ref_nama_teknisi"])) {
        $row["nama_teknisi"] = $row["ref_nama_teknisi"];
    }
    if (empty($row["nama_admin"]) && !empty($row["ref_nama_admin"])) {
        $row["nama_admin"] = $row["ref_nama_admin"];
    }

    $statusVal = $row["status_validasi"] ?? "Tervalidasi";
    $row["status_validasi"] = $statusVal;

    if ($statusVal === "Tervalidasi") {
        if (stripos($row["jenis_peristiwa"], "servis") !== false) {
            $totalServis++;
        }
        if (stripos($row["jenis_peristiwa"], "perbaikan") !== false || !empty($row["laporan_id"])) {
            $totalPerbaikan++;
        }
    }

    if (!empty($row["komponen_diganti"]) && $row["komponen_diganti"] !== "-" && strtolower($row["komponen_diganti"]) !== "tidak ada") {
        $parts = array_map("trim", explode(",", $row["komponen_diganti"]));
        foreach ($parts as $p) {
            if ($p !== "" && !in_array($p, $komponenPernahDiganti, true)) {
                $komponenPernahDiganti[] = $p;
            }
        }
    }

    $historyList[] = $row;
}
mysqli_stmt_close($stmtHist);

sendResponse(true, "Riwayat AC berhasil dimuat", [
    "ac"                       => $ac,
    "summary"                  => [
        "total_riwayat"          => count($historyList),
        "total_tervalidasi"      => count(array_filter($historyList, fn($x) => ($x["status_validasi"] ?? "") === "Tervalidasi")),
        "total_dalam_proses"     => count(array_filter($historyList, fn($x) => ($x["status_validasi"] ?? "") === "Dalam Proses")),
        "total_servis_rutin"     => $totalServis,
        "total_perbaikan"        => $totalPerbaikan,
        "komponen_pernah_diganti" => $komponenPernahDiganti,
        "kondisi_terkini"        => $ac["status"],
        "service_berikutnya"     => $ac["tanggal_service_berikutnya"],
    ],
    "history"                  => $historyList
]);
?>

