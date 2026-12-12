import React from "react";
import "../styles/tentang.css";

export default function TentangAplikasi() {
  return (
    <div className="tentang-page">
      {/* HERO CARD */}
      <div className="tentang-hero-card">
        <div className="tentang-logo-box">
          <img src="/assets/logo_unimus.png" alt="Logo UNIMUS" />
        </div>

        <h2>MONITORING AC UNIMUS</h2>
        <h3>UNIVERSITAS MUHAMMADIYAH SEMARANG</h3>
        <span className="version-pill">Versi 1.0.0 • Production Ready</span>

        <p className="tentang-desc">
          Sistem Informasi Monitoring dan Pemeliharaan Air Conditioner (AC) Terpadu yang dikembangkan
          untuk mengoptimalkan kenyamanan proses belajar mengajar, efisiensi energi, serta keandalan sarana
          dan prasarana di lingkungan kampus Universitas Muhammadiyah Semarang.
        </p>
      </div>

      {/* 2-COLUMN DETAILS */}
      <div className="tentang-grid">
        {/* FITUR UTAMA */}
        <div className="tentang-card">
          <div className="card-head-title">
            <h3>Fitur & Keunggulan Sistem</h3>
          </div>

          <ul className="feature-list">
            <li>
              <strong>Sinkronisasi Real-Time:</strong> Terhubung langsung dengan server database XAMPP MySQL secara terpusat untuk sinkronisasi Web & Mobile App.
            </li>
            <li>
              <strong>Perhitungan Jadwal Otomatis:</strong> Perhitungan siklus jatuh tempo 90 hari pemeliharaan secara otomatis berdasarkan tanggal operasi & service terakhir.
            </li>
            <li>
              <strong>Peringatan Pemeliharaan:</strong> Deteksi dini unit AC yang membutuhkan service maupun mengalami kerusakan teknis.
            </li>
            <li>
              <strong>Laporan Resmi:</strong> Ekspor dan cetak laporan inventaris resmi bertanda tangan dengan format Kop Surat Universitas.
            </li>
            <li>
              <strong>Akses Multi-Platform:</strong> Dapat diakses melalui Web Dashboard Admin maupun Aplikasi Mobile Android/iOS untuk teknisi & sivitas akademika.
            </li>
          </ul>
        </div>

        {/* SPESIFIKASI TEKNOLOGI */}
        <div className="tentang-card">
          <div className="card-head-title">
            <h3>Spesifikasi Teknologi & Lingkungan</h3>
          </div>

          <div className="tech-specs-table">
            <div className="tech-row">
              <span>Frontend Web:</span>
              <strong>React 19, React Router 7, Vite, Vanilla CSS</strong>
            </div>
            <div className="tech-row">
              <span>Mobile Application:</span>
              <strong>React Native, Expo, Axios</strong>
            </div>
            <div className="tech-row">
              <span>Backend Service:</span>
              <strong>PHP 8.1+ RESTful API (JSON UTF-8, CORS Enabled)</strong>
            </div>
            <div className="tech-row">
              <span>Database Server:</span>
              <strong>MariaDB / MySQL (XAMPP Environment)</strong>
            </div>
            <div className="tech-row">
              <span>Keamanan Sandi:</span>
              <strong>Bcrypt Password Hashing (PASSWORD_DEFAULT)</strong>
            </div>
            <div className="tech-row">
              <span>Zona Waktu:</span>
              <strong>Asia/Jakarta (WIB)</strong>
            </div>
          </div>

          <div className="institution-info-box">
            <strong>UPT Sarana dan Prasarana</strong>
            <p>Universitas Muhammadiyah Semarang (UNIMUS)</p>
            <small>Jl. Kedungmundu Raya No.18, Tembalang, Kota Semarang</small>
          </div>
        </div>
      </div>
    </div>
  );
}
