import React, { useEffect, useState } from "react";
import API from "../services/api";
import "../styles/acHistoryModal.css";

export default function ACHistoryModal({ ac, onClose }) {
  const [loading, setLoading] = useState(true);
  const [historyData, setHistoryData] = useState(null);
  const [filterType, setFilterType] = useState("Semua");
  const [activePhoto, setActivePhoto] = useState(null);

  const loadHistory = async () => {
    if (!ac?.id && !ac?.kode_ac) return;
    try {
      setLoading(true);
      const res = await API.get(`get_ac_history.php?ac_id=${ac.id || ""}&kode_ac=${encodeURIComponent(ac.kode_ac || "")}`);
      if (res.data?.success) {
        setHistoryData(res.data.data);
      } else {
        setHistoryData(null);
      }
    } catch (err) {
      console.error("LOAD AC HISTORY ERROR:", err);
      setHistoryData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, [ac]);

  if (!ac) return null;

  const historyList = historyData?.history || [];
  const summary = historyData?.summary || {};
  const acInfo = historyData?.ac || ac;

  const filteredHistory = historyList.filter((item) => {
    if (filterType === "Semua") return true;
    if (filterType === "Servis") return item.jenis_peristiwa.includes("Servis");
    if (filterType === "Perbaikan") return item.jenis_peristiwa.includes("Perbaikan") || item.jenis_peristiwa.includes("Laporan");
    if (filterType === "Pemasangan") return item.jenis_peristiwa.includes("Pemasangan");
    return true;
  });

  const getEventBadgeClass = (type) => {
    const t = String(type || "").toLowerCase();
    if (t.includes("pemasangan")) return "badge-pemasangan";
    if (t.includes("servis")) return "badge-servis";
    if (t.includes("laporan")) return "badge-laporan";
    if (t.includes("penugasan")) return "badge-penugasan";
    if (t.includes("perbaikan ulang")) return "badge-revisi";
    if (t.includes("perbaikan")) return "badge-perbaikan";
    return "badge-default";
  };

  return (
    <div className="hist-modal-overlay" onClick={onClose}>
      <div className="hist-modal-container" onClick={(e) => e.stopPropagation()}>
        {/* HEADER */}
        <div className="hist-modal-header">
          <div className="hist-header-left">
            <span className="hist-code-badge">{acInfo.kode_ac}</span>
            <div>
              <h3>Rekam Jejak & Riwayat Pemeliharaan AC Terpusat</h3>
              <p>
                {acInfo.gedung} • Lantai {acInfo.lantai} • Ruang {acInfo.ruangan} • {acInfo.merk} ({acInfo.kapasitas} PK)
              </p>
            </div>
          </div>
          <button className="hist-close-btn" onClick={onClose} aria-label="Tutup">
            &times;
          </button>
        </div>

        {/* SUMMARY STATS */}
        <div className="hist-summary-bar">
          <div className="hist-stat-card">
            <span className="stat-label">Total Riwayat</span>
            <span className="stat-value">{summary.total_riwayat ?? historyList.length}</span>
          </div>
          <div className="hist-stat-card">
            <span className="stat-label">Servis Rutin Berkala</span>
            <span className="stat-value stat-green">{summary.total_servis_rutin ?? 0} Kali</span>
          </div>
          <div className="hist-stat-card">
            <span className="stat-label">Perbaikan & Aduan</span>
            <span className="stat-value stat-amber">{summary.total_perbaikan ?? 0} Kasus</span>
          </div>
          <div className="hist-stat-card">
            <span className="stat-label">Kondisi Terkini</span>
            <span className={`stat-badge status-${String(acInfo.status).toLowerCase().replace(/\s+/g, '-')}`}>
              {acInfo.status}
            </span>
          </div>
        </div>

        {/* COMPONENT REPLACED ALERT */}
        {summary.komponen_pernah_diganti && summary.komponen_pernah_diganti.length > 0 && (
          <div className="hist-parts-alert">
            <span className="alert-icon">🔧</span>
            <div>
              <strong>Komponen yang pernah diganti pada unit ini:</strong>
              <div className="parts-tags">
                {summary.komponen_pernah_diganti.map((part, idx) => (
                  <span key={idx} className="part-tag">{part}</span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* FILTER BAR */}
        <div className="hist-filter-tabs">
          {["Semua", "Servis", "Perbaikan", "Pemasangan"].map((f) => (
            <button
              key={f}
              className={`hist-tab-btn ${filterType === f ? "active" : ""}`}
              onClick={() => setFilterType(f)}
            >
              {f} ({
                f === "Semua" ? historyList.length :
                f === "Servis" ? historyList.filter(i => i.jenis_peristiwa.includes("Servis")).length :
                f === "Perbaikan" ? historyList.filter(i => i.jenis_peristiwa.includes("Perbaikan") || i.jenis_peristiwa.includes("Laporan")).length :
                historyList.filter(i => i.jenis_peristiwa.includes("Pemasangan")).length
              })
            </button>
          ))}
        </div>

        {/* TIMELINE BODY */}
        <div className="hist-modal-body">
          {loading ? (
            <div className="hist-loading-state">
              <div className="spinner"></div>
              <p>Memuat seluruh rekam jejak pemeliharaan unit AC...</p>
            </div>
          ) : filteredHistory.length === 0 ? (
            <div className="hist-empty-state">
              <span className="empty-icon">📋</span>
              <h4>Belum ada riwayat aktivitas tercatat untuk kategori ini</h4>
              <p>Seluruh riwayat servis, perbaikan, dan tindakan teknisi akan tersimpan permanen di sini.</p>
            </div>
          ) : (
            <div className="hist-timeline">
              {filteredHistory.map((item, idx) => (
                <div key={item.id || idx} className="hist-timeline-item">
                  <div className="hist-timeline-marker">
                    <span className="marker-dot"></span>
                    {idx < filteredHistory.length - 1 && <span className="marker-line"></span>}
                  </div>

                  <div className="hist-timeline-content">
                    <div className="hist-item-header">
                      <span className={`hist-event-badge ${getEventBadgeClass(item.jenis_peristiwa)}`}>
                        {item.jenis_peristiwa}
                      </span>
                      <span className="hist-date">
                        🕒 {new Date(item.created_at).toLocaleString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit"
                        })} WIB
                      </span>
                    </div>

                    <h4 className="hist-item-title">{item.judul}</h4>
                    <p className="hist-item-desc">{item.deskripsi}</p>

                    {/* DETAILS GRID */}
                    <div className="hist-details-box">
                      {item.lokasi && (
                        <div className="detail-row">
                          <span className="detail-lbl">Lokasi:</span>
                          <span className="detail-val">{item.lokasi}</span>
                        </div>
                      )}
                      {item.tindakan && (
                        <div className="detail-row">
                          <span className="detail-lbl">Tindakan Perbaikan:</span>
                          <span className="detail-val text-bold">{item.tindakan}</span>
                        </div>
                      )}
                      {item.komponen_diganti && item.komponen_diganti !== "Tidak ada" && item.komponen_diganti !== "-" && (
                        <div className="detail-row">
                          <span className="detail-lbl">Komponen Diganti:</span>
                          <span className="detail-val text-amber">{item.komponen_diganti}</span>
                        </div>
                      )}
                      <div className="detail-meta-row">
                        {item.nama_teknisi && (
                          <div>
                            <span className="detail-lbl">Teknisi:</span>
                            <strong className="detail-val">👷‍♂️ {item.nama_teknisi}</strong>
                          </div>
                        )}
                        {item.nama_admin && (
                          <div>
                            <span className="detail-lbl">Admin Validasi:</span>
                            <strong className="detail-val">🛡️ {item.nama_admin}</strong>
                          </div>
                        )}
                        {item.kondisi_sesudah && (
                          <div>
                            <span className="detail-lbl">Kondisi Akhir:</span>
                            <span className="detail-val">Status: {item.kondisi_sesudah}</span>
                          </div>
                        )}
                      </div>

                      {item.catatan && (
                        <div className="detail-note-box">
                          <em>"{item.catatan}"</em>
                        </div>
                      )}

                      {/* PHOTOS (BEFORE & AFTER) */}
                      {(item.foto_sebelum || item.foto_sesudah) && (
                        <div className="hist-photos-grid">
                          {item.foto_sebelum && (
                            <div className="photo-thumb-card" onClick={() => setActivePhoto(`http://127.0.0.1/MonitoringAC/${item.foto_sebelum}`)}>
                              <img src={`http://127.0.0.1/MonitoringAC/${item.foto_sebelum}`} alt="Foto Sebelum" />
                              <span>Foto Sebelum</span>
                            </div>
                          )}
                          {item.foto_sesudah && (
                            <div className="photo-thumb-card" onClick={() => setActivePhoto(`http://127.0.0.1/MonitoringAC/${item.foto_sesudah}`)}>
                              <img src={`http://127.0.0.1/MonitoringAC/${item.foto_sesudah}`} alt="Foto Sesudah" />
                              <span>Foto Sesudah</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className="hist-modal-footer">
          <small className="hist-guarantee-note">
            🔒 Seluruh riwayat AC tersimpan permanen dan saling terhubung dengan ID unit AC untuk referensi teknisi selanjutnya.
          </small>
          <button type="button" className="hist-btn-close" onClick={onClose}>
            Tutup
          </button>
        </div>
      </div>

      {/* PHOTO PREVIEW MODAL */}
      {activePhoto && (
        <div className="photo-lightbox-overlay" onClick={() => setActivePhoto(null)}>
          <div className="photo-lightbox-content" onClick={(e) => e.stopPropagation()}>
            <img src={activePhoto} alt="Dokumentasi Perbaikan AC" />
            <button className="photo-lightbox-close" onClick={() => setActivePhoto(null)}>×</button>
          </div>
        </div>
      )}
    </div>
  );
}

