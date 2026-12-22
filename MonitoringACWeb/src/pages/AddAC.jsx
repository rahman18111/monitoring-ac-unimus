import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import QRCodeModal from "../components/QRCodeModal";
import "../styles/addAC.css";

const GEDUNG_OPTIONS = [
  "REKTORAT",
  "GKB 1",
  "GKB 2",
  "GSG",
  "FTIK",
  "FTKK",
  "FAKULTAS KEDOKTERAN",
  "FAKULTAS KESEHATAN MASYARAKAT",
  "LABORATORIUM TERPADU",
  "PERPUSTAKAAN PUSAT",
];

const MERK_OPTIONS = [
  "Daikin",
  "Panasonic",
  "Sharp",
  "LG",
  "Gree",
  "Mitsubishi",
  "Polytron",
  "Samsung",
  "AUX",
  "Midea",
];

const KAPASITAS_OPTIONS = [
  "0.5",
  "0.75",
  "1",
  "1.5",
  "2",
  "2.5",
  "3",
  "5",
  "10",
  "30",
];

export default function AddAC() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    kode_ac: "",
    gedung: "REKTORAT",
    custom_gedung: "",
    lantai: "1",
    ruangan: "",
    merk: "Daikin",
    custom_merk: "",
    kapasitas: "1",
    custom_kapasitas: "",
    status: "Beroperasi",
    tanggal_mulai_operasi: new Date().toISOString().split("T")[0],
    interval_service: 90,
  });

  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });
  const [createdAC, setCreatedAC] = useState(null);
  const [showQRModal, setShowQRModal] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const getEffectiveGedung = () => {
    if (form.gedung === "OTHER") return form.custom_gedung.trim().toUpperCase();
    return form.gedung;
  };

  const getEffectiveMerk = () => {
    if (form.merk === "OTHER") return form.custom_merk.trim();
    return form.merk;
  };

  const getEffectiveKapasitas = () => {
    if (form.kapasitas === "OTHER") return form.custom_kapasitas.trim();
    return form.kapasitas;
  };

  const generateKodeAC = () => {
    const g = getEffectiveGedung() || "AC";
    const r = form.ruangan || "01";
    const random = Math.floor(100 + Math.random() * 900);
    const generated = `AC-${g.replace(/\s+/g, "")}-${r}-${random}`;
    setForm((prev) => ({ ...prev, kode_ac: generated }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: "", text: "" });

    const gedungFinal = getEffectiveGedung();
    const merkFinal = getEffectiveMerk();
    const kapasitasFinal = getEffectiveKapasitas();

    if (!form.kode_ac.trim()) {
      setFeedback({ type: "error", text: "Kode AC wajib diisi." });
      return;
    }
    if (!gedungFinal) {
      setFeedback({ type: "error", text: "Nama gedung wajib dipilih atau diisi." });
      return;
    }
    if (!form.ruangan.trim()) {
      setFeedback({ type: "error", text: "Nomor / nama ruangan wajib diisi." });
      return;
    }
    if (!merkFinal) {
      setFeedback({ type: "error", text: "Merk AC wajib dipilih atau diisi." });
      return;
    }
    if (!kapasitasFinal) {
      setFeedback({ type: "error", text: "Kapasitas / PK wajib diisi." });
      return;
    }

    try {
      setLoading(true);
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
      const payload = {
        kode_ac: form.kode_ac.trim(),
        gedung: gedungFinal,
        lantai: String(form.lantai).trim(),
        ruangan: form.ruangan.trim(),
        merk: merkFinal,
        kapasitas: kapasitasFinal,
        status: form.status,
        tanggal_mulai_operasi: form.tanggal_mulai_operasi,
        interval_service: Number(form.interval_service) || 90,
        role: currentUser?.role || "administrator",
      };

      const response = await API.post("add_ac.php", payload);

      if (response.data?.success) {
        const newUnit = response.data.data || { ...payload, id: "NEW" };
        setCreatedAC(newUnit);
        setShowQRModal(true);
        setFeedback({
          type: "success",
          text: `Unit AC ${form.kode_ac} berhasil didaftarkan dan tersimpan permanen di Riwayat AC! QR Code otomatis siap dicetak.`,
        });
      } else {
        setFeedback({
          type: "error",
          text: response.data?.message || "Gagal menambahkan data AC.",
        });
      }
    } catch (error) {
      setFeedback({
        type: "error",
        text: error?.response?.data?.message || "Tidak dapat terhubung ke server database.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-page">
      {feedback.text && (
        <div className={`feedback-alert ${feedback.type}`}>
          <p>{feedback.text}</p>
        </div>
      )}

      <div className="add-layout-grid">
        {/* FORM CONTAINER */}
        <div className="form-card">
          <form onSubmit={handleSubmit}>
            {/* SECTION 1: IDENTITAS */}
            <div className="form-section-header">
              <span className="section-num">1</span>
              <div>
                <h3>Identitas Unit AC</h3>
                <p>Kode unik dan lokasi penempatan unit di kampus</p>
              </div>
            </div>

            <div className="form-grid">
              <div className="form-field full-width">
                <label>
                  Kode AC <span>*</span>
                </label>
                <div className="input-with-button">
                  <input
                    type="text"
                    name="kode_ac"
                    value={form.kode_ac}
                    onChange={handleChange}
                    placeholder="Contoh: AC-REKTORAT-503"
                    required
                  />
                  <button type="button" className="btn-gen" onClick={generateKodeAC}>
                    Buat Kode Otomatis
                  </button>
                </div>
              </div>

              {/* GEDUNG */}
              <div className="form-field">
                <label>
                  Gedung <span>*</span>
                </label>
                <select name="gedung" value={form.gedung} onChange={handleChange}>
                  {GEDUNG_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                  <option value="OTHER">Lainnya (Ketik Manual)...</option>
                </select>
                {form.gedung === "OTHER" && (
                  <input
                    type="text"
                    name="custom_gedung"
                    value={form.custom_gedung}
                    onChange={handleChange}
                    placeholder="Ketik nama gedung baru..."
                    style={{ marginTop: "8px" }}
                    required
                  />
                )}
              </div>

              {/* LANTAI */}
              <div className="form-field">
                <label>
                  Lantai <span>*</span>
                </label>
                <select name="lantai" value={form.lantai} onChange={handleChange}>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((l) => (
                    <option key={l} value={String(l)}>
                      Lantai {l}
                    </option>
                  ))}
                </select>
              </div>

              {/* RUANGAN */}
              <div className="form-field full-width">
                <label>
                  Ruangan / Lokasi Spesifik <span>*</span>
                </label>
                <input
                  type="text"
                  name="ruangan"
                  value={form.ruangan}
                  onChange={handleChange}
                  placeholder="Contoh: Ruang Rapat 503 / Lab Komputer 2"
                  required
                />
              </div>
            </div>

            {/* SECTION 2: SPESIFIKASI */}
            <div className="form-section-header" style={{ marginTop: "24px" }}>
              <span className="section-num">2</span>
              <div>
                <h3>Spesifikasi & Kondisi Teknis</h3>
                <p>Merek, kapasitas pendinginan, dan status operasional unit</p>
              </div>
            </div>

            <div className="form-grid">
              {/* MERK */}
              <div className="form-field">
                <label>
                  Merek AC <span>*</span>
                </label>
                <select name="merk" value={form.merk} onChange={handleChange}>
                  {MERK_OPTIONS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                  <option value="OTHER">Merek Lainnya...</option>
                </select>
                {form.merk === "OTHER" && (
                  <input
                    type="text"
                    name="custom_merk"
                    value={form.custom_merk}
                    onChange={handleChange}
                    placeholder="Ketik merek AC..."
                    style={{ marginTop: "8px" }}
                    required
                  />
                )}
              </div>

              {/* KAPASITAS */}
              <div className="form-field">
                <label>
                  Kapasitas (PK) <span>*</span>
                </label>
                <select name="kapasitas" value={form.kapasitas} onChange={handleChange}>
                  {KAPASITAS_OPTIONS.map((k) => (
                    <option key={k} value={k}>
                      {k} PK
                    </option>
                  ))}
                  <option value="OTHER">Kapasitas Lainnya...</option>
                </select>
                {form.kapasitas === "OTHER" && (
                  <input
                    type="text"
                    name="custom_kapasitas"
                    value={form.custom_kapasitas}
                    onChange={handleChange}
                    placeholder="Contoh: 2.75 atau 30"
                    style={{ marginTop: "8px" }}
                    required
                  />
                )}
              </div>

              {/* STATUS AWAL */}
              <div className="form-field">
                <label>Status Operasi Awal</label>
                <select name="status" value={form.status} onChange={handleChange}>
                  <option value="Beroperasi">Beroperasi</option>
                  <option value="Perlu Service">Perlu Service</option>
                  <option value="Service">Service</option>
                  <option value="Rusak">Rusak</option>
                </select>
              </div>

              {/* INTERVAL SERVICE */}
              <div className="form-field">
                <label>
                  Interval Service Berkala (Hari) <span>*</span>
                </label>
                <input
                  type="number"
                  name="interval_service"
                  value={form.interval_service}
                  onChange={handleChange}
                  min="1"
                  placeholder="Standar: 90 hari"
                  required
                />
              </div>

              {/* TANGGAL MULAI OPERASI */}
              <div className="form-field full-width">
                <label>Tanggal Mulai Operasi</label>
                <input
                  type="date"
                  name="tanggal_mulai_operasi"
                  value={form.tanggal_mulai_operasi}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => navigate("/data-ac")}
                disabled={loading}
              >
                Batal
              </button>
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? "Menyimpan..." : "Simpan Unit AC"}
              </button>
            </div>
          </form>
        </div>

        {/* LIVE PREVIEW CARD */}
        <div className="preview-card-wrapper">
          <div className="preview-sticky">
            <h3>Pratinjau Data Unit</h3>
            <p>Tampilan kartu unit sebagaimana akan terdaftar di sistem:</p>

            <div className="ac-preview-card">
              <div className="ac-preview-head">
                <div>
                  <strong>{form.kode_ac || "AC-UNTITLED"}</strong>
                  <span>
                    {getEffectiveMerk() || "Merk"} • {getEffectiveKapasitas() || "1"} PK
                  </span>
                </div>
              </div>

              <div className="preview-details">
                <div className="p-row">
                  <span>Lokasi:</span>
                  <strong>
                    {getEffectiveGedung() || "-"}, Lt. {form.lantai}, Ruang {form.ruangan || "-"}
                  </strong>
                </div>
                <div className="p-row">
                  <span>Status:</span>
                  <span className="badge-green">{form.status}</span>
                </div>
                <div className="p-row">
                  <span>Interval:</span>
                  <strong>Setiap {form.interval_service || 90} Hari</strong>
                </div>
                <div className="p-row">
                  <span>Mulai Operasi:</span>
                  <strong>{form.tanggal_mulai_operasi}</strong>
                </div>
              </div>

              <div className="preview-footer">
                <small>Tersinkronisasi otomatis dengan database</small>
              </div>

              {createdAC && (
                <div style={{ marginTop: "1rem", textAlign: "center" }}>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => setShowQRModal(true)}
                    style={{ width: "100%", background: "#0284c7" }}
                  >
                    🖨️ Cetak / Unduh Label QR Code Unit
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => navigate("/data-ac")}
                    style={{ width: "100%", marginTop: "0.5rem" }}
                  >
                    Ke Daftar Data AC
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {showQRModal && createdAC && (
        <QRCodeModal ac={createdAC} onClose={() => setShowQRModal(false)} />
      )}
    </div>
  );
}