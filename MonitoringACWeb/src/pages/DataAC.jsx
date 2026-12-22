import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import API from "../services/api";
import QRCodeModal from "../components/QRCodeModal";
import ACHistoryModal from "../components/ACHistoryModal";
import TopbarActions from "../components/TopbarActions";
import "../styles/dataAC.css";

const STATUS_OPTIONS = ["Beroperasi", "Service", "Rusak", "Perlu Service"];

export default function DataAC() {
  const navigate = useNavigate();
  const { topbarSlot } = useOutletContext() || {};
  const [data, setData] = useState([]);
  const [search, setSearch] = useState("");
  const [filterGedung, setFilterGedung] = useState("Semua");
  const [filterStatus, setFilterStatus] = useState("Semua");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  // Modals state
  const [detailItem, setDetailItem] = useState(null);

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
  const callerRole = currentUser?.role || "administrator";
  const [editItem, setEditItem] = useState(null);
  const [deleteItem, setDeleteItem] = useState(null);
  const [qrItem, setQrItem] = useState(null);
  const [historyItem, setHistoryItem] = useState(null);
  const [submitting, setSubmitting] = useState(false);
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
      console.error("LOAD DATA AC ERROR:", error);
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

  // Gedung List
  const gedungList = useMemo(() => {
    const set = new Set();
    data.forEach((item) => {
      if (item.gedung) set.add(String(item.gedung).trim().toUpperCase());
    });
    return ["Semua", ...Array.from(set)];
  }, [data]);

  // Counts
  const counts = useMemo(() => {
    const total = data.length;
    const beroperasi = data.filter((i) => normalizeStatus(i.status) === "Beroperasi").length;
    const perluService = data.filter((i) => normalizeStatus(i.status) === "Perlu Service").length;
    const service = data.filter((i) => normalizeStatus(i.status) === "Service").length;
    const rusak = data.filter((i) => normalizeStatus(i.status) === "Rusak").length;
    return { total, beroperasi, perluService, service, rusak };
  }, [data]);

  // Filtered Data
  const filteredData = useMemo(() => {
    return data.filter((item) => {
      const keyword = search.toLowerCase().trim();
      const matchKeyword =
        !keyword ||
        String(item.kode_ac || "").toLowerCase().includes(keyword) ||
        String(item.gedung || "").toLowerCase().includes(keyword) ||
        String(item.ruangan || "").toLowerCase().includes(keyword) ||
        String(item.merk || "").toLowerCase().includes(keyword);

      const matchGedung =
        filterGedung === "Semua" ||
        String(item.gedung || "").trim().toUpperCase() === filterGedung.toUpperCase();

      const itemStatus = normalizeStatus(item.status);
      const matchStatus = filterStatus === "Semua" || itemStatus === filterStatus;

      return matchKeyword && matchGedung && matchStatus;
    });
  }, [data, search, filterGedung, filterStatus]);

  // UBAH STATUS CEPAT LANGSUNG DARI DATA AC
  const handleQuickStatusChange = async (item, newStatus) => {
    if (!newStatus || normalizeStatus(item.status) === newStatus) return;

    try {
      setUpdatingId(item.id);
      const response = await API.post("update_ac.php", {
        id: Number(item.id),
        aksi: "update_status",
        status: newStatus,
        role: callerRole,
      });

      if (response.data?.success) {
        setFeedback({
          type: "success",
          text: `Status unit ${item.kode_ac} berhasil diubah menjadi "${newStatus}".`,
        });

        // Optimistic update state
        setData((prev) =>
          prev.map((ac) =>
            ac.id === item.id
              ? {
                  ...ac,
                  status: newStatus,
                  terakhir_update: new Date().toISOString(),
                }
              : ac
          )
        );
      } else {
        setFeedback({
          type: "error",
          text: response.data?.message || "Gagal memperbarui status unit AC.",
        });
      }
    } catch (error) {
      setFeedback({
        type: "error",
        text: error?.response?.data?.message || "Tidak dapat terhubung ke server database.",
      });
    } finally {
      setUpdatingId(null);
    }
  };

  // Handle Edit Submit
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editItem) return;

    try {
      setSubmitting(true);
      const response = await API.post("update_ac.php", {
        id: editItem.id,
        aksi: "update_data",
        kode_ac: editItem.kode_ac,
        gedung: editItem.gedung,
        lantai: editItem.lantai,
        ruangan: editItem.ruangan,
        merk: editItem.merk,
        kapasitas: editItem.kapasitas,
        status: editItem.status,
        interval_service: Number(editItem.interval_service) || 90,
        role: callerRole,
      });

      if (response.data?.success) {
        setFeedback({
          type: "success",
          text: `Data AC ${editItem.kode_ac} berhasil diperbarui.`,
        });
        setEditItem(null);
        await loadData();
      } else {
        setFeedback({
          type: "error",
          text: response.data?.message || "Gagal memperbarui data AC.",
        });
      }
    } catch (error) {
      setFeedback({
        type: "error",
        text: error?.response?.data?.message || "Tidak dapat terhubung ke server.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Handle Delete Submit
  const handleDeleteSubmit = async () => {
    if (!deleteItem) return;

    try {
      setSubmitting(true);
      const response = await API.post("delete_ac.php", {
        id: deleteItem.id,
        role: callerRole,
      });
      if (response.data?.success) {
        setFeedback({
          type: "success",
          text: `Unit AC ${deleteItem.kode_ac} berhasil dihapus.`,
        });
        setDeleteItem(null);
        await loadData();
      } else {
        setFeedback({
          type: "error",
          text: response.data?.message || "Gagal menghapus data AC.",
        });
      }
    } catch (error) {
      setFeedback({
        type: "error",
        text: error?.response?.data?.message || "Gagal menghapus data AC dari server.",
      });
    } finally {
      setSubmitting(false);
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
    <div className="data-page">
      {/* FEEDBACK ALERT */}
      {feedback.text && (
        <div className={`feedback-alert ${feedback.type}`}>
          <p>{feedback.text}</p>
          <button onClick={() => setFeedback({ type: "", text: "" })}>Tutup</button>
        </div>
      )}

      {/* TOOLBAR ATAS: TABS STATUS SEJAJAR PERSIS DENGAN TOMBOL PERBARUI & TAMBAH UNIT */}
      <div className="page-action-bar">
        <div className="status-counter-tabs">
          <button
            className={`tab-counter ${filterStatus === "Semua" ? "active" : ""}`}
            onClick={() => setFilterStatus("Semua")}
          >
            <span>Semua Unit</span>
            <strong>{counts.total}</strong>
          </button>
          <button
            className={`tab-counter green-tab ${filterStatus === "Beroperasi" ? "active" : ""}`}
            onClick={() => setFilterStatus("Beroperasi")}
          >
            <span>Beroperasi</span>
            <strong>{counts.beroperasi}</strong>
          </button>
          <button
            className={`tab-counter yellow-tab ${filterStatus === "Perlu Service" ? "active" : ""}`}
            onClick={() => setFilterStatus("Perlu Service")}
          >
            <span>Perlu Service</span>
            <strong>{counts.perluService}</strong>
          </button>
          <button
            className={`tab-counter orange-tab ${filterStatus === "Service" ? "active" : ""}`}
            onClick={() => setFilterStatus("Service")}
          >
            <span>Service</span>
            <strong>{counts.service}</strong>
          </button>
          <button
            className={`tab-counter red-tab ${filterStatus === "Rusak" ? "active" : ""}`}
            onClick={() => setFilterStatus("Rusak")}
          >
            <span>Rusak</span>
            <strong>{counts.rusak}</strong>
          </button>
        </div>

        <div className="header-actions">
          <TopbarActions topbarSlot={topbarSlot} onRefresh={loadData} loading={loading} />
          <button className="btn-primary" onClick={() => navigate("/tambah-ac")}>
            Tambah Unit Baru
          </button>
        </div>
      </div>

      {/* TOOLBAR SEARCH & FILTERS */}
      <div className="data-toolbar">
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

        <div className="toolbar-filters">
          <select
            value={filterGedung}
            onChange={(e) => setFilterGedung(e.target.value)}
            className="filter-select"
          >
            {gedungList.map((g) => (
              <option key={g} value={g}>
                {g === "Semua" ? "Semua Gedung" : `Gedung ${g}`}
              </option>
            ))}
          </select>

          <span className="data-count-tag">
            Total: <strong>{filteredData.length}</strong> unit
          </span>
        </div>
      </div>

      {/* TABLE DATA CARD */}
      <div className="data-card">
        {loading ? (
          <div className="empty-state">
            <div className="spinner" />
            <p>Mengambil data AC dari database...</p>
          </div>
        ) : filteredData.length === 0 ? (
          <div className="empty-state">
            <h3>Tidak Ada Data AC Ditemukan</h3>
            <p>
              {search || filterGedung !== "Semua" || filterStatus !== "Semua"
                ? "Tidak ada unit AC yang cocok dengan kata kunci atau filter yang dipilih."
                : "Belum ada unit AC yang tersimpan di database."}
            </p>
            <button
              className="btn-primary"
              onClick={() => {
                setSearch("");
                setFilterGedung("Semua");
                setFilterStatus("Semua");
              }}
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>No</th>
                  <th>Kode AC</th>
                  <th>Lokasi Unit</th>
                  <th>Spesifikasi</th>
                  <th>Status Operasional</th>
                  <th>Ubah Status</th>
                  <th>Jadwal Service</th>
                  <th style={{ textAlign: "center" }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.map((item, index) => {
                  const currentStatus = normalizeStatus(item.status);
                  const isUpdatingThis = updatingId === item.id;

                  return (
                    <tr key={item.id}>
                      <td className="text-center font-semibold">{index + 1}</td>
                      <td>
                        <div className="ac-code-cell">
                          <strong>{item.kode_ac}</strong>
                        </div>
                      </td>
                      <td>
                        <div className="location-cell">
                          <span className="gedung-tag">Gedung {item.gedung}</span>
                          <small>
                            Lantai {item.lantai} • Ruang {item.ruangan}
                          </small>
                        </div>
                      </td>
                      <td>
                        <div className="spec-cell">
                          <span>{item.merk}</span>
                          <small>{item.kapasitas} PK</small>
                        </div>
                      </td>
                      <td>
                        <StatusBadge status={currentStatus} />
                      </td>
                      {/* UBAH STATUS LANGSUNG */}
                      <td>
                        <div className="status-selector-cell">
                          <select
                            value={currentStatus}
                            onChange={(e) =>
                              handleQuickStatusChange(item, e.target.value)
                            }
                            disabled={isUpdatingThis}
                            className={`status-dropdown-quick select-${currentStatus.toLowerCase().replace(/\s+/g, "-")}`}
                          >
                            <option value="Beroperasi">Beroperasi</option>
                            <option value="Perlu Service">Perlu Service</option>
                            <option value="Service">Service</option>
                            <option value="Rusak">Rusak</option>
                          </select>
                          {isUpdatingThis && (
                            <span className="updating-status-indicator">...</span>
                          )}
                        </div>
                      </td>
                      <td>
                        <div className="date-cell">
                          <strong>{formatDate(item.tanggal_service_berikutnya)}</strong>
                          {item.tanggal_service_terakhir && (
                            <small>Terakhir: {formatDate(item.tanggal_service_terakhir)}</small>
                          )}
                        </div>
                      </td>
                      <td>
                        <div className="action-buttons-cell">
                          <button
                            className="btn-action btn-qr"
                            onClick={() => setQrItem(item)}
                            title="Tampilkan & Cetak QR Code Unit"
                          >
                            QR
                          </button>
                          <button
                            className="btn-action btn-hist"
                            onClick={() => setHistoryItem(item)}
                            title="Buka Riwayat AC Terpusat"
                          >
                            Riwayat
                          </button>
                          <button
                            className="btn-action btn-detail"
                            onClick={() => setDetailItem(item)}
                            title="Lihat Detail Lengkap"
                          >
                            Detail
                          </button>
                          <button
                            className="btn-action btn-edit"
                            onClick={() => setEditItem({ ...item })}
                            title="Edit Data AC"
                          >
                            Edit
                          </button>
                          <button
                            className="btn-action btn-delete"
                            onClick={() => setDeleteItem(item)}
                            title="Hapus Unit AC"
                          >
                            Hapus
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

      {/* ==================================================
          MODAL DETAIL AC
      ================================================== */}
      {detailItem && (
        <div className="modal-backdrop" onClick={() => setDetailItem(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Detail Unit AC: {detailItem.kode_ac}</h2>
              <button className="modal-close" onClick={() => setDetailItem(null)}>
                Tutup
              </button>
            </div>

            <div className="modal-body">
              <div className="detail-status-bar">
                <span>Status Saat Ini:</span>
                <StatusBadge status={normalizeStatus(detailItem.status)} />
              </div>

              <div className="detail-grid">
                <div className="detail-row">
                  <label>Kode AC</label>
                  <strong>{detailItem.kode_ac}</strong>
                </div>
                <div className="detail-row">
                  <label>Gedung</label>
                  <span>Gedung {detailItem.gedung}</span>
                </div>
                <div className="detail-row">
                  <label>Lantai</label>
                  <span>Lantai {detailItem.lantai}</span>
                </div>
                <div className="detail-row">
                  <label>Ruangan</label>
                  <span>Ruang {detailItem.ruangan}</span>
                </div>
                <div className="detail-row">
                  <label>Merk AC</label>
                  <span>{detailItem.merk}</span>
                </div>
                <div className="detail-row">
                  <label>Kapasitas / Daya</label>
                  <span>{detailItem.kapasitas} PK</span>
                </div>
                <div className="detail-row">
                  <label>Tanggal Mulai Operasi</label>
                  <span>{formatDate(detailItem.tanggal_mulai_operasi)}</span>
                </div>
                <div className="detail-row">
                  <label>Interval Service</label>
                  <span>{detailItem.interval_service || 90} Hari Sekali</span>
                </div>
                <div className="detail-row">
                  <label>Service Terakhir</label>
                  <span>{formatDate(detailItem.tanggal_service_terakhir)}</span>
                </div>
                <div className="detail-row">
                  <label>Jadwal Service Berikutnya</label>
                  <strong className="text-yellow">
                    {formatDate(detailItem.tanggal_service_berikutnya)}
                  </strong>
                </div>
                <div className="detail-row full-width">
                  <label>Terakhir Diperbarui</label>
                  <small>{detailItem.terakhir_update || "-"}</small>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button
                className="btn-secondary"
                onClick={() => {
                  const it = detailItem;
                  setDetailItem(null);
                  setEditItem({ ...it });
                }}
              >
                Edit Unit Ini
              </button>
              <button className="btn-primary" onClick={() => setDetailItem(null)}>
                Selesai
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================
          MODAL EDIT AC
      ================================================== */}
      {editItem && (
        <div className="modal-backdrop" onClick={() => !submitting && setEditItem(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Edit Data AC ({editItem.kode_ac})</h2>
              <button
                className="modal-close"
                onClick={() => !submitting && setEditItem(null)}
              >
                Tutup
              </button>
            </div>

            <form onSubmit={handleEditSubmit}>
              <div className="modal-body">
                <div className="form-grid-modal">
                  <div className="modal-field">
                    <label>Kode AC *</label>
                    <input
                      type="text"
                      value={editItem.kode_ac}
                      onChange={(e) =>
                        setEditItem({ ...editItem, kode_ac: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="modal-field">
                    <label>Gedung *</label>
                    <input
                      type="text"
                      value={editItem.gedung}
                      onChange={(e) =>
                        setEditItem({ ...editItem, gedung: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="modal-field">
                    <label>Lantai *</label>
                    <input
                      type="text"
                      value={editItem.lantai}
                      onChange={(e) =>
                        setEditItem({ ...editItem, lantai: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="modal-field">
                    <label>Ruangan *</label>
                    <input
                      type="text"
                      value={editItem.ruangan}
                      onChange={(e) =>
                        setEditItem({ ...editItem, ruangan: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="modal-field">
                    <label>Merk AC *</label>
                    <input
                      type="text"
                      value={editItem.merk}
                      onChange={(e) =>
                        setEditItem({ ...editItem, merk: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="modal-field">
                    <label>Kapasitas (PK) *</label>
                    <input
                      type="text"
                      value={editItem.kapasitas}
                      onChange={(e) =>
                        setEditItem({ ...editItem, kapasitas: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="modal-field">
                    <label>Status Operasional *</label>
                    <select
                      value={editItem.status || "Beroperasi"}
                      onChange={(e) =>
                        setEditItem({ ...editItem, status: e.target.value })
                      }
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="modal-field">
                    <label>Interval Service (Hari) *</label>
                    <input
                      type="number"
                      value={editItem.interval_service}
                      onChange={(e) =>
                        setEditItem({
                          ...editItem,
                          interval_service: Number(e.target.value),
                        })
                      }
                      min="1"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setEditItem(null)}
                  disabled={submitting}
                >
                  Batal
                </button>
                <button type="submit" className="btn-primary" disabled={submitting}>
                  {submitting ? "Menyimpan..." : "Simpan Perubahan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================
          MODAL HAPUS AC
      ================================================== */}
      {deleteItem && (
        <div className="modal-backdrop" onClick={() => !submitting && setDeleteItem(null)}>
          <div className="modal-card modal-delete" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header delete-header">
              <h2>Konfirmasi Hapus Unit AC</h2>
              <button
                className="modal-close"
                onClick={() => !submitting && setDeleteItem(null)}
              >
                Tutup
              </button>
            </div>

            <div className="modal-body">
              <p className="delete-warning-text">
                Apakah Anda yakin ingin menghapus unit AC <strong>{deleteItem.kode_ac}</strong> di Gedung{" "}
                <strong>{deleteItem.gedung}</strong>, Ruang <strong>{deleteItem.ruangan}</strong>?
              </p>
              <p className="delete-subtext">
                Tindakan ini akan menghapus data unit AC secara permanen dari database.
              </p>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setDeleteItem(null)}
                disabled={submitting}
              >
                Batal
              </button>
              <button
                type="button"
                className="btn-danger"
                onClick={handleDeleteSubmit}
                disabled={submitting}
              >
                {submitting ? "Menghapus..." : "Hapus Unit"}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* QR CODE MODAL */}
      {qrItem && <QRCodeModal ac={qrItem} onClose={() => setQrItem(null)} />}

      {/* RIWAYAT AC MODAL */}
      {historyItem && <ACHistoryModal ac={historyItem} onClose={() => setHistoryItem(null)} />}
    </div>
  );
}

function StatusBadge({ status }) {
  let badgeClass = "badge-green";
  if (status === "Perlu Service") badgeClass = "badge-yellow";
  else if (status === "Service") badgeClass = "badge-orange";
  else if (status === "Rusak") badgeClass = "badge-red";

  return <span className={`status-badge-custom ${badgeClass}`}>{status}</span>;
}