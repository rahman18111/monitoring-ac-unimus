<?php
/**
 * API Validasi Temuan Kerusakan & Estimasi Biaya Penggantian Komponen oleh Admin
 * Monitoring AC - UNIMUS
 *
 * Menerima:
 * - laporan_id / id
 * - admin_id
 * - keputusan: "setujui" | "tolak"
 * - catatan (wajib jika keputusan = "tolak", opsional jika "setujui")
 */

require_once __DIR__ . "/config.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    sendResponse(false, "Metode request harus POST", null, 405);
}

$data = getRequestData();

$laporanId = (int)($data["laporan_id"] ?? $data["id"] ?? 0);
$adminId   = (int)($data["admin_id"] ?? 0);
$keputusan = strtolower(trim((string)($data["keputusan"] ?? "")));
$catatan   = trim((string)($data["catatan"] ?? $data["catatan_validasi_temuan"] ?? $data["catatan_admin"] ?? ""));

$callerRole = strtolower(trim((string)($data["role"] ?? $data["user_role"] ?? "")));
if ($callerRole !== "" && $callerRole !== "administrator" && $callerRole !== "admin") {
    sendResponse(false, "Hanya Administrator yang berwenang memvalidasi temuan dan biaya komponen", null, 403);
}

if ($laporanId <= 0) {
    sendResponse(false, "ID laporan tidak valid", null, 400);
}

if (!in_array($keputusan, ["setujui", "tolak"], true)) {
    sendResponse(false, "Keputusan '$keputusan' tidak valid. Pilih: setujui atau tolak", null, 400);
}

if ($keputusan === "tolak" && $catatan === "") {
    sendResponse(false, "Catatan wajib diisi jika menolak atau meminta penyesuaian temuan & biaya", null, 400);
}

