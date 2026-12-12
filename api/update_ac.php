<?php
/**
 * API Update AC & Service Actions
 * Monitoring AC - UNIMUS
 */

require_once __DIR__ . "/config.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    sendResponse(false, "Metode request harus POST", null, 405);
}

$data = getRequestData();
$id = (int)($data["id"] ?? 0);
$aksi = trim((string)($data["aksi"] ?? ""));

$callerRole = strtolower(trim((string)($data["role"] ?? $data["user_role"] ?? "")));
if ($callerRole === "mahasiswa") {
    sendResponse(false, "Mahasiswa tidak memiliki izin untuk mengubah data atau status unit AC", null, 403);
}

if ($id <= 0) {
    sendResponse(false, "ID AC tidak valid", null, 400);
}

$aksiValid = [
    "mulai_service",
    "selesai_service",
    "mulai_perbaikan",
    "selesai_perbaikan",
    "update_status",
    "update_data"
];

if (!in_array($aksi, $aksiValid, true)) {
    sendResponse(false, "Aksi pembaruan '$aksi' tidak valid", null, 400);
}

// Ambil Data AC yang ada
$cek = mysqli_prepare($conn, "SELECT * FROM ac WHERE id = ? LIMIT 1");
mysqli_stmt_bind_param($cek, "i", $id);
mysqli_stmt_execute($cek);
$resultCek = mysqli_stmt_get_result($cek);

if (!$resultCek || mysqli_num_rows($resultCek) === 0) {
    mysqli_stmt_close($cek);
    sendResponse(false, "Data AC tidak ditemukan", null, 404);
}

$ac = mysqli_fetch_assoc($resultCek);
mysqli_stmt_close($cek);

$statusSekarang = $ac["status"];
$interval = (int)$ac["interval_service"];
if ($interval <= 0) {
    $interval = 90;
}
$hariIni = date("Y-m-d");

// ==================================================
// 1. MULAI SERVICE
// ==================================================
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

    if (!mysqli_stmt_execute($sql)) {
        $err = mysqli_stmt_error($sql);
        mysqli_stmt_close($sql);
        sendResponse(false, "Gagal memulai service: " . $err, null, 500);
    }
    mysqli_stmt_close($sql);

    sendResponse(true, "Service AC dimulai", [
        "id"                    => $id,
        "kode_ac"               => $ac["kode_ac"],
        "status"                => "Service",
        "tanggal_mulai_service" => $hariIni
    ]);
}

// ==================================================
// 2. SELESAI SERVICE
// ==================================================
if ($aksi === "selesai_service") {
    $tanggalSelesai = $hariIni;
    $berikutnya = new DateTime($tanggalSelesai);
    $berikutnya->modify("+" . $interval . " days");
    $tanggalServiceBerikutnya = $berikutnya->format("Y-m-d");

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
    mysqli_stmt_bind_param($sql, "sssi", $tanggalSelesai, $tanggalSelesai, $tanggalServiceBerikutnya, $id);

    if (!mysqli_stmt_execute($sql)) {
        $err = mysqli_stmt_error($sql);
        mysqli_stmt_close($sql);
        sendResponse(false, "Gagal menyelesaikan service: " . $err, null, 500);
    }
    mysqli_stmt_close($sql);

    sendResponse(true, "Service AC berhasil diselesaikan", [
        "id"                         => $id,
        "kode_ac"                    => $ac["kode_ac"],
        "status"                     => "Beroperasi",
        "tanggal_service_terakhir"   => $tanggalSelesai,
        "tanggal_selesai_service"    => $tanggalSelesai,
        "tanggal_service_berikutnya" => $tanggalServiceBerikutnya,
        "interval_service"           => $interval
    ]);
}

// ==================================================
// 3. MULAI PERBAIKAN
// ==================================================
if ($aksi === "mulai_perbaikan") {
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

    if (!mysqli_stmt_execute($sql)) {
        $err = mysqli_stmt_error($sql);
        mysqli_stmt_close($sql);
        sendResponse(false, "Gagal memulai perbaikan: " . $err, null, 500);
    }
    mysqli_stmt_close($sql);

    sendResponse(true, "Perbaikan AC dimulai", [
        "id"                    => $id,
        "kode_ac"               => $ac["kode_ac"],
        "status"                => "Service",
        "tanggal_mulai_service" => $hariIni
    ]);
}

