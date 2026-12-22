<?php
/**
 * API Detail Lengkap Laporan Masalah AC (Multi-Stage Workflow)
 * Monitoring AC - UNIMUS
 */

require_once __DIR__ . "/config.php";

$id = (int)($_GET["id"] ?? $_POST["id"] ?? 0);
$viewerRole = strtolower(trim((string)($_GET["role"] ?? $_POST["role"] ?? "")));
$isPelaporViewer = in_array($viewerRole, ["mahasiswa", "pelapor"], true);

if ($id <= 0) {
    sendResponse(false, "ID laporan wajib disertakan", null, 400);
}

// 1. Ambil detail laporan beserta relasi user pelapor, unit AC, teknisi, dan admin
$sql = "SELECT 
            l.*,
            u_pel.nama AS nama_pelapor,
            u_pel.nim AS nim_pelapor,
            u_pel.username AS username_pelapor,
            u_pel.role AS role_pelapor,
            u_tek.nama AS nama_teknisi,
            u_tek.username AS username_teknisi,
            u_adm.nama AS nama_admin,
            u_adm.username AS username_admin,
            a.kode_ac,
            a.qr_code,
            a.gedung,
            a.lantai,
            a.ruangan,
            a.merk,
            a.kapasitas,
            a.status AS ac_status,
            a.tanggal_service_terakhir,
            a.tanggal_service_berikutnya
        FROM laporan_masalah l
        LEFT JOIN users u_pel ON l.user_id = u_pel.id
        LEFT JOIN users u_tek ON l.teknisi_id = u_tek.id
        LEFT JOIN users u_adm ON l.admin_id = u_adm.id
        LEFT JOIN ac a ON l.ac_id = a.id
        WHERE l.id = ?
        LIMIT 1";

$stmt = mysqli_prepare($conn, $sql);
mysqli_stmt_bind_param($stmt, "i", $id);
mysqli_stmt_execute($stmt);
$res = mysqli_stmt_get_result($stmt);

if (!$res || mysqli_num_rows($res) === 0) {
    mysqli_stmt_close($stmt);
    sendResponse(false, "Data laporan tidak ditemukan", null, 404);
}

$laporan = mysqli_fetch_assoc($res);
mysqli_stmt_close($stmt);

// 2. Ambil riwayat komunikasi & log tahapan laporan
$stmtLog = mysqli_prepare(
    $conn,
    "SELECT * FROM riwayat_laporan_komunikasi 
     WHERE laporan_id = ? 
     ORDER BY created_at ASC, id ASC"
);
mysqli_stmt_bind_param($stmtLog, "i", $id);
mysqli_stmt_execute($stmtLog);
$resLog = mysqli_stmt_get_result($stmtLog);

$timeline = [];
$pelaporStageMessages = [
    "Laporan Dibuat"               => "Laporan Anda telah diterima dan sedang menunggu validasi Admin.",
    "Laporan Ditolak"              => "Laporan Anda belum disetujui / ditolak oleh Admin.",
    "Validasi & Penugasan Teknisi" => "Laporan Anda telah divalidasi Admin dan teknisi sedang ditugaskan.",
    "Dalam Perjalanan"             => "Teknisi sedang menuju lokasi unit AC.",
    "Pemeriksaan & Kondisi Awal"   => "Unit AC sedang dalam tahap pemeriksaan oleh teknisi.",
    "Mulai Perbaikan"              => "Unit AC sedang dalam proses perbaikan.",
    "Pengajuan Hasil Perbaikan"    => "Perbaikan unit AC sedang menunggu validasi akhir Admin.",
    "Disetujui Selesai"            => "Perbaikan unit AC telah selesai dan divalidasi Admin."
];
while ($row = mysqli_fetch_assoc($resLog)) {
    if ($isPelaporViewer) {
        $aksiRow = (string)($row["aksi"] ?? $row["tahap"] ?? "");
        if (!array_key_exists($aksiRow, $pelaporStageMessages)) {
            continue;
        }
        // Tampilkan pemberitahuan progres singkat tanpa detail hasil crosscheck teknisi/admin
        $row["pesan"] = $pelaporStageMessages[$aksiRow];
        $row["nama_user"] = "Sistem Monitoring AC";
    }
    $timeline[] = $row;
}
mysqli_stmt_close($stmtLog);

// Untuk tampilan Pelapor, sembunyikan catatan/crosscheck/temuan internal antara Admin dan Teknisi
if ($isPelaporViewer) {
    $laporan["catatan_pemeriksaan"] = null;
    $laporan["catatan_teknisi"] = null;
    $laporan["catatan_petugas"] = null;
    $laporan["tindakan_perbaikan"] = null;
    $laporan["komponen_diganti"] = null;
    $laporan["catatan_validasi_admin"] = null;
    $laporan["catatan_revisi_admin"] = null;
    $laporan["instruksi_admin"] = null;
    $laporan["temuan_komponen"] = null;
    $laporan["temuan_alasan"] = null;
    $laporan["estimasi_biaya"] = null;
    $laporan["foto_temuan"] = null;
    $laporan["status_validasi_temuan"] = null;
    $laporan["catatan_validasi_temuan"] = null;
    $riwayatACSebelumnya = [];
}

// 3. Ambil riwayat ringkas unit AC sebelumnya (untuk referensi teknisi)
$acId = (int)$laporan["ac_id"];
$riwayatACSebelumnya = [];
if ($acId > 0) {
    $stmtAcHist = mysqli_prepare(
        $conn,
        "SELECT id, jenis_peristiwa, judul, tindakan, komponen_diganti, nama_teknisi, created_at 
         FROM riwayat_ac 
         WHERE ac_id = ? 
         ORDER BY created_at DESC 
         LIMIT 5"
    );
    mysqli_stmt_bind_param($stmtAcHist, "i", $acId);
    mysqli_stmt_execute($stmtAcHist);
    $resAcHist = mysqli_stmt_get_result($stmtAcHist);
    while ($h = mysqli_fetch_assoc($resAcHist)) {
        $riwayatACSebelumnya[] = $h;
    }
    mysqli_stmt_close($stmtAcHist);
}

// 4. Hitung tahapan saat ini untuk indikator UI
$stageIndex = 1;
$status = $laporan["status"] ?? "Menunggu Validasi Admin";
if ($status === "Menunggu Validasi Admin" || $status === "Menunggu Validasi" || $status === "Menunggu") {
    $stageIndex = 1;
} elseif ($status === "Ditugaskan") {
    $stageIndex = 2;
} elseif ($status === "Dalam Pemeriksaan" || $status === "Menunggu Validasi Temuan & Biaya") {
    $stageIndex = 3;
} elseif ($status === "Dalam Perbaikan" || $status === "Sedang Dikerjakan") {
    $stageIndex = 4;
} elseif ($status === "Menunggu Validasi Hasil Perbaikan") {
    $stageIndex = 5;
} elseif ($status === "Selesai" || $status === "Berhasil Diperbaiki") {
    $stageIndex = 6;
} elseif ($status === "Perlu Perbaikan Ulang") {
    $stageIndex = 4; // Dikembalikan ke teknisi untuk perbaikan ulang
} elseif ($status === "Ditolak") {
    $stageIndex = 0;
}

sendResponse(true, "Detail laporan berhasil dimuat", [
    "laporan"                 => $laporan,
    "stage_index"             => $stageIndex,
    "timeline"                => $timeline,
    "riwayat_ac_sebelumnya"   => $riwayatACSebelumnya
]);
?>

