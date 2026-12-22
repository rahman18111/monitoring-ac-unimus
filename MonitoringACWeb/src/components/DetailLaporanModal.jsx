import React, { useEffect, useState } from "react";
import API from "../services/api";
import "../styles/detailLaporanModal.css";

export default function DetailLaporanModal({
  laporanId,
  onClose,
  onUpdated,
  onOpenACHistory,
}) {
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState(null);
  const [technicians, setTechnicians] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  // Form States for Admin Actions
  const [selectedTeknisiId, setSelectedTeknisiId] = useState("");
  const [adminInstruction, setAdminInstruction] = useState("");
  const [revisionNote, setRevisionNote] = useState("");
  const [adminApprovalNote, setAdminApprovalNote] = useState("");
  const [showRevisionForm, setShowRevisionForm] = useState(false);
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [temuanApprovalNote, setTemuanApprovalNote] = useState("");
  const [showTemuanRejectForm, setShowTemuanRejectForm] = useState(false);
  const [temuanRejectNote, setTemuanRejectNote] = useState("");
  const [newComment, setNewComment] = useState("");
  const [activePhoto, setActivePhoto] = useState(null);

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

  const assetBaseUrl =
    API.defaults?.baseURL?.replace(/api\/?$/i, "") || "http://127.0.0.1/MonitoringAC/";

  const formatRupiah = (val) => {
    const num = Number(val);
    if (!Number.isFinite(num) || num <= 0) return "-";
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(num);
  };

  const loadDetail = async () => {
    if (!laporanId) return;
    try {
      setLoading(true);
      const res = await API.get(`get_laporan_detail.php?id=${laporanId}`);
      if (res.data?.success) {
        setDetail(res.data.data);
      } else {
        setDetail(null);
      }
    } catch (err) {
      console.error("LOAD DETAIL LAPORAN ERROR:", err);
      setDetail(null);
    } finally {
      setLoading(false);
    }
  };

  const loadTechnicians = async () => {
    try {
      const res = await API.get("get_users.php?role=petugas");
      if (res.data?.success) {
        const list = Array.isArray(res.data.data) ? res.data.data : [];
        setTechnicians(list);
        if (list.length > 0 && !selectedTeknisiId) {
          // Default to first technician or Rojak if available
          const rojak = list.find((t) => t.username?.toLowerCase() === "rojak");
          setSelectedTeknisiId(rojak ? rojak.id : list[0].id);
        }
      }
    } catch (err) {
      console.error("LOAD TECHNICIANS ERROR:", err);
    }
  };

  useEffect(() => {
    loadDetail();
    loadTechnicians();
  }, [laporanId]);

  // Handle Penugasan Teknisi
  const handleAssignTechnician = async (e) => {
    e.preventDefault();
    if (!selectedTeknisiId) {
      setFeedback({ type: "error", text: "Pilih salah satu teknisi terlebih dahulu." });
      return;
    }

    try {
      setSubmitting(true);
      setFeedback({ type: "", text: "" });
      const res = await API.post("assign_teknisi.php", {
        laporan_id: laporanId,
        teknisi_id: selectedTeknisiId,
        admin_id: currentUser?.id || 1,
        instruksi_admin: adminInstruction.trim(),
      });

      if (res.data?.success) {
        setFeedback({ type: "success", text: res.data.message });
        setAdminInstruction("");
        await loadDetail();
        if (onUpdated) onUpdated();
      } else {
        setFeedback({ type: "error", text: res.data?.message || "Gagal menugaskan teknisi." });
      }
    } catch {
      setFeedback({ type: "error", text: "Terjadi kesalahan saat menugaskan teknisi." });
    } finally {
      setSubmitting(false);
    }
  };

  // Handle Penolakan Laporan oleh Admin (Wajib Alasan)
  const handleRejectReport = async (e) => {
    e.preventDefault();
    if (!rejectionReason.trim()) {
      setFeedback({ type: "error", text: "Alasan penolakan laporan wajib diisi oleh Administrator." });
      return;
    }

    try {
      setSubmitting(true);
      setFeedback({ type: "", text: "" });
      const res = await API.post("assign_teknisi.php", {
        laporan_id: laporanId,
        aksi: "tolak",
        alasan_penolakan: rejectionReason.trim(),
        admin_id: currentUser?.id || 1,
      });

      if (res.data?.success) {
        setFeedback({ type: "success", text: res.data.message });
        setShowRejectForm(false);
        setRejectionReason("");
        await loadDetail();
        if (onUpdated) onUpdated();
      } else {
        setFeedback({ type: "error", text: res.data?.message || "Gagal menolak laporan." });
      }
    } catch {
      setFeedback({ type: "error", text: "Terjadi kesalahan saat menolak laporan." });
    } finally {
      setSubmitting(false);
    }
  };

  // Handle Validasi Akhir: Setujui Perbaikan
  const handleApproveRepair = async () => {
    try {
      setSubmitting(true);
      setFeedback({ type: "", text: "" });
      const res = await API.post("validate_hasil_perbaikan.php", {
        laporan_id: laporanId,
        admin_id: currentUser?.id || 1,
        keputusan: "setujui",
        catatan_admin: adminApprovalNote.trim(),
      });

      if (res.data?.success) {
        setFeedback({ type: "success", text: res.data.message });
        await loadDetail();
        if (onUpdated) onUpdated();
      } else {
        setFeedback({ type: "error", text: res.data?.message || "Gagal menyetujui laporan." });
      }
    } catch {
      setFeedback({ type: "error", text: "Gagal memproses validasi persetujuan." });
    } finally {
      setSubmitting(false);
    }
  };

  // Handle Validasi Akhir: Kembalikan untuk Perbaikan Ulang
  const handleRequestRework = async (e) => {
    e.preventDefault();
    if (!revisionNote.trim()) {
      setFeedback({ type: "error", text: "Tuliskan catatan revisi perbaikan untuk teknisi." });
      return;
    }

    try {
      setSubmitting(true);
      setFeedback({ type: "", text: "" });
      const res = await API.post("validate_hasil_perbaikan.php", {
        laporan_id: laporanId,
        admin_id: currentUser?.id || 1,
        keputusan: "perlu_perbaikan_ulang",
        catatan_revisi: revisionNote.trim(),
      });

      if (res.data?.success) {
        setFeedback({ type: "success", text: res.data.message });
        setShowRevisionForm(false);
        setRevisionNote("");
        await loadDetail();
        if (onUpdated) onUpdated();
      } else {
        setFeedback({ type: "error", text: res.data?.message || "Gagal mengembalikan laporan." });
      }
    } catch {
      setFeedback({ type: "error", text: "Gagal mengembalikan laporan perbaikan." });
    } finally {
      setSubmitting(false);
    }
  };

  // Handle Validasi Temuan & Biaya: Setujui Penggantian & Biaya
  const handleApproveTemuanBiaya = async () => {
    try {
      setSubmitting(true);
      setFeedback({ type: "", text: "" });
      const res = await API.post("validate_temuan_biaya.php", {
        laporan_id: laporanId,
        admin_id: currentUser?.id || 1,
        role: currentUser?.role || "administrator",
        keputusan: "setujui",
        catatan: temuanApprovalNote.trim(),
      });

      if (res.data?.success) {
        setFeedback({ type: "success", text: res.data.message });
        setTemuanApprovalNote("");
        setShowTemuanRejectForm(false);
        await loadDetail();
        if (onUpdated) onUpdated();
      } else {
        setFeedback({ type: "error", text: res.data?.message || "Gagal menyetujui temuan & biaya." });
      }
    } catch (err) {
      setFeedback({
        type: "error",
        text: err?.response?.data?.message || "Gagal memproses persetujuan temuan & biaya.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Handle Validasi Temuan & Biaya: Tolak / Minta Penyesuaian
  const handleRejectTemuanBiaya = async (e) => {
    e.preventDefault();
    if (!temuanRejectNote.trim()) {
      setFeedback({ type: "error", text: "Catatan penyesuaian wajib diisi saat menolak pengajuan biaya." });
      return;
    }

    try {
      setSubmitting(true);
      setFeedback({ type: "", text: "" });
      const res = await API.post("validate_temuan_biaya.php", {
        laporan_id: laporanId,
        admin_id: currentUser?.id || 1,
        role: currentUser?.role || "administrator",
        keputusan: "tolak",
        catatan: temuanRejectNote.trim(),
      });

      if (res.data?.success) {
        setFeedback({ type: "success", text: res.data.message });
        setTemuanRejectNote("");
        setShowTemuanRejectForm(false);
        await loadDetail();
        if (onUpdated) onUpdated();
      } else {
        setFeedback({ type: "error", text: res.data?.message || "Gagal menolak pengajuan temuan & biaya." });
      }
    } catch (err) {
      setFeedback({
        type: "error",
        text: err?.response?.data?.message || "Terjadi kesalahan saat memproses penyesuaian biaya.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Handle Kirim Catatan Komunikasi
  const handleSendComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      const res = await API.post("send_komunikasi_laporan.php", {
        laporan_id: laporanId,
        user_id: currentUser?.id || 1,
        pesan: newComment.trim(),
      });
      if (res.data?.success) {
        setNewComment("");
        await loadDetail();
      }
    } catch (err) {
      console.error("SEND COMMENT ERROR:", err);
    }
  };

  if (!laporanId) return null;

  const lap = detail?.laporan;
  const timeline = detail?.timeline || [];
  const riwayatAc = detail?.riwayat_ac_sebelumnya || [];
  const status = lap?.status || "Menunggu Validasi";

  // Stepper Stages (6 Tahap)
  const steps = [
    { num: 1, label: "Laporan Dibuat", done: true },
    { num: 2, label: "Penugasan Teknisi", done: status !== "Menunggu Validasi Admin" && status !== "Menunggu Validasi" && status !== "Menunggu" && status !== "Ditolak" },
    { num: 3, label: "Pemeriksaan", done: status === "Dalam Pemeriksaan" || status === "Menunggu Validasi Temuan & Biaya" || status === "Dalam Perbaikan" || status === "Menunggu Validasi Hasil Perbaikan" || status === "Selesai" || status === "Perlu Perbaikan Ulang" },
    { num: 4, label: "Perbaikan", done: status === "Dalam Perbaikan" || status === "Menunggu Validasi Hasil Perbaikan" || status === "Selesai" },
    { num: 5, label: "Validasi Hasil", done: status === "Menunggu Validasi Hasil Perbaikan" || status === "Selesai" },
    { num: 6, label: "Selesai", done: status === "Selesai" || status === "Berhasil Diperbaiki" },
  ];

  return (
    <div className="detail-modal-overlay" onClick={onClose}>
      <div className="detail-modal-container" onClick={(e) => e.stopPropagation()}>
        {/* HEADER */}
        <div className="detail-modal-header">
          <div>
            <div className="detail-title-badge-row">
              <h3>Detail & Audit Trail: {lap?.nomor_tiket || `Laporan #${laporanId}`}</h3>
              <span className={`status-pill status-${String(status).toLowerCase().replace(/\s+/g, "-")}`}>
                {status}
              </span>
            </div>
            <p className="detail-sub-header">
              Unit: <strong>{lap?.kode_ac}</strong> ({lap?.gedung} • Ruang {lap?.ruangan}) • Dilaporkan oleh: <strong>{lap?.nama_pelapor}</strong>
            </p>
          </div>
          <button className="detail-close-btn" onClick={onClose} aria-label="Tutup">
            &times;
          </button>
        </div>

        {/* STEPPER PROGRESS */}
        <div className="detail-stepper-bar">
          {steps.map((st, i) => (
            <React.Fragment key={st.num}>
              <div className={`step-item ${st.done ? "step-done" : ""} ${status === "Perlu Perbaikan Ulang" && st.num === 3 ? "step-rework" : ""}`}>
                <div className="step-circle">{st.done ? "✓" : st.num}</div>
                <span className="step-text">{st.label}</span>
              </div>
              {i < steps.length - 1 && <div className={`step-connector ${st.done ? "conn-done" : ""}`}></div>}
            </React.Fragment>
          ))}
        </div>

        {feedback.text && (
          <div className={`detail-feedback-banner ${feedback.type === "success" ? "fb-success" : "fb-error"}`}>
            {feedback.text}
          </div>
        )}

        {/* MODAL MAIN CONTENT */}
        <div className="detail-modal-body">
          {loading ? (
            <div className="detail-loading-box">
              <div className="spinner"></div>
              <p>Memuat detail penanganan dan riwayat laporan...</p>
            </div>
          ) : !lap ? (
            <div className="detail-error-box">
              <p>Gagal memuat informasi laporan. Data tidak ditemukan.</p>
            </div>
          ) : (
            <div className="detail-two-col-layout">
              {/* LEFT COLUMN: INFORMASI TIKET & AC */}
              <div className="detail-col-left">
                {/* UNIT AC CARD */}
                <div className="detail-info-card">
                  <div className="info-card-header">
                    <h4>Identitas Unit AC</h4>
                    <button
                      type="button"
                      className="btn-link-history"
                      onClick={() => onOpenACHistory && onOpenACHistory(lap)}
                    >
                      📜 Buka Riwayat AC Lengkap
                    </button>
                  </div>
                  <div className="unit-specs-grid">
                    <div>
                      <span className="spec-lbl">Kode AC:</span>
                      <strong className="spec-val font-mono">{lap.kode_ac}</strong>
                    </div>
                    <div>
                      <span className="spec-lbl">Lokasi:</span>
                      <span className="spec-val">Gedung {lap.gedung}, Lt {lap.lantai}, R. {lap.ruangan}</span>
                    </div>
                    <div>
                      <span className="spec-lbl">Merk / Kapasitas:</span>
                      <span className="spec-val">{lap.merk} • {lap.kapasitas} PK</span>
                    </div>
                    <div>
                      <span className="spec-lbl">Kondisi AC Fisik:</span>
                      <span className="spec-val text-bold">{lap.ac_status || "Service"}</span>
                    </div>
                  </div>
                </div>

                {/* LAPORAN AWAL PELAPOR */}
                <div className="detail-info-card">
                  <h4>Informasi Aduan Pelapor</h4>
                  <div className="pelapor-meta">
                    <strong>👤 {lap.nama_pelapor}</strong>
                    <span>NIM: {lap.nim_pelapor || "-"}</span>
                    <span>Waktu Lapor: {new Date(lap.tanggal_lapor).toLocaleString("id-ID")} WIB</span>
                  </div>

                  <div className="keluhan-box">
                    <span className="keluhan-badge">Keluhan: {lap.jenis_masalah}</span>
                    <p className="keluhan-desc">{lap.deskripsi || "Tidak ada deskripsi rinci."}</p>
                  </div>

                  {lap.foto && (
                    <div className="detail-photo-section">
                      <span className="photo-lbl">Foto Bukti Kerusakan Pelapor:</span>
                      <div className="photo-preview-box" onClick={() => setActivePhoto(`${assetBaseUrl}${lap.foto}`)}>
                        <img src={`${assetBaseUrl}${lap.foto}`} alt="Foto Pelapor" />
                        <span className="photo-zoom-hint">Klik untuk perbesar</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* PREVIOUS AC HISTORY REFERENCE (UNTUK TEKNISI & ADMIN) */}
                {riwayatAc.length > 0 && (
                  <div className="detail-info-card prev-hist-card">
                    <h4>Catatan Pemeliharaan Sebelumnya pada Unit Ini</h4>
                    <ul className="prev-hist-list">
                      {riwayatAc.map((h) => (
                        <li key={h.id}>
                          <span className="ph-badge">{h.jenis_peristiwa}</span>
                          <div>
                            <strong>{h.judul}</strong>
                            {h.tindakan && <small>Tindakan: {h.tindakan}</small>}
                            {h.komponen_diganti && <small className="text-amber">Komponen: {h.komponen_diganti}</small>}
                            <span className="ph-date">Oleh: {h.nama_teknisi || "Teknisi"} • {new Date(h.created_at).toLocaleDateString("id-ID")}</span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* RIGHT COLUMN: ACTION PANEL & TIMELINE LOG */}
              <div className="detail-col-right">
                {/* ACTION PANEL BERDASARKAN STATUS */}
                
                {/* 1. TAHAP: MENUNGGU VALIDASI ADMIN -> TERIMA ATAU TOLAK */}
                {(status === "Menunggu Validasi Admin" || status === "Menunggu Validasi" || status === "Menunggu") && (
                  <div className="detail-action-card highlight-card">
                    <div className="action-card-head">
                      <h4>⚙️ Validasi Admin & Delegasi Teknisi</h4>
                      <p>Pilih teknisi yang akan menangani perbaikan atau tolak laporan jika tidak valid.</p>
                    </div>

                    {!showRejectForm ? (
                      <form onSubmit={handleAssignTechnician}>
                        <div className="form-group">
                          <label>Tugaskan Teknisi Sarpras:</label>
                          <select
                            className="form-control"
                            value={selectedTeknisiId}
                            onChange={(e) => setSelectedTeknisiId(e.target.value)}
                            required
                          >
                            <option value="">-- Pilih Teknisi Sarpras --</option>
                            {technicians.map((t) => (
                              <option key={t.id} value={t.id}>
                                {t.nama} ({t.username})
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="form-group">
                          <label>Instruksi / Catatan Khusus untuk Teknisi:</label>
                          <textarea
                            className="form-control"
                            rows="2"
                            placeholder="Misal: Harap bawa kapasitor cadangan 35uF dan cek tekanan manifold freon..."
                            value={adminInstruction}
                            onChange={(e) => setAdminInstruction(e.target.value)}
                          ></textarea>
                        </div>

                        <div style={{ display: "flex", gap: "0.5rem" }}>
                          <button type="submit" className="btn-action-primary" style={{ flex: 1 }} disabled={submitting}>
                            {submitting ? "Memproses..." : "✓ Terima & Tugaskan Teknisi"}
                          </button>
                          <button
                            type="button"
                            className="btn-action-secondary"
                            style={{ backgroundColor: "#ef4444", color: "#ffffff", borderColor: "#ef4444" }}
                            onClick={() => setShowRejectForm(true)}
                          >
                            ❌ Tolak Laporan
                          </button>
                        </div>
                      </form>
                    ) : (
                      <form onSubmit={handleRejectReport} style={{ marginTop: "0.5rem" }}>
                        <div className="form-group">
                          <label style={{ color: "#ef4444", fontWeight: "700" }}>
                            Alasan Penolakan Laporan (Wajib Diisi):
                          </label>
                          <textarea
                            className="form-control"
                            rows="3"
                            placeholder="Tuliskan alasan penolakan secara jelas kepada pelapor..."
                            value={rejectionReason}
                            onChange={(e) => setRejectionReason(e.target.value)}
                            required
                          ></textarea>
                        </div>
                        <div style={{ display: "flex", gap: "0.5rem" }}>
                          <button
                            type="submit"
                            className="btn-action-primary"
                            style={{ backgroundColor: "#ef4444", borderColor: "#ef4444", flex: 1 }}
                            disabled={submitting}
                          >
                            {submitting ? "Memproses..." : "Konfirmasi Tolak Laporan"}
                          </button>
                          <button
                            type="button"
                            className="btn-action-secondary"
                            onClick={() => setShowRejectForm(false)}
                          >
                            Batal
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                )}

                {/* STATUS DITOLAK */}
                {status === "Ditolak" && (
                  <div className="detail-action-card card-warning" style={{ borderColor: "#ef4444", background: "rgba(239, 68, 68, 0.08)" }}>
                    <h4 style={{ color: "#ef4444" }}>❌ Laporan Ditolak Administrator</h4>
                    <p>Alasan Penolakan: <strong>"{lap.alasan_penolakan || lap.catatan_revisi_admin || "Tidak ada alasan spesifik"}"</strong></p>
                    <small style={{ color: "#94a3b8" }}>Laporan ini telah ditutup dengan status ditolak.</small>
                  </div>
                )}

                {/* 2. TAHAP: DITUGASKAN / DALAM PEMERIKSAAN / VALIDASI TEMUAN & BIAYA / DALAM PERBAIKAN */}
                {(status === "Ditugaskan" ||
                  status === "Dalam Pemeriksaan" ||
                  status === "Menunggu Validasi Temuan & Biaya" ||
                  status === "Dalam Perbaikan" ||
                  status === "Sedang Dikerjakan" ||
                  status === "Perlu Perbaikan Ulang") && (
                  <div className={`detail-action-card ${status === "Perlu Perbaikan Ulang" ? "card-warning" : status === "Menunggu Validasi Temuan & Biaya" ? "highlight-approval-card" : "card-info"}`}>
                    <h4>👷‍♂️ Status Pengerjaan Teknisi ({status})</h4>
                    <p>
                      Ditugaskan kepada: <strong>{lap.nama_teknisi || "Teknisi"}</strong>
                    </p>
                    {lap.instruksi_admin && (
                      <div className="instruction-box">
                        <small>Instruksi Admin:</small>
                        <p>"{lap.instruksi_admin}"</p>
                      </div>
                    )}
                    {lap.catatan_pemeriksaan && (
                      <div className="instruction-box" style={{ background: "rgba(2, 132, 199, 0.08)", marginTop: "0.5rem" }}>
                        <small style={{ color: "#0284c7", fontWeight: "700" }}>Catatan Pemeriksaan Teknisi:</small>
                        <p>"{lap.catatan_pemeriksaan}"</p>
                      </div>
                    )}

                    {/* TEMUAN KOMPONEN & ESTIMASI BIAYA (OPSIONAL) */}
                    {(lap.temuan_komponen || status === "Menunggu Validasi Temuan & Biaya") && (
                      <div className="temuan-cost-box">
                        <div className="temuan-cost-head">
                          <strong>Temuan Penggantian Komponen & Estimasi Biaya</strong>
                          <span className={`temuan-status-chip chip-${String(lap.status_validasi_temuan || "Menunggu").toLowerCase().replace(/\s+/g, "-")}`}>
                            {lap.status_validasi_temuan || "Menunggu Validasi"}
                          </span>
                        </div>
                        <div className="tech-report-summary" style={{ marginTop: "0.5rem", marginBottom: "0.5rem" }}>
                          <div className="report-row">
                            <span className="rep-lbl">Komponen Diganti:</span>
                            <strong className="rep-val">{lap.temuan_komponen || "-"}</strong>
                          </div>
                          <div className="report-row">
                            <span className="rep-lbl">Alasan / Pemeriksaan:</span>
                            <span className="rep-val">{lap.temuan_alasan || "-"}</span>
                          </div>
                          <div className="report-row">
                            <span className="rep-lbl">Estimasi Biaya:</span>
                            <strong className="rep-val text-amber">{formatRupiah(lap.estimasi_biaya)}</strong>
                          </div>
                          {lap.catatan_validasi_temuan && (
                            <div className="report-row">
                              <span className="rep-lbl">Catatan Admin:</span>
                              <span className="rep-val">"{lap.catatan_validasi_temuan}"</span>
                            </div>
                          )}
                        </div>

                        {lap.foto_temuan && (
                          <div className="documentation-photos-box" style={{ marginBottom: "0.65rem" }}>
                            <span className="doc-lbl">Foto Bukti Temuan Komponen:</span>
                            <div className="doc-photos-grid">
                              <div className="doc-photo-card" onClick={() => setActivePhoto(`${assetBaseUrl}${lap.foto_temuan}`)}>
                                <img src={`${assetBaseUrl}${lap.foto_temuan}`} alt="Foto Bukti Temuan" />
                                <span className="photo-tag tag-before">Bukti Temuan</span>
                              </div>
                            </div>
                          </div>
                        )}

                        {status === "Menunggu Validasi Temuan & Biaya" && (
                          !showTemuanRejectForm ? (
                            <div className="approval-actions-group" style={{ marginTop: "0.5rem" }}>
                              <div className="form-group">
                                <label>Catatan Persetujuan Biaya (Opsional):</label>
                                <input
                                  type="text"
                                  className="form-control"
                                  placeholder="Misal: Penggantian kapasitor & anggaran disetujui..."
                                  value={temuanApprovalNote}
                                  onChange={(e) => setTemuanApprovalNote(e.target.value)}
                                />
                              </div>
                              <div className="btn-decision-row">
                                <button
                                  type="button"
                                  className="btn-approve"
                                  onClick={handleApproveTemuanBiaya}
                                  disabled={submitting}
                                >
                                  {submitting ? "Memproses..." : "✓ Setujui Penggantian & Biaya"}
                                </button>
                                <button
                                  type="button"
                                  className="btn-reject-rework"
                                  onClick={() => setShowTemuanRejectForm(true)}
                                  disabled={submitting}
                                >
                                  ↺ Tolak / Minta Penyesuaian
                                </button>
                              </div>
                            </div>
                          ) : (
                            <form onSubmit={handleRejectTemuanBiaya} className="rework-form-box" style={{ marginTop: "0.5rem" }}>
                              <h5>Tolak / Minta Penyesuaian Temuan & Biaya</h5>
                              <p>Catatan penyesuaian wajib diisi agar teknisi mengetahui penyesuaian yang diperlukan.</p>
                              <textarea
                                className="form-control"
                                rows="3"
                                placeholder="Tuliskan alasan penolakan atau permintaan penyesuaian biaya..."
                                value={temuanRejectNote}
                                onChange={(e) => setTemuanRejectNote(e.target.value)}
                                required
                              ></textarea>
                              <div className="rework-btn-row">
                                <button type="submit" className="btn-submit-rework" disabled={submitting}>
                                  {submitting ? "Memproses..." : "Kirim Penyesuaian ke Teknisi"}
                                </button>
                                <button
                                  type="button"
                                  className="btn-cancel-rework"
                                  onClick={() => setShowTemuanRejectForm(false)}
                                >
                                  Batal
                                </button>
                              </div>
                            </form>
                          )
                        )}
                      </div>
                    )}

                    {status === "Perlu Perbaikan Ulang" && (
                      <div className="rework-alert-box">
                        <strong>⚠️ Catatan Revisi Admin:</strong>
                        <p>"{lap.catatan_revisi_admin}"</p>
                        <small>Teknisi wajib melakukan perbaikan ulang di lapangan sesuai catatan revisi.</small>
                      </div>
                    )}
                    {status !== "Menunggu Validasi Temuan & Biaya" && (
                      <div className="status-progress-notice">
                        <span className="pulse-indicator"></span>
                        <span>Teknisi sedang melakukan pemeriksaan & perbaikan unit di lokasi. Menunggu teknisi mengirim laporan hasil pekerjaan.</span>
                      </div>
                    )}
                  </div>
                )}

                {/* 3. TAHAP: MENUNGGU VALIDASI HASIL PERBAIKAN -> ADMIN APPROVAL / REWORK */}
                {status === "Menunggu Validasi Hasil Perbaikan" && (
                  <div className="detail-action-card highlight-approval-card">
                    <div className="action-card-head">
                      <h4>📋 Laporan Hasil Pekerjaan Teknisi ({lap.nama_teknisi})</h4>
                      <p>Periksa hasil perbaikan teknisi sebelum menyetujui unit AC kembali Beroperasi.</p>
                    </div>

                    <div className="tech-report-summary">
                      <div className="report-row">
                        <span className="rep-lbl">Tindakan Perbaikan:</span>
                        <strong className="rep-val">{lap.tindakan_perbaikan || "-"}</strong>
                      </div>
                      <div className="report-row">
                        <span className="rep-lbl">Komponen yang Diganti:</span>
                        <span className="rep-val text-amber">{lap.komponen_diganti || "Tidak ada penggantian komponen"}</span>
                      </div>
                      <div className="report-row">
                        <span className="rep-lbl">Kondisi Setelah Diperbaiki:</span>
                        <span className="rep-val text-green">{lap.kondisi_setelah_perbaikan || "Beroperasi Normal"}</span>
                      </div>
                      {lap.catatan_teknisi && (
                        <div className="report-row">
                          <span className="rep-lbl">Catatan Teknisi:</span>
                          <span className="rep-val">"{lap.catatan_teknisi}"</span>
                        </div>
                      )}
                    </div>

                    {/* FOTO DOKUMENTASI PEKERJAAN */}
                    {(lap.foto_sebelum || lap.foto_sesudah) && (
                      <div className="documentation-photos-box">
                        <span className="doc-lbl">Dokumentasi Foto Sebelum & Sesudah:</span>
                        <div className="doc-photos-grid">
                          {lap.foto_sebelum && (
                            <div className="doc-photo-card" onClick={() => setActivePhoto(`${assetBaseUrl}${lap.foto_sebelum}`)}>
                              <img src={`${assetBaseUrl}${lap.foto_sebelum}`} alt="Sebelum Perbaikan" />
                              <span className="photo-tag tag-before">Sebelum Perbaikan</span>
                            </div>
                          )}
                          {lap.foto_sesudah && (
                            <div className="doc-photo-card" onClick={() => setActivePhoto(`${assetBaseUrl}${lap.foto_sesudah}`)}>
                              <img src={`${assetBaseUrl}${lap.foto_sesudah}`} alt="Sesudah Perbaikan" />
                              <span className="photo-tag tag-after">Sesudah Perbaikan</span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* DECISION BUTTONS */}
                    {!showRevisionForm ? (
                      <div className="approval-actions-group">
                        <div className="form-group">
                          <label>Catatan Persetujuan Admin (Opsional):</label>
                          <input
                            type="text"
                            className="form-control"
                            placeholder="Misal: Perbaikan disetujui, suhu kembali sejuk..."
                            value={adminApprovalNote}
                            onChange={(e) => setAdminApprovalNote(e.target.value)}
                          />
                        </div>

                        <div className="btn-decision-row">
                          <button
                            type="button"
                            className="btn-approve"
                            onClick={handleApproveRepair}
                            disabled={submitting}
                          >
                            {submitting ? "Memproses..." : "✓ Setujui Hasil (Kondisi AC -> Beroperasi)"}
                          </button>
                          <button
                            type="button"
                            className="btn-reject-rework"
                            onClick={() => setShowRevisionForm(true)}
                            disabled={submitting}
                          >
                            ↺ Kembalikan untuk Perbaikan Ulang
                          </button>
                        </div>
                      </div>
                    ) : (
                      <form onSubmit={handleRequestRework} className="rework-form-box">
                        <h5>Kembalikan ke Teknisi untuk Perbaikan Ulang</h5>
                        <p>Berikan catatan revisi detail hal-hal yang masih harus diperiksa atau diselesaikan teknisi.</p>
                        <textarea
                          className="form-control"
                          rows="3"
                          placeholder="Tuliskan catatan revisi teknisi di sini..."
                          value={revisionNote}
                          onChange={(e) => setRevisionNote(e.target.value)}
                          required
                        ></textarea>
                        <div className="rework-btn-row">
                          <button type="submit" className="btn-submit-rework" disabled={submitting}>
                            {submitting ? "Memproses..." : "Kirim Revisi ke Teknisi"}
                          </button>
                          <button
                            type="button"
                            className="btn-cancel-rework"
                            onClick={() => setShowRevisionForm(false)}
                          >
                            Batal
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                )}

                {/* 4. TAHAP: SELESAI */}
                {status === "Selesai" && (
                  <div className="detail-action-card card-completed">
                    <div className="completed-head">
                      <span className="check-icon">✓</span>
                      <div>
                        <h4>Penanganan Telah Selesai & Disetujui</h4>
                        <p>Perbaikan telah divalidasi oleh Administrator Sarpras. Unit AC telah berstatus <strong>Beroperasi</strong> dan tersimpan permanen di Riwayat AC.</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* AUDIT TRAIL TIMELINE & DISKUSI */}
                <div className="detail-info-card timeline-card">
                  <h4>Riwayat Komunikasi & Jejak Validasi</h4>
                  <div className="chat-timeline-list">
                    {timeline.length === 0 ? (
                      <p className="no-chat">Belum ada catatan aktivitas komunikasi.</p>
                    ) : (
                      timeline.map((item, idx) => (
                        <div key={item.id || idx} className="chat-bubble-item">
                          <div className="chat-head">
                            <span className="chat-sender">
                              {item.role === "administrator" ? "🛡️" : item.role === "petugas" ? "👷‍♂️" : "👤"} {item.nama_user} ({item.role})
                            </span>
                            <span className="chat-stage-tag">{item.tahap}</span>
                            <span className="chat-time">{new Date(item.created_at).toLocaleTimeString("id-ID", { hour: '2-digit', minute: '2-digit' })} WIB</span>
                          </div>
                          <p className="chat-msg">{item.pesan}</p>
                        </div>
                      ))
                    )}
                  </div>

                  {/* FORM TAMBAH CATATAN */}
                  <form onSubmit={handleSendComment} className="chat-input-form">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Tambahkan catatan atau pesan untuk teknisi..."
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                    />
                    <button type="submit" className="btn-send-chat">
                      Kirim
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className="detail-modal-footer">
          <button type="button" className="btn-close-modal" onClick={onClose}>
            Tutup
          </button>
        </div>
      </div>

      {/* PHOTO PREVIEW LIGHTBOX */}
      {activePhoto && (
        <div className="photo-lightbox-overlay" onClick={() => setActivePhoto(null)}>
          <div className="photo-lightbox-content" onClick={(e) => e.stopPropagation()}>
            <img src={activePhoto} alt="Dokumentasi Perbaikan" />
            <button className="photo-lightbox-close" onClick={() => setActivePhoto(null)}>×</button>
          </div>
        </div>
      )}
    </div>
  );
}

