<?php
/**
 * API Rekapitulasi Laporan Bulanan Pemeliharaan & Perbaikan AC
 * Monitoring AC - UNIMUS
 *
 * Mengambil hanya pekerjaan yang telah disetujui admin (Selesai).
 * Memuat: nomor tiket, kode AC, jenis kerusakan, tanggal laporan, pelapor, teknisi, tindakan perbaikan, tanggal penyelesaian, dan status akhir.
 * Filter: bulan, tahun, gedung, teknisi.
 */

require_once __DIR__ . "/config.php";

$bulan     = (int)($_GET["bulan"] ?? date("n"));
$tahun     = (int)($_GET["tahun"] ?? date("Y"));
$gedung    = trim((string)($_GET["gedung"] ?? "Semua"));
$teknisiId = isset($_GET["teknisi_id"]) && $_GET["teknisi_id"] !== "" && $_GET["teknisi_id"] !== "Semua" ? (int)$_GET["teknisi_id"] : 0;

if ($bulan < 1 || $bulan > 12) $bulan = (int)date("n");
if ($tahun < 2000 || $tahun > 2100) $tahun = (int)date("Y");

$bulanStr = str_pad($bulan, 2, "0", STR_PAD_LEFT);
$startDate = "{$tahun}-{$bulanStr}-01 00:00:00";
$endDate   = date("Y-m-t 23:59:59", strtotime($startDate));

// 1. Data Pekerjaan Perbaikan yang TELAH DISETUJUI ADMIN (Status 'Selesai')
// Memastikan hanya dihitung 1 kali per tiket dan memenuhi seluruh kolom yang disyaratkan
$sqlApproved = "
    SELECT 
        l.id,
        COALESCE(l.nomor_tiket, CONCAT('TKT-', DATE_FORMAT(l.tanggal_lapor, '%Y%m%d'), '-', LPAD(l.id, 4, '0'))) AS nomor_tiket,
        l.ac_id,
        a.kode_ac,
        a.gedung,
        a.lantai,
        a.ruangan,
        a.merk,
        a.kapasitas,
        l.jenis_masalah AS jenis_kerusakan,
        l.tanggal_lapor,
        COALESCE(u_pel.nama, 'Civitas Akademika') AS nama_pelapor,
        u_pel.nim AS nim_pelapor,
        l.teknisi_id,
        COALESCE(u_tek.nama, 'Teknisi Sarpras') AS nama_teknisi,
        COALESCE(u_adm.nama, 'Administrator') AS nama_admin,
        COALESCE(l.tindakan_perbaikan, '-') AS tindakan_perbaikan,
        COALESCE(l.komponen_diganti, '-') AS komponen_diganti,
        COALESCE(l.kondisi_setelah_perbaikan, 'Beroperasi Normal') AS kondisi_akhir,
        COALESCE(l.tanggal_selesai, l.tanggal_validasi_admin, l.updated_at) AS tanggal_selesai,
        'Selesai' AS status_akhir
    FROM laporan_masalah l
    JOIN ac a ON l.ac_id = a.id
    LEFT JOIN users u_pel ON l.user_id = u_pel.id
    LEFT JOIN users u_tek ON l.teknisi_id = u_tek.id
    LEFT JOIN users u_adm ON l.admin_id = u_adm.id
    WHERE (l.status = 'Selesai' OR l.status = 'Berhasil Diperbaiki')
      AND (
          (l.tanggal_selesai BETWEEN ? AND ?) OR 
          (l.tanggal_validasi_admin BETWEEN ? AND ?) OR
          (l.tanggal_selesai IS NULL AND l.updated_at BETWEEN ? AND ?)
      )
";

$paramsApp = [$startDate, $endDate, $startDate, $endDate, $startDate, $endDate];
$typesApp  = "ssssss";

if ($gedung !== "" && strtolower($gedung) !== "semua") {
    $sqlApproved .= " AND a.gedung = ? ";
    $paramsApp[]  = $gedung;
    $typesApp    .= "s";
}

if ($teknisiId > 0) {
    $sqlApproved .= " AND l.teknisi_id = ? ";
    $paramsApp[]  = $teknisiId;
    $typesApp    .= "i";
}

$sqlApproved .= " GROUP BY l.id ORDER BY l.tanggal_selesai DESC, l.id DESC";

$stmtApp = mysqli_prepare($conn, $sqlApproved);
mysqli_stmt_bind_param($stmtApp, $typesApp, ...$paramsApp);
mysqli_stmt_execute($stmtApp);
$resApp = mysqli_stmt_get_result($stmtApp);

$pekerjaanDisetujui = [];
$teknisiStats = [];
$komponenStats = [];
$gedungStats = [];

