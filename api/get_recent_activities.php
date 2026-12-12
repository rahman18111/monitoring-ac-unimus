<?php
/**
 * API Aktivitas Terbaru (Hasil Pekerjaan & Pemeliharaan Terbaru)
 * Monitoring AC - UNIMUS
 */

require_once __DIR__ . "/config.php";

$limit = isset($_GET["limit"]) ? max(1, min(20, (int)$_GET["limit"])) : 7;

$sql = "SELECT r.id, r.ac_id, r.laporan_id, r.jenis_peristiwa, r.judul, r.deskripsi,
               r.lokasi, r.kondisi_sebelum, r.kondisi_sesudah, r.tindakan,
               r.komponen_diganti, r.nama_teknisi, r.nama_admin, r.created_at,
               a.kode_ac, a.gedung, a.lantai, a.ruangan, a.merk, a.kapasitas, a.status AS ac_status,
               a.tanggal_service_terakhir, a.tanggal_service_berikutnya
        FROM riwayat_ac r
        LEFT JOIN ac a ON r.ac_id = a.id
        ORDER BY r.created_at DESC, r.id DESC
        LIMIT ?";

$stmt = mysqli_prepare($conn, $sql);
if (!$stmt) {
    sendResponse(false, "Gagal menyiapkan query: " . mysqli_error($conn), null, 500);
}

mysqli_stmt_bind_param($stmt, "i", $limit);
mysqli_stmt_execute($stmt);
$result = mysqli_stmt_get_result($stmt);

$activities = [];
while ($row = mysqli_fetch_assoc($result)) {
    $activities[] = $row;
}
mysqli_stmt_close($stmt);

// Ambil juga data AC yang paling baru diperbarui / dikerjakan dalam sistem
$sqlLatestAC = "SELECT a.*, 
                (SELECT r.tindakan FROM riwayat_ac r WHERE r.ac_id = a.id ORDER BY r.created_at DESC, r.id DESC LIMIT 1) AS tindakan_terakhir,
                (SELECT r.nama_teknisi FROM riwayat_ac r WHERE r.ac_id = a.id ORDER BY r.created_at DESC, r.id DESC LIMIT 1) AS teknisi_terakhir,
                (SELECT r.created_at FROM riwayat_ac r WHERE r.ac_id = a.id ORDER BY r.created_at DESC, r.id DESC LIMIT 1) AS tanggal_riwayat_terakhir,
                (SELECT r.jenis_peristiwa FROM riwayat_ac r WHERE r.ac_id = a.id ORDER BY r.created_at DESC, r.id DESC LIMIT 1) AS peristiwa_terakhir
                FROM ac a
                ORDER BY a.terakhir_update DESC, a.id DESC
                LIMIT 1";

$resLatest = mysqli_query($conn, $sqlLatestAC);
$latestAC = ($resLatest && mysqli_num_rows($resLatest) > 0) ? mysqli_fetch_assoc($resLatest) : null;

sendResponse(true, "Aktivitas terbaru berhasil dimuat", [
    "activities" => $activities,
    "latest_ac"  => $latestAC
]);

