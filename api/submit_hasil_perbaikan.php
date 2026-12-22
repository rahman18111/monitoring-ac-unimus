<?php
/**
 * API Laporan Hasil Pengerjaan / Perbaikan oleh Teknisi
 * Monitoring AC - UNIMUS
 *
 * Menerima:
 * - aksi: "mulai" (opsional, untuk menandai sedang dikerjakan) ATAU "submit_hasil" (laporan selesai pengerjaan)
 * - laporan_id
 * - teknisi_id
 * - tindakan_perbaikan
 * - komponen_diganti
 * - kondisi_setelah_perbaikan
 * - catatan_teknisi
 * - foto_sebelum (base64 atau $_FILES)
 * - foto_sesudah (base64 atau $_FILES)
 */

require_once __DIR__ . "/config.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    sendResponse(false, "Metode request harus POST", null, 405);
}

$data = getRequestData();

$laporanId = (int)($data["laporan_id"] ?? $data["id"] ?? 0);
$teknisiId = (int)($data["teknisi_id"] ?? 0);
$aksi      = trim((string)($data["aksi"] ?? "submit_hasil"));

if ($laporanId <= 0) {
    sendResponse(false, "ID laporan wajib disertakan", null, 400);
}

// 1. Ambil data laporan
$stmtLap = mysqli_prepare(
    $conn,
    "SELECT l.*, a.kode_ac, a.qr_code, a.gedung, a.ruangan, a.status AS ac_status, u_pel.nama AS pelapor_nama 
     FROM laporan_masalah l 
     JOIN ac a ON l.ac_id = a.id 
     JOIN users u_pel ON l.user_id = u_pel.id 
     WHERE l.id = ? LIMIT 1"
);
mysqli_stmt_bind_param($stmtLap, "i", $laporanId);
mysqli_stmt_execute($stmtLap);
$resLap = mysqli_stmt_get_result($stmtLap);

if (!$resLap || mysqli_num_rows($resLap) === 0) {
    mysqli_stmt_close($stmtLap);
    sendResponse(false, "Data laporan tidak ditemukan", null, 404);
}

$laporan = mysqli_fetch_assoc($resLap);
mysqli_stmt_close($stmtLap);

// 2. Ambil data teknisi
$stmtTek = mysqli_prepare($conn, "SELECT id, nama, role FROM users WHERE id = ? LIMIT 1");
mysqli_stmt_bind_param($stmtTek, "i", $teknisiId);
mysqli_stmt_execute($stmtTek);
$resTek = mysqli_stmt_get_result($stmtTek);
$namaTeknisi = "Teknisi";
if ($resTek && $tek = mysqli_fetch_assoc($resTek)) {
    $namaTeknisi = $tek["nama"];
}
mysqli_stmt_close($stmtTek);

$uploadDir = __DIR__ . "/../uploads/laporan/";
if (!is_dir($uploadDir)) {
    @mkdir($uploadDir, 0777, true);
}

// Helper simpan gambar base64 / upload
function simpanFotoPengerjaan($key, $uploadDir, $data) {
    $fotoInput = $data[$key] ?? "";
    if (!empty($fotoInput)) {
        if (preg_match('/^data:image\/(\w+);base64,/', $fotoInput, $type)) {
            $dataImg = substr($fotoInput, strpos($fotoInput, ',') + 1);
            $ext = strtolower($type[1]) === "jpeg" ? "jpg" : strtolower($type[1]);
            $decoded = base64_decode($dataImg);
            if ($decoded !== false) {
                $fileName = "perbaikan_" . $key . "_" . time() . "_" . bin2hex(random_bytes(3)) . "." . $ext;
                if (file_put_contents($uploadDir . $fileName, $decoded) !== false) {
                    return "uploads/laporan/" . $fileName;
                }
            }
        } elseif (strlen($fotoInput) > 200 && !str_starts_with($fotoInput, "http") && !str_starts_with($fotoInput, "uploads/")) {
            $decoded = base64_decode($fotoInput);
            if ($decoded !== false) {
                $fileName = "perbaikan_" . $key . "_" . time() . "_" . bin2hex(random_bytes(3)) . ".jpg";
                if (file_put_contents($uploadDir . $fileName, $decoded) !== false) {
                    return "uploads/laporan/" . $fileName;
                }
            }
        } else {
            return $fotoInput;
        }
    } elseif (isset($_FILES[$key]) && $_FILES[$key]["error"] === UPLOAD_ERR_OK) {
        $ext = pathinfo($_FILES[$key]["name"], PATHINFO_EXTENSION) ?: "jpg";
        $fileName = "perbaikan_" . $key . "_" . time() . "_" . bin2hex(random_bytes(3)) . "." . $ext;
        if (move_uploaded_file($_FILES[$key]["tmp_name"], $uploadDir . $fileName)) {
            return "uploads/laporan/" . $fileName;
        }
    }
    return null;
}