// ==================================================
// 4. SELESAI PERBAIKAN
// ==================================================
if ($aksi === "selesai_perbaikan") {
    $tanggalSelesai = $hariIni;
    $berikutnya = new DateTime($tanggalSelesai);
    $berikutnya->modify("+" . $interval . " days");
    $tanggalServiceBerikutnya = $berikutnya->format("Y-m-d");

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
    mysqli_stmt_bind_param($sql, "sssi", $tanggalSelesai, $tanggalSelesai, $tanggalServiceBerikutnya, $id);

    if (!mysqli_stmt_execute($sql)) {
        $err = mysqli_stmt_error($sql);
        mysqli_stmt_close($sql);
        sendResponse(false, "Gagal menyelesaikan perbaikan: " . $err, null, 500);
    }
    mysqli_stmt_close($sql);

    sendResponse(true, "Perbaikan AC berhasil diselesaikan", [
        "id"                         => $id,
        "kode_ac"                    => $ac["kode_ac"],
        "status"                     => "Beroperasi",
        "tanggal_service_terakhir"   => $tanggalSelesai,
        "tanggal_selesai_service"    => $tanggalSelesai,
        "tanggal_service_berikutnya" => $tanggalServiceBerikutnya,
        "interval_service"           => $interval
    ]);
}

// ==================================================
// 5. UPDATE STATUS (Langsung dari Data AC / Web / App)
// ==================================================
if ($aksi === "update_status") {
    $statusBaru = trim((string)($data["status"] ?? ""));
    $statusValid = ["Beroperasi", "Perlu Service", "Service", "Rusak"];

    if (!in_array($statusBaru, $statusValid, true)) {
        sendResponse(false, "Status AC '$statusBaru' tidak valid. Pilih: Beroperasi, Perlu Service, Service, atau Rusak", null, 400);
    }

    // Jika diubah ke 'Service', set tanggal mulai service
    if ($statusBaru === "Service") {
        $sql = mysqli_prepare($conn, "UPDATE ac SET status = ?, tanggal_mulai_service = ?, tanggal_selesai_service = NULL, terakhir_update = NOW() WHERE id = ?");
        mysqli_stmt_bind_param($sql, "ssi", $statusBaru, $hariIni, $id);
    }
    // Jika diubah dari Service / Perlu Service ke 'Beroperasi', perbarui tanggal service berikutnya
    elseif ($statusBaru === "Beroperasi" && ($statusSekarang === "Service" || $statusSekarang === "Perlu Service")) {
        $berikutnya = new DateTime($hariIni);
        $berikutnya->modify("+" . $interval . " days");
        $nextDate = $berikutnya->format("Y-m-d");

        $sql = mysqli_prepare($conn, "UPDATE ac SET status = ?, tanggal_service_terakhir = ?, tanggal_selesai_service = ?, tanggal_service_berikutnya = ?, terakhir_update = NOW() WHERE id = ?");
        mysqli_stmt_bind_param($sql, "ssssi", $statusBaru, $hariIni, $hariIni, $nextDate, $id);
    }
    // Untuk status lainnya
    else {
        $sql = mysqli_prepare($conn, "UPDATE ac SET status = ?, terakhir_update = NOW() WHERE id = ?");
        mysqli_stmt_bind_param($sql, "si", $statusBaru, $id);
    }

    if (!mysqli_stmt_execute($sql)) {
        $err = mysqli_stmt_error($sql);
        mysqli_stmt_close($sql);
        sendResponse(false, "Gagal memperbarui status AC: " . $err, null, 500);
    }
    mysqli_stmt_close($sql);

    // Catat ke Riwayat AC Terpusat
    $adminNama = trim((string)($data["admin_nama"] ?? $data["user_nama"] ?? "Administrator Sarpras"));
    $adminId   = (int)($data["admin_id"] ?? $data["user_id"] ?? 0);
    $descHist  = "Pembaruan spesifikasi unit AC: Lokasi [Gedung {$gedung}, Lantai {$lantai}, Ruang {$ruangan}], Merk [{$merk}], Kapasitas [{$kapasitas} PK], Status [{$statusBaru}].";
    addACHistory($conn, $id, "Pembaruan Data", "Pembaruan Data Inventaris AC", $descHist, [
        "lokasi"          => "Gedung {$gedung}, Lantai {$lantai}, Ruang {$ruangan}",
        "kondisi_sebelum" => $ac["status"],
        "kondisi_sesudah" => $statusBaru,
        "admin_id"        => $adminId ?: null,
        "nama_admin"      => $adminNama,
        "catatan"         => "Data unit diperbarui melalui Dashboard Sarpras UNIMUS."
    ]);

    // Ambil data terbaru
    $get = mysqli_prepare($conn, "SELECT * FROM ac WHERE id = ?");
    mysqli_stmt_bind_param($get, "i", $id);
    mysqli_stmt_execute($get);
    $updated = mysqli_fetch_assoc(mysqli_stmt_get_result($get));
    mysqli_stmt_close($get);

    sendResponse(true, "Status AC berhasil diubah menjadi '$statusBaru'", $updated);
}

