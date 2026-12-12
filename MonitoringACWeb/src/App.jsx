import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import LoginAdmin from "./pages/LoginAdmin";
import Dashboard from "./pages/Dashboard";
import DataAC from "./pages/DataAC";
import AddAC from "./pages/AddAC";
import ServiceAC from "./pages/ServiceAC";
import LaporanMasalah from "./pages/LaporanMasalah";
import Laporan from "./pages/Laporan";
import ManajemenUser from "./pages/ManajemenUser";
import Panduan from "./pages/Panduan";
import TentangAplikasi from "./pages/TentangAplikasi";
import HubungiAdmin from "./pages/HubungiAdmin";
import Profile from "./pages/Profile";

import Layout from "./components/Layout";

function ProtectedRoute({ children }) {
  const admin =
    sessionStorage.getItem("admin_user") ||
    localStorage.getItem("admin_user");

  if (!admin) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* ==================================================
            HALAMAN LOGIN (SELALU DITAMPILKAN PERTAMA KALI)
        ================================================== */}
        <Route path="/" element={<LoginAdmin />} />

        {/* ==================================================
            APLIKASI UTAMA (DIPROTEKSI SETELAH BERHASIL LOGIN)
        ================================================== */}
        <Route
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/data-ac" element={<DataAC />} />
          <Route path="/tambah-ac" element={<AddAC />} />
          <Route path="/add" element={<AddAC />} />
          <Route path="/service" element={<ServiceAC />} />
          <Route path="/laporan-masalah" element={<LaporanMasalah />} />
          <Route path="/laporan" element={<Laporan />} />
          <Route path="/manajemen-user" element={<ManajemenUser />} />
          <Route path="/panduan" element={<Panduan />} />
          <Route path="/tentang" element={<TentangAplikasi />} />
          <Route path="/hubungi-admin" element={<HubungiAdmin />} />
          <Route path="/profile" element={<Profile />} />
        </Route>

        {/* ==================================================
            FALLBACK ROUTE (KEMBALI KE LOGIN)
        ================================================== */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}