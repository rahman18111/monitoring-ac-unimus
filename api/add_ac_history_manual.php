<?php
/**
 * API Tambah Catatan Riwayat Unit AC Manual (Admin / Teknisi)
 * Monitoring AC - UNIMUS
 */

require_once __DIR__ . "/config.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    sendResponse(false, "Metode request harus POST", null, 405);
}

$data = getRequestData();
$acId = (int)($data["ac_id"] ?? $data["id"] ?? 0);
$jenis = trim((string)($data["jenis_peristiwa"] ?? "Pemeliharaan"));
$judul = trim((string)($data["judul"] ?? "Catatan Pemeliharaan Unit AC"));
$tindakan = trim((string)($data["tindakan"] ?? ""));
$komponen = trim((string)($data["komponen_diganti"] ?? ""));
$catatan = trim((string)($data["catatan"] ?? ""));
$userId = (int)($data["user_id"] ?? 0);
$namaUser = trim((string)($data["nama_user"] ?? "Petugas Sarpras"));
$role = trim((string)($data["role"] ?? "petugas"));

if ($acId <= 0) {
    sendResponse(false, "ID Unit AC wajib disertakan", null, 400);
}

if ($tindakan === "" && $catatan === "") {
    sendResponse(false, "Tuliskan tindakan atau catatan pemeliharaan yang dilakukan", null, 400);
}

$cek = mysqli_prepare($conn, "SELECT id, kode_ac, status, gedung, lantai, ruangan FROM ac WHERE id = ? LIMIT 1");
mysqli_stmt_bind_param($cek, "i", $acId);
mysqli_stmt_execute($cek);
$res = mysqli_stmt_get_result($cek);
if (!$res || mysqli_num_rows($res) === 0) {
    mysqli_stmt_close($cek);
    sendResponse(false, "Data unit AC tidak ditemukan", null, 404);
}
$ac = mysqli_fetch_assoc($res);
mysqli_stmt_close($cek);

$lokasi = "Gedung {$ac['gedung']}, Lantai {$ac['lantai']}, Ruang {$ac['ruangan']}";
$deskripsi = $catatan ?: $tindakan;

$teknisiId = ($role === "petugas" || $role === "teknisi") ? $userId : null;
$namaTeknisi = ($role === "petugas" || $role === "teknisi") ? $namaUser : null;
$adminId = ($role === "administrator" || $role === "admin") ? $userId : null;
$namaAdmin = ($role === "administrator" || $role === "admin") ? $namaUser : null;

$ok = addACHistory($conn, $acId, $jenis, $judul, $deskripsi, [
    "lokasi"           => $lokasi,
    "kondisi_sebelum"  => $ac["status"],
    "kondisi_sesudah"  => $ac["status"],
    "tindakan"         => $tindakan,
    "komponen_diganti" => $komponen ?: "-",
    "teknisi_id"       => $teknisiId,
    "nama_teknisi"     => $namaTeknisi,
    "admin_id"         => $adminId,
    "nama_admin"       => $namaAdmin,
    "status_validasi"  => "Tervalidasi",
    "catatan"          => $catatan
]);

if ($ok) {
    sendResponse(true, "Catatan riwayat unit {$ac['kode_ac']} berhasil ditambahkan ke sistem", [
        "ac_id" => $acId,
        "kode_ac" => $ac["kode_ac"]
    ]);
} else {
    sendResponse(false, "Gagal menyimpan catatan riwayat unit", null, 500);
}
?>

