import React from "react";
import { NavLink } from "react-router-dom";

export default function AdminSidebar({
  onLogout,
}) {
  const menu = [
    {
      path: "/dashboard",
      label: "Dashboard",
      icon: "⌂",
    },
    {
      path: "/data-ac",
      label: "Data AC",
      icon: "▦",
    },
    {
      path: "/service",
      label: "Service AC",
      icon: "🔧",
    },
  ];

  return (
    <aside className="admin-sidebar">

      <div className="admin-sidebar-brand">

        <img
          src="/assets/logo_unimus.png"
          alt="UNIMUS"
        />

        <div>
          <strong>
            MONITORING AC
          </strong>

          <span>
            Administrator
          </span>
        </div>

      </div>

      <nav className="admin-sidebar-menu">

        {menu.map((item) => (

          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `admin-nav-item ${
                isActive
                  ? "active"
                  : ""
              }`
            }
          >

            <span className="admin-nav-icon">
              {item.icon}
            </span>

            <span>
              {item.label}
            </span>

          </NavLink>

        ))}

      </nav>

      <button
        className="admin-logout-button"
        onClick={onLogout}
      >
        ↪ Keluar
      </button>

    </aside>
  );
}