<?php
/**
 * API Ambil Laporan Masalah AC
 * Monitoring AC - UNIMUS
 */

require_once __DIR__ . "/config.php";

$userId    = isset($_GET["user_id"]) && $_GET["user_id"] !== "" ? (int)$_GET["user_id"] : 0;
$teknisiId = isset($_GET["teknisi_id"]) && $_GET["teknisi_id"] !== "" ? (int)$_GET["teknisi_id"] : 0;
$role      = isset($_GET["role"]) ? strtolower(trim((string)$_GET["role"])) : "";
$status    = isset($_GET["status"]) ? trim((string)$_GET["status"]) : "Semua";
$search    = isset($_GET["search"]) ? trim((string)$_GET["search"]) : "";

$query = "
    SELECT 
        l.id,
        l.nomor_tiket,
        l.user_id,
        l.ac_id,
        l.jenis_masalah,
        l.deskripsi,
        l.foto,
        l.status,
        l.catatan_petugas,
        l.teknisi_id,
        l.admin_id,
        l.instruksi_admin,
        l.catatan_pemeriksaan,
        l.tindakan_perbaikan,
        l.komponen_diganti,
        l.kondisi_setelah_perbaikan,
        l.foto_sebelum,
        l.foto_sesudah,
        l.catatan_teknisi,
        l.catatan_revisi_admin,
        l.temuan_komponen,
        l.temuan_alasan,
        l.estimasi_biaya,
        l.foto_temuan,
        l.status_validasi_temuan,
        l.catatan_validasi_temuan,
        l.tanggal_pengajuan_temuan,
        l.tanggal_validasi_temuan,
        l.tanggal_lapor,
        l.tanggal_ditugaskan,
        l.tanggal_mulai_pemeriksaan,
        l.tanggal_mulai_pengerjaan,
        l.tanggal_lapor_selesai_teknisi,
        l.tanggal_validasi_admin,
        l.tanggal_selesai,
        l.updated_at,
        u.nama AS nama_pelapor,
        u.nim AS nim_pelapor,
        u.role AS role_pelapor,
        a.kode_ac,
        a.qr_code,
        a.gedung,
        a.lantai,
        a.ruangan,
        a.merk,
        a.kapasitas,
        a.status AS status_ac_sekarang,
        t.nama AS nama_teknisi
    FROM laporan_masalah l
    LEFT JOIN users u ON l.user_id = u.id
    LEFT JOIN ac a ON l.ac_id = a.id
    LEFT JOIN users t ON l.teknisi_id = t.id
    WHERE 1=1
";

$params = [];
$types = "";

// PENEGAKAN KEAMANAN BACKEND BERDASARKAN ROLE
// 1. Pelapor hanya dapat melihat laporan miliknya
if ($role === "mahasiswa" || $role === "pelapor") {
    if ($userId > 0) {
        $query .= " AND l.user_id = ?";
        $params[] = $userId;
        $types .= "i";
    }
} elseif ($userId > 0 && empty($role) && $teknisiId <= 0) {
    // Fallback jika dikirim user_id pelapor
    $query .= " AND l.user_id = ?";
    $params[] = $userId;
    $types .= "i";
}

// 2. Teknisi hanya dapat melihat tiket yang ditugaskan kepadanya
if ($role === "petugas" || $role === "teknisi") {
    if ($teknisiId > 0) {
        $query .= " AND l.teknisi_id = ?";
        $params[] = $teknisiId;
        $types .= "i";
    }
} elseif ($teknisiId > 0) {
    $query .= " AND l.teknisi_id = ?";
    $params[] = $teknisiId;
    $types .= "i";
}

if ($status !== "" && $status !== "Semua") {
    $query .= " AND l.status = ?";
    $params[] = $status;
    $types .= "s";
}