// ========================================================
// AKSI 0: VERIFIKASI QR CODE UNIT AC DI LOKASI OLEH TEKNISI
// ========================================================
if ($aksi === "verifikasi_qr") {
    $scannedQR = trim((string)($data["qr_code"] ?? $data["qr_scanned"] ?? ""));
    if ($scannedQR === "") {
        sendResponse(false, "Data QR Code yang dipindai tidak boleh kosong", null, 400);
    }

    $acKode = trim(strtoupper((string)($laporan["kode_ac"] ?? "")));
    $acQR   = trim(strtoupper((string)($laporan["qr_code"] ?? "")));
    $acIdStr = (string)$laporan["ac_id"];
    $inputQR = trim(strtoupper($scannedQR));

    $parsedJson = json_decode($scannedQR, true);
    $jsonCode = is_array($parsedJson)
        ? trim(strtoupper((string)($parsedJson["qr_code"] ?? $parsedJson["kode_ac"] ?? $parsedJson["kode"] ?? "")))
        : "";
    $jsonId = is_array($parsedJson) && isset($parsedJson["id"]) ? (string)$parsedJson["id"] : "";

    // Cocokkan dengan kode_ac, qr_code, atau payload JSON/URL
    $isMatch = ($acKode !== "" && ($inputQR === $acKode || $jsonCode === $acKode || str_contains($inputQR, $acKode))) ||
               ($acQR !== "" && ($inputQR === $acQR || $jsonCode === $acQR || str_contains($inputQR, $acQR))) ||
               ($inputQR === $acIdStr || $jsonId === $acIdStr);

    if (!$isMatch) {
        // Catat ke Timeline bahwa verifikasi QR gagal (keamanan)
        addLaporanLog($conn, $laporanId, $teknisiId, "petugas", $namaTeknisi, "Verifikasi QR Gagal", 
            "PERINGATAN: Teknisi memindai QR Code [{$scannedQR}] yang TIDAK COCOK dengan unit tiket AC [{$laporan['kode_ac']}]. Pekerjaan diblokir sistem.", 
            $laporan["status"], $laporan["status"]);

        sendResponse(false, "Peringatan: QR Code yang dipindai tidak sesuai dengan unit AC pada tiket ini! Unit tiket: {$laporan['kode_ac']} ({$laporan['gedung']} - {$laporan['ruangan']}). Pekerjaan tidak dapat dilanjutkan.", [
            "verified"       => false,
            "expected_ac"    => $laporan["kode_ac"],
            "expected_qr"    => $laporan["qr_code"],
            "scanned_qr"     => $scannedQR
        ], 400);
    }

    // Sukses Verifikasi QR
    addLaporanLog($conn, $laporanId, $teknisiId, "petugas", $namaTeknisi, "Verifikasi QR Berhasil", 
        "QR Code unit AC [{$laporan['kode_ac']}] berhasil dipindai dan diverifikasi cocok di lokasi ({$laporan['gedung']} - {$laporan['ruangan']}). Akses riwayat AC dan tindakan dibuka.", 
        $laporan["status"], $laporan["status"]);

    sendResponse(true, "QR Code terverifikasi cocok dengan unit AC {$laporan['kode_ac']}! Anda sekarang dapat melihat riwayat unit dan memulai pekerjaan.", [
        "verified"    => true,
        "ac_id"       => (int)$laporan["ac_id"],
        "kode_ac"     => $laporan["kode_ac"],
        "gedung"      => $laporan["gedung"],
        "ruangan"     => $laporan["ruangan"]
    ]);
}

