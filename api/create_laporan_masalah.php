<?php
/**
 * API Buat Laporan Masalah AC (Mahasiswa / Pengguna)
 * Monitoring AC - UNIMUS
 */

require_once __DIR__ . "/config.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    sendResponse(false, "Metode request harus POST", null, 405);
}

$data = getRequestData();

$userId       = (int)($data["user_id"] ?? 0);
$acId         = (int)($data["ac_id"] ?? 0);
$jenisMasalah = trim((string)($data["jenis_masalah"] ?? ""));
$deskripsi    = trim((string)($data["deskripsi"] ?? ""));
$foto         = trim((string)($data["foto"] ?? ""));

if ($userId <= 0) {
    sendResponse(false, "ID pengguna wajib diisi", null, 400);
}

if ($acId <= 0) {
    sendResponse(false, "Pilih unit AC yang bermasalah terlebih dahulu", null, 400);
}

if ($jenisMasalah === "") {
    sendResponse(false, "Jenis masalah AC wajib dipilih", null, 400);
}

// 1. Verifikasi Pengguna
$userQuery = mysqli_prepare($conn, "SELECT id, nama, nim, role FROM users WHERE id = ? LIMIT 1");
mysqli_stmt_bind_param($userQuery, "i", $userId);
mysqli_stmt_execute($userQuery);
$userRes = mysqli_stmt_get_result($userQuery);

if (!$userRes || mysqli_num_rows($userRes) === 0) {
    mysqli_stmt_close($userQuery);
    sendResponse(false, "Data pengguna tidak ditemukan", null, 404);
}
$user = mysqli_fetch_assoc($userRes);
mysqli_stmt_close($userQuery);

// 2. Verifikasi Unit AC
$acQuery = mysqli_prepare($conn, "SELECT id, kode_ac, gedung, lantai, ruangan, status FROM ac WHERE id = ? LIMIT 1");
mysqli_stmt_bind_param($acQuery, "i", $acId);
mysqli_stmt_execute($acQuery);
$acRes = mysqli_stmt_get_result($acQuery);

if (!$acRes || mysqli_num_rows($acRes) === 0) {
    mysqli_stmt_close($acQuery);
    sendResponse(false, "Data unit AC tidak ditemukan", null, 404);
}
$ac = mysqli_fetch_assoc($acRes);
mysqli_stmt_close($acQuery);

// 3. Proses Bukti Foto (Base64 atau Upload File)
$fotoPath = null;
$uploadDir = __DIR__ . "/../uploads/laporan/";
if (!is_dir($uploadDir)) {
    @mkdir($uploadDir, 0777, true);
}

if (!empty($foto)) {
    if (preg_match('/^data:image\/(\w+);base64,/', $foto, $type)) {
        $dataImg = substr($foto, strpos($foto, ',') + 1);
        $ext = strtolower($type[1]);
        if ($ext === "jpeg") $ext = "jpg";
        $decoded = base64_decode($dataImg);
        if ($decoded !== false) {
            $fileName = "lap_" . time() . "_" . bin2hex(random_bytes(4)) . "." . $ext;
            if (file_put_contents($uploadDir . $fileName, $decoded) !== false) {
                $fotoPath = "uploads/laporan/" . $fileName;
            }
        }
    } elseif (strlen($foto) > 200 && !str_starts_with($foto, "http") && !str_starts_with($foto, "uploads/")) {
        $decoded = base64_decode($foto);
        if ($decoded !== false) {
            $fileName = "lap_" . time() . "_" . bin2hex(random_bytes(4)) . ".jpg";
            if (file_put_contents($uploadDir . $fileName, $decoded) !== false) {
                $fotoPath = "uploads/laporan/" . $fileName;
            }
        }
    } else {
        $fotoPath = $foto;
    }
} elseif (isset($_FILES["foto"]) && $_FILES["foto"]["error"] === UPLOAD_ERR_OK) {
    $ext = pathinfo($_FILES["foto"]["name"], PATHINFO_EXTENSION);
    $fileName = "lap_" . time() . "_" . bin2hex(random_bytes(4)) . "." . ($ext ?: "jpg");
    if (move_uploaded_file($_FILES["foto"]["tmp_name"], $uploadDir . $fileName)) {
        $fotoPath = "uploads/laporan/" . $fileName;
    }
}

// 4. Mulai Transaksi Database untuk Keutuhan Data
mysqli_begin_transaction($conn);

