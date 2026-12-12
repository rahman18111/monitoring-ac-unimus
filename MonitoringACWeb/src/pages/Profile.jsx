import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "../styles/profile.css";

export default function Profile() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("profil"); // 'profil' | 'password'

  let user = null;
  try {
    user = JSON.parse(
      sessionStorage.getItem("admin_user") ||
      localStorage.getItem("admin_user") ||
      "{}"
    );
  } catch {
    user = {};
  }

  const [passwordForm, setPasswordForm] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setFeedback({ type: "", text: "" });

    if (!passwordForm.oldPassword.trim()) {
      setFeedback({ type: "error", text: "Password lama wajib diisi." });
      return;
    }
    if (!passwordForm.newPassword.trim()) {
      setFeedback({ type: "error", text: "Password baru wajib diisi." });
      return;
    }
    if (passwordForm.newPassword.length < 4) {
      setFeedback({ type: "error", text: "Password baru minimal 4 karakter." });
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setFeedback({ type: "error", text: "Konfirmasi password baru tidak cocok." });
      return;
    }

    try {
      setLoading(true);
      const response = await API.post("change_password.php", {
        user_id: user?.id,
        old_password: passwordForm.oldPassword,
        new_password: passwordForm.newPassword,
      });

      if (response.data?.success) {
        setFeedback({
          type: "success",
          text: response.data?.message || "Password berhasil diperbarui.",
        });
        setPasswordForm({
          oldPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
      } else {
        setFeedback({
          type: "error",
          text: response.data?.message || "Gagal mengubah password.",
        });
      }
    } catch (error) {
      setFeedback({
        type: "error",
        text: error?.response?.data?.message || "Gagal menghubungi server database.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    if (window.confirm("Apakah Anda yakin ingin keluar dari sistem Monitoring AC?")) {
      sessionStorage.removeItem("admin_user");
      localStorage.removeItem("admin_user");
      navigate("/", { replace: true });
    }
  };

  const roleLabel =
    user?.role === "administrator"
      ? "Administrator Sistem"
      : user?.role === "petugas"
      ? "Teknisi Pemeliharaan AC"
      : "Mahasiswa";

  return (
    <div className="profile-page">
      {/* FEEDBACK ALERT */}
      {feedback.text && (
        <div className={`feedback-alert ${feedback.type}`}>
          <p>{feedback.text}</p>
          <button onClick={() => setFeedback({ type: "", text: "" })}>Tutup</button>
        </div>
      )}

      {/* TOOLBAR ATAS SEJAJAR: TABS PROFIL & TOMBOL KELUAR */}
      <div className="page-action-bar">
        <div className="profile-subnav-tabs">
          <button
            className={`tab-subnav-item ${activeTab === "profil" ? "active" : ""}`}
            onClick={() => setActiveTab("profil")}
          >
            Informasi Profil Akun
          </button>
          <button
            className={`tab-subnav-item ${activeTab === "password" ? "active" : ""}`}
            onClick={() => setActiveTab("password")}
          >
            Ubah Kata Sandi
          </button>
        </div>

        <div className="header-actions">
          <button className="btn-danger" onClick={handleLogout}>
            Keluar dari Sistem
          </button>
        </div>
      </div>

      {/* ==================================================
          TAMPILAN 1: INFORMASI PROFIL (SATU BANJAR KE BAWAH)
      ================================================== */}
      {activeTab === "profil" && (
        <div className="profile-single-column">
          <div className="profile-card">
            {/* AVATAR & IDENTITAS */}
            <div className="profile-card-header">
              <div className="profile-avatar-large">
                {(user?.nama || user?.username || "A").charAt(0).toUpperCase()}
              </div>
              <div className="profile-title-box">
                <h2>{user?.nama || user?.username || "Pengguna"}</h2>
                <span className="role-tag">{roleLabel}</span>
              </div>
            </div>

            {/* DAFTAR RINCIAN PROFIL BERURUTAN SATU BANJAR KE BAWAH */}
            <div className="profile-details-list">
              <div className="p-detail-item">
                <label>Username Login</label>
                <strong>{user?.username || "-"}</strong>
              </div>

              {user?.nim && (
                <div className="p-detail-item">
                  <label>Nomor Induk Mahasiswa (NIM)</label>
                  <strong>{user?.nim}</strong>
                </div>
              )}

              <div className="p-detail-item">
                <label>Nama Lengkap</label>
                <span>{user?.nama || "-"}</span>
              </div>

              <div className="p-detail-item">
                <label>Hak Akses / Peran</label>
                <span className="badge-green">{user?.role || "administrator"}</span>
              </div>

              <div className="p-detail-item">
                <label>Status Akun</label>
                <span className="badge-green">{user?.status || "Aktif"}</span>
              </div>

              <div className="p-detail-item">
                <label>Institusi Pendidikan</label>
                <span>Universitas Muhammadiyah Semarang (UNIMUS)</span>
              </div>
            </div>

            {/* ACTION FOOTER */}
            <div className="profile-card-actions">
              <button
                className="btn-primary"
                onClick={() => setActiveTab("password")}
              >
                Ganti Kata Sandi Akun
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================
          TAMPILAN 2: UBAH KATA SANDI (TAMPILAN BARU TERPISAH)
      ================================================== */}
      {activeTab === "password" && (
        <div className="profile-single-column">
          <div className="profile-card">
            <div className="card-head-title">
              <h3>Ubah Kata Sandi Akun</h3>
            </div>
            <p className="card-sub-desc">
              Perbarui kata sandi secara berkala untuk memastikan keamanan akses portal sistem monitoring AC UNIMUS.
            </p>

            <form onSubmit={handlePasswordChange} className="password-form">
              <div className="form-field">
                <label>Password Saat Ini (Lama) *</label>
                <input
                  type="password"
                  value={passwordForm.oldPassword}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, oldPassword: e.target.value })
                  }
                  placeholder="Masukkan password saat ini..."
                  required
                />
              </div>

              <div className="form-field">
                <label>Password Baru *</label>
                <input
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, newPassword: e.target.value })
                  }
                  placeholder="Minimal 4 karakter..."
                  required
                />
              </div>

              <div className="form-field">
                <label>Konfirmasi Password Baru *</label>
                <input
                  type="password"
                  value={passwordForm.confirmPassword}
                  onChange={(e) =>
                    setPasswordForm({
                      ...passwordForm,
                      confirmPassword: e.target.value,
                    })
                  }
                  placeholder="Ulangi password baru..."
                  required
                />
              </div>

              <div className="form-actions" style={{ marginTop: "24px", display: "flex", gap: "12px" }}>
                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? "Menyimpan..." : "Simpan Password Baru"}
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setActiveTab("profil")}
                  disabled={loading}
                >
                  Kembali ke Profil
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}