// ========================================================
// AKSI A0: MENUJU LOKASI (DALAM PERJALANAN)
// ========================================================
if ($aksi === "dalam_perjalanan") {
    $statusSebelum = $laporan["status"];
    $statusSesudah = "Dalam Perjalanan";

    mysqli_begin_transaction($conn);
    try {
        $stmtUpd = mysqli_prepare($conn, "UPDATE laporan_masalah SET status = ?, updated_at = NOW() WHERE id = ?");
        mysqli_stmt_bind_param($stmtUpd, "si", $statusSesudah, $laporanId);
        mysqli_stmt_execute($stmtUpd);
        mysqli_stmt_close($stmtUpd);

        $acId = (int)$laporan["ac_id"];
        $pesanLog = "Teknisi {$namaTeknisi} sedang dalam perjalanan menuju lokasi unit AC {$laporan['kode_ac']} ({$laporan['gedung']} - {$laporan['ruangan']}).";
        addLaporanLog($conn, $laporanId, $teknisiId, "petugas", $namaTeknisi, "Dalam Perjalanan", $pesanLog, $statusSebelum, $statusSesudah);

        $notifPelapor = "Teknisi sedang menuju lokasi untuk menangani laporan [{$laporan['nomor_tiket']}] unit AC {$laporan['kode_ac']}.";
        createNotification($conn, (int)$laporan["user_id"], "Teknisi Menuju Lokasi", $notifPelapor, "info", $laporanId, $acId);

        mysqli_commit($conn);

        sendResponse(true, "Status diperbarui menjadi Dalam Perjalanan!", [
            "laporan_id" => $laporanId,
            "status"     => $statusSesudah
        ]);
    } catch (Exception $e) {
        mysqli_rollback($conn);
        sendResponse(false, "Gagal memperbarui status perjalanan: " . $e->getMessage(), null, 500);
    }
}

// ========================================================
// AKSI A1: MULAI PEMERIKSAAN (CATAT KONDISI SEBELUM PERBAIKAN)
// ========================================================
if ($aksi === "mulai_pemeriksaan" || $aksi === "mulai") {
    $statusSebelum = $laporan["status"];
    $statusSesudah = "Dalam Pemeriksaan";
    $catatanPeriksa = trim((string)($data["catatan_pemeriksaan"] ?? ""));
    $fotoSebelum = simpanFotoPengerjaan("foto_sebelum", $uploadDir, $data) ?: $laporan["foto_sebelum"];

    mysqli_begin_transaction($conn);
    try {
        $stmtUpd = mysqli_prepare(
            $conn,
            "UPDATE laporan_masalah 
             SET status = ?, 
                 catatan_pemeriksaan = IF(? != '', ?, catatan_pemeriksaan),
                 foto_sebelum = COALESCE(?, foto_sebelum),
                 tanggal_mulai_pemeriksaan = NOW(), 
                 updated_at = NOW() 
             WHERE id = ?"
        );
        mysqli_stmt_bind_param($stmtUpd, "ssssi", $statusSesudah, $catatanPeriksa, $catatanPeriksa, $fotoSebelum, $laporanId);
        mysqli_stmt_execute($stmtUpd);
        mysqli_stmt_close($stmtUpd);

        // Update status AC menjadi 'Service'
        $stmtAc = mysqli_prepare($conn, "UPDATE ac SET status = 'Service', tanggal_mulai_service = CURDATE(), terakhir_update = NOW() WHERE id = ?");
        $acId = (int)$laporan["ac_id"];
        mysqli_stmt_bind_param($stmtAc, "i", $acId);
        mysqli_stmt_execute($stmtAc);
        mysqli_stmt_close($stmtAc);

        // Catat log komunikasi
        $pesanLog = "Teknisi {$namaTeknisi} memindai QR Code dan mencatat kondisi kerusakan sebelum perbaikan pada unit AC {$laporan['kode_ac']} ({$laporan['gedung']} - {$laporan['ruangan']}).";
        if ($catatanPeriksa !== "") {
            $pesanLog .= "\nKondisi Awal: \"{$catatanPeriksa}\"";
        }
        addLaporanLog($conn, $laporanId, $teknisiId, "petugas", $namaTeknisi, "Pemeriksaan & Kondisi Awal", $pesanLog, $statusSebelum, $statusSesudah, $fotoSebelum);

        $notifPelapor = "Unit AC {$laporan['kode_ac']} pada laporan [{$laporan['nomor_tiket']}] sedang diperiksa oleh teknisi.";
        createNotification($conn, (int)$laporan["user_id"], "AC Sedang Diperiksa", $notifPelapor, "info", $laporanId, $acId);

        mysqli_commit($conn);

        sendResponse(true, "Pemeriksaan unit AC berhasil dimulai!", [
            "laporan_id" => $laporanId,
            "status"     => $statusSesudah
        ]);
    } catch (Exception $e) {
        mysqli_rollback($conn);
        sendResponse(false, "Gagal memulai pemeriksaan: " . $e->getMessage(), null, 500);
    }
}

