import React, { useEffect, useState, useRef } from "react";
import API from "../services/api";

export default function AdminTopbar({ user }) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  const loadNotifications = async () => {
    if (!user?.id) return;
    try {
      const res = await API.get(`get_notifikasi.php?user_id=${user.id}`);
      if (res.data?.success) {
        setNotifications(res.data.data?.notifications || []);
        setUnreadCount(res.data.data?.unread_count || 0);
      }
    } catch (err) {
      // Silently ignore if network fails
    }
  };

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 30000); // Polling tiap 30 detik
    return () => clearInterval(interval);
  }, [user]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleMarkAllRead = async () => {
    if (!user?.id) return;
    try {
      await API.post("mark_notifikasi_read.php", { user_id: user.id });
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: 1 })));
    } catch (err) {
      console.error("MARK READ ERROR:", err);
    }
  };

  return (
    <header className="admin-topbar">
      <div>
        <h2>Panel Administrator</h2>
        <p>Monitoring dan pengelolaan sistem AC • UNIMUS</p>
      </div>

      <div className="admin-topbar-right" style={{ display: "flex", alignItems: "center", gap: "1.5rem" }}>
        {/* NOTIFICATION BELL */}
        <div className="topbar-notif-box" ref={dropdownRef} style={{ position: "relative" }}>
          <button
            type="button"
            className="notif-bell-btn"
            onClick={() => setShowDropdown(!showDropdown)}
            title="Notifikasi Sistem"
            style={{
              position: "relative",
              background: "#f1f5f9",
              border: "1px solid #e2e8f0",
              borderRadius: "50%",
              width: "40px",
              height: "40px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              fontSize: "1.2rem",
            }}
          >
            🔔
            {unreadCount > 0 && (
              <span
                style={{
                  position: "absolute",
                  top: "-4px",
                  right: "-4px",
                  background: "#ef4444",
                  color: "#ffffff",
                  fontSize: "0.68rem",
                  fontWeight: "bold",
                  padding: "2px 6px",
                  borderRadius: "10px",
                  border: "2px solid #ffffff",
                }}
              >
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          {/* NOTIFICATION DROPDOWN */}
          {showDropdown && (
            <div
              className="notif-dropdown"
              style={{
                position: "absolute",
                top: "50px",
                right: "0",
                width: "360px",
                background: "#ffffff",
                borderRadius: "12px",
                boxShadow: "0 10px 25px -5px rgba(0,0,0,0.15), 0 8px 10px -6px rgba(0,0,0,0.1)",
                border: "1px solid #e2e8f0",
                zIndex: 1000,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  padding: "0.75rem 1rem",
                  background: "#f8fafc",
                  borderBottom: "1px solid #e2e8f0",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <strong style={{ fontSize: "0.88rem", color: "#0f172a" }}>
                  Notifikasi ({unreadCount} baru)
                </strong>
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    style={{
                      background: "transparent",
                      border: "none",
                      color: "#0284c7",
                      fontSize: "0.72rem",
                      fontWeight: "600",
                      cursor: "pointer",
                    }}
                  >
                    Tandai Semua Dibaca
                  </button>
                )}
              </div>

              <div style={{ maxHeight: "320px", overflowY: "auto" }}>
                {notifications.length === 0 ? (
                  <div style={{ padding: "2rem 1rem", textAlign: "center", color: "#94a3b8", fontSize: "0.82rem" }}>
                    Tidak ada notifikasi saat ini
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <div
                      key={notif.id}
                      style={{
                        padding: "0.75rem 1rem",
                        borderBottom: "1px solid #f1f5f9",
                        background: notif.is_read ? "#ffffff" : "#f0f9ff",
                        display: "flex",
                        gap: "0.65rem",
                        alignItems: "flex-start",
                      }}
                    >
                      <span style={{ fontSize: "1.1rem" }}>
                        {notif.tipe === "penugasan" ? "👷‍♂️" : notif.tipe === "laporan_masuk" ? "⚠️" : notif.tipe === "hasil_perbaikan" ? "📋" : notif.tipe === "revisi" ? "↺" : notif.tipe === "selesai" ? "✅" : "🔔"}
                      </span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: "0.8rem", fontWeight: "700", color: "#0f172a" }}>
                          {notif.judul}
                        </div>
                        <p style={{ margin: "0.2rem 0 0 0", fontSize: "0.75rem", color: "#475569", lineHeight: "1.35" }}>
                          {notif.pesan}
                        </p>
                        <small style={{ color: "#94a3b8", fontSize: "0.68rem" }}>
                          {new Date(notif.created_at).toLocaleString("id-ID")}
                        </small>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* USER PROFILE */}
        <div className="admin-user">
          <div className="admin-user-avatar">
            {(user?.nama || "A").charAt(0).toUpperCase()}
          </div>
          <div>
            <strong>{user?.nama || "Administrator"}</strong>
            <span>Administrator</span>
          </div>
        </div>
      </div>
    </header>
  );
}
