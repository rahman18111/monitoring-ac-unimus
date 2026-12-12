import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "../styles/dashboard.css";

export default function Dashboard() {
  const navigate = useNavigate();
  const [dataAC, setDataAC] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedGedung, setSelectedGedung] = useState("Semua");

  const loadData = async () => {
    try {
      setLoading(true);
      const response = await API.get("get_ac.php");
      if (response?.data?.success) {
        setDataAC(Array.isArray(response.data.data) ? response.data.data : []);
      } else {
        setDataAC([]);
      }
    } catch (error) {
      console.error("DASHBOARD LOAD ERROR:", error);
      setDataAC([]);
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

  // Filter Data berdasarkan Gedung jika dipilih
  const filteredData = useMemo(() => {
    if (selectedGedung === "Semua") return dataAC;
    return dataAC.filter(
      (item) => String(item.gedung || "").trim().toUpperCase() === selectedGedung.toUpperCase()
    );
  }, [dataAC, selectedGedung]);

  // Statistik Ringkasan
  const summary = useMemo(() => {
    const total = filteredData.length;
    const beroperasi = filteredData.filter((i) => normalizeStatus(i.status) === "Beroperasi").length;
    const perluService = filteredData.filter((i) => normalizeStatus(i.status) === "Perlu Service").length;
    const sedangService = filteredData.filter((i) => normalizeStatus(i.status) === "Service").length;
    const rusak = filteredData.filter((i) => normalizeStatus(i.status) === "Rusak").length;

    return { total, beroperasi, perluService, sedangService, rusak };
  }, [filteredData]);

  // Daftar Gedung Unik
  const gedungList = useMemo(() => {
    const set = new Set();
    dataAC.forEach((item) => {
      if (item.gedung && String(item.gedung).trim() !== "") {
        set.add(String(item.gedung).trim().toUpperCase());
      }
    });
    return ["Semua", ...Array.from(set)];
  }, [dataAC]);

  // Distribusi per Gedung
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

  // Unit yang Membutuhkan Perhatian (Perlu Service & Rusak)
  const urgentUnits = useMemo(() => {
    return dataAC.filter((i) => {
      const st = normalizeStatus(i.status);
      return st === "Perlu Service" || st === "Rusak";
    });
  }, [dataAC]);

  // Aktivitas Terbaru
  const activities = useMemo(() => {
    return [...dataAC]
      .sort(
        (a, b) =>
          new Date(String(b.terakhir_update || "").replace(" ", "T")) -
          new Date(String(a.terakhir_update || "").replace(" ", "T"))
      )
      .slice(0, 6);
  }, [dataAC]);

  const percentage = (val) => {
    if (!summary.total) return 0;
    return Math.round((val / summary.total) * 100);
  };

  const formatDate = (value) => {
    if (!value) return "-";
    const date = new Date(String(value).replace(" ", "T"));
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="dashboard-page">
      {/* TOOLBAR ATAS SEJAJAR: JUDUL BAGIAN & FILTER + REFRESH */}
      <div className="page-action-bar">
        <div className="section-title-tag">
          <strong>Ringkasan Kondisi & Pemeliharaan Seluruh Unit AC</strong>
        </div>

        <div className="header-actions">
          {/* FILTER GEDUNG */}
          <div className="gedung-filter">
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

          <button className="page-refresh" onClick={loadData} disabled={loading}>
            {loading ? "Memuat..." : "Perbarui Data"}
          </button>
        </div>
      </div>

      {/* URGENT ALERT BANNER */}
      {urgentUnits.length > 0 && (
        <div className="urgent-banner">
          <div className="urgent-banner-left">
            <div>
              <strong>Peringatan Pemeliharaan ({urgentUnits.length} Unit Perlu Tindakan)</strong>
              <p>Terdapat {urgentUnits.length} unit AC dengan status Perlu Service atau Rusak yang perlu ditangani teknisi.</p>
            </div>
          </div>
          <button className="btn-urgent" onClick={() => navigate("/service")}>
            Buka Halaman Service
          </button>
        </div>
      )}

      {/* 5 STATISTIC CARDS */}
      <div className="summary-grid">
        {/* TOTAL */}
        <div className="summary-card total-card" onClick={() => navigate("/data-ac")}>
          <div className="summary-card-top">
            <span className="summary-badge">Total</span>
          </div>
          <small>TOTAL UNIT</small>
          <strong>{summary.total}</strong>
          <p>{selectedGedung !== "Semua" ? `Gedung ${selectedGedung}` : "Seluruh unit terdaftar"}</p>
        </div>

        {/* BEROPERASI */}
        <div className="summary-card" onClick={() => navigate("/data-ac")}>
          <div className="summary-card-top">
            <span className="summary-badge green-badge">{percentage(summary.beroperasi)}%</span>
          </div>
          <small>BEROPERASI NORMAL</small>
          <strong className="text-green">{summary.beroperasi}</strong>
          <p>Kondisi prima dan dingin</p>
        </div>

        {/* PERLU SERVICE */}
        <div className="summary-card" onClick={() => navigate("/service")}>
          <div className="summary-card-top">
            <span className="summary-badge yellow-badge">{percentage(summary.perluService)}%</span>
          </div>
          <small>PERLU SERVICE</small>
          <strong className="text-yellow">{summary.perluService}</strong>
          <p>Jatuh tempo jadwal berkala</p>
        </div>

        {/* SEDANG SERVICE */}
        <div className="summary-card" onClick={() => navigate("/service")}>
          <div className="summary-card-top">
            <span className="summary-badge orange-badge">{percentage(summary.sedangService)}%</span>
          </div>
          <small>SEDANG SERVICE</small>
          <strong className="text-orange">{summary.sedangService}</strong>
          <p>Dalam proses pengerjaan</p>
        </div>

        {/* RUSAK */}
        <div className="summary-card" onClick={() => navigate("/service")}>
          <div className="summary-card-top">
            <span className="summary-badge red-badge">{percentage(summary.rusak)}%</span>
          </div>
          <small>RUSAK</small>
          <strong className="text-red">{summary.rusak}</strong>
          <p>Membutuhkan perbaikan teknisi</p>
        </div>
      </div>

      {/* QUICK ACTIONS BAR */}
      <div className="quick-actions-bar">
        <h3>Menu Cepat:</h3>
        <div className="quick-buttons">
          <button className="btn-quick" onClick={() => navigate("/tambah-ac")}>
            Tambah Unit Baru
          </button>
          <button className="btn-quick" onClick={() => navigate("/data-ac")}>
            Data Seluruh AC
          </button>
          <button className="btn-quick" onClick={() => navigate("/service")}>
            Jadwal Service
          </button>
          <button className="btn-quick" onClick={() => navigate("/laporan")}>
            Cetak Laporan
          </button>
          <button className="btn-quick" onClick={() => navigate("/panduan")}>
            Panduan Sistem
          </button>
        </div>
      </div>

      {/* 2-COLUMN LAYOUT: GEDUNG BREAKDOWN & RECENT ACTIVITY */}
      <div className="dashboard-columns">
        {/* DISTRIBUSI PER GEDUNG */}
        <div className="dashboard-panel">
          <div className="panel-header">
            <div>
              <h2>Sebaran Unit per Gedung</h2>
              <p>Distribusi AC di berbagai gedung kampus</p>
            </div>
            <button className="btn-link" onClick={() => navigate("/data-ac")}>
              Lihat Semua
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
                  {item.perluService > 0 && (
                    <div className="mini-bar">
                      <span className="mini-label yellow-text">Perlu Service: {item.perluService}</span>
                      <div className="bar-track">
                        <div
                          className="bar-fill yellow-fill"
                          style={{ width: `${(item.perluService / item.total) * 100}%` }}
                        />
                      </div>
                    </div>
                  )}
                  {item.service > 0 && (
                    <div className="mini-bar">
                      <span className="mini-label orange-text">Service: {item.service}</span>
                      <div className="bar-track">
                        <div
                          className="bar-fill orange-fill"
                          style={{ width: `${(item.service / item.total) * 100}%` }}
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
                          style={{ width: `${(item.rusak / item.total) * 100}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AKTIVITAS TERBARU */}
        <div className="dashboard-panel">
          <div className="panel-header">
            <div>
              <h2>Aktivitas & Unit Terakhir</h2>
              <p>Riwayat pembaruan status unit AC</p>
            </div>
          </div>

          {loading ? (
            <div className="dashboard-empty">Mengambil data...</div>
          ) : activities.length === 0 ? (
            <div className="dashboard-empty">Belum ada aktivitas monitoring.</div>
          ) : (
            <div className="activity-list">
              {activities.map((item) => {
                const status = normalizeStatus(item.status);
                const badgeClass =
                  status === "Beroperasi"
                    ? "badge-green"
                    : status === "Perlu Service"
                    ? "badge-yellow"
                    : status === "Service"
                    ? "badge-orange"
                    : "badge-red";

                return (
                  <div className="activity-item" key={item.id}>
                    <div className="activity-info">
                      <strong>{item.kode_ac || item.kode || "Unit AC"}</strong>
                      <span>
                        Gedung {item.gedung} • Lt. {item.lantai} • Ruang {item.ruangan} ({item.merk} {item.kapasitas} PK)
                      </span>
                    </div>

                    <div className="activity-status">
                      <span className={`status-badge-mini ${badgeClass}`}>{status}</span>
                      <time>{formatDate(item.terakhir_update)}</time>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}