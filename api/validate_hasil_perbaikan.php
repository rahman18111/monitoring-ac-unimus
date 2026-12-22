<?php
/**
 * API Validasi Akhir Hasil Perbaikan oleh Administrator
 * Monitoring AC - UNIMUS
 *
 * Menerima:
 * - laporan_id
 * - admin_id
 * - keputusan: "setujui" ATAU "perlu_perbaikan_ulang"
 * - catatan_revisi (wajib jika perlu_perbaikan_ulang)
 * - catatan_admin (opsional jika setujui)
 */

require_once __DIR__ . "/config.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    sendResponse(false, "Metode request harus POST", null, 405);
}

$data = getRequestData();

$laporanId     = (int)($data["laporan_id"] ?? $data["id"] ?? 0);
$adminId       = (int)($data["admin_id"] ?? 0);
$keputusan     = trim((string)($data["keputusan"] ?? "setujui"));
$catatanRevisi = trim((string)($data["catatan_revisi"] ?? ""));
$catatanAdmin  = trim((string)($data["catatan_admin"] ?? ""));

if ($laporanId <= 0) {
    sendResponse(false, "ID laporan tidak valid", null, 400);
}

if (!in_array($keputusan, ["setujui", "perlu_perbaikan_ulang"], true)) {
    sendResponse(false, "Keputusan '$keputusan' tidak valid. Pilih: setujui atau perlu_perbaikan_ulang", null, 400);
}

if ($keputusan === "perlu_perbaikan_ulang" && $catatanRevisi === "") {
    sendResponse(false, "Catatan revisi wajib diisi jika mengembalikan laporan untuk perbaikan ulang", null, 400);
}

