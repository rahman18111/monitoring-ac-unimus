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
import RiwayatPerbaikan from "./pages/RiwayatPerbaikan";
import Panduan from "./pages/Panduan";
import TentangAplikasi from "./pages/TentangAplikasi";
import HubungiAdmin from "./pages/HubungiAdmin";
import Profile from "./pages/Profile";

import Layout from "./components/Layout";

function ProtectedRoute({ children }) {
  try {
    const raw =
      sessionStorage.getItem("admin_user") ||
      localStorage.getItem("admin_user");
    if (!raw) return <Navigate to="/" replace />;
    const parsed = JSON.parse(raw);
    if (String(parsed?.role || "").trim().toLowerCase() !== "administrator") {
      sessionStorage.removeItem("admin_user");
      localStorage.removeItem("admin_user");
      return <Navigate to="/" replace />;
    }
    return children;
  } catch {
    return <Navigate to="/" replace />;
  }
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LoginAdmin />} />

        <Route
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          {/* 9 MENU UTAMA WEBSITE ADMIN */}
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/data-ac" element={<DataAC />} />
          <Route path="/laporan-kerusakan" element={<LaporanMasalah defaultFilter="Menunggu Validasi" />} />
          <Route path="/manajemen-teknisi" element={<ManajemenUser defaultRole="petugas" />} />
          <Route path="/penugasan" element={<LaporanMasalah defaultFilter="Ditugaskan" />} />
          <Route path="/validasi-perbaikan" element={<LaporanMasalah defaultFilter="Menunggu Validasi Hasil Perbaikan" />} />
          <Route path="/riwayat-perbaikan" element={<RiwayatPerbaikan />} />
          <Route path="/laporan-bulanan" element={<Laporan defaultTab="bulanan" />} />
          <Route path="/pengaturan" element={<Profile />} />

          {/* RUTE PENDUKUNG & KOMPATIBILITAS */}
          <Route path="/tambah-ac" element={<AddAC />} />
          <Route path="/add" element={<AddAC />} />
          <Route path="/service" element={<ServiceAC />} />
          <Route path="/laporan-masalah" element={<LaporanMasalah defaultFilter="Semua" />} />
          <Route path="/laporan" element={<Laporan defaultTab="inventaris" />} />
          <Route path="/manajemen-user" element={<ManajemenUser defaultRole="semua" />} />
          <Route path="/panduan" element={<Panduan />} />
          <Route path="/tentang" element={<TentangAplikasi />} />
          <Route path="/hubungi-admin" element={<HubungiAdmin />} />
          <Route path="/profile" element={<Profile />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
