<?php
/**
 * API Tambah Unit AC
 * Monitoring AC - UNIMUS
 */

require_once __DIR__ . "/config.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    sendResponse(false, "Metode request harus POST", null, 405);
}

$data = getRequestData();

$kode_ac   = trim((string)($data["kode_ac"] ?? ""));
$gedung    = trim((string)($data["gedung"] ?? ""));
$lantai    = trim((string)($data["lantai"] ?? ""));
$ruangan   = trim((string)($data["ruangan"] ?? ""));
$merk      = trim((string)($data["merk"] ?? ""));
$kapasitas = trim((string)($data["kapasitas"] ?? ""));
$status    = trim((string)($data["status"] ?? "Beroperasi"));
$interval  = (int)($data["interval_service"] ?? 90);

$callerRole = strtolower(trim((string)($data["role"] ?? $data["user_role"] ?? "")));
if ($callerRole === "mahasiswa") {
    sendResponse(false, "Mahasiswa tidak memiliki izin untuk menambah data unit AC", null, 403);
}

if ($interval <= 0) {
    $interval = 90;
}

// Validasi field utama
if ($kode_ac === "" || $gedung === "" || $lantai === "" || $ruangan === "" || $merk === "" || $kapasitas === "") {
    sendResponse(false, "Semua data AC (Kode, Gedung, Lantai, Ruangan, Merk, Kapasitas) wajib diisi", null, 400);
}

// Validasi Status
$statusValid = ["Beroperasi", "Perlu Service", "Service", "Rusak"];
if (!in_array($status, $statusValid, true)) {
    $status = "Beroperasi";
}

// Tanggal Mulai Operasi
$tanggal_mulai_operasi = trim((string)($data["tanggal_mulai_operasi"] ?? ""));
if ($tanggal_mulai_operasi === "") {
    $tanggal_mulai_operasi = date("Y-m-d");
}

$dateObj = DateTime::createFromFormat("Y-m-d", $tanggal_mulai_operasi);
if (!$dateObj || $dateObj->format("Y-m-d") !== $tanggal_mulai_operasi) {
    sendResponse(false, "Format tanggal mulai operasi tidak valid (harus YYYY-MM-DD)", null, 400);
}

// Hitung Jadwal Service Berikutnya
$berikutnya = clone $dateObj;
$berikutnya->modify("+" . $interval . " days");
$tanggal_service_berikutnya = $berikutnya->format("Y-m-d");

$tanggal_service_terakhir = null;
$tanggal_mulai_service = ($status === "Service") ? $tanggal_mulai_operasi : null;
$tanggal_selesai_service = null;

// Cek duplikasi Kode AC
$cek = mysqli_prepare($conn, "SELECT id FROM ac WHERE kode_ac = ? LIMIT 1");
if (!$cek) {
    sendResponse(false, "Gagal menyiapkan validasi kode AC: " . mysqli_error($conn), null, 500);
}

mysqli_stmt_bind_param($cek, "s", $kode_ac);
mysqli_stmt_execute($cek);
$resCek = mysqli_stmt_get_result($cek);

if ($resCek && mysqli_num_rows($resCek) > 0) {
    mysqli_stmt_close($cek);
    sendResponse(false, "Kode AC '$kode_ac' sudah terdaftar dalam sistem", null, 409);
}
mysqli_stmt_close($cek);

$qrCode = trim((string)($data["qr_code"] ?? $kode_ac));
$kondisiAwal = trim((string)($data["kondisi_awal"] ?? "Baik"));
$adminId = (int)($data["admin_id"] ?? $data["user_id"] ?? 0);
$adminNama = trim((string)($data["admin_nama"] ?? $data["user_nama"] ?? "Administrator Sarpras"));

// Insert Data AC Baru
$sql = mysqli_prepare(
    $conn,
    "INSERT INTO ac (
        kode_ac,
        qr_code,
        gedung,
        lantai,
        ruangan,
        merk,
        kapasitas,
        kondisi_awal,
        status,
        tanggal_masuk,
        tanggal_mulai_operasi,
        tanggal_service_terakhir,
        tanggal_mulai_service,
        tanggal_selesai_service,
        tanggal_service_berikutnya,
        interval_service,
        terakhir_update
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), ?, ?, ?, ?, ?, ?, NOW())"
);

if (!$sql) {
    sendResponse(false, "Gagal menyiapkan query simpan AC: " . mysqli_error($conn), null, 500);
}

mysqli_stmt_bind_param(
    $sql,
    "ssssssssssssssi",
    $kode_ac,
    $qrCode,
    $gedung,
    $lantai,
    $ruangan,
    $merk,
    $kapasitas,
    $kondisiAwal,
    $status,
    $tanggal_mulai_operasi,
    $tanggal_service_terakhir,
    $tanggal_mulai_service,
    $tanggal_selesai_service,
    $tanggal_service_berikutnya,
    $interval
);

if (!mysqli_stmt_execute($sql)) {
    $err = mysqli_stmt_error($sql);
    mysqli_stmt_close($sql);
    sendResponse(false, "Gagal menyimpan data AC: " . $err, null, 500);
}

$idBaru = mysqli_insert_id($conn);
mysqli_stmt_close($sql);

// Catat Riwayat Pertama Kali (Pemasangan Baru) ke Riwayat AC Terpusat
$lokasiPemasangan = "Gedung {$gedung}, Lantai {$lantai}, Ruang {$ruangan}";
$judulRiwayat = "Pemasangan Unit AC Pertama Kali";
$descRiwayat = "Unit AC {$kode_ac} ({$merk} {$kapasitas} PK) resmi didaftarkan dan dipasang pada lokasi {$lokasiPemasangan}. Kondisi awal: {$kondisiAwal}.";

addACHistory($conn, $idBaru, "Pemasangan Baru", $judulRiwayat, $descRiwayat, [
    "lokasi"           => $lokasiPemasangan,
    "kondisi_sebelum"  => "Baru",
    "kondisi_sesudah"  => $status,
    "admin_id"         => $adminId ?: null,
    "nama_admin"       => $adminNama,
    "tindakan"         => "Instalasi dan pendaftaran unit AC baru ke dalam sistem inventaris.",
    "catatan"          => "Unit AC didaftarkan dengan QR Code {$qrCode} dan jadwal pemeliharaan berkala tiap {$interval} hari."
]);

// Ambil Data yang Baru Ditambahkan
$get = mysqli_prepare($conn, "SELECT * FROM ac WHERE id = ?");
mysqli_stmt_bind_param($get, "i", $idBaru);
mysqli_stmt_execute($get);
$row = mysqli_fetch_assoc(mysqli_stmt_get_result($get));
mysqli_stmt_close($get);

sendResponse(true, "Data AC berhasil ditambahkan dan QR Code siap digunakan", $row, 201);
?>