// 1. Ambil data laporan lengkap
$stmtLap = mysqli_prepare(
    $conn,
    "SELECT l.*, 
            a.kode_ac, a.gedung, a.lantai, a.ruangan, a.merk, a.kapasitas, a.interval_service,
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

// 2. Ambil data Admin
$namaAdmin = "Admin Sarpras";
if ($adminId > 0) {
    $stmtAdm = mysqli_prepare($conn, "SELECT nama FROM users WHERE id = ? LIMIT 1");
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
// KASUS 1: SETUJUI HASIL PERBAIKAN (VALIDASI SUKSES)
// ========================================================
if ($keputusan === "setujui") {
    $statusSesudah = "Selesai";
    $hariIni = date("Y-m-d");

    mysqli_begin_transaction($conn);
    try {
        // 1.1 Update Laporan Masalah menjadi Selesai
        $stmtUpd = mysqli_prepare(
            $conn,
            "UPDATE laporan_masalah 
             SET status = ?, 
                 admin_id = ?, 
                 catatan_petugas = IF(? != '', ?, catatan_petugas), 
                 tanggal_validasi_admin = NOW(), 
                 tanggal_selesai = NOW(), 
                 updated_at = NOW() 
             WHERE id = ?"
        );
        mysqli_stmt_bind_param($stmtUpd, "sissi", $statusSesudah, $adminId, $catatanAdmin, $catatanAdmin, $laporanId);
        if (!mysqli_stmt_execute($stmtUpd)) {
            throw new Exception("Gagal memvalidasi laporan: " . mysqli_stmt_error($stmtUpd));
        }
        mysqli_stmt_close($stmtUpd);

        // 1.2 Tentukan status akhir AC secara akurat berdasarkan kondisi_setelah_perbaikan
        $kondisiAkhir = trim((string)($laporan["kondisi_setelah_perbaikan"] ?? "Beroperasi Normal"));
        $kondisiLower = strtolower($kondisiAkhir);
        $acFinalStatus = "Beroperasi";
        if (
            str_contains($kondisiLower, "rusak") ||
            str_contains($kondisiLower, "mati") ||
            str_contains($kondisiLower, "tidak beroperasi") ||
            str_contains($kondisiLower, "tidak berfungsi") ||
            str_contains($kondisiLower, "ganti unit")
        ) {
            $acFinalStatus = "Rusak";
        } elseif (
            str_contains($kondisiLower, "perlu service") ||
            str_contains($kondisiLower, "perlu servis") ||
            str_contains($kondisiLower, "belum normal") ||
            str_contains($kondisiLower, "masih bermasalah") ||
            str_contains($kondisiLower, "kurang dingin")
        ) {
            $acFinalStatus = "Perlu Service";
        }

        $interval = (int)($laporan["interval_service"] ?? 90);
        if ($interval <= 0) $interval = 90;

        $berikutnya = new DateTime($hariIni);
        $berikutnya->modify("+" . $interval . " days");
        $tglBerikutnya = $berikutnya->format("Y-m-d");

        if ($acFinalStatus === "Beroperasi") {
            $stmtAc = mysqli_prepare(
                $conn,
                "UPDATE ac 
                 SET status = ?, 
                     tanggal_service_terakhir = ?, 
                     tanggal_selesai_service = ?, 
                     tanggal_service_berikutnya = ?, 
                     terakhir_update = NOW() 
                 WHERE id = ?"
            );
            mysqli_stmt_bind_param($stmtAc, "ssssi", $acFinalStatus, $hariIni, $hariIni, $tglBerikutnya, $acId);
        } else {
            $stmtAc = mysqli_prepare(
                $conn,
                "UPDATE ac 
                 SET status = ?, 
                     tanggal_selesai_service = ?, 
                     terakhir_update = NOW() 
                 WHERE id = ?"
            );
            mysqli_stmt_bind_param($stmtAc, "ssi", $acFinalStatus, $hariIni, $acId);
        }
        mysqli_stmt_execute($stmtAc);
        mysqli_stmt_close($stmtAc);

        // 1.3 Simpan secara permanen ke RIWAYAT AC TERPUSAT (Status: Tervalidasi)
        $judulHist = "Perbaikan Kerusakan Disetujui Admin ({$laporan['nomor_tiket']})";
        $descHist = "Perbaikan atas keluhan '{$laporan['jenis_masalah']}' oleh teknisi " . ($laporan['nama_teknisi'] ?: "Teknisi") . 
                    " telah divalidasi dan disetujui oleh {$namaAdmin}. Unit AC dinyatakan {$kondisiAkhir} dan status unit: {$acFinalStatus}.";
        
        addACHistory($conn, $acId, "Perbaikan", $judulHist, $descHist, [
            "laporan_id"       => $laporanId,
            "nomor_tiket"      => $laporan["nomor_tiket"],
            "lokasi"           => "Gedung {$laporan['gedung']}, Lantai {$laporan['lantai']}, Ruang {$laporan['ruangan']}",
            "kondisi_sebelum"  => "Service",
            "kondisi_sesudah"  => $acFinalStatus,
            "tindakan"         => $laporan["tindakan_perbaikan"],
            "komponen_diganti" => $laporan["komponen_diganti"],
            "teknisi_id"       => $laporan["teknisi_id"],
            "nama_teknisi"     => $laporan["nama_teknisi"],
            "admin_id"         => $adminId,
            "nama_admin"       => $namaAdmin,
            "foto_sebelum"     => $laporan["foto_sebelum"],
            "foto_sesudah"     => $laporan["foto_sesudah"],
            "status_validasi"  => "Tervalidasi",
            "catatan"          => $catatanAdmin ?: $laporan["catatan_teknisi"]
        ]);

        // 1.4 Catat log komunikasi & audit trail
        $pesanLog = "Admin ({$namaAdmin}) memeriksa dokumentasi perbaikan dan MENYETUJUI hasil pekerjaan.\n" .
                    "Kondisi Akhir: {$kondisiAkhir}. Status AC resmi diperbarui menjadi {$acFinalStatus}. Tanggal servis berkala berikutnya: {$tglBerikutnya}.";
        if ($catatanAdmin !== "") {
            $pesanLog .= "\nCatatan Admin: {$catatanAdmin}";
        }
        addLaporanLog($conn, $laporanId, $adminId, "administrator", $namaAdmin, "Disetujui Selesai", $pesanLog, $statusSebelum, $statusSesudah);

        // 1.5 Kirim Notifikasi ke Teknisi
        $notifTek = "Laporan hasil pekerjaan unit {$laporan['kode_ac']} [{$laporan['nomor_tiket']}] telah divalidasi dan DISETUJUI oleh Admin ({$namaAdmin}). Pekerjaan selesai!";
        if (!empty($laporan["teknisi_id"])) {
            createNotification($conn, (int)$laporan["teknisi_id"], "Hasil Perbaikan Disetujui", $notifTek, "selesai", $laporanId, $acId);
        }

        // 1.6 Kirim Notifikasi sederhana ke Pelapor (tanpa detail hasil crosscheck internal)
        $notifPel = "Laporan Anda [{$laporan['nomor_tiket']}] untuk unit AC {$laporan['kode_ac']} telah selesai diperbaiki dan AC kembali {$acFinalStatus}.";
        createNotification($conn, (int)$laporan["user_id"], "Laporan Selesai Diperbaiki", $notifPel, "selesai", $laporanId, $acId);

        mysqli_commit($conn);

        sendResponse(true, "Laporan [{$laporan['nomor_tiket']}] berhasil divalidasi dan disetujui! Unit AC {$laporan['kode_ac']} kini berstatus {$acFinalStatus}.", [
            "laporan_id"         => $laporanId,
            "nomor_tiket"        => $laporan["nomor_tiket"],
            "status"             => "Selesai",
            "ac_status"          => $acFinalStatus,
            "service_berikutnya" => $tglBerikutnya
        ]);

    } catch (Exception $e) {
        mysqli_rollback($conn);
        sendResponse(false, "Gagal menyetujui perbaikan: " . $e->getMessage(), null, 500);
    }
}

// ========================================================
// KASUS 2: KEMBALIKAN UNTUK PERBAIKAN ULANG (REVISI)
// ========================================================
if ($keputusan === "perlu_perbaikan_ulang") {
    $statusSesudah = "Perlu Perbaikan Ulang";

    mysqli_begin_transaction($conn);
    try {
        // 2.1 Update status laporan menjadi Perlu Perbaikan Ulang
        $stmtRevisi = mysqli_prepare(
            $conn,
            "UPDATE laporan_masalah 
             SET status = ?, 
                 catatan_revisi_admin = ?, 
                 updated_at = NOW() 
             WHERE id = ?"
        );
        mysqli_stmt_bind_param($stmtRevisi, "ssi", $statusSesudah, $catatanRevisi, $laporanId);
        if (!mysqli_stmt_execute($stmtRevisi)) {
            throw new Exception("Gagal mengembalikan laporan: " . mysqli_stmt_error($stmtRevisi));
        }
        mysqli_stmt_close($stmtRevisi);

        // 2.2 PENTING: Status AC TETAP 'Service' / 'Dalam Perbaikan' (TIDAK BOLEH menjadi Beroperasi!)
        $stmtAc = mysqli_prepare($conn, "UPDATE ac SET status = 'Service', terakhir_update = NOW() WHERE id = ?");
        mysqli_stmt_bind_param($stmtAc, "i", $acId);
        mysqli_stmt_execute($stmtAc);
        mysqli_stmt_close($stmtAc);

        // 2.3 Catat ke Riwayat AC terpusat (Status: Dalam Proses / Perlu Revisi)
        $judulHist = "Permintaan Perbaikan Ulang ({$laporan['nomor_tiket']})";
        $descHist = "Admin ({$namaAdmin}) mengembalikan laporan hasil perbaikan teknisi " . ($laporan['nama_teknisi'] ?: "Teknisi") . 
                    " untuk dilakukan perbaikan ulang. Catatan revisi: \"{$catatanRevisi}\"";
        addACHistory($conn, $acId, "Perbaikan Ulang", $judulHist, $descHist, [
            "laporan_id"      => $laporanId,
            "nomor_tiket"     => $laporan["nomor_tiket"],
            "kondisi_sebelum" => "Service",
            "kondisi_sesudah" => "Service",
            "teknisi_id"      => $laporan["teknisi_id"],
            "nama_teknisi"    => $laporan["nama_teknisi"],
            "admin_id"        => $adminId,
            "nama_admin"      => $namaAdmin,
            "status_validasi" => "Dalam Proses",
            "catatan"         => $catatanRevisi
        ]);

        // 2.4 Catat log komunikasi
        $pesanLog = "Admin ({$namaAdmin}) mengembalikan laporan kepada teknisi untuk PERBAIKAN ULANG.\nCatatan Revisi: \"{$catatanRevisi}\"";
        addLaporanLog($conn, $laporanId, $adminId, "administrator", $namaAdmin, "Revisi Diminta", $pesanLog, $statusSebelum, $statusSesudah);

        // 2.5 Kirim Notifikasi ke Teknisi
        $notifTek = "Laporan perbaikan unit {$laporan['kode_ac']} [{$laporan['nomor_tiket']}] dikembalikan oleh Admin untuk perbaikan ulang. Catatan: {$catatanRevisi}.";
        if (!empty($laporan["teknisi_id"])) {
            createNotification($conn, (int)$laporan["teknisi_id"], "Perbaikan Ulang Diperlukan", $notifTek, "revisi", $laporanId, $acId);
        }

        // Instruksi perbaikan ulang hanya dikirim ke teknisi terkait (2 arah Admin <-> Teknisi)

        mysqli_commit($conn);

        sendResponse(true, "Laporan [{$laporan['nomor_tiket']}] dikembalikan kepada teknisi untuk perbaikan ulang.", [
            "laporan_id"     => $laporanId,
            "nomor_tiket"    => $laporan["nomor_tiket"],
            "status"         => $statusSesudah,
            "catatan_revisi" => $catatanRevisi
        ]);

    } catch (Exception $e) {
        mysqli_rollback($conn);
        sendResponse(false, "Gagal mengembalikan laporan: " . $e->getMessage(), null, 500);
    }
}
?>

