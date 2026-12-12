<?php
/**
 * API Perbarui Status Laporan Masalah AC (Teknisi / Administrator)
 * Monitoring AC - UNIMUS
 */

require_once __DIR__ . "/config.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    sendResponse(false, "Metode request harus POST", null, 405);
}

$data = getRequestData();

$id             = (int)($data["id"] ?? 0);
$statusBaru     = trim((string)($data["status"] ?? ""));
$catatanPetugas = trim((string)($data["catatan_petugas"] ?? $data["catatan"] ?? ""));
$teknisiId      = (int)($data["teknisi_id"] ?? 0);

if ($id <= 0) {
    sendResponse(false, "ID laporan tidak valid", null, 400);
}

$statusValid = [
    "Menunggu",
    "Menunggu Validasi",
    "Ditugaskan",
    "Sedang Dikerjakan",
    "Diproses",
    "Menunggu Validasi Hasil Perbaikan",
    "Selesai",
    "Perlu Perbaikan Ulang",
    "Ditolak"
];
if (!in_array($statusBaru, $statusValid, true)) {
    sendResponse(false, "Status laporan '$statusBaru' tidak valid.", null, 400);
}

// 1. Ambil data laporan saat ini
$cek = mysqli_prepare($conn, "SELECT id, ac_id, status FROM laporan_masalah WHERE id = ? LIMIT 1");
mysqli_stmt_bind_param($cek, "i", $id);
mysqli_stmt_execute($cek);
$res = mysqli_stmt_get_result($cek);

if (!$res || mysqli_num_rows($res) === 0) {
    mysqli_stmt_close($cek);
    sendResponse(false, "Data laporan tidak ditemukan", null, 404);
}

$laporan = mysqli_fetch_assoc($res);
mysqli_stmt_close($cek);

$acId = (int)$laporan["ac_id"];
$tanggalSelesai = ($statusBaru === "Selesai") ? date("Y-m-d H:i:s") : null;

// 2. Update status laporan
if ($statusBaru === "Selesai") {
    $sql = mysqli_prepare(
        $conn,
        "UPDATE laporan_masalah 
         SET status = ?, 
             catatan_petugas = ?, 
             teknisi_id = IF(? > 0, ?, teknisi_id),
             tanggal_selesai = NOW(),
             updated_at = NOW() 
         WHERE id = ?"
    );
    mysqli_stmt_bind_param($sql, "ssiii", $statusBaru, $catatanPetugas, $teknisiId, $teknisiId, $id);
} else {
    $sql = mysqli_prepare(
        $conn,
        "UPDATE laporan_masalah 
         SET status = ?, 
             catatan_petugas = ?, 
             teknisi_id = IF(? > 0, ?, teknisi_id),
             updated_at = NOW() 
         WHERE id = ?"
    );
    mysqli_stmt_bind_param($sql, "ssiii", $statusBaru, $catatanPetugas, $teknisiId, $teknisiId, $id);
}

if (!mysqli_stmt_execute($sql)) {
    $err = mysqli_stmt_error($sql);
    mysqli_stmt_close($sql);
    sendResponse(false, "Gagal memperbarui status laporan: " . $err, null, 500);
}
mysqli_stmt_close($sql);

// 3. Sinkronisasi dengan status unit AC
if ($acId > 0) {
    if ($statusBaru === "Diproses") {
        // Tandai AC sedang dalam pengerjaan teknisi
        $updAc = mysqli_prepare($conn, "UPDATE ac SET status = 'Service', tanggal_mulai_service = CURDATE(), terakhir_update = NOW() WHERE id = ?");
        mysqli_stmt_bind_param($updAc, "i", $acId);
        mysqli_stmt_execute($updAc);
        mysqli_stmt_close($updAc);
    } elseif ($statusBaru === "Selesai") {
        // Ambil interval service AC & nama teknisi
        $getAc = mysqli_prepare($conn, "SELECT interval_service, kode_ac, gedung, lantai, ruangan FROM ac WHERE id = ? LIMIT 1");
        mysqli_stmt_bind_param($getAc, "i", $acId);
        mysqli_stmt_execute($getAc);
        $resAc = mysqli_fetch_assoc(mysqli_stmt_get_result($getAc));
        mysqli_stmt_close($getAc);

        $interval = (int)($resAc["interval_service"] ?? 90);
        if ($interval <= 0) $interval = 90;

        $hariIni = date("Y-m-d");
        $berikutnya = new DateTime($hariIni);
        $berikutnya->modify("+" . $interval . " days");
        $tglBerikutnya = $berikutnya->format("Y-m-d");

        // Pulihkan unit AC menjadi Beroperasi normal
        $updAc = mysqli_prepare(
            $conn,
            "UPDATE ac 
             SET status = 'Beroperasi',
                 tanggal_service_terakhir = ?,
                 tanggal_selesai_service = ?,
                 tanggal_service_berikutnya = ?,
                 terakhir_update = NOW() 
             WHERE id = ?"
        );
        mysqli_stmt_bind_param($updAc, "sssi", $hariIni, $hariIni, $tglBerikutnya, $acId);
        mysqli_stmt_execute($updAc);
        mysqli_stmt_close($updAc);

        // Catat ke Riwayat AC Terpusat
        $descHist = "Pekerjaan perbaikan unit {$resAc['kode_ac']} telah selesai divalidasi dan disetujui. Catatan: {$catatanPetugas}.";
        addACHistory($conn, $acId, "Perbaikan", "Perbaikan AC Selesai", $descHist, [
            "laporan_id"      => $id,
            "lokasi"          => "Gedung {$resAc['gedung']}, Lantai {$resAc['lantai']}, Ruang {$resAc['ruangan']}",
            "kondisi_sebelum" => "Service",
            "kondisi_sesudah" => "Beroperasi",
            "tindakan"        => $catatanPetugas,
            "teknisi_id"      => $teknisiId ?: null,
            "catatan"         => "Perbaikan selesai dan unit kembali beroperasi normal."
        ]);
    }
}

sendResponse(true, "Status laporan berhasil diperbarui menjadi '$statusBaru'", [
    "id"              => $id,
    "ac_id"           => $acId,
    "status"          => $statusBaru,
    "catatan_petugas" => $catatanPetugas,
    "tanggal_selesai" => $tanggalSelesai
]);
?>