// ==================================================
// 6. UPDATE DATA AC LENGKAP
// ==================================================
if ($aksi === "update_data") {
    $kode_ac      = trim((string)($data["kode_ac"] ?? $ac["kode_ac"]));
    $gedung       = trim((string)($data["gedung"] ?? $ac["gedung"]));
    $lantai       = trim((string)($data["lantai"] ?? $ac["lantai"]));
    $ruangan      = trim((string)($data["ruangan"] ?? $ac["ruangan"]));
    $merk         = trim((string)($data["merk"] ?? $ac["merk"]));
    $kapasitas    = trim((string)($data["kapasitas"] ?? $ac["kapasitas"]));
    $statusBaru   = trim((string)($data["status"] ?? $ac["status"]));
    $intervalBaru = (int)($data["interval_service"] ?? $ac["interval_service"] ?? 90);
    if ($intervalBaru <= 0) {
        $intervalBaru = 90;
    }

    $statusValid = ["Beroperasi", "Perlu Service", "Service", "Rusak"];
    if (!in_array($statusBaru, $statusValid, true)) {
        $statusBaru = $ac["status"];
    }

    // Cek duplikasi kode_ac pada ID lain
    if ($kode_ac !== $ac["kode_ac"]) {
        $cekKode = mysqli_prepare($conn, "SELECT id FROM ac WHERE kode_ac = ? AND id != ? LIMIT 1");
        mysqli_stmt_bind_param($cekKode, "si", $kode_ac, $id);
        mysqli_stmt_execute($cekKode);
        $resKode = mysqli_stmt_get_result($cekKode);
        if ($resKode && mysqli_num_rows($resKode) > 0) {
            mysqli_stmt_close($cekKode);
            sendResponse(false, "Kode AC '$kode_ac' sudah digunakan oleh unit lain", null, 409);
        }
        mysqli_stmt_close($cekKode);
    }

    $sql = mysqli_prepare(
        $conn,
        "UPDATE ac
         SET kode_ac = ?,
             gedung = ?,
             lantai = ?,
             ruangan = ?,
             merk = ?,
             kapasitas = ?,
             status = ?,
             interval_service = ?,
             terakhir_update = NOW()
         WHERE id = ?"
    );
    mysqli_stmt_bind_param($sql, "sssssssii", $kode_ac, $gedung, $lantai, $ruangan, $merk, $kapasitas, $statusBaru, $intervalBaru, $id);

    if (!mysqli_stmt_execute($sql)) {
        $err = mysqli_stmt_error($sql);
        mysqli_stmt_close($sql);
        sendResponse(false, "Gagal memperbarui data AC: " . $err, null, 500);
    }
    mysqli_stmt_close($sql);

    // Catat ke Riwayat AC Terpusat
    $adminNama = trim((string)($data["admin_nama"] ?? $data["user_nama"] ?? "Administrator Sarpras"));
    $adminId   = (int)($data["admin_id"] ?? $data["user_id"] ?? 0);
    $descHist  = "Pembaruan spesifikasi unit AC: Lokasi [Gedung {$gedung}, Lantai {$lantai}, Ruang {$ruangan}], Merk [{$merk}], Kapasitas [{$kapasitas} PK], Status [{$statusBaru}].";
    addACHistory($conn, $id, "Pembaruan Data", "Pembaruan Data Inventaris AC", $descHist, [
        "lokasi"          => "Gedung {$gedung}, Lantai {$lantai}, Ruang {$ruangan}",
        "kondisi_sebelum" => $ac["status"],
        "kondisi_sesudah" => $statusBaru,
        "admin_id"        => $adminId ?: null,
        "nama_admin"      => $adminNama,
        "catatan"         => "Data unit diperbarui melalui Dashboard Sarpras UNIMUS."
    ]);

    // Ambil data terbaru
    $get = mysqli_prepare($conn, "SELECT * FROM ac WHERE id = ?");
    mysqli_stmt_bind_param($get, "i", $id);
    mysqli_stmt_execute($get);
    $updated = mysqli_fetch_assoc(mysqli_stmt_get_result($get));
    mysqli_stmt_close($get);

    sendResponse(true, "Data AC berhasil diperbarui", $updated);
}
?>