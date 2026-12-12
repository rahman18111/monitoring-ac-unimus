import React from "react";
import { Outlet, useNavigate } from "react-router-dom";

import AdminSidebar
  from "../components/AdminSidebar";

import AdminTopbar
  from "../components/AdminTopbar";

import "../styles/layout.css";

export default function AdminLayout() {

  const navigate = useNavigate();

  const rawUser =
    localStorage.getItem(
      "admin_user"
    );

  let user = null;

  try {
    user = rawUser
      ? JSON.parse(rawUser)
      : null;
  } catch {
    user = null;
  }

  const handleLogout = () => {

    localStorage.removeItem(
      "admin_user"
    );

    navigate(
      "/",
      {
        replace: true,
      }
    );
  };

  return (
    <div className="admin-layout">

      <AdminSidebar
        onLogout={handleLogout}
      />

      <div className="admin-main">

        <AdminTopbar
          user={user}
        />

        <main className="admin-content">

          <Outlet />

        </main>

      </div>

    </div>
  );
}