// ========================================================
// AKSI A1B: AJUKAN TEMUAN KERUSAKAN & ESTIMASI BIAYA KOMPONEN
// ========================================================
if ($aksi === "ajukan_temuan_biaya") {
    $temuanKomponen = trim((string)($data["temuan_komponen"] ?? $data["komponen_diganti"] ?? ""));
    $temuanAlasan   = trim((string)($data["temuan_alasan"] ?? $data["catatan_pemeriksaan"] ?? ""));
    $rawBiaya       = preg_replace('/[^\d.]/', '', (string)($data["estimasi_biaya"] ?? "0"));
    $estimasiBiaya  = is_numeric($rawBiaya) ? (float)$rawBiaya : 0.0;

    if ($temuanKomponen === "") {
        sendResponse(false, "Nama/daftar komponen yang perlu diganti wajib diisi", null, 400);
    }
    if ($temuanAlasan === "") {
        sendResponse(false, "Alasan atau hasil pemeriksaan temuan wajib diisi", null, 400);
    }
    if ($estimasiBiaya <= 0) {
        sendResponse(false, "Estimasi biaya penggantian komponen (Rupiah) wajib lebih dari 0", null, 400);
    }

    $fotoTemuan = simpanFotoPengerjaan("foto_temuan", $uploadDir, $data) ?: $laporan["foto_temuan"];
    $statusSebelum = $laporan["status"];
    $statusSesudah = "Menunggu Validasi Temuan & Biaya";
    $statusTemuan  = "Menunggu Validasi";
    $biayaFormatted = "Rp " . number_format($estimasiBiaya, 0, ",", ".");

    mysqli_begin_transaction($conn);
    try {
        $stmtTemuan = mysqli_prepare(
            $conn,
            "UPDATE laporan_masalah
             SET status = ?,
                 temuan_komponen = ?,
                 temuan_alasan = ?,
                 estimasi_biaya = ?,
                 foto_temuan = COALESCE(?, foto_temuan),
                 status_validasi_temuan = ?,
                 catatan_validasi_temuan = NULL,
                 catatan_pemeriksaan = IF(COALESCE(catatan_pemeriksaan, '') = '', ?, catatan_pemeriksaan),
                 tanggal_pengajuan_temuan = NOW(),
                 updated_at = NOW()
             WHERE id = ?"
        );
        mysqli_stmt_bind_param(
            $stmtTemuan,
            "sssdsssi",
            $statusSesudah,
            $temuanKomponen,
            $temuanAlasan,
            $estimasiBiaya,
            $fotoTemuan,
            $statusTemuan,
            $temuanAlasan,
            $laporanId
        );
        if (!mysqli_stmt_execute($stmtTemuan)) {
            throw new Exception("Gagal menyimpan pengajuan temuan & biaya: " . mysqli_stmt_error($stmtTemuan));
        }
        mysqli_stmt_close($stmtTemuan);

        $acId = (int)$laporan["ac_id"];
        $stmtAc = mysqli_prepare($conn, "UPDATE ac SET status = 'Service', terakhir_update = NOW() WHERE id = ?");
        mysqli_stmt_bind_param($stmtAc, "i", $acId);
        mysqli_stmt_execute($stmtAc);
        mysqli_stmt_close($stmtAc);

        $pesanLog = "Teknisi {$namaTeknisi} mengajukan TEMUAN KERUSAKAN & ESTIMASI BIAYA penggantian komponen untuk persetujuan Administrator.\n" .
                    "• Komponen Perlu Diganti: {$temuanKomponen}\n" .
                    "• Estimasi Biaya: {$biayaFormatted}\n" .
                    "• Alasan / Hasil Pemeriksaan: {$temuanAlasan}";
        addLaporanLog($conn, $laporanId, $teknisiId, "petugas", $namaTeknisi, "Pengajuan Temuan & Biaya", $pesanLog, $statusSebelum, $statusSesudah, $fotoTemuan);

        addACHistory($conn, $acId, "Temuan Kerusakan & Biaya", "Pengajuan Penggantian Komponen ({$laporan['nomor_tiket']})", $pesanLog, [
            "laporan_id"      => $laporanId,
            "nomor_tiket"     => $laporan["nomor_tiket"],
            "kondisi_sebelum" => "Service",
            "kondisi_sesudah" => "Service",
            "komponen_diganti"=> $temuanKomponen,
            "teknisi_id"      => $teknisiId,
            "nama_teknisi"    => $namaTeknisi,
            "foto_sebelum"    => $fotoTemuan,
            "status_validasi" => "Dalam Proses",
            "catatan"         => "Estimasi biaya {$biayaFormatted} menunggu persetujuan Administrator."
        ]);

        $notifAdmin = "Teknisi {$namaTeknisi} mengajukan penggantian komponen ({$temuanKomponen}) dengan estimasi {$biayaFormatted} pada tiket [{$laporan['nomor_tiket']}] unit {$laporan['kode_ac']}.";
        notifyAdmins($conn, "Validasi Temuan & Biaya: {$laporan['nomor_tiket']}", $notifAdmin, "temuan_biaya", $laporanId, $acId);

        // Notifikasi temuan & biaya hanya untuk Admin (2 arah Admin <-> Teknisi)

        mysqli_commit($conn);

        sendResponse(true, "Temuan & estimasi biaya ({$biayaFormatted}) berhasil diajukan ke Administrator untuk divalidasi.", [
            "laporan_id"             => $laporanId,
            "nomor_tiket"            => $laporan["nomor_tiket"],
            "status"                 => $statusSesudah,
            "temuan_komponen"        => $temuanKomponen,
            "temuan_alasan"          => $temuanAlasan,
            "estimasi_biaya"         => $estimasiBiaya,
            "foto_temuan"            => $fotoTemuan,
            "status_validasi_temuan" => $statusTemuan
        ]);
    } catch (Exception $e) {
        mysqli_rollback($conn);
        sendResponse(false, "Gagal mengajukan temuan & biaya: " . $e->getMessage(), null, 500);
    }
}