// 1. Ambil data laporan lengkap
$stmtLap = mysqli_prepare(
    $conn,
    "SELECT l.*,
            a.kode_ac, a.gedung, a.lantai, a.ruangan,
            u_tek.nama AS nama_teknisi,
            u_pel.nama AS nama_pelapor
     FROM laporan_masalah l
     JOIN ac a ON l.ac_id = a.id
     LEFT JOIN users u_tek ON l.teknisi_id = u_tek.id
     LEFT JOIN users u_pel ON l.user_id = u_pel.id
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

// 2. Ambil nama Admin
$namaAdmin = "Administrator Sarpras";
if ($adminId > 0) {
    $stmtAdm = mysqli_prepare($conn, "SELECT nama, role FROM users WHERE id = ? LIMIT 1");
    mysqli_stmt_bind_param($stmtAdm, "i", $adminId);
    mysqli_stmt_execute($stmtAdm);
    $resAdm = mysqli_stmt_get_result($stmtAdm);
    if ($resAdm && $adm = mysqli_fetch_assoc($resAdm)) {
        if (strtolower((string)$adm["role"]) !== "administrator") {
            mysqli_stmt_close($stmtAdm);
            sendResponse(false, "Akun ini bukan Administrator", null, 403);
        }
        $namaAdmin = $adm["nama"];
    }
    mysqli_stmt_close($stmtAdm);
}

$acId           = (int)$laporan["ac_id"];
$statusSebelum  = $laporan["status"];
$komponenTemuan = trim((string)($laporan["temuan_komponen"] ?? "-"));
$estimasiBiaya  = (float)($laporan["estimasi_biaya"] ?? 0);
$biayaFormatted = "Rp " . number_format($estimasiBiaya, 0, ",", ".");

mysqli_begin_transaction($conn);
try {
    if ($keputusan === "setujui") {
        $statusSesudah = "Dalam Perbaikan";
        $statusTemuan  = "Disetujui";

        $stmtUpd = mysqli_prepare(
            $conn,
            "UPDATE laporan_masalah
             SET status = ?,
                 admin_id = IF(? > 0, ?, admin_id),
                 status_validasi_temuan = ?,
                 catatan_validasi_temuan = ?,
                 komponen_diganti = IF(COALESCE(komponen_diganti, '') = '', ?, komponen_diganti),
                 tanggal_validasi_temuan = NOW(),
                 tanggal_mulai_pengerjaan = COALESCE(tanggal_mulai_pengerjaan, NOW()),
                 updated_at = NOW()
             WHERE id = ?"
        );
        mysqli_stmt_bind_param($stmtUpd, "siisssi", $statusSesudah, $adminId, $adminId, $statusTemuan, $catatan, $komponenTemuan, $laporanId);
        if (!mysqli_stmt_execute($stmtUpd)) {
            throw new Exception("Gagal menyetujui temuan & biaya: " . mysqli_stmt_error($stmtUpd));
        }
        mysqli_stmt_close($stmtUpd);

        $pesanLog = "Admin ({$namaAdmin}) MENYETUJUI penggantian komponen & estimasi biaya.\n" .
                    "• Komponen: {$komponenTemuan}\n" .
                    "• Estimasi Biaya: {$biayaFormatted}\n" .
                    "Teknisi diizinkan melanjutkan ke tahap PERBAIKAN.";
        if ($catatan !== "") {
            $pesanLog .= "\n• Catatan Admin: {$catatan}";
        }
        addLaporanLog($conn, $laporanId, $adminId, "administrator", $namaAdmin, "Validasi Temuan & Biaya Disetujui", $pesanLog, $statusSebelum, $statusSesudah);

        addACHistory($conn, $acId, "Persetujuan Penggantian & Biaya", "Penggantian Komponen Disetujui Admin ({$laporan['nomor_tiket']})", $pesanLog, [
            "laporan_id"       => $laporanId,
            "nomor_tiket"      => $laporan["nomor_tiket"],
            "kondisi_sebelum"  => "Service",
            "kondisi_sesudah"  => "Service",
            "komponen_diganti" => $komponenTemuan,
            "teknisi_id"       => $laporan["teknisi_id"],
            "nama_teknisi"     => $laporan["nama_teknisi"],
            "admin_id"         => $adminId,
            "nama_admin"       => $namaAdmin,
            "foto_sebelum"     => $laporan["foto_temuan"],
            "status_validasi"  => "Tervalidasi",
            "catatan"          => $catatan ?: "Disetujui biaya {$biayaFormatted}"
        ]);

        if (!empty($laporan["teknisi_id"])) {
            $notifTek = "Pengajuan komponen ({$komponenTemuan}) senilai {$biayaFormatted} untuk tiket [{$laporan['nomor_tiket']}] telah DISETUJUI oleh Admin ({$namaAdmin}). Silakan lanjutkan tindakan perbaikan.";
            createNotification($conn, (int)$laporan["teknisi_id"], "Biaya & Komponen Disetujui", $notifTek, "info", $laporanId, $acId);
        }

        // Keputusan validasi temuan & biaya hanya dikirim ke teknisi terkait (2 arah Admin <-> Teknisi)

        mysqli_commit($conn);

        sendResponse(true, "Penggantian komponen & estimasi biaya ({$biayaFormatted}) disetujui! Teknisi dapat melanjutkan perbaikan.", [
            "laporan_id"             => $laporanId,
            "status"                 => $statusSesudah,
            "status_validasi_temuan" => $statusTemuan,
            "catatan_validasi_temuan"=> $catatan
        ]);
    } else {
        $statusSesudah = "Dalam Pemeriksaan";
        $statusTemuan  = "Ditolak";

        $stmtUpd = mysqli_prepare(
            $conn,
            "UPDATE laporan_masalah
             SET status = ?,
                 admin_id = IF(? > 0, ?, admin_id),
                 status_validasi_temuan = ?,
                 catatan_validasi_temuan = ?,
                 catatan_revisi_admin = ?,
                 tanggal_validasi_temuan = NOW(),
                 updated_at = NOW()
             WHERE id = ?"
        );
        mysqli_stmt_bind_param($stmtUpd, "siisssi", $statusSesudah, $adminId, $adminId, $statusTemuan, $catatan, $catatan, $laporanId);
        if (!mysqli_stmt_execute($stmtUpd)) {
            throw new Exception("Gagal menolak/meminta penyesuaian temuan: " . mysqli_stmt_error($stmtUpd));
        }
        mysqli_stmt_close($stmtUpd);

        $pesanLog = "Admin ({$namaAdmin}) MENOLAK / MEMINTA PENYESUAIAN pengajuan komponen & biaya ({$komponenTemuan} • {$biayaFormatted}).\n" .
                    "Catatan Penyesuaian: \"{$catatan}\"";
        addLaporanLog($conn, $laporanId, $adminId, "administrator", $namaAdmin, "Penyesuaian Temuan & Biaya", $pesanLog, $statusSebelum, $statusSesudah);

        addACHistory($conn, $acId, "Penyesuaian Temuan & Biaya", "Penyesuaian Temuan Komponen Diminta Admin ({$laporan['nomor_tiket']})", $pesanLog, [
            "laporan_id"       => $laporanId,
            "nomor_tiket"      => $laporan["nomor_tiket"],
            "kondisi_sebelum"  => "Service",
            "kondisi_sesudah"  => "Service",
            "komponen_diganti" => $komponenTemuan,
            "teknisi_id"       => $laporan["teknisi_id"],
            "nama_teknisi"     => $laporan["nama_teknisi"],
            "admin_id"         => $adminId,
            "nama_admin"       => $namaAdmin,
            "foto_sebelum"     => $laporan["foto_temuan"],
            "status_validasi"  => "Dalam Proses",
            "catatan"          => $catatan
        ]);

        if (!empty($laporan["teknisi_id"])) {
            $notifTek = "Pengajuan temuan/biaya komponen untuk tiket [{$laporan['nomor_tiket']}] ditolak / perlu penyesuaian oleh Admin ({$namaAdmin}). Catatan: {$catatan}";
            createNotification($conn, (int)$laporan["teknisi_id"], "Penyesuaian Temuan & Biaya", $notifTek, "revisi", $laporanId, $acId);
        }

        // Keputusan revisi temuan & biaya hanya dikirim ke teknisi terkait (2 arah Admin <-> Teknisi)

        mysqli_commit($conn);

        sendResponse(true, "Permintaan penyesuaian temuan & biaya telah dikirim ke teknisi.", [
            "laporan_id"              => $laporanId,
            "status"                  => $statusSesudah,
            "status_validasi_temuan"  => $statusTemuan,
            "catatan_validasi_temuan" => $catatan
        ]);
    }
} catch (Exception $e) {
    mysqli_rollback($conn);
    sendResponse(false, "Gagal memvalidasi temuan & biaya: " . $e->getMessage(), null, 500);
}
?>