while ($row = mysqli_fetch_assoc($resApp)) {
    $pekerjaanDisetujui[] = $row;

    // Statistik Teknisi
    $tek = $row["nama_teknisi"];
    if (!isset($teknisiStats[$tek])) {
        $teknisiStats[$tek] = [
            "id"                => $row["teknisi_id"],
            "nama"              => $tek,
            "total_penanganan"  => 0,
            "perbaikan_selesai" => 0
        ];
    }
    $teknisiStats[$tek]["total_penanganan"]++;
    $teknisiStats[$tek]["perbaikan_selesai"]++;

    // Statistik Gedung
    $g = $row["gedung"] ?: "Lainnya";
    if (!isset($gedungStats[$g])) {
        $gedungStats[$g] = 0;
    }
    $gedungStats[$g]++;

    // Statistik Komponen
    if (!empty($row["komponen_diganti"]) && $row["komponen_diganti"] !== "-" && strtolower($row["komponen_diganti"]) !== "tidak ada") {
        $parts = array_map("trim", explode(",", $row["komponen_diganti"]));
        foreach ($parts as $p) {
            if ($p !== "") {
                if (!isset($komponenStats[$p])) {
                    $komponenStats[$p] = 0;
                }
                $komponenStats[$p]++;
            }
        }
    }
}
mysqli_stmt_close($stmtApp);

// 2. Data Seluruh Aktivitas Riwayat AC (Servis Rutin Berkala & Perbaikan Tervalidasi)
$whereGedung = "";
$paramsRiw = [$startDate, $endDate];
$typesRiw  = "ss";

if ($gedung !== "" && strtolower($gedung) !== "semua") {
    $whereGedung = " AND a.gedung = ? ";
    $paramsRiw[] = $gedung;
    $typesRiw   .= "s";
}

$sqlRiwayat = "SELECT r.*, a.kode_ac, a.gedung, a.ruangan, a.merk, a.kapasitas 
               FROM riwayat_ac r 
               JOIN ac a ON r.ac_id = a.id 
               WHERE r.created_at BETWEEN ? AND ? 
                 AND r.status_validasi = 'Tervalidasi'
               {$whereGedung}
               ORDER BY r.created_at DESC";

$stmtRiw = mysqli_prepare($conn, $sqlRiwayat);
mysqli_stmt_bind_param($stmtRiw, $typesRiw, ...$paramsRiw);
mysqli_stmt_execute($stmtRiw);
$resRiw = mysqli_stmt_get_result($stmtRiw);

$aktivitasBulanIni = [];
$totalServisRutin = 0;

while ($r = mysqli_fetch_assoc($resRiw)) {
    $aktivitasBulanIni[] = $r;
    if (stripos($r["jenis_peristiwa"], "servis") !== false) {
        $totalServisRutin++;
    }
}
mysqli_stmt_close($stmtRiw);

// 3. Ringkasan Status Unit AC di Kampus
$totalAcSemua = 0;
$totalAcBeroperasi = 0;
$resTotalAc = mysqli_query($conn, "SELECT status, COUNT(*) as jml FROM ac GROUP BY status");
if ($resTotalAc) {
    while ($ta = mysqli_fetch_assoc($resTotalAc)) {
        $totalAcSemua += (int)$ta["jml"];
        if ($ta["status"] === "Beroperasi") {
            $totalAcBeroperasi += (int)$ta["jml"];
        }
    }
}

// 4. Daftar Seluruh Teknisi untuk Filter UI
$daftarTeknisi = [];
$resTeknisi = mysqli_query($conn, "SELECT id, nama, username FROM users WHERE role = 'petugas' OR role = 'teknisi' ORDER BY nama ASC");
if ($resTeknisi) {
    while ($t = mysqli_fetch_assoc($resTeknisi)) {
        $daftarTeknisi[] = $t;
    }
}

$namaBulanIndo = [
    1 => "Januari", 2 => "Februari", 3 => "Maret", 4 => "April",
    5 => "Mei", 6 => "Juni", 7 => "Juli", 8 => "Agustus",
    9 => "September", 10 => "Oktober", 11 => "November", 12 => "Desember"
];

sendResponse(true, "Rekapitulasi bulanan berhasil dimuat", [
    "periode" => [
        "bulan"          => $bulan,
        "bulan_nama"     => $namaBulanIndo[$bulan] ?? "Bulan $bulan",
        "tahun"          => $tahun,
        "gedung_filter"  => $gedung,
        "teknisi_filter" => $teknisiId,
        "start_date"     => $startDate,
        "end_date"       => $endDate
    ],
    "summary" => [
        "total_ac_terdaftar"      => $totalAcSemua,
        "total_ac_beroperasi"     => $totalAcBeroperasi,
        "total_pekerjaan_disetujui" => count($pekerjaanDisetujui),
        "total_servis_rutin"      => $totalServisRutin,
        "total_selesai"           => count($pekerjaanDisetujui),
    ],
    "teknisi_performance"  => array_values($teknisiStats),
    "daftar_teknisi"       => $daftarTeknisi,
    "komponen_diganti"     => $komponenStats,
    "gedung_breakdown"     => $gedungStats,
    "pekerjaan_disetujui"  => $pekerjaanDisetujui,
    "aktivitas"            => $aktivitasBulanIni
]);
?>
