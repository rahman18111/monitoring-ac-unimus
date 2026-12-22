import React, { useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import API from "../services/api";
import TopbarActions from "../components/TopbarActions";
import "../styles/service.css";

export default function ServiceAC() {
  const { topbarSlot } = useOutletContext() || {};
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("Semua");
  const [processingId, setProcessingId] = useState(null);
  const [confirmModal, setConfirmModal] = useState(null); // { item, action, title, message }
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  const loadData = async () => {
    try {
      setLoading(true);
      const response = await API.get("get_ac.php");
      if (response.data?.success) {
        setData(Array.isArray(response.data.data) ? response.data.data : []);
      } else {
        setData([]);
      }
    } catch (error) {
      console.error("SERVICE AC LOAD ERROR:", error);
      setData([]);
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

  // Schedule / Countdown calculation
  const getScheduleInfo = (item) => {
    const nextDateStr = item.tanggal_service_berikutnya;
    if (!nextDateStr) return { label: "Belum dijadwalkan", type: "neutral", days: null };

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const nextDate = new Date(nextDateStr);
    nextDate.setHours(0, 0, 0, 0);

    const diffTime = nextDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return {
        label: `Terlambat ${Math.abs(diffDays)} hari`,
        type: "danger",
        days: diffDays,
        overdue: true,
      };
    }
    if (diffDays === 0) {
      return {
        label: `Hari ini jatuh tempo`,
        type: "today",
        days: 0,
        today: true,
      };
    }
    if (diffDays <= 7) {
      return {
        label: `Sisa ${diffDays} hari lagi`,
        type: "warning",
        days: diffDays,
        soon: true,
      };
    }
    return {
      label: `Sisa ${diffDays} hari`,
      type: "normal",
      days: diffDays,
    };
  };

  // Filtered List
  const filteredData = useMemo(() => {
    return data.filter((item) => {
      const keyword = search.toLowerCase().trim();
      const matchKeyword =
        !keyword ||
        String(item.kode_ac || "").toLowerCase().includes(keyword) ||
        String(item.gedung || "").toLowerCase().includes(keyword) ||
        String(item.ruangan || "").toLowerCase().includes(keyword) ||
        String(item.merk || "").toLowerCase().includes(keyword);

      const st = normalizeStatus(item.status);
      let matchTab = true;
      if (activeTab === "Perlu Service") matchTab = st === "Perlu Service";
      else if (activeTab === "Service") matchTab = st === "Service";
      else if (activeTab === "Rusak") matchTab = st === "Rusak";
      else if (activeTab === "Beroperasi") matchTab = st === "Beroperasi";

      return matchKeyword && matchTab;
    });
  }, [data, search, activeTab]);

  // Counts
  const counts = useMemo(() => {
    const total = data.length;
    const perlu = data.filter((i) => normalizeStatus(i.status) === "Perlu Service").length;
    const inService = data.filter((i) => normalizeStatus(i.status) === "Service").length;
    const rusak = data.filter((i) => normalizeStatus(i.status) === "Rusak").length;
    const normal = data.filter((i) => normalizeStatus(i.status) === "Beroperasi").length;
    return { total, perlu, inService, rusak, normal };
  }, [data]);

  // Execute Action on Server
  const handleExecuteAction = async () => {
    if (!confirmModal) return;
    const { item, action } = confirmModal;

    try {
      setProcessingId(item.id);
      setConfirmModal(null);

      let currentUser = null;
      try {
        currentUser = JSON.parse(
          sessionStorage.getItem("admin_user") ||
            localStorage.getItem("admin_user") ||
            "{}"
        );
      } catch {
        currentUser = {};
      }
      const response = await API.post("update_ac.php", {
        id: Number(item.id),
        aksi: action,
        role: currentUser?.role || "administrator",
      });

      if (response.data?.success) {
        setFeedback({
          type: "success",
          text: response.data?.message || "Status AC berhasil diperbarui.",
        });
        await loadData();
      } else {
        setFeedback({
          type: "error",
          text: response.data?.message || "Gagal memperbarui status AC.",
        });
      }
    } catch (error) {
      setFeedback({
        type: "error",
        text: error?.response?.data?.message || "Tidak dapat terhubung ke server database.",
      });
    } finally {
      setProcessingId(null);
    }
  };

  const formatDate = (val) => {
    if (!val) return "-";
    const d = new Date(String(val).replace(" ", "T"));
    if (Number.isNaN(d.getTime())) return val;
    return d.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="service-page">
      <TopbarActions topbarSlot={topbarSlot} onRefresh={loadData} loading={loading} />

      {/* FEEDBACK ALERT */}
      {feedback.text && (
        <div className={`feedback-alert ${feedback.type}`}>
          <p>{feedback.text}</p>
          <button onClick={() => setFeedback({ type: "", text: "" })}>Tutup</button>
        </div>
      )}

      {/* STATISTIC SUMMARY CARDS */}
      <div className="service-stats-grid">
        <div
          className={`service-stat-card ${activeTab === "Semua" ? "active-card" : ""}`}
          onClick={() => setActiveTab("Semua")}
        >
          <span className="stat-label">TOTAL UNIT</span>
          <strong className="stat-num">{counts.total}</strong>
          <small>Seluruh unit di UNIMUS</small>
        </div>

        <div
          className={`service-stat-card yellow-card ${activeTab === "Perlu Service" ? "active-card" : ""}`}
          onClick={() => setActiveTab("Perlu Service")}
        >
          <span className="stat-label">PERLU SERVICE</span>
          <strong className="stat-num text-yellow">{counts.perlu}</strong>
          <small>Jatuh tempo pemeliharaan</small>
        </div>

        <div
          className={`service-stat-card orange-card ${activeTab === "Service" ? "active-card" : ""}`}
          onClick={() => setActiveTab("Service")}
        >
          <span className="stat-label">SEDANG SERVICE</span>
          <strong className="stat-num text-orange">{counts.inService}</strong>
          <small>Sedang ditangani teknisi</small>
        </div>

        <div
          className={`service-stat-card red-card ${activeTab === "Rusak" ? "active-card" : ""}`}
          onClick={() => setActiveTab("Rusak")}
        >
          <span className="stat-label">RUSAK</span>
          <strong className="stat-num text-red">{counts.rusak}</strong>
          <small>Kendala teknis / komponen</small>
        </div>

        <div
          className={`service-stat-card green-card ${activeTab === "Beroperasi" ? "active-card" : ""}`}
          onClick={() => setActiveTab("Beroperasi")}
        >
          <span className="stat-label">BEROPERASI NORMAL</span>
          <strong className="stat-num text-green">{counts.normal}</strong>
          <small>Kondisi prima & dingin</small>
        </div>
      </div>

      {/* TOOLBAR SEARCH & TABS */}
      <div className="service-toolbar">
        <div className="search-box">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kode AC, gedung, ruangan, merk..."
          />
          {search && (
            <button className="clear-search" onClick={() => setSearch("")}>
              Hapus
            </button>
          )}
        </div>

        <div className="service-tabs">
          {["Semua", "Perlu Service", "Service", "Rusak", "Beroperasi"].map((tab) => (
            <button
              key={tab}
              className={`service-tab-btn ${activeTab === tab ? "active" : ""}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* SERVICE LIST GRID */}
      <div className="service-cards-container">
        {loading ? (
          <div className="empty-state">
            <div className="spinner" />
            <p>Mengambil jadwal & riwayat service...</p>
          </div>
        ) : filteredData.length === 0 ? (
          <div className="empty-state">
            <h3>Tidak Ada Unit</h3>
            <p>Tidak ada unit AC pada kategori tab "{activeTab}".</p>
            <button className="btn-primary" onClick={() => setActiveTab("Semua")}>
              Lihat Semua Unit
            </button>
          </div>
        ) : (
          filteredData.map((item) => {
            const status = normalizeStatus(item.status);
            const schedule = getScheduleInfo(item);
            const isProcessing = processingId === item.id;

            return (
              <div
                key={item.id}
                className={`service-unit-card ${
                  status === "Perlu Service"
                    ? "border-yellow"
                    : status === "Service"
                    ? "border-orange"
                    : status === "Rusak"
                    ? "border-red"
                    : "border-green"
                }`}
              >
                {/* CARD HEADER */}
                <div className="unit-card-header">
                  <div className="unit-title-box">
                    <strong>{item.kode_ac}</strong>
                    <span>
                      Gedung {item.gedung} • Lt. {item.lantai} • Ruang {item.ruangan}
                    </span>
                  </div>

                  <div className="unit-header-badges">
                    <span
                      className={`status-badge-custom ${
                        status === "Beroperasi"
                          ? "badge-green"
                          : status === "Perlu Service"
                          ? "badge-yellow"
                          : status === "Service"
                          ? "badge-orange"
                          : "badge-red"
                      }`}
                    >
                      {status}
                    </span>
                  </div>
                </div>

                {/* COUNTDOWN BADGE */}
                <div className={`countdown-box countdown-${schedule.type}`}>
                  <span>{schedule.label}</span>
                </div>

                {/* SCHEDULE CALCULATION BOX */}
                <div className="schedule-calc-box">
                  <div className="calc-row">
                    <span className="calc-label">Jadwal Berikutnya:</span>
                    <strong className="calc-val">
                      {formatDate(item.tanggal_service_berikutnya)}
                    </strong>
                  </div>

                  <div className="calc-formula">
                    <small>
                      Dihitung:{" "}
                      {formatDate(
                        item.tanggal_service_terakhir || item.tanggal_mulai_operasi || item.tanggal_masuk
                      )}{" "}
                      + <strong>{item.interval_service || 90} hari</strong>
                    </small>
                  </div>

                  <div className="history-dates">
                    {item.tanggal_mulai_service && (
                      <span className="date-tag">
                        Mulai: {formatDate(item.tanggal_mulai_service)}
                      </span>
                    )}
                    {item.tanggal_service_terakhir && (
                      <span className="date-tag">
                        Selesai: {formatDate(item.tanggal_service_terakhir)}
                      </span>
                    )}
                  </div>
                </div>

                {/* SPECS ROW */}
                <div className="unit-specs-row">
                  <span>Merek: <strong>{item.merk}</strong></span>
                  <span>Kapasitas: <strong>{item.kapasitas} PK</strong></span>
                  <span>Interval: <strong>{item.interval_service || 90} Hari</strong></span>
                </div>

                {/* ACTION BUTTONS */}
                <div className="unit-actions-row">
                  {(status === "Perlu Service" || status === "Rusak") && (
                    <button
                      className="btn-action-main btn-start-service"
                      disabled={isProcessing}
                      onClick={() =>
                        setConfirmModal({
                          item,
                          action: status === "Rusak" ? "mulai_perbaikan" : "mulai_service",
                          title: status === "Rusak" ? "Mulai Perbaikan AC" : "Mulai Service AC",
                          message: `Apakah Anda ingin memulai pengerjaan service pada unit ${item.kode_ac}? Status akan diubah menjadi 'Service'.`,
                        })
                      }
                    >
                      {isProcessing ? "Memproses..." : "Mulai Pengerjaan Service"}
                    </button>
                  )}

                  {status === "Service" && (
                    <button
                      className="btn-action-main btn-finish-service"
                      disabled={isProcessing}
                      onClick={() =>
                        setConfirmModal({
                          item,
                          action: "selesai_service",
                          title: "Selesaikan Service AC",
                          message: `Apakah pengerjaan unit ${item.kode_ac} sudah selesai? Status akan diubah menjadi 'Beroperasi' dan jadwal service berikutnya diperbarui otomatis +${
                            item.interval_service || 90
                          } hari.`,
                        })
                      }
                    >
                      {isProcessing ? "Memproses..." : "Selesaikan & Tandai Beroperasi"}
                    </button>
                  )}

                  {status === "Beroperasi" && (
                    <button
                      className="btn-action-main btn-manual-service"
                      disabled={isProcessing}
                      onClick={() =>
                        setConfirmModal({
                          item,
                          action: "mulai_service",
                          title: "Mulai Service Lebih Awal",
                          message: `Apakah Anda ingin melakukan service pada unit ${item.kode_ac} sekarang?`,
                        })
                      }
                    >
                      Service Lebih Awal
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* MODAL KONFIRMASI */}
      {confirmModal && (
        <div className="modal-backdrop" onClick={() => setConfirmModal(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{confirmModal.title}</h2>
              <button className="modal-close" onClick={() => setConfirmModal(null)}>
                Tutup
              </button>
            </div>

            <div className="modal-body">
              <p style={{ fontSize: "15px", lineHeight: "1.6", color: "#2B3C38" }}>
                {confirmModal.message}
              </p>

              <div
                style={{
                  background: "#F0F7F5",
                  padding: "12px 16px",
                  borderRadius: "8px",
                  marginTop: "16px",
                }}
              >
                <div style={{ fontSize: "13px", color: "#52706A" }}>
                  <strong>Unit:</strong> {confirmModal.item.kode_ac} (Gedung {confirmModal.item.gedung}, Ruang {confirmModal.item.ruangan})
                </div>
                <div style={{ fontSize: "13px", color: "#52706A", marginTop: "4px" }}>
                  <strong>Interval:</strong> Setiap {confirmModal.item.interval_service || 90} Hari
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setConfirmModal(null)}
              >
                Batal
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={handleExecuteAction}
              >
                Ya, Lanjutkan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}