try {
    // 4.1 Generate Nomor Tiket Otomatis (Format: TKT-YYYYMMDD-XXXX)
    $todayDate = date("Ymd");
    $countRes = mysqli_query($conn, "SELECT COUNT(*) as total FROM laporan_masalah WHERE DATE(tanggal_lapor) = CURDATE()");
    $todayCount = 1;
    if ($countRes && $crow = mysqli_fetch_assoc($countRes)) {
        $todayCount = (int)$crow["total"] + 1;
    }
    $nomorTiket = "TKT-{$todayDate}-" . str_pad($todayCount, 4, "0", STR_PAD_LEFT);

    // Cek jika nomor tiket sudah ada (safety check)
    $checkTiket = mysqli_query($conn, "SELECT id FROM laporan_masalah WHERE nomor_tiket = '{$nomorTiket}' LIMIT 1");
    if ($checkTiket && mysqli_num_rows($checkTiket) > 0) {
        $nomorTiket = "TKT-{$todayDate}-" . str_pad($todayCount + rand(1, 99), 4, "0", STR_PAD_LEFT);
    }

    $initialStatus = "Menunggu Validasi Admin";

    // 4.2 Simpan Laporan Masalah
    $insert = mysqli_prepare(
        $conn,
        "INSERT INTO `laporan_masalah` 
         (`nomor_tiket`, `user_id`, `ac_id`, `jenis_masalah`, `deskripsi`, `foto`, `status`, `tanggal_lapor`, `updated_at`) 
         VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())"
    );

    mysqli_stmt_bind_param($insert, "siissss", $nomorTiket, $userId, $acId, $jenisMasalah, $deskripsi, $fotoPath, $initialStatus);

    if (!mysqli_stmt_execute($insert)) {
        throw new Exception("Gagal menyimpan laporan: " . mysqli_stmt_error($insert));
    }

    $newId = mysqli_insert_id($conn);
    mysqli_stmt_close($insert);

    // 5. Update status unit AC jika sebelumnya Beroperasi menjadi Perlu Service / Rusak
    $acTargetStatus = (stripos($jenisMasalah, "mati") !== false || stripos($jenisMasalah, "tidak menyala") !== false || stripos($jenisMasalah, "bocor") !== false) ? "Rusak" : "Perlu Service";
    if ($ac["status"] === "Beroperasi") {
        $updateAc = mysqli_prepare($conn, "UPDATE ac SET status = ?, terakhir_update = NOW() WHERE id = ?");
        mysqli_stmt_bind_param($updateAc, "si", $acTargetStatus, $acId);
        mysqli_stmt_execute($updateAc);
        mysqli_stmt_close($updateAc);
    }

    // 6. Catat log timeline komunikasi & audit trail
    $pesanLog = "Pelapor {$user['nama']} (" . ($user['nim'] ?: $user['role']) . ") mengirimkan aduan kendala AC: \"{$jenisMasalah}\". Nomor Tiket: [{$nomorTiket}]. Deskripsi: \"{$deskripsi}\".";
    addLaporanLog($conn, $newId, $userId, $user["role"], $user["nama"], "Laporan Dibuat", $pesanLog, null, $initialStatus, $fotoPath);

    // 7. Catat ke Riwayat Terpusat AC (Status: Dalam Proses / Belum Tervalidasi Admin)
    $judulHist = "Aduan Kerusakan: {$jenisMasalah} ({$nomorTiket})";
    $descHist = "Pelapor {$user['nama']} melaporkan kendala unit {$ac['kode_ac']} di Gedung {$ac['gedung']}, Ruang {$ac['ruangan']}. Keluhan: {$deskripsi}";
    addACHistory($conn, $acId, "Laporan Kerusakan", $judulHist, $descHist, [
        "laporan_id"      => $newId,
        "nomor_tiket"     => $nomorTiket,
        "lokasi"          => "Gedung {$ac['gedung']}, Lantai {$ac['lantai']}, Ruang {$ac['ruangan']}",
        "kondisi_sebelum" => $ac["status"],
        "kondisi_sesudah" => $acTargetStatus,
        "status_validasi" => "Dalam Proses",
        "catatan"         => "Menunggu validasi & penugasan oleh Administrator Sarpras"
    ]);

    // 8. Kirim notifikasi ke seluruh administrator
    $pesanNotifAdmin = "Aduan baru [{$nomorTiket}] untuk unit {$ac['kode_ac']} ({$ac['gedung']} - {$ac['ruangan']}): {$jenisMasalah}. Menunggu validasi admin.";
    notifyAdmins($conn, "Aduan AC Masuk: {$nomorTiket}", $pesanNotifAdmin, "laporan_masuk", $newId, $acId);

    // 9. Notifikasi status sederhana untuk Pelapor (tanpa detail hasil pemeriksaan/crosscheck internal)
    $pesanNotifPelapor = "Laporan Anda [{$nomorTiket}] untuk unit AC {$ac['kode_ac']} sedang menunggu validasi Admin.";
    createNotification($conn, $userId, "Laporan Sedang Menunggu Validasi", $pesanNotifPelapor, "info", $newId, $acId);

    // Commit Transaksi
    mysqli_commit($conn);

    sendResponse(true, "Laporan berhasil dikirim dengan Nomor Tiket {$nomorTiket}! Menunggu validasi dari Administrator Sarpras.", [
        "id"            => $newId,
        "nomor_tiket"   => $nomorTiket,
        "user_id"       => $userId,
        "pelapor"       => $user["nama"],
        "nim"           => $user["nim"],
        "ac_id"         => $acId,
        "kode_ac"       => $ac["kode_ac"],
        "gedung"        => $ac["gedung"],
        "ruangan"       => $ac["ruangan"],
        "jenis_masalah" => $jenisMasalah,
        "deskripsi"     => $deskripsi,
        "status"        => $initialStatus,
        "tanggal_lapor" => date("Y-m-d H:i:s")
    ]);

} catch (Exception $e) {
    mysqli_rollback($conn);
    sendResponse(false, "Terjadi kesalahan sistem: " . $e->getMessage(), null, 500);
}
?>
