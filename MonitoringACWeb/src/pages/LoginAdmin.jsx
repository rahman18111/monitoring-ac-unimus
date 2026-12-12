import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import rektoratImg from "../assets/rektorat.jpg";
import "../styles/login.css";

function EyeIcon({ closed = false }) {
  if (closed) {
    return (
      <svg
        width="19"
        height="19"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 3l18 18" />
        <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
        <path d="M9.9 4.3A10.9 10.9 0 0 1 12 4c5 0 8.5 4 9.5 6-.4.8-1.3 2.1-2.8 3.3" />
        <path d="M6.2 6.2C4.4 7.5 3.2 9 2.5 10c1 2 4.5 6 9.5 6 1 0 1.9-.2 2.7-.5" />
      </svg>
    );
  }

  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z" />
      <circle cx="12" cy="12" r="2.5" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

// ==================================================
// HALAMAN LOGIN ADMINISTRATOR
// ==================================================

export default function LoginAdmin() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Bersihkan sesi lama setiap kali masuk ke halaman login
  useEffect(() => {
    localStorage.removeItem("admin_user");
    sessionStorage.removeItem("admin_user");
  }, []);

  // ================================================
  // PROSES LOGIN
  // ================================================

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // ================================================
    // VALIDASI FIELD
    // ================================================

    if (!username.trim()) {
      setError("Username harus diisi.");
      return;
    }

    if (!password.trim()) {
      setError("Password harus diisi.");
      return;
    }

    try {
      setLoading(true);

      const response = await API.post("login_admin.php", {
        username: username.trim(),
        password: password,
      });

      if (response.data?.success) {
        const userData = JSON.stringify(response.data.user);
        sessionStorage.setItem("admin_user", userData);
        localStorage.setItem("admin_user", userData);
        navigate("/dashboard", { replace: true });
        return;
      }

      setError(response.data?.message || "Username atau password salah.");
    } catch (err) {
      console.error("LOGIN ERROR:", err);
      setError(
        err?.response?.data?.message || "Tidak dapat terhubung ke server database."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      {/* BACKGROUND GEDUNG UNIMUS REKTORAT */}
      <div
        className="login-bg"
        style={{ backgroundImage: `url(${rektoratImg})` }}
      />
      <div className="login-bg-overlay" />

      <div className="login-container">
        <div className="login-card">
          {/* LOGO UNIMUS */}
          <div className="login-logo-box">
            <img
              src="/assets/logo_unimus.png"
              alt="Logo UNIMUS"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src =
                  "https://unimus.ac.id/wp-content/uploads/2021/08/logo-unimus-kotak.png";
              }}
            />
          </div>

          <div className="login-brand">MONITORING AC</div>
          <div className="login-institution">
            UNIVERSITAS MUHAMMADIYAH SEMARANG
          </div>

          <div className="login-heading">
            <h1>Login Administrator</h1>
            <p>Masuk untuk mengelola dan memonitor seluruh unit AC.</p>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            {error && (
              <div className="login-error">
                <div className="login-error-icon">!</div>
                <span>{error}</span>
              </div>
            )}

            <div className="login-field">
              <label>Username</label>
              <div className="login-input">
                <span>
                  <UserIcon />
                </span>
                <input
                  type="text"
                  placeholder="Masukkan username..."
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  disabled={loading}
                  required
                />
              </div>
            </div>

            <div className="login-field">
              <label>Password</label>
              <div className="login-input">
                <span>
                  <LockIcon />
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Masukkan password..."
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  disabled={loading}
                  required
                />
                <button
                  type="button"
                  className="login-eye"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                  tabIndex={-1}
                >
                  <EyeIcon closed={showPassword} />
                </button>
              </div>
            </div>

            <button type="submit" className="login-submit" disabled={loading}>
              {loading ? "MEMPROSES..." : "MASUK KE DASHBOARD"}
            </button>

            <div className="login-footer">
              <span>Monitoring AC</span>
              <span>•</span>
              <span>Universitas Muhammadiyah Semarang</span>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}