// ========================================================
// AKSI A2: MULAI PERBAIKAN
// ========================================================
if ($aksi === "mulai_perbaikan") {
    $statusSebelum = $laporan["status"];
    $statusSesudah = "Dalam Perbaikan";
    $catatanPeriksa = trim((string)($data["catatan_pemeriksaan"] ?? ""));

    mysqli_begin_transaction($conn);
    try {
        $stmtUpd = mysqli_prepare(
            $conn,
            "UPDATE laporan_masalah 
             SET status = ?, 
                 catatan_pemeriksaan = IF(? != '', ?, catatan_pemeriksaan),
                 tanggal_mulai_pengerjaan = NOW(), 
                 updated_at = NOW() 
             WHERE id = ?"
        );
        mysqli_stmt_bind_param($stmtUpd, "sssi", $statusSesudah, $catatanPeriksa, $catatanPeriksa, $laporanId);
        mysqli_stmt_execute($stmtUpd);
        mysqli_stmt_close($stmtUpd);

        // Update status AC
        $stmtAc = mysqli_prepare($conn, "UPDATE ac SET status = 'Service', terakhir_update = NOW() WHERE id = ?");
        $acId = (int)$laporan["ac_id"];
        mysqli_stmt_bind_param($stmtAc, "i", $acId);
        mysqli_stmt_execute($stmtAc);
        mysqli_stmt_close($stmtAc);

        $pesanLog = "Teknisi {$namaTeknisi} melanjutkan status pengerjaan ke tahap PERBAIKAN unit AC {$laporan['kode_ac']}.";
        if ($catatanPeriksa !== "") {
            $pesanLog .= "\nCatatan Hasil Pemeriksaan Awal: \"{$catatanPeriksa}\"";
        }
        addLaporanLog($conn, $laporanId, $teknisiId, "petugas", $namaTeknisi, "Mulai Perbaikan", $pesanLog, $statusSebelum, $statusSesudah);

        $notifPelapor = "Unit AC {$laporan['kode_ac']} pada laporan [{$laporan['nomor_tiket']}] sedang dalam proses perbaikan.";
        createNotification($conn, (int)$laporan["user_id"], "AC Sedang Diperbaiki", $notifPelapor, "info", $laporanId, $acId);

        mysqli_commit($conn);

        sendResponse(true, "Proses tindakan perbaikan berhasil dimulai!", [
            "laporan_id" => $laporanId,
            "status"     => $statusSesudah
        ]);
    } catch (Exception $e) {
        mysqli_rollback($conn);
        sendResponse(false, "Gagal memulai perbaikan: " . $e->getMessage(), null, 500);
    }
}

