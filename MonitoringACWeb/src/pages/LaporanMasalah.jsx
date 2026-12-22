import React, { useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import API from "../services/api";
import DetailLaporanModal from "../components/DetailLaporanModal";
import ACHistoryModal from "../components/ACHistoryModal";
import TopbarActions from "../components/TopbarActions";
import "../styles/laporanMasalah.css";

export default function LaporanMasalah({ defaultFilter = "Semua" }) {
  const { topbarSlot } = useOutletContext() || {};
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(defaultFilter);
  const [activeLaporanId, setActiveLaporanId] = useState(null);
  const [historyAC, setHistoryAC] = useState(null);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  useEffect(() => {
    setStatusFilter(defaultFilter);
  }, [defaultFilter]);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await API.get("get_laporan_masalah.php");
      if (res.data?.success) {
        setData(Array.isArray(res.data.data) ? res.data.data : []);
      } else {
        setData([]);
      }
    } catch (err) {
      console.error("LOAD LAPORAN MASALAH ERROR:", err);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const counts = useMemo(() => {
    const total = data.length;
    const menunggu = data.filter((i) => i.status === "Menunggu Validasi Admin" || i.status === "Menunggu Validasi" || i.status === "Menunggu").length;
    const ditugaskan = data.filter((i) => i.status === "Ditugaskan").length;
    const pemeriksaan = data.filter((i) => i.status === "Dalam Pemeriksaan").length;
    const perbaikan = data.filter((i) =>
      i.status === "Dalam Perjalanan" ||
      i.status === "Dalam Pemeriksaan" ||
      i.status === "Menunggu Validasi Temuan & Biaya" ||
      i.status === "Dalam Perbaikan" ||
      i.status === "Sedang Dikerjakan" ||
      i.status === "Diproses"
    ).length;
    const validasiTemuan = data.filter((i) => i.status === "Menunggu Validasi Temuan & Biaya").length;
    const menungguValidasiHasil = data.filter((i) => i.status === "Menunggu Validasi Hasil Perbaikan").length;
    const perluRevisi = data.filter((i) => i.status === "Perlu Perbaikan Ulang").length;
    const selesai = data.filter((i) => i.status === "Selesai" || i.status === "Berhasil Diperbaiki").length;
    const ditolak = data.filter((i) => i.status === "Ditolak").length;

    return { total, menunggu, ditugaskan, pemeriksaan, perbaikan, validasiTemuan, menungguValidasiHasil, perluRevisi, selesai, ditolak };
  }, [data]);

  const filteredData = useMemo(() => {
    return data.filter((item) => {
      const keyword = search.toLowerCase().trim();
      const matchKeyword =
        !keyword ||
        String(item.nomor_tiket || "").toLowerCase().includes(keyword) ||
        String(item.kode_ac || "").toLowerCase().includes(keyword) ||
        String(item.gedung || "").toLowerCase().includes(keyword) ||
        String(item.ruangan || "").toLowerCase().includes(keyword) ||
        String(item.jenis_masalah || "").toLowerCase().includes(keyword) ||
        String(item.nama_pelapor || "").toLowerCase().includes(keyword) ||
        String(item.nama_teknisi || "").toLowerCase().includes(keyword) ||
        String(item.nim_pelapor || "").toLowerCase().includes(keyword);

      let matchStatus = true;
      if (statusFilter !== "Semua") {
        if (statusFilter === "Menunggu Validasi") {
          matchStatus = item.status === "Menunggu Validasi Admin" || item.status === "Menunggu Validasi" || item.status === "Menunggu";
        } else if (statusFilter === "Dalam Perbaikan" || statusFilter === "Sedang Dikerjakan") {
          matchStatus =
            item.status === "Dalam Perjalanan" ||
            item.status === "Dalam Pemeriksaan" ||
            item.status === "Menunggu Validasi Temuan & Biaya" ||
            item.status === "Dalam Perbaikan" ||
            item.status === "Sedang Dikerjakan" ||
            item.status === "Diproses";
        } else if (statusFilter === "Selesai") {
          matchStatus = item.status === "Selesai" || item.status === "Berhasil Diperbaiki";
        } else {
          matchStatus = item.status === statusFilter;
        }
      }

      return matchKeyword && matchStatus;
    });
  }, [data, search, statusFilter]);

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    return d.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusBadge = (status) => {
    const s = String(status || "").toLowerCase();
    let badgeClass = "badge-default";
    let label = status;

    if (s.includes("menunggu validasi temuan")) {
      badgeClass = "badge-validation-repair";
      label = "Validasi Temuan & Biaya";
    } else if (s.includes("menunggu validasi hasil")) {
      badgeClass = "badge-validation-repair";
      label = "Validasi Hasil Perbaikan";
    } else if (s.includes("menunggu")) {
      badgeClass = "badge-waiting";
      label = "Menunggu Validasi Admin";
    } else if (s.includes("ditugaskan")) {
      badgeClass = "badge-assigned";
      label = "Ditugaskan";
    } else if (s.includes("pemeriksaan")) {
      badgeClass = "badge-progress";
      label = "Dalam Pemeriksaan";
    } else if (s.includes("perbaikan") && !s.includes("ulang")) {
      badgeClass = "badge-progress";
      label = "Dalam Perbaikan";
    } else if (s.includes("sedang") || s.includes("proses")) {
      badgeClass = "badge-progress";
      label = "Sedang Dikerjakan";
    } else if (s.includes("perbaikan ulang") || s.includes("revisi")) {
      badgeClass = "badge-rework";
      label = "Perlu Perbaikan Ulang";
    } else if (s.includes("selesai")) {
      badgeClass = "badge-done";
      label = "Selesai (Beroperasi)";
    } else if (s.includes("ditolak")) {
      badgeClass = "badge-rejected";
      label = "Ditolak";
    }

    return <span className={`status-tag ${badgeClass}`}>{label}</span>;
  };

  return (
    <div className="laporan-masalah-page">
      {/* FEEDBACK ALERT */}
      {feedback.text && (
        <div className={`feedback-alert ${feedback.type}`}>
          <p>{feedback.text}</p>
          <button onClick={() => setFeedback({ type: "", text: "" })}>Tutup</button>
        </div>
      )}

      {/* TOOLBAR ATAS: TABS STATUS SEJAJAR PERSIS DENGAN TOMBOL PERBARUI DATA */}
      <div className="page-action-bar">
        <div className="status-counter-tabs">
          <button
            className={`tab-counter ${statusFilter === "Semua" ? "active" : ""}`}
            onClick={() => setStatusFilter("Semua")}
          >
            <span>Semua Laporan</span>
            <strong>{counts.total}</strong>
          </button>
          <button
            className={`tab-counter yellow-tab ${statusFilter === "Menunggu Validasi" ? "active" : ""}`}
            onClick={() => setStatusFilter("Menunggu Validasi")}
          >
            <span>Menunggu Validasi</span>
            <strong>{counts.menunggu}</strong>
          </button>
          <button
            className={`tab-counter ${statusFilter === "Ditugaskan" ? "active" : ""}`}
            onClick={() => setStatusFilter("Ditugaskan")}
            style={{ borderLeftColor: "#4338ca" }}
          >
            <span>Ditugaskan</span>
            <strong style={{ color: "#4338ca" }}>{counts.ditugaskan}</strong>
          </button>
          <button
            className={`tab-counter orange-tab ${statusFilter === "Sedang Dikerjakan" ? "active" : ""}`}
            onClick={() => setStatusFilter("Sedang Dikerjakan")}
          >
            <span>Sedang Dikerjakan</span>
            <strong>{counts.perbaikan}</strong>
          </button>
          <button
            className={`tab-counter ${statusFilter === "Menunggu Validasi Temuan & Biaya" ? "active" : ""}`}
            onClick={() => setStatusFilter("Menunggu Validasi Temuan & Biaya")}
            style={{ borderLeftColor: "#f59e0b", background: counts.validasiTemuan > 0 ? "#fffbeb" : "" }}
          >
            <span>Validasi Biaya</span>
            <strong style={{ color: "#b45309" }}>{counts.validasiTemuan}</strong>
          </button>
          <button
            className={`tab-counter ${statusFilter === "Menunggu Validasi Hasil Perbaikan" ? "active" : ""}`}
            onClick={() => setStatusFilter("Menunggu Validasi Hasil Perbaikan")}
            style={{ borderLeftColor: "#d97706", background: counts.menungguValidasiHasil > 0 ? "#fef3c7" : "" }}
          >
            <span>Validasi Hasil Teknisi</span>
            <strong style={{ color: "#b45309" }}>{counts.menungguValidasiHasil}</strong>
          </button>
          <button
            className={`tab-counter red-tab ${statusFilter === "Perlu Perbaikan Ulang" ? "active" : ""}`}
            onClick={() => setStatusFilter("Perlu Perbaikan Ulang")}
          >
            <span>Perlu Perbaikan Ulang</span>
            <strong>{counts.perluRevisi}</strong>
          </button>
          <button
            className={`tab-counter green-tab ${statusFilter === "Selesai" ? "active" : ""}`}
            onClick={() => setStatusFilter("Selesai")}
          >
            <span>Selesai</span>
            <strong>{counts.selesai}</strong>
          </button>
        </div>

        <TopbarActions topbarSlot={topbarSlot} onRefresh={loadData} loading={loading} />
      </div>

      {/* TOOLBAR */}
      <div className="data-toolbar">
        <div className="search-box">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kode AC, pelapor, teknisi, gedung, masalah..."
          />
          {search && (
            <button className="clear-search" onClick={() => setSearch("")}>
              Hapus
            </button>
          )}
        </div>

        <span className="data-count-tag">
          Menampilkan: <strong>{filteredData.length}</strong> laporan
        </span>
      </div>

      {/* TABLE DATA */}
      <div className="data-card">
        {loading ? (
          <div className="empty-state">
            <div className="spinner" />
            <p>Mengambil data laporan masalah...</p>
          </div>
        ) : filteredData.length === 0 ? (
          <div className="empty-state">
            <h3>Tidak Ada Laporan Masalah</h3>
            <p>
              {search || statusFilter !== "Semua"
                ? "Tidak ada laporan yang sesuai dengan filter atau kata kunci."
                : "Belum ada laporan kendala AC yang dikirimkan."}
            </p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>No</th>
                  <th>Nomor Tiket</th>
                  <th>Waktu Lapor</th>
                  <th>Pelapor</th>
                  <th>Unit AC & Lokasi</th>
                  <th>Keluhan Kerusakan</th>
                  <th>Teknisi Bertugas</th>
                  <th>Status Alur</th>
                  <th style={{ textAlign: "center" }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.map((item, index) => {
                  return (
                    <tr key={item.id}>
                      <td className="text-center font-semibold">{index + 1}</td>
                      <td>
                        <strong className="code-text" style={{ color: "#0284c7" }}>
                          {item.nomor_tiket || `TKT-${item.id}`}
                        </strong>
                      </td>
                      <td>
                        <div className="date-cell">
                          <strong>{formatDate(item.tanggal_lapor)}</strong>
                          {item.tanggal_selesai && (
                            <small className="text-green">Selesai: {formatDate(item.tanggal_selesai)}</small>
                          )}
                        </div>
                      </td>
                      <td>
                        <div className="pelapor-cell">
                          <strong>{item.nama_pelapor || "Mahasiswa"}</strong>
                          <small>{item.nim_pelapor || item.role_pelapor}</small>
                        </div>
                      </td>
                      <td>
                        <div className="ac-cell">
                          <strong className="code-text">{item.kode_ac}</strong>
                          <small>Gedung {item.gedung} • R. {item.ruangan}</small>
                        </div>
                      </td>
                      <td>
                        <div className="masalah-cell">
                          <span className="badge-masalah">{item.jenis_masalah}</span>
                          <p className="masalah-desc">{item.deskripsi || "-"}</p>
                        </div>
                      </td>
                      <td>
                        <div className="teknisi-cell">
                          {item.nama_teknisi ? (
                            <span className="teknisi-name">👷‍♂️ {item.nama_teknisi}</span>
                          ) : (
                            <span className="teknisi-unassigned">Belum Ditugaskan</span>
                          )}
                        </div>
                      </td>
                      <td>{getStatusBadge(item.status)}</td>
                      <td>
                        <div className="action-buttons-cell" style={{ justifyContent: "center" }}>
                          <button
                            className="btn-action btn-detail"
                            onClick={() => setActiveLaporanId(item.id)}
                            style={{
                              background: item.status.includes("Validasi") ? "#0284c7" : "#0f172a",
                              color: "#fff",
                              padding: "0.45rem 0.85rem",
                              fontWeight: "600",
                            }}
                          >
                            {item.status === "Menunggu Validasi" || item.status === "Menunggu"
                              ? "Validasi & Tugaskan"
                              : item.status === "Menunggu Validasi Hasil Perbaikan"
                              ? "Periksa Hasil Perbaikan"
                              : "Detail & Jejak"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* DETAIL & AUDIT TRAIL MODAL */}
      {activeLaporanId && (
        <DetailLaporanModal
          laporanId={activeLaporanId}
          onClose={() => setActiveLaporanId(null)}
          onUpdated={loadData}
          onOpenACHistory={(acData) => {
            setHistoryAC(acData);
          }}
        />
      )}

      {/* AC HISTORY MODAL */}
      {historyAC && (
        <ACHistoryModal
          ac={historyAC}
          onClose={() => setHistoryAC(null)}
        />
      )}
    </div>
  );
}
