<?php
/**
 * API Service AC (Mulai Service / Selesai Service)
 * Monitoring AC - UNIMUS
 */

require_once __DIR__ . "/config.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    sendResponse(false, "Metode request harus POST", null, 405);
}

$data = getRequestData();
$id = (int)($data["id"] ?? 0);
$aksi = trim((string)($data["aksi"] ?? ""));

enforceAcMutationRole($data, $aksi, true);

if ($id <= 0) {
    sendResponse(false, "ID AC tidak valid", null, 400);
}

if (!in_array($aksi, ["mulai_service", "selesai_service"], true)) {
    sendResponse(false, "Aksi service '$aksi' tidak valid. Pilih mulai_service atau selesai_service", null, 400);
}

$cek = mysqli_prepare($conn, "SELECT id, kode_ac, status, interval_service FROM ac WHERE id = ?");
mysqli_stmt_bind_param($cek, "i", $id);
mysqli_stmt_execute($cek);
$result = mysqli_stmt_get_result($cek);

if (!$result || mysqli_num_rows($result) === 0) {
    mysqli_stmt_close($cek);
    sendResponse(false, "Data AC tidak ditemukan", null, 404);
}

$ac = mysqli_fetch_assoc($result);
mysqli_stmt_close($cek);

$hariIni = date("Y-m-d");
$interval = (int)$ac["interval_service"];
if ($interval <= 0) {
    $interval = 90;
}

if ($aksi === "mulai_service") {
    $sql = mysqli_prepare(
        $conn,
        "UPDATE ac
         SET status = 'Service',
             tanggal_mulai_service = ?,
             tanggal_selesai_service = NULL,
             terakhir_update = NOW()
         WHERE id = ?"
    );
    mysqli_stmt_bind_param($sql, "si", $hariIni, $id);

    if (mysqli_stmt_execute($sql)) {
        mysqli_stmt_close($sql);
        sendResponse(true, "Service AC dimulai", [
            "id"                    => $id,
            "kode_ac"               => $ac["kode_ac"],
            "status"                => "Service",
            "tanggal_mulai_service" => $hariIni
        ]);
    } else {
        $err = mysqli_stmt_error($sql);
        mysqli_stmt_close($sql);
        sendResponse(false, "Gagal memulai service: " . $err, null, 500);
    }
}

if ($aksi === "selesai_service") {
    $teknisiNama = trim((string)($data["nama_teknisi"] ?? $data["teknisi"] ?? "Teknisi Sarpras UNIMUS"));
    $teknisiId   = (int)($data["teknisi_id"] ?? 0);
    $catatan     = trim((string)($data["catatan"] ?? "Pembersihan filter, cuci evaporator/kondensor, cek tekanan freon dan ampere kompresor."));
    $komponen    = trim((string)($data["komponen_diganti"] ?? ""));

    $tanggalBerikutnya = new DateTime($hariIni);
    $tanggalBerikutnya->modify("+" . $interval . " days");
    $serviceBerikutnya = $tanggalBerikutnya->format("Y-m-d");

    $sql = mysqli_prepare(
        $conn,
        "UPDATE ac
         SET status = 'Beroperasi',
             tanggal_service_terakhir = ?,
             tanggal_selesai_service = ?,
             tanggal_service_berikutnya = ?,
             terakhir_update = NOW()
         WHERE id = ?"
    );
    mysqli_stmt_bind_param($sql, "sssi", $hariIni, $hariIni, $serviceBerikutnya, $id);

    if (mysqli_stmt_execute($sql)) {
        mysqli_stmt_close($sql);

        // Catat ke Riwayat AC Terpusat
        $descHist = "Servis rutin berkala unit {$ac['kode_ac']} berhasil diselesaikan oleh {$teknisiNama}. Unit kembali beroperasi prima.";
        addACHistory($conn, $id, "Servis Rutin Berkala", "Servis Rutin Pemeliharaan AC Selesai", $descHist, [
            "kondisi_sebelum"  => "Service",
            "kondisi_sesudah"  => "Beroperasi",
            "tindakan"         => $catatan,
            "komponen_diganti" => $komponen ?: "Tidak ada",
            "teknisi_id"       => $teknisiId ?: null,
            "nama_teknisi"     => $teknisiNama,
            "catatan"          => "Jadwal servis berikutnya ditetapkan pada tanggal {$serviceBerikutnya} (interval {$interval} hari)."
        ]);

        sendResponse(true, "Service AC selesai dan dicatat dalam riwayat", [
            "id"                         => $id,
            "kode_ac"                    => $ac["kode_ac"],
            "status"                     => "Beroperasi",
            "tanggal_service_terakhir"   => $hariIni,
            "tanggal_selesai_service"    => $hariIni,
            "tanggal_service_berikutnya" => $serviceBerikutnya,
            "interval_service"           => $interval
        ]);
    } else {
        $err = mysqli_stmt_error($sql);
        mysqli_stmt_close($sql);
        sendResponse(false, "Gagal menyelesaikan service: " . $err, null, 500);
    }
}
?>