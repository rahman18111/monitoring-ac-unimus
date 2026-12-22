<?php
/**
 * API Penugasan Teknisi oleh Administrator
 * Monitoring AC - UNIMUS
 */

require_once __DIR__ . "/config.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    sendResponse(false, "Metode request harus POST", null, 405);
}

$data = getRequestData();

$laporanId      = (int)($data["laporan_id"] ?? $data["id"] ?? 0);
$adminId        = (int)($data["admin_id"] ?? 0);
$aksi           = trim((string)($data["aksi"] ?? "terima")); // 'terima' | 'tolak'
$alasanTolak    = trim((string)($data["alasan_penolakan"] ?? $data["catatan_revisi"] ?? $data["alasan"] ?? ""));
$teknisiId      = (int)($data["teknisi_id"] ?? 0);
$instruksiAdmin = trim((string)($data["instruksi_admin"] ?? $data["instruksi"] ?? ""));

if ($laporanId <= 0) {
    sendResponse(false, "ID laporan tidak valid", null, 400);
}

// 1. Ambil data laporan saat ini
$stmtLap = mysqli_prepare($conn, "SELECT l.*, a.kode_ac, a.gedung, a.ruangan, a.status AS ac_status, u.nama AS pelapor_nama 
                                  FROM laporan_masalah l 
                                  JOIN ac a ON l.ac_id = a.id 
                                  JOIN users u ON l.user_id = u.id 
                                  WHERE l.id = ? LIMIT 1");
mysqli_stmt_bind_param($stmtLap, "i", $laporanId);
mysqli_stmt_execute($stmtLap);
$resLap = mysqli_stmt_get_result($stmtLap);

if (!$resLap || mysqli_num_rows($resLap) === 0) {
    mysqli_stmt_close($stmtLap);
    sendResponse(false, "Laporan tidak ditemukan", null, 404);
}

$laporan = mysqli_fetch_assoc($resLap);
mysqli_stmt_close($stmtLap);

// 2. Ambil data Admin
$namaAdmin = "Administrator Sarpras";
if ($adminId > 0) {
    $stmtAdm = mysqli_prepare($conn, "SELECT nama, role FROM users WHERE id = ? LIMIT 1");
    mysqli_stmt_bind_param($stmtAdm, "i", $adminId);
    mysqli_stmt_execute($stmtAdm);
    $resAdm = mysqli_stmt_get_result($stmtAdm);
    if ($resAdm && $adm = mysqli_fetch_assoc($resAdm)) {
        $namaAdmin = $adm["nama"];
    }
    mysqli_stmt_close($stmtAdm);
}

$acId = (int)$laporan["ac_id"];
$statusSebelum = $laporan["status"];

// ========================================================
// KASUS A: ADMIN MENOLAK LAPORAN
// ========================================================
if ($aksi === "tolak") {
    if ($alasanTolak === "") {
        sendResponse(false, "Alasan penolakan laporan wajib diisi oleh Administrator", null, 400);
    }

    $statusSesudah = "Ditolak";
    mysqli_begin_transaction($conn);

    try {
        // Update laporan menjadi Ditolak
        $updateLap = mysqli_prepare(
            $conn,
            "UPDATE laporan_masalah 
             SET status = ?, 
                 admin_id = ?, 
                 catatan_revisi_admin = ?, 
                 updated_at = NOW() 
             WHERE id = ?"
        );
        mysqli_stmt_bind_param($updateLap, "sisi", $statusSesudah, $adminId, $alasanTolak, $laporanId);
        if (!mysqli_stmt_execute($updateLap)) {
            throw new Exception("Gagal memperbarui status laporan: " . mysqli_stmt_error($updateLap));
        }
        mysqli_stmt_close($updateLap);

        // Pulihkan status AC jika tidak ada laporan aktif lain
        $checkActive = mysqli_query($conn, "SELECT id FROM laporan_masalah WHERE ac_id = {$acId} AND id != {$laporanId} AND status NOT IN ('Selesai', 'Ditolak') LIMIT 1");
        if ($checkActive && mysqli_num_rows($checkActive) === 0) {
            $updAc = mysqli_query($conn, "UPDATE ac SET status = 'Beroperasi', terakhir_update = NOW() WHERE id = {$acId}");
        }

        // Catat ke Timeline
        $pesanLog = "Admin ({$namaAdmin}) MENOLAK laporan aduan ini.\nAlasan Penolakan: \"{$alasanTolak}\"";
        addLaporanLog($conn, $laporanId, $adminId, "administrator", $namaAdmin, "Laporan Ditolak", $pesanLog, $statusSebelum, $statusSesudah);

        // Catat ke Riwayat AC terpusat
        $judulHist = "Aduan AC Ditolak Admin ({$laporan['nomor_tiket']})";
        $descHist = "Laporan kerusakan '{$laporan['jenis_masalah']}' ditolak oleh {$namaAdmin}. Alasan: {$alasanTolak}";
        addACHistory($conn, $acId, "Laporan Ditolak", $judulHist, $descHist, [
            "laporan_id"      => $laporanId,
            "nomor_tiket"     => $laporan["nomor_tiket"],
            "kondisi_sebelum" => $laporan["ac_status"],
            "kondisi_sesudah" => "Beroperasi",
            "admin_id"        => $adminId,
            "nama_admin"      => $namaAdmin,
            "status_validasi" => "Tervalidasi",
            "catatan"         => "Alasan penolakan: " . $alasanTolak
        ]);

        // Kirim Notifikasi singkat ke Pelapor (tanpa detail/catatan internal)
        $pesanNotifPel = "Laporan Anda [{$laporan['nomor_tiket']}] untuk unit AC {$laporan['kode_ac']} tidak disetujui / ditolak oleh Admin.";
        createNotification($conn, (int)$laporan["user_id"], "Laporan Ditolak Admin", $pesanNotifPel, "penolakan", $laporanId, $acId);

        mysqli_commit($conn);

        sendResponse(true, "Laporan [{$laporan['nomor_tiket']}] berhasil ditolak. Alasan penolakan telah dikirimkan ke Pelapor.", [
            "laporan_id"       => $laporanId,
            "nomor_tiket"      => $laporan["nomor_tiket"],
            "status"           => $statusSesudah,
            "alasan_penolakan" => $alasanTolak
        ]);
    } catch (Exception $e) {
        mysqli_rollback($conn);
        sendResponse(false, "Terjadi kesalahan: " . $e->getMessage(), null, 500);
    }
}

// ========================================================
// KASUS B: ADMIN MENERIMA & MENUGASKAN TEKNISI
// ========================================================
if ($teknisiId <= 0) {
    sendResponse(false, "Pilih teknisi yang akan ditugaskan", null, 400);
}

// Verifikasi Teknisi
$stmtTek = mysqli_prepare($conn, "SELECT id, nama, role, status FROM users WHERE id = ? LIMIT 1");
mysqli_stmt_bind_param($stmtTek, "i", $teknisiId);
mysqli_stmt_execute($stmtTek);
$resTek = mysqli_stmt_get_result($stmtTek);

if (!$resTek || mysqli_num_rows($resTek) === 0) {
    mysqli_stmt_close($stmtTek);
    sendResponse(false, "Data teknisi tidak ditemukan", null, 404);
}

$teknisi = mysqli_fetch_assoc($resTek);
mysqli_stmt_close($stmtTek);

if (strtolower($teknisi["role"]) !== "petugas" && strtolower($teknisi["role"]) !== "teknisi" && strtolower($teknisi["role"]) !== "administrator") {
    sendResponse(false, "Pengguna yang dipilih bukan merupakan teknisi", null, 400);
}

$statusSesudah = "Ditugaskan";
mysqli_begin_transaction($conn);

try {
    $updateLap = mysqli_prepare(
        $conn,
        "UPDATE laporan_masalah 
         SET status = ?, 
             teknisi_id = ?, 
             admin_id = ?, 
             instruksi_admin = ?, 
             tanggal_ditugaskan = NOW(),
             updated_at = NOW() 
         WHERE id = ?"
    );
    mysqli_stmt_bind_param($updateLap, "siisi", $statusSesudah, $teknisiId, $adminId, $instruksiAdmin, $laporanId);

    if (!mysqli_stmt_execute($updateLap)) {
        throw new Exception("Gagal menugaskan teknisi: " . mysqli_stmt_error($updateLap));
    }
    mysqli_stmt_close($updateLap);

    // Update status AC menjadi 'Service'
    $stmtAc = mysqli_prepare($conn, "UPDATE ac SET status = 'Service', terakhir_update = NOW() WHERE id = ?");
    mysqli_stmt_bind_param($stmtAc, "i", $acId);
    mysqli_stmt_execute($stmtAc);
    mysqli_stmt_close($stmtAc);

    // Catat log timeline komunikasi
    $pesanLog = "Admin ({$namaAdmin}) memvalidasi laporan dan menugaskan teknisi {$teknisi['nama']}.";
    if ($instruksiAdmin !== "") {
        $pesanLog .= " Instruksi Pekerjaan: \"{$instruksiAdmin}\"";
    }
    addLaporanLog($conn, $laporanId, $adminId, "administrator", $namaAdmin, "Validasi & Penugasan Teknisi", $pesanLog, $statusSebelum, $statusSesudah);

    // Catat ke Riwayat AC terpusat
    $judulHist = "Penugasan Teknisi Perbaikan ({$laporan['nomor_tiket']})";
    $descHist = "Laporan kerusakan '{$laporan['jenis_masalah']}' divalidasi oleh {$namaAdmin} dan ditugaskan kepada teknisi {$teknisi['nama']}.";
    addACHistory($conn, $acId, "Penugasan Teknisi", $judulHist, $descHist, [
        "laporan_id"      => $laporanId,
        "nomor_tiket"     => $laporan["nomor_tiket"],
        "kondisi_sebelum" => $laporan["ac_status"],
        "kondisi_sesudah" => "Service",
        "teknisi_id"      => $teknisiId,
        "nama_teknisi"    => $teknisi["nama"],
        "admin_id"        => $adminId,
        "nama_admin"      => $namaAdmin,
        "status_validasi" => "Dalam Proses",
        "catatan"         => $instruksiAdmin ?: null
    ]);

    // Kirim Notifikasi ke Teknisi
    $pesanNotifTek = "Anda ditugaskan menangani perbaikan AC [{$laporan['nomor_tiket']}] unit {$laporan['kode_ac']} ({$laporan['gedung']} - {$laporan['ruangan']}). Keluhan: {$laporan['jenis_masalah']}.";
    createNotification($conn, $teknisiId, "Tugas Perbaikan AC Baru", $pesanNotifTek, "penugasan", $laporanId, $acId);

    // Kirim Notifikasi status singkat ke Pelapor (tanpa instruksi/detail internal)
    $pesanNotifPel = "Laporan Anda [{$laporan['nomor_tiket']}] untuk unit AC {$laporan['kode_ac']} telah divalidasi dan teknisi sedang ditugaskan.";
    createNotification($conn, (int)$laporan["user_id"], "Laporan Divalidasi & Ditugaskan", $pesanNotifPel, "info", $laporanId, $acId);

    mysqli_commit($conn);

    sendResponse(true, "Laporan [{$laporan['nomor_tiket']}] diterima dan teknisi {$teknisi['nama']} berhasil ditugaskan!", [
        "laporan_id"      => $laporanId,
        "nomor_tiket"     => $laporan["nomor_tiket"],
        "status"          => $statusSesudah,
        "teknisi_id"      => $teknisiId,
        "nama_teknisi"    => $teknisi["nama"],
        "instruksi_admin" => $instruksiAdmin
    ]);

} catch (Exception $e) {
    mysqli_rollback($conn);
    sendResponse(false, "Terjadi kesalahan: " . $e->getMessage(), null, 500);
}
?>