// ========================================================
// AKSI B: SUBMIT HASIL PEKERJAAN TEKNISI
// ========================================================
$catatanPemeriksaan       = trim((string)($data["catatan_pemeriksaan"] ?? ""));
$tindakanPerbaikan        = trim((string)($data["tindakan_perbaikan"] ?? $data["tindakan"] ?? ""));
$komponenDiganti          = trim((string)($data["komponen_diganti"] ?? ""));
$kondisiSetelahPerbaikan  = trim((string)($data["kondisi_setelah_perbaikan"] ?? "Beroperasi Normal"));
$catatanTeknisi           = trim((string)($data["catatan_teknisi"] ?? $data["catatan"] ?? ""));

if ($tindakanPerbaikan === "") {
    sendResponse(false, "Tindakan perbaikan wajib diisi oleh teknisi", null, 400);
}

// Foto bukti pengerjaan
$fotoSebelum = simpanFotoPengerjaan("foto_sebelum", $uploadDir, $data) ?: $laporan["foto_sebelum"];
$fotoSesudah = simpanFotoPengerjaan("foto_sesudah", $uploadDir, $data) ?: $laporan["foto_sesudah"];

$statusSebelum = $laporan["status"];
$statusSesudah = "Menunggu Validasi Hasil Perbaikan";

