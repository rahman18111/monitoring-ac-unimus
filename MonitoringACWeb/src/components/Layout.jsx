import React, { useState, useEffect, useMemo, useRef } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import API from "../services/api";
import "../styles/layout.css";

// 9 MENU UTAMA WEBSITE ADMIN
const ADMIN_MENUS = [
  { path: "/dashboard", label: "Dashboard" },
  { path: "/data-ac", label: "Data AC" },
  { path: "/laporan-kerusakan", label: "Laporan Kerusakan" },
  { path: "/manajemen-teknisi", label: "Manajemen Teknisi" },
  { path: "/penugasan", label: "Penugasan" },
  { path: "/validasi-perbaikan", label: "Validasi Perbaikan" },
  { path: "/riwayat-perbaikan", label: "Riwayat Perbaikan" },
  { path: "/laporan-bulanan", label: "Laporan Bulanan" },
  { path: "/pengaturan", label: "Pengaturan" },
];

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState("");
  const [topbarSlot, setTopbarSlot] = useState(null);
  const [toastNotif, setToastNotif] = useState(null);
  const swipeStartRef = useRef({ x: null, y: null, mode: null });
  const notifInitRef = useRef(false);
  const lastNotifIdRef = useRef(0);
  const toastTimerRef = useRef(null);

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

  const role = String(user?.role || "").trim().toLowerCase();

  // Pastikan website hanya untuk role Administrator
  useEffect(() => {
    if (!user || role !== "administrator") {
      sessionStorage.removeItem("admin_user");
      localStorage.removeItem("admin_user");
      navigate("/", { replace: true });
    }
  }, [user, role, navigate]);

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

  // Polling notifikasi Admin untuk heads-up pop-up toast ala WhatsApp
  useEffect(() => {
    if (!user?.id || role !== "administrator") return;

    const pollAdminNotifications = async () => {
      try {
        const res = await API.get(`get_notifikasi.php?user_id=${user.id}`);
        if (!res.data?.success) return;
        const list = Array.isArray(res.data.data?.notifications)
          ? res.data.data.notifications
          : [];
        const latestId = list.reduce(
          (max, item) => Math.max(max, Number(item.id) || 0),
          0
        );
        if (!notifInitRef.current) {
          notifInitRef.current = true;
          lastNotifIdRef.current = latestId;
          return;
        }
        if (latestId > lastNotifIdRef.current) {
          lastNotifIdRef.current = latestId;
          const newestUnread =
            list.find(
              (n) => Number(n.is_read) === 0 && Number(n.id) === latestId
            ) || list.find((n) => Number(n.is_read) === 0);
          if (newestUnread) {
            setToastNotif(newestUnread);
            if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
            toastTimerRef.current = setTimeout(() => {
              setToastNotif(null);
            }, 6000);
          }
        }
      } catch {
        // silent background poll
      }
    };

    pollAdminNotifications();
    const notifTimer = setInterval(pollAdminNotifications, 6000);
    return () => {
      clearInterval(notifTimer);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, [user?.id, role]);

  const handleClickToast = async (notif) => {
    setToastNotif(null);
    if (notif?.id) {
      try {
        await API.post("mark_notifikasi_read.php", { notifikasi_id: notif.id });
      } catch {
        // ignore
      }
    }
    const tipe = String(notif?.tipe || "").toLowerCase();
    const judul = String(notif?.judul || "").toLowerCase();
    if (tipe === "hasil_perbaikan" || judul.includes("hasil perbaikan")) {
      navigate("/validasi-perbaikan");
    } else if (tipe === "temuan_biaya" || judul.includes("temuan") || judul.includes("pesan")) {
      navigate("/penugasan");
    } else {
      navigate("/laporan-kerusakan");
    }
  };

  const handleLogout = () => {
    if (window.confirm("Apakah Anda yakin ingin keluar dari sistem?")) {
      sessionStorage.removeItem("admin_user");
      localStorage.removeItem("admin_user");
      setMenuOpen(false);
      navigate("/", { replace: true });
    }
  };

  // Tutup slide menu otomatis saat menekan tombol Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Gestur slide/swipe untuk membuka dari tepi kiri atau menutup ke kiri
  const handlePointerStart = (e, mode) => {
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    swipeStartRef.current = { x: clientX, y: clientY, mode };
  };

  const handlePointerEnd = (e) => {
    const { x, y, mode } = swipeStartRef.current;
    if (x === null || y === null) return;
    const clientX = e.changedTouches ? e.changedTouches[0].clientX : e.clientX;
    const clientY = e.changedTouches ? e.changedTouches[0].clientY : e.clientY;
    const deltaX = clientX - x;
    const deltaY = Math.abs(clientY - y);
    swipeStartRef.current = { x: null, y: null, mode: null };

    if (deltaY > 60) return;
    if (mode === "open" && deltaX >= 32) {
      setMenuOpen(true);
    } else if (mode === "close" && deltaX <= -36) {
      setMenuOpen(false);
    }
  };

  const pageTitle = useMemo(() => {
    const matched = ADMIN_MENUS.find((item) => item.path === location.pathname);
    if (matched) return matched.label;
    if (location.pathname === "/tambah-ac" || location.pathname === "/add") return "Tambah Unit AC";
    if (location.pathname === "/laporan-masalah") return "Laporan Kerusakan";
    if (location.pathname === "/manajemen-user") return "Manajemen Teknisi";
    if (location.pathname === "/laporan") return "Laporan Bulanan";
    if (location.pathname === "/profile") return "Pengaturan";
    if (location.pathname === "/service") return "Service AC";
    return "Monitoring AC";
  }, [location.pathname]);

  return (
    <div
      className="app-shell"
      onPointerUp={handlePointerEnd}
      onTouchStart={(e) => {
        if (!menuOpen && e.touches[0]?.clientX <= 36) {
          handlePointerStart(e, "open");
        } else if (menuOpen) {
          handlePointerStart(e, "close");
        }
      }}
      onTouchEnd={handlePointerEnd}
    >
      {/* AREA SLIDE TEPI KIRI UNTUK MEMBUKA MENU */}
      {!menuOpen && (
        <div
          className="edge-slide-trigger"
          onPointerDown={(e) => handlePointerStart(e, "open")}
          onClick={() => setMenuOpen(true)}
          title="Geser ke kanan atau klik untuk membuka menu"
          aria-label="Geser untuk membuka menu"
        >
          <span className="edge-slide-pill" />
        </div>
      )}

      {menuOpen && (
        <button
          className="sidebar-overlay"
          onClick={() => setMenuOpen(false)}
          onPointerDown={(e) => handlePointerStart(e, "close")}
          aria-label="Tutup menu"
        />
      )}

      {/* SLIDE SIDEBAR ADMIN */}
      <aside
        className={`app-sidebar ${menuOpen ? "is-open" : ""}`}
        onPointerDown={(e) => handlePointerStart(e, "close")}
      >
        <div className="sidebar-header">
          <div className="brand-logo-box">
            <img src="/assets/logo_unimus.png" alt="UNIMUS" />
          </div>

          <div className="brand-text">
            <strong>MONITORING AC</strong>
            <span>PORTAL ADMIN • UNIMUS</span>
          </div>

          <button
            className="sidebar-close"
            onClick={() => setMenuOpen(false)}
            aria-label="Tutup menu"
            title="Tutup menu"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="sidebar-scrollable">
          <div className="sidebar-section-title">MENU ADMIN</div>
          <nav className="sidebar-nav">
            {ADMIN_MENUS.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? "active" : ""}`
                }
              >
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="sidebar-bottom">
          <button
            className="sidebar-logout-btn"
            onClick={handleLogout}
            title="Keluar dari sistem"
          >
            Keluar dari Sistem
          </button>
          <p className="sidebar-version">Monitoring AC • Admin UNIMUS</p>
        </div>
      </aside>

      {/* MAIN WRAPPER (FULL WIDTH LEGA) */}
      <div className="app-main">
        <header className="app-topbar">
          <div className="topbar-left">
            <button
              className="menu-toggle-btn"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Buka atau tutup menu"
              title="Buka Menu"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
              <span>Menu</span>
            </button>

            <div>
              <h1>{pageTitle}</h1>
              <p>Sistem Monitoring & Pelaporan AC • UNIMUS</p>
            </div>
          </div>

          <div className="topbar-right">
            <div ref={setTopbarSlot} className="topbar-slot" />

            <div className="time-badge">{currentTime}</div>

            <button
              className="topbar-profile"
              onClick={() => navigate("/pengaturan")}
              title="Pengaturan Admin"
            >
              <div className="topbar-avatar">
                {(user?.nama || user?.username || "A").charAt(0).toUpperCase()}
              </div>

              <div className="topbar-user-info">
                <strong>{user?.nama || user?.username || "Administrator"}</strong>
                <span>Administrator</span>
              </div>
            </button>
          </div>
        </header>

        <main className="app-content">
          <Outlet context={{ topbarSlot }} />
        </main>
      </div>

      {/* FLOATING HEADS-UP TOAST NOTIFICATION (GAYA WHATSAPP) */}
      {toastNotif && (
        <div
          className="wa-toast-container"
          role="button"
          tabIndex={0}
          onClick={() => handleClickToast(toastNotif)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleClickToast(toastNotif);
          }}
        >
          <div className="wa-toast-avatar">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
          </div>
          <div className="wa-toast-body">
            <div className="wa-toast-header">
              <strong>{toastNotif.judul || "Notifikasi Monitoring AC"}</strong>
              <span>Baru saja</span>
            </div>
            <p>{toastNotif.pesan}</p>
          </div>
          <button
            type="button"
            className="wa-toast-close"
            aria-label="Tutup notifikasi"
            onClick={(e) => {
              e.stopPropagation();
              setToastNotif(null);
            }}
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
