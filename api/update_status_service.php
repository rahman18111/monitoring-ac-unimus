<?php
/**
 * API Perbarui Status AC Jatuh Tempo (Cron / Sync)
 * Monitoring AC - UNIMUS
 */

require_once __DIR__ . "/config.php";

$sql = "
    UPDATE ac
    SET
        status = 'Perlu Service',
        terakhir_update = NOW()
    WHERE
        status = 'Beroperasi'
        AND tanggal_service_berikutnya IS NOT NULL
        AND tanggal_service_berikutnya <= CURDATE()
";

if (!mysqli_query($conn, $sql)) {
    sendResponse(false, "Gagal memperbarui status service: " . mysqli_error($conn), null, 500);
}

$jumlah = mysqli_affected_rows($conn);

sendResponse(true, "Pengecekan jadwal service berhasil", [
    "jumlah_diperbarui" => $jumlah,
    "tanggal_cek"       => date("Y-m-d H:i:s")
]);
?>