mysqli_begin_transaction($conn);
try {
    $stmtSubmit = mysqli_prepare(
        $conn,
        "UPDATE laporan_masalah 
         SET status = ?, 
             catatan_pemeriksaan = IF(? != '', ?, catatan_pemeriksaan),
             tindakan_perbaikan = ?, 
             komponen_diganti = ?, 
             kondisi_setelah_perbaikan = ?, 
             catatan_teknisi = ?, 
             foto_sebelum = ?, 
             foto_sesudah = ?, 
             tanggal_lapor_selesai_teknisi = NOW(), 
             updated_at = NOW() 
         WHERE id = ?"
    );
    mysqli_stmt_bind_param(
        $stmtSubmit,
        "sssssssssi",
        $statusSesudah,
        $catatanPemeriksaan,
        $catatanPemeriksaan,
        $tindakanPerbaikan,
        $komponenDiganti,
        $kondisiSetelahPerbaikan,
        $catatanTeknisi,
        $fotoSebelum,
        $fotoSesudah,
        $laporanId
    );

    if (!mysqli_stmt_execute($stmtSubmit)) {
        throw new Exception("Gagal menyimpan laporan hasil perbaikan: " . mysqli_stmt_error($stmtSubmit));
    }
    mysqli_stmt_close($stmtSubmit);

    // KEAMANAN BACKEND: Status AC TETAP 'Service' / 'Dalam Perbaikan'
    // Teknisi TIDAK BOLEH mengubah AC menjadi Beroperasi sebelum disetujui Admin!
    $acId = (int)$laporan["ac_id"];

    // Catat log komunikasi & audit trail
    $pesanLog = "Teknisi {$namaTeknisi} telah menyelesaikan pekerjaan dan mengirimkan Laporan Hasil Perbaikan untuk divalidasi Administrator Sarpras.\n" .
                "• Tindakan: {$tindakanPerbaikan}\n" .
                "• Komponen Diganti: " . ($komponenDiganti ?: "Tidak ada") . "\n" .
                "• Kondisi Akhir: {$kondisiSetelahPerbaikan}";
    if ($catatanPemeriksaan !== "") {
        $pesanLog .= "\n• Hasil Pemeriksaan: {$catatanPemeriksaan}";
    }
    if ($catatanTeknisi !== "") {
        $pesanLog .= "\n• Catatan Teknisi: {$catatanTeknisi}";
    }
    addLaporanLog($conn, $laporanId, $teknisiId, "petugas", $namaTeknisi, "Pengajuan Hasil Perbaikan", $pesanLog, $statusSebelum, $statusSesudah, $fotoSesudah);

    // Kirim Notifikasi ke Seluruh Admin
    $pesanNotifAdmin = "Teknisi {$namaTeknisi} telah menyelesaikan perbaikan AC [{$laporan['nomor_tiket']}] di {$laporan['gedung']} ruang {$laporan['ruangan']}. Menunggu verifikasi akhir Administrator.";
    notifyAdmins($conn, "Validasi Hasil Perbaikan: {$laporan['nomor_tiket']}", $pesanNotifAdmin, "hasil_perbaikan", $laporanId, $acId);

    // Notifikasi status singkat ke Pelapor bahwa perbaikan sedang menunggu validasi akhir Admin (tanpa detail crosscheck)
    $pesanNotifPelapor = "Perbaikan unit AC {$laporan['kode_ac']} [{$laporan['nomor_tiket']}] telah selesai dikerjakan dan sedang menunggu validasi Admin.";
    createNotification($conn, (int)$laporan["user_id"], "Menunggu Validasi Selesai", $pesanNotifPelapor, "info", $laporanId, $acId);

    mysqli_commit($conn);

    sendResponse(true, "Laporan hasil pekerjaan berhasil dikirim ke Administrator Sarpras untuk validasi akhir!", [
        "laporan_id"                => $laporanId,
        "nomor_tiket"               => $laporan["nomor_tiket"],
        "status"                    => $statusSesudah,
        "status_ac"                 => "Service",
        "tindakan_perbaikan"        => $tindakanPerbaikan,
        "komponen_diganti"          => $komponenDiganti,
        "kondisi_setelah_perbaikan" => $kondisiSetelahPerbaikan,
        "catatan_teknisi"           => $catatanTeknisi,
        "foto_sebelum"              => $fotoSebelum,
        "foto_sesudah"              => $fotoSesudah
    ]);

} catch (Exception $e) {
    mysqli_rollback($conn);
    sendResponse(false, "Terjadi kesalahan: " . $e->getMessage(), null, 500);
}
?>

