import React from "react";
import { NavLink, useNavigate } from "react-router-dom";

export default function Sidebar() {
  const navigate = useNavigate();

  const user = JSON.parse(
    sessionStorage.getItem("admin_user") ||
    localStorage.getItem("admin_user") ||
    "{}"
  );

  const handleLogout = () => {
    sessionStorage.removeItem("admin_user");
    localStorage.removeItem("admin_user");

    navigate("/", {
      replace: true,
    });
  };

  return (
    <aside className="sidebar">

      <div className="sidebar-brand">

        <div className="sidebar-logo">
          <img
            src="/assets/logo_unimus.png"
            alt="UNIMUS"
          />
        </div>

        <div>
          <h2>MONITORING AC</h2>

          <span>
            UNIMUS
          </span>
        </div>

      </div>


      <div className="sidebar-menu-title">
        MENU UTAMA
      </div>


      <nav className="sidebar-menu">

        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            `sidebar-link ${
              isActive ? "active" : ""
            }`
          }
        >
          <span>⌂</span>
          <span>Dashboard</span>
        </NavLink>


        <NavLink
          to="/data-ac"
          className={({ isActive }) =>
            `sidebar-link ${
              isActive ? "active" : ""
            }`
          }
        >
          <span>▣</span>
          <span>Data AC</span>
        </NavLink>


        <NavLink
          to="/tambah-ac"
          className={({ isActive }) =>
            `sidebar-link ${
              isActive ? "active" : ""
            }`
          }
        >
          <span>＋</span>
          <span>Tambah AC</span>
        </NavLink>


        <NavLink
          to="/service"
          className={({ isActive }) =>
            `sidebar-link ${
              isActive ? "active" : ""
            }`
          }
        >
          <span>⚒</span>
          <span>Service AC</span>
        </NavLink>


        <NavLink
          to="/profile"
          className={({ isActive }) =>
            `sidebar-link ${
              isActive ? "active" : ""
            }`
          }
        >
          <span>♙</span>
          <span>Profile</span>
        </NavLink>

      </nav>


      <div className="sidebar-bottom">

        <div className="sidebar-user">

          <div className="sidebar-avatar">
            {(user?.username || "A")
              .charAt(0)
              .toUpperCase()}
          </div>

          <div>

            <strong>
              {user?.nama ||
                user?.username ||
                "Administrator"}
            </strong>

            <small>
              Administrator
            </small>

          </div>

        </div>


        <button
          className="sidebar-logout"
          onClick={handleLogout}
        >
          ⇥ Keluar
        </button>

      </div>

    </aside>
  );
}