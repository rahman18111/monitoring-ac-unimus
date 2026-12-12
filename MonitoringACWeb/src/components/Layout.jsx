import React, { useState, useEffect, useMemo } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import "../styles/layout.css";

const MENU_SECONDARY = [
  { path: "/panduan", label: "Panduan" },
  { path: "/tentang", label: "Tentang Aplikasi" },
  { path: "/hubungi-admin", label: "Hubungi Admin" },
  { path: "/profile", label: "Profil & Akun" },
];

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState("");

  let user = null;
  try {
    user = JSON.parse(
      sessionStorage.getItem("admin_user") ||
      localStorage.getItem("admin_user") ||
      "null"
    );
  } catch {
    user = null;
  }

  const role = strToLower(user?.role || "administrator");

  function strToLower(val) {
    return String(val || "").trim().toLowerCase();
  }

  // Role-based Main Menus
  const menuMain = useMemo(() => {
    if (role === "petugas") {
      // Role Teknisi
      return [
        { path: "/dashboard", label: "Dashboard" },
        { path: "/data-ac", label: "Data AC" },
        { path: "/service", label: "Service AC" },
        { path: "/laporan-masalah", label: "Laporan Masalah" },
        { path: "/laporan", label: "Laporan & Cetak" },
      ];
    }
    // Default Role: Administrator
    return [
      { path: "/dashboard", label: "Dashboard" },
      { path: "/data-ac", label: "Data AC" },
      { path: "/tambah-ac", label: "Tambah AC" },
      { path: "/service", label: "Service AC" },
      { path: "/laporan-masalah", label: "Laporan Masalah" },
      { path: "/laporan", label: "Laporan & Cetak" },
      { path: "/manajemen-user", label: "Manajemen User" },
    ];
  }, [role]);

  useEffect(() => {
    const updateTimer = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    };
    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    if (window.confirm("Apakah Anda yakin ingin keluar dari sistem?")) {
      sessionStorage.removeItem("admin_user");
      localStorage.removeItem("admin_user");
      setMobileOpen(false);
      navigate("/", { replace: true });
    }
  };

  const allMenus = [...menuMain, ...MENU_SECONDARY];
  const currentMenu = allMenus.find((item) => item.path === location.pathname);
  const pageTitle = currentMenu?.label || "Monitoring AC";
  const displayRole = role === "petugas" ? "Teknisi AC" : "Administrator";

  return (
    <div className="app-shell">
      {/* MOBILE OVERLAY */}
      {mobileOpen && (
        <button
          className="sidebar-overlay"
          onClick={() => setMobileOpen(false)}
          aria-label="Tutup menu"
        />
      )}

      {/* SIDEBAR */}
      <aside className={`app-sidebar ${mobileOpen ? "is-open" : ""}`}>
        <div className="sidebar-header">
          <div className="brand-logo-box">
            <img src="/assets/logo_unimus.png" alt="UNIMUS" />
          </div>

          <div className="brand-text">
            <strong>MONITORING AC</strong>
            <span>UNIVERSITAS MUHAMMADIYAH SEMARANG</span>
          </div>

          <button
            className="sidebar-close"
            onClick={() => setMobileOpen(false)}
            aria-label="Tutup"
          >
            Tutup
          </button>
        </div>

        <div className="sidebar-scrollable">
          <div className="sidebar-section-title">
            MENU {role === "petugas" ? "TEKNISI" : "ADMINISTRATOR"}
          </div>
          <nav className="sidebar-nav">
            {menuMain.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? "active" : ""}`
                }
              >
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="sidebar-section-title" style={{ marginTop: "20px" }}>
            INFORMASI & BANTUAN
          </div>
          <nav className="sidebar-nav">
            {MENU_SECONDARY.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? "active" : ""}`
                }
              >
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {/* SIDEBAR BOTTOM */}
        <div className="sidebar-bottom">
          <button
            className="sidebar-logout-btn"
            onClick={handleLogout}
            title="Keluar dari sistem"
          >
            Keluar dari Sistem
          </button>
          <p className="sidebar-version">Monitoring AC v1.0 • UNIMUS</p>
        </div>
      </aside>

      {/* MAIN WRAPPER */}
      <div className="app-main">
        {/* TOPBAR */}
        <header className="app-topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu"
              onClick={() => setMobileOpen(true)}
              aria-label="Buka menu"
            >
              Menu
            </button>

            <div>
              <h1>{pageTitle}</h1>
              <p>Sistem Monitoring AC • Universitas Muhammadiyah Semarang</p>
            </div>
          </div>

          <div className="topbar-right">
            <div className="time-badge">{currentTime}</div>

            {/* PROFILE BADGE */}
            <button
              className="topbar-profile"
              onClick={() => navigate("/profile")}
              title="Buka Profil"
            >
              <div className="topbar-avatar">
                {(user?.nama || user?.username || "A").charAt(0).toUpperCase()}
              </div>

              <div className="topbar-user-info">
                <strong>{user?.nama || user?.username || displayRole}</strong>
                <span>{displayRole}</span>
              </div>
            </button>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="app-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}