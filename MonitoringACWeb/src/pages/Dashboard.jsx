import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import API from "../services/api";
import DetailLaporanModal from "../components/DetailLaporanModal";
import ACHistoryModal from "../components/ACHistoryModal";
import TopbarActions from "../components/TopbarActions";
import "../styles/dashboard.css";

export default function Dashboard() {
  const navigate = useNavigate();
  const { topbarSlot } = useOutletContext() || {};
  const [dataAC, setDataAC] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedGedung, setSelectedGedung] = useState("Semua");
  const [activeLaporanId, setActiveLaporanId] = useState(null);
  const [historyAC, setHistoryAC] = useState(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const [acRes, repRes] = await Promise.all([
        API.get("get_ac.php"),
        API.get("get_laporan_masalah.php"),
      ]);
      if (acRes?.data?.success) {
        setDataAC(Array.isArray(acRes.data.data) ? acRes.data.data : []);
      } else {
        setDataAC([]);
      }
      if (repRes?.data?.success) {
        setReports(Array.isArray(repRes.data.data) ? repRes.data.data : []);
      } else {
        setReports([]);
      }
    } catch (error) {
      console.error("DASHBOARD LOAD ERROR:", error);
      setDataAC([]);
      setReports([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const normalizeStatus = (status) => {
    const s = String(status || "").trim().toLowerCase();
    if (s.includes("perlu service") || s.includes("perlu servis")) return "Perlu Service";
    if (s.includes("service") || s.includes("servis") || s.includes("perbaikan")) return "Service";
    if (s.includes("rusak") || s.includes("error")) return "Rusak";
    return "Beroperasi";
  };

  const filteredData = useMemo(() => {
    if (selectedGedung === "Semua") return dataAC;
    return dataAC.filter(
      (item) => String(item.gedung || "").trim().toUpperCase() === selectedGedung.toUpperCase()
    );
  }, [dataAC, selectedGedung]);

  const summary = useMemo(() => {
    const total = filteredData.length;
    const beroperasi = filteredData.filter((i) => normalizeStatus(i.status) === "Beroperasi").length;
    const perluService = filteredData.filter((i) => normalizeStatus(i.status) === "Perlu Service").length;
    const sedangService = filteredData.filter((i) => normalizeStatus(i.status) === "Service").length;
    const rusak = filteredData.filter((i) => normalizeStatus(i.status) === "Rusak").length;
    return { total, beroperasi, perluService, sedangService, rusak };
  }, [filteredData]);

  // Statistik Laporan Kerusakan untuk Dashboard Admin
  const reportSummary = useMemo(() => {
    const masuk = reports.filter((r) =>
      ["Menunggu Validasi Admin", "Menunggu Validasi", "Menunggu"].includes(r.status)
    ).length;
    const validasiHasil = reports.filter(
      (r) => r.status === "Menunggu Validasi Hasil Perbaikan"
    ).length;
    const temuanBiaya = reports.filter(
      (r) => r.status === "Menunggu Validasi Temuan & Biaya"
    ).length;
    const diproses = reports.filter((r) =>
      ["Ditugaskan", "Dalam Perjalanan", "Dalam Pemeriksaan", "Menunggu Validasi Temuan & Biaya", "Dalam Perbaikan", "Perlu Perbaikan Ulang", "Menunggu Validasi Hasil Perbaikan"].includes(r.status)
    ).length;
    const selesai = reports.filter((r) => r.status === "Selesai").length;
    return { total: reports.length, masuk, diproses, validasiHasil, temuanBiaya, selesai };
  }, [reports]);

  const gedungList = useMemo(() => {
    const set = new Set();
    dataAC.forEach((item) => {
      if (item.gedung && String(item.gedung).trim() !== "") {
        set.add(String(item.gedung).trim().toUpperCase());
      }
    });
    return ["Semua", ...Array.from(set)];
  }, [dataAC]);

  const gedungDistribution = useMemo(() => {
    const map = {};
    dataAC.forEach((item) => {
      const g = item.gedung ? String(item.gedung).trim().toUpperCase() : "LAINNYA";
      if (!map[g]) {
        map[g] = { gedung: g, total: 0, beroperasi: 0, perluService: 0, service: 0, rusak: 0 };
      }
      map[g].total += 1;
      const st = normalizeStatus(item.status);
      if (st === "Beroperasi") map[g].beroperasi += 1;
      else if (st === "Perlu Service") map[g].perluService += 1;
      else if (st === "Service") map[g].service += 1;
      else if (st === "Rusak") map[g].rusak += 1;
    });
    return Object.values(map);
  }, [dataAC]);

  const priorityReports = useMemo(() => {
    return reports.slice(0, 6);
  }, [reports]);

  const formatDate = (value) => {
    if (!value) return "-";
    const date = new Date(String(value).replace(" ", "T"));
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="dashboard-page">
      <TopbarActions topbarSlot={topbarSlot} onRefresh={loadData} loading={loading}>
        <div className="gedung-filter topbar-gedung-filter">
          <span>Gedung:</span>
          <select
            value={selectedGedung}
            onChange={(e) => setSelectedGedung(e.target.value)}
            className="select-gedung"
          >
            {gedungList.map((g) => (
              <option key={g} value={g}>
                {g === "Semua" ? "Semua Gedung" : `Gedung ${g}`}
              </option>
            ))}
          </select>
        </div>
      </TopbarActions>

      {/* ALERT VALIDASI ADMIN (LAPORAN MASUK / TEMUAN BIAYA / VALIDASI HASIL) */}
      {(reportSummary.masuk > 0 || reportSummary.temuanBiaya > 0 || reportSummary.validasiHasil > 0) && (
        <div className="urgent-banner">
          <div className="urgent-banner-left">
            <div>
              <strong>
                {reportSummary.masuk > 0
                  ? `${reportSummary.masuk} Laporan Baru Menunggu Validasi`
                  : reportSummary.temuanBiaya > 0
                  ? `${reportSummary.temuanBiaya} Pengajuan Temuan & Biaya Komponen Menunggu Persetujuan`
                  : `${reportSummary.validasiHasil} Hasil Perbaikan Menunggu Validasi`}
              </strong>
              <p>
                {reportSummary.masuk > 0
                  ? "Periksa laporan kerusakan mahasiswa dan tugaskan teknisi."
                  : reportSummary.temuanBiaya > 0
                  ? "Periksa rincian komponen pengganti & estimasi biaya dari teknisi."
                  : "Periksa hasil perbaikan teknisi sebelum AC berstatus Beroperasi."}
              </p>
            </div>
          </div>
          <button
            className="btn-urgent"
            onClick={() =>
              navigate(
                reportSummary.masuk > 0
                  ? "/laporan-kerusakan"
                  : reportSummary.temuanBiaya > 0
                  ? "/penugasan"
                  : "/validasi-perbaikan"
              )
            }
          >
            {reportSummary.masuk > 0
              ? "Validasi Laporan"
              : reportSummary.temuanBiaya > 0
              ? "Validasi Biaya"
              : "Validasi Hasil"}
          </button>
        </div>
      )}

      {/* 4 STATISTIC CARDS UTAMA SESUAI KETENTUAN */}
      <div className="summary-grid">
        <div className="summary-card total-card" onClick={() => navigate("/data-ac")}>
          <div className="summary-card-top">
            <span className="summary-badge">{summary.beroperasi} Beroperasi</span>
          </div>
          <small>JUMLAH AC</small>
          <strong>{summary.total}</strong>
          <p>{selectedGedung !== "Semua" ? `Gedung ${selectedGedung}` : "Total unit terdaftar"}</p>
        </div>

        <div className="summary-card" onClick={() => navigate("/laporan-kerusakan")}>
          <div className="summary-card-top">
            <span className="summary-badge yellow-badge">Masuk</span>
          </div>
          <small>LAPORAN MASUK</small>
          <strong className="text-yellow">{reportSummary.masuk}</strong>
          <p>Menunggu validasi Admin</p>
        </div>

        <div className="summary-card" onClick={() => navigate("/penugasan")}>
          <div className="summary-card-top">
            <span className="summary-badge orange-badge">Aktif</span>
          </div>
          <small>LAPORAN DIPROSES</small>
          <strong className="text-orange">{reportSummary.diproses}</strong>
          <p>
            {reportSummary.validasiHasil > 0
              ? `${reportSummary.validasiHasil} menunggu validasi hasil`
              : "Dalam penanganan teknisi"}
          </p>
        </div>

        <div className="summary-card" onClick={() => navigate("/riwayat-perbaikan")}>
          <div className="summary-card-top">
            <span className="summary-badge green-badge">Selesai</span>
          </div>
          <small>LAPORAN SELESAI</small>
          <strong className="text-green">{reportSummary.selesai}</strong>
          <p>Telah divalidasi & beroperasi</p>
        </div>
      </div>

      {/* MENU CEPAT RINGKAS */}
      <div className="quick-actions-bar">
        <h3>Aksi Cepat:</h3>
        <div className="quick-buttons">
          <button className="btn-quick" onClick={() => navigate("/tambah-ac")}>
            Tambah Unit AC
          </button>
          <button className="btn-quick" onClick={() => navigate("/laporan-kerusakan")}>
            Laporan Kerusakan
          </button>
          <button className="btn-quick" onClick={() => navigate("/penugasan")}>
            Penugasan Teknisi
          </button>
          <button className="btn-quick" onClick={() => navigate("/validasi-perbaikan")}>
            Validasi Perbaikan
          </button>
          <button className="btn-quick" onClick={() => navigate("/laporan-bulanan")}>
            Laporan Bulanan
          </button>
        </div>
      </div>

      {/* 2-COLUMN LAYOUT: LAPORAN TERBARU & SEBARAN GEDUNG */}
      <div className="dashboard-columns">
        {/* PANEL 1: LAPORAN KERUSAKAN TERBARU */}
        <div className="dashboard-panel">
          <div className="panel-header">
            <div>
              <h2>Laporan Kerusakan Terbaru</h2>
              <p>Klik laporan untuk validasi atau tugaskan teknisi</p>
            </div>
            <button className="btn-link" onClick={() => navigate("/laporan-kerusakan")}>
              Lihat Semua
            </button>
          </div>

          {loading ? (
            <div className="dashboard-empty">Mengambil data...</div>
          ) : priorityReports.length === 0 ? (
            <div className="dashboard-empty">Belum ada laporan kerusakan masuk.</div>
          ) : (
            <div className="activity-list">
              {priorityReports.map((item) => {
                const st = String(item.status || "");
                const badgeClass =
                  st === "Selesai"
                    ? "badge-green"
                    : st === "Ditolak" || st === "Perlu Perbaikan Ulang"
                    ? "badge-red"
                    : st.includes("Menunggu")
                    ? "badge-yellow"
                    : "badge-orange";

                return (
                  <div
                    className="activity-item"
                    key={item.id}
                    style={{ cursor: "pointer" }}
                    onClick={() => setActiveLaporanId(item.id)}
                  >
                    <div className="activity-info">
                      <strong>
                        {item.kode_ac || "Unit AC"} • {item.jenis_masalah}
                      </strong>
                      <span>
                        Gedung {item.gedung} R. {item.ruangan} • Pelapor: {item.nama_pelapor || "Mahasiswa"}
                      </span>
                    </div>

                    <div className="activity-status">
                      <span className={`status-badge-mini ${badgeClass}`}>{st}</span>
                      <time>{formatDate(item.tanggal_lapor)}</time>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* PANEL 2: DISTRIBUSI PER GEDUNG */}
        <div className="dashboard-panel">
          <div className="panel-header">
            <div>
              <h2>Sebaran Unit per Gedung</h2>
              <p>Ringkasan kondisi unit AC di setiap gedung</p>
            </div>
            <button className="btn-link" onClick={() => navigate("/data-ac")}>
              Kelola AC
            </button>
          </div>

          <div className="gedung-grid">
            {gedungDistribution.map((item) => (
              <div
                key={item.gedung}
                className="gedung-card"
                onClick={() => setSelectedGedung(item.gedung)}
              >
                <div className="gedung-card-head">
                  <strong>Gedung {item.gedung}</strong>
                  <span>{item.total} Unit</span>
                </div>
                <div className="gedung-status-bars">
                  <div className="mini-bar">
                    <span className="mini-label green-text">Beroperasi: {item.beroperasi}</span>
                    <div className="bar-track">
                      <div
                        className="bar-fill green-fill"
                        style={{ width: `${(item.beroperasi / (item.total || 1)) * 100}%` }}
                      />
                    </div>
                  </div>
                  {(item.perluService > 0 || item.service > 0) && (
                    <div className="mini-bar">
                      <span className="mini-label orange-text">
                        Service: {item.perluService + item.service}
                      </span>
                      <div className="bar-track">
                        <div
                          className="bar-fill orange-fill"
                          style={{
                            width: `${((item.perluService + item.service) / (item.total || 1)) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  )}
                  {item.rusak > 0 && (
                    <div className="mini-bar">
                      <span className="mini-label red-text">Rusak: {item.rusak}</span>
                      <div className="bar-track">
                        <div
                          className="bar-fill red-fill"
                          style={{ width: `${(item.rusak / (item.total || 1)) * 100}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {activeLaporanId && (
        <DetailLaporanModal
          laporanId={activeLaporanId}
          onClose={() => setActiveLaporanId(null)}
          onUpdated={loadData}
          onOpenACHistory={(ac) => setHistoryAC(ac)}
        />
      )}

      {historyAC && <ACHistoryModal ac={historyAC} onClose={() => setHistoryAC(null)} />}
    </div>
  );
}