if ($search !== "") {
    $like = "%" . $search . "%";
    $query .= " AND (a.kode_ac LIKE ? OR a.gedung LIKE ? OR a.ruangan LIKE ? OR l.jenis_masalah LIKE ? OR u.nama LIKE ? OR u.nim LIKE ?)";
    $params[] = $like;
    $params[] = $like;
    $params[] = $like;
    $params[] = $like;
    $params[] = $like;
    $params[] = $like;
    $types .= "ssssss";
}

$query .= " ORDER BY l.tanggal_lapor DESC";

$stmt = mysqli_prepare($conn, $query);

if (!empty($params)) {
    mysqli_stmt_bind_param($stmt, $types, ...$params);
}

mysqli_stmt_execute($stmt);
$result = mysqli_stmt_get_result($stmt);

$laporanList = [];
if ($result) {
    while ($row = mysqli_fetch_assoc($result)) {
        $laporanList[] = [
            "id"                        => (int)$row["id"],
            "nomor_tiket"               => $row["nomor_tiket"] ?? ("TKT-" . str_pad($row["id"], 5, "0", STR_PAD_LEFT)),
            "user_id"                   => (int)$row["user_id"],
            "ac_id"                     => (int)$row["ac_id"],
            "jenis_masalah"             => $row["jenis_masalah"],
            "deskripsi"                 => $row["deskripsi"] ?? "",
            "foto"                      => $row["foto"] ?? "",
            "status"                    => $row["status"],
            "catatan_petugas"           => $row["catatan_petugas"] ?? "",
            "teknisi_id"                => $row["teknisi_id"] ? (int)$row["teknisi_id"] : null,
            "admin_id"                  => $row["admin_id"] ? (int)$row["admin_id"] : null,
            "instruksi_admin"           => $row["instruksi_admin"] ?? "",
            "catatan_pemeriksaan"       => $row["catatan_pemeriksaan"] ?? "",
            "tindakan_perbaikan"        => $row["tindakan_perbaikan"] ?? "",
            "komponen_diganti"          => $row["komponen_diganti"] ?? "",
            "kondisi_setelah_perbaikan" => $row["kondisi_setelah_perbaikan"] ?? "",
            "foto_sebelum"              => $row["foto_sebelum"] ?? "",
            "foto_sesudah"              => $row["foto_sesudah"] ?? "",
            "catatan_teknisi"           => $row["catatan_teknisi"] ?? "",
            "catatan_revisi_admin"      => $row["catatan_revisi_admin"] ?? "",
            "tanggal_lapor"             => $row["tanggal_lapor"],
            "tanggal_ditugaskan"        => $row["tanggal_ditugaskan"],
            "tanggal_mulai_pemeriksaan" => $row["tanggal_mulai_pemeriksaan"],
            "tanggal_mulai_pengerjaan"  => $row["tanggal_mulai_pengerjaan"],
            "tanggal_lapor_selesai_teknisi" => $row["tanggal_lapor_selesai_teknisi"],
            "tanggal_validasi_admin"    => $row["tanggal_validasi_admin"],
            "tanggal_selesai"           => $row["tanggal_selesai"],
            "updated_at"                => $row["updated_at"],
            "nama_pelapor"              => $row["nama_pelapor"] ?? "Mahasiswa",
            "nim_pelapor"               => $row["nim_pelapor"] ?? "-",
            "role_pelapor"              => $row["role_pelapor"] ?? "mahasiswa",
            "kode_ac"                   => $row["kode_ac"] ?? "Unit AC",
            "qr_code"                   => $row["qr_code"] ?? ($row["kode_ac"] ?? ""),
            "gedung"                    => $row["gedung"] ?? "-",
            "lantai"                    => $row["lantai"] ?? "-",
            "ruangan"                   => $row["ruangan"] ?? "-",
            "merk"                      => $row["merk"] ?? "-",
            "kapasitas"                 => $row["kapasitas"] ?? "-",
            "status_ac_sekarang"        => $row["status_ac_sekarang"] ?? "-",
            "nama_teknisi"              => $row["nama_teknisi"] ?? null
        ];
    }
}
mysqli_stmt_close($stmt);

sendResponse(true, "Data laporan masalah berhasil diambil", $laporanList);
?>
