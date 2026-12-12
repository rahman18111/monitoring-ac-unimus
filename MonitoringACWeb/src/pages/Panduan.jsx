import React from "react";
import "../styles/panduan.css";

export default function Panduan() {
  return (
    <div className="panduan-page">
      {/* HERO BANNER */}
      <div className="panduan-hero">
        <div className="panduan-hero-text">
          <h2>Buku Panduan & Prosedur Operasional</h2>
          <p>
            Sistem Monitoring AC Universitas Muhammadiyah Semarang dirancang untuk memudahkan
            inventarisasi, penjadwalan pemeliharaan berkala (preventive maintenance), dan penanganan
            kerusakan unit AC secara real-time.
          </p>
        </div>
      </div>

      {/* SECTION 1: ARTI STATUS & INDIKATOR WARNA */}
      <div className="panduan-card">
        <div className="card-title-row">
          <span className="card-badge-num">1</span>
          <h3>Indikator Status Unit AC</h3>
        </div>

        <p className="card-desc">
          Setiap unit AC memiliki status operasional yang ditandai dengan warna untuk mempermudah monitoring:
        </p>

        <div className="status-grid-guide">
          {/* BEROPERASI */}
          <div className="guide-status-box border-green">
            <div className="guide-status-head">
              <span className="dot dot-green" />
              <strong>Beroperasi (Normal)</strong>
            </div>
            <p>
              Unit AC berfungsi dengan baik, hembusan udara dingin optimal, dan belum melewati batas interval service berkala.
            </p>
          </div>

          {/* PERLU SERVICE */}
          <div className="guide-status-box border-yellow">
            <div className="guide-status-head">
              <span className="dot dot-yellow" />
              <strong>Perlu Service (Jatuh Tempo)</strong>
            </div>
            <p>
              Jadwal pembersihan berkala telah jatuh tempo (mencapai 90 hari sejak service terakhir). Perlu dijadwalkan cuci AC.
            </p>
          </div>

          {/* SEDANG SERVICE */}
          <div className="guide-status-box border-orange">
            <div className="guide-status-head">
              <span className="dot dot-orange" />
              <strong>Sedang Service (Dalam Pengerjaan)</strong>
            </div>
            <p>
              Unit sedang ditangani oleh teknisi / petugas lapangan untuk proses pembersihan, pengecekan freon, atau perbaikan.
            </p>
          </div>

          {/* RUSAK */}
          <div className="guide-status-box border-red">
            <div className="guide-status-head">
              <span className="dot dot-red" />
              <strong>Rusak / Kendala</strong>
            </div>
            <p>
              Unit mengalami kendala teknis (tidak dingin, bocor air, kompresor mati, atau kelistrikan) dan membutuhkan perbaikan khusus.
            </p>
          </div>
        </div>
      </div>

      {/* SECTION 2: ALUR PEMELIHARAAN SERVICE */}
      <div className="panduan-card">
        <div className="card-title-row">
          <span className="card-badge-num">2</span>
          <h3>Alur Kerja Siklus Pemeliharaan AC</h3>
        </div>

        <p className="card-desc">
          Siklus pemeliharaan unit AC berjalan secara otomatis berdasarkan interval waktu:
        </p>

        <div className="workflow-steps">
          <div className="step-card">
            <h4>1. Registrasi Unit Baru</h4>
            <p>Admin mendaftarkan unit AC di menu Tambah AC lengkap dengan lokasi, merek, PK, dan tanggal mulai operasi.</p>
          </div>

          <div className="step-card">
            <h4>2. Perhitungan Jadwal Otomatis</h4>
            <p>Sistem secara otomatis menghitung tanggal service berikutnya dengan formula: <code>Tanggal Mulai + Interval (90 hari)</code>.</p>
          </div>

          <div className="step-card">
            <h4>3. Jatuh Tempo & Peringatan</h4>
            <p>Ketika tanggal saat ini melewati jadwal service, sistem otomatis mengubah status unit menjadi Perlu Service.</p>
          </div>

          <div className="step-card">
            <h4>4. Pengerjaan & Selesai Service</h4>
            <p>Teknisi memilih Mulai Service dan setelah selesai memilih Selesai Service untuk mereset siklus interval berikutnya.</p>
          </div>
        </div>
      </div>

      {/* SECTION 3: FUNGSI SETIAP MENU */}
      <div className="panduan-card">
        <div className="card-title-row">
          <span className="card-badge-num">3</span>
          <h3>Fungsi Setiap Menu Aplikasi</h3>
        </div>

        <div className="menu-guide-list">
          <div className="menu-guide-item">
            <div className="menu-icon-tag">Dashboard</div>
            <div>
              <strong>Pusat Kontrol & Statistik</strong>
              <p>Menampilkan total unit, sebaran gedung, grafik kondisi, peringatan unit darurat, dan aktivitas monitoring terbaru.</p>
            </div>
          </div>

          <div className="menu-guide-item">
            <div className="menu-icon-tag">Data AC</div>
            <div>
              <strong>Kelola, Cari, & Ubah Status</strong>
              <p>Melihat daftar lengkap unit, mengubah status unit AC secara langsung pada tabel, mencari berdasarkan kode/ruangan, melihat detail spesifikasi, mengedit data, dan menghapus unit.</p>
            </div>
          </div>

          <div className="menu-guide-item">
            <div className="menu-icon-tag">Tambah AC</div>
            <div>
              <strong>Pendaftaran Unit Baru</strong>
              <p>Formulir lengkap pendaftaran unit baru dengan generator kode otomatis dan pratinjau kartu unit secara langsung.</p>
            </div>
          </div>

          <div className="menu-guide-item">
            <div className="menu-icon-tag">Service AC</div>
            <div>
              <strong>Manajemen Jadwal & Pengerjaan</strong>
              <p>Melihat countdown sisa hari service, menjalankan tombol aksi Mulai/Selesai Service, dan memantau riwayat pemeliharaan.</p>
            </div>
          </div>

          <div className="menu-guide-item">
            <div className="menu-icon-tag">Laporan & Cetak</div>
            <div>
              <strong>Ekspor & Cetak Dokumen Resmi</strong>
              <p>Mencetak dokumen rekapitulasi inventaris dan pemeliharaan AC dengan kop resmi Universitas Muhammadiyah Semarang.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
