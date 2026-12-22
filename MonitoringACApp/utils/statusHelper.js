/**
 * Helper pemetaan label & warna status laporan AC berdasarkan role pengguna
 * Menjamin konsistensi antara Mahasiswa, Teknisi, dan Admin.
 */
export function getRoleStatusDisplay(rawStatus, role = "mahasiswa") {
  const s = String(rawStatus || "").trim();
  const r = String(role || "mahasiswa").trim().toLowerCase();

  // Warna standar
  const COLORS = {
    amber: { color: "#D97706", bg: "#FEF3C7", border: "#FDE68A" },
    blue: { color: "#0284C7", bg: "#E0F2FE", border: "#BAE6FD" },
    cyan: { color: "#0891B2", bg: "#CFFAFE", border: "#A5F3FC" },
    indigo: { color: "#4F46E5", bg: "#E0E7FF", border: "#C7D2FE" },
    green: { color: "#059669", bg: "#DCFCE7", border: "#A7F3D0" },
    red: { color: "#DC2626", bg: "#FEE2E2", border: "#FECACA" },
    gray: { color: "#64748B", bg: "#F1F5F9", border: "#CBD5E1" },
  };

  if (s === "Selesai" || s === "Berhasil Diperbaiki") {
    return { label: "Selesai", ...COLORS.green };
  }
  if (s === "Ditolak") {
    return { label: "Ditolak", ...COLORS.red };
  }

  // Mahasiswa (Pelapor)
  if (r === "mahasiswa" || r === "pelapor") {
    if (s === "Menunggu Validasi Admin" || s === "Menunggu Validasi" || s === "Menunggu") {
      return { label: "Menunggu Validasi", ...COLORS.amber };
    }
    if (s === "Ditugaskan") {
      return { label: "Menunggu Penugasan", ...COLORS.cyan };
    }
    if (
      s === "Dalam Perjalanan" ||
      s === "Dalam Pemeriksaan" ||
      s === "Dalam Perbaikan" ||
      s === "Sedang Dikerjakan" ||
      s === "Diproses" ||
      s === "Perlu Perbaikan Ulang"
    ) {
      return { label: "Sedang Diperbaiki", ...COLORS.blue };
    }
    if (s === "Menunggu Validasi Temuan & Biaya") {
      return { label: "Menunggu Validasi Biaya", ...COLORS.amber };
    }
    if (s === "Menunggu Validasi Hasil Perbaikan") {
      return { label: "Menunggu Validasi Admin", ...COLORS.indigo };
    }
    return { label: s || "Menunggu Validasi", ...COLORS.amber };
  }

  // Teknisi
  if (r === "petugas" || r === "teknisi") {
    if (s === "Ditugaskan") {
      return { label: "Tugas Baru", ...COLORS.cyan };
    }
    if (s === "Dalam Perjalanan") {
      return { label: "Dalam Perjalanan", ...COLORS.blue };
    }
    if (s === "Dalam Pemeriksaan") {
      return { label: "Sedang Pemeriksaan", ...COLORS.blue };
    }
    if (s === "Menunggu Validasi Temuan & Biaya") {
      return { label: "Menunggu Validasi Biaya", ...COLORS.amber };
    }
    if (s === "Dalam Perbaikan" || s === "Sedang Dikerjakan" || s === "Diproses") {
      return { label: "Sedang Diperbaiki", ...COLORS.amber };
    }
    if (s === "Perlu Perbaikan Ulang") {
      return { label: "Perlu Perbaikan Ulang", ...COLORS.red };
    }
    if (s === "Menunggu Validasi Hasil Perbaikan") {
      return { label: "Menunggu Validasi Admin", ...COLORS.indigo };
    }
    return { label: s || "Tugas Baru", ...COLORS.blue };
  }

  // Admin
  if (s === "Menunggu Validasi Admin" || s === "Menunggu Validasi" || s === "Menunggu") {
    return { label: "Menunggu Validasi", ...COLORS.amber };
  }
  if (s === "Ditugaskan") {
    return { label: "Ditugaskan", ...COLORS.cyan };
  }
  if (s === "Dalam Perjalanan") {
    return { label: "Dalam Perjalanan", ...COLORS.blue };
  }
  if (s === "Dalam Pemeriksaan") {
    return { label: "Sedang Pemeriksaan", ...COLORS.blue };
  }
  if (s === "Menunggu Validasi Temuan & Biaya") {
    return { label: "Validasi Temuan & Biaya", ...COLORS.amber };
  }
  if (s === "Dalam Perbaikan" || s === "Sedang Dikerjakan" || s === "Diproses") {
    return { label: "Sedang Diperbaiki", ...COLORS.blue };
  }
  if (s === "Menunggu Validasi Hasil Perbaikan") {
    return { label: "Validasi Hasil", ...COLORS.indigo };
  }
  if (s === "Perlu Perbaikan Ulang") {
    return { label: "Perlu Revisi", ...COLORS.red };
  }

  return { label: s || "Diproses", ...COLORS.gray };
}
