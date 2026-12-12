import React, {
  useState,
  useEffect,
  useCallback,
} from "react";

import {
  View,
  Text,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
  Platform,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import NotificationModal from "../components/NotificationModal";
import { useAppTheme } from "../context/ThemeContext";

// ==========================================
// BOTTOM MENU
// ==========================================

import BottomMenu from "../components/BottomMenu";

// ==========================================
// SCREEN
// ==========================================

import DashboardScreen from "./DashboardScreen";
import ProfileScreen from "./ProfileScreen";
import DataACScreen from "./DataACScreen";
import AddACScreen from "./AddACScreen";
import ServiceScreen from "./ServiceScreen";
import LaporkanMasalahScreen from "./LaporkanMasalahScreen";

// ==========================================
// API
// ==========================================

import API from "../services/api";

// ==========================================
// STYLE
// ==========================================

import styles from "../styles/dashboardStyle";

// ==================================================
// MAIN SCREEN
// ==================================================

export default function MainScreen({
  navigation,
  route,
}) {
  const { isDark } = useAppTheme();

  // ==================================================
  // MENU AKTIF
  // ==================================================

  const [active, setActive] = useState("Home");

  // ==================================================
  // DATA USER DARI LOGIN
  // ==================================================

  const user = route?.params?.user || {
    id: 1,
    nama: "Administrator",
    username: "Admin1",
    nim: "A11.2023.12345",
    role: "administrator",
    status: "Aktif",
  };

  // ==================================================
  // DATA AC
  // ==================================================

  /*
    Semua data AC berasal dari database.

    Alur:

    MySQL
      ↓
    get_ac.php
      ↓
    API
      ↓
    MainScreen
      ↓
    acData
      ↓
    Dashboard
    Data AC
    Service
  */

  const [acData, setAcData] = useState([]);

  // ==================================================
  // LOADING
  // ==================================================

  const [loading, setLoading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifModal, setShowNotifModal] = useState(false);

  const loadNotifications = useCallback(async () => {
    if (!user?.id) return;
    try {
      const res = await API.get(`get_notifikasi.php?user_id=${user.id}`);
      if (res.data?.success) {
        setUnreadCount(res.data.data?.unread_count || 0);
      }
    } catch (e) {
      // ignore
    }
  }, [user?.id]);

  useEffect(() => {
    loadNotifications();
    const timer = setInterval(loadNotifications, 30000);
    return () => clearInterval(timer);
  }, [loadNotifications]);

  // ==================================================
  // AMBIL DATA AC DARI DATABASE
  // ==================================================

  const loadACData = useCallback(async () => {

    try {

      // ==========================================
      // MULAI LOADING
      // ==========================================

      setLoading(true);

      console.log(
        "================================="
      );

      console.log(
        "MENGAMBIL DATA AC DARI DATABASE"
      );

      console.log(
        "================================="
      );

      // ==========================================
      // REQUEST KE BACKEND
      // ==========================================

      const response = await API.get(
        "get_ac.php"
      );

      // ==========================================
      // DEBUG RESPONSE
      // ==========================================

      console.log(
        "RESPONSE API AC:"
      );

      console.log(
        response.data
      );

      // ==========================================
      // CEK RESPONSE
      // ==========================================

      if (
        response.data &&
        response.data.success === true
      ) {

        // ========================================
        // AMBIL DATA
        // ========================================

        const databaseData =
          Array.isArray(
            response.data.data
          )
            ? response.data.data
            : [];

        console.log(
          "DATA DARI DATABASE:",
          databaseData
        );

        // ========================================
        // NORMALISASI DATA
        // ========================================

        const formattedDatabaseData =
          databaseData.map((item) => {

            return {

              // ==================================
              // ID
              // ==================================

              id:
                String(
                  item.id ?? ""
                ),

              // ==================================
              // KODE AC
              // ==================================

              kode:
                item.kode ||
                item.kode_ac ||
                "",

              kode_ac:
                item.kode_ac ||
                item.kode ||
                "",

              // ==================================
              // NAMA AC
              // ==================================

              nama:
                item.nama ||
                item.kode ||
                item.kode_ac ||
                "",

              // ==================================
              // GEDUNG
              // ==================================

              gedung:
                item.gedung ||
                "",

              // ==================================
              // LANTAI
              // ==================================

              lantai:
                String(
                  item.lantai ?? ""
                ),

              // ==================================
              // RUANGAN
              // ==================================

              ruangan:
                String(
                  item.ruangan ?? ""
                ),

              // ==================================
              // LOKASI
              // ==================================

              lokasi:
                item.lokasi ||
                `${item.gedung || ""} • Lantai ${
                  item.lantai || ""
                } • Ruang ${
                  item.ruangan || ""
                }`,

              // ==================================
              // MERK
              // ==================================

              merk:
                item.merk ||
                "",

              // ==================================
              // PK
              // ==================================

              pk:
                item.pk ||
                item.kapasitas ||
                "",

              // ==================================
              // KAPASITAS
              // ==================================

              kapasitas:
                item.kapasitas ||
                item.pk ||
                "",

              // ==================================
              // STATUS
              // ==================================

              status:
                item.status ||
                "Beroperasi",

              // ==================================
              // TANGGAL MASUK
              // ==================================

              tanggal_masuk:
                item.tanggal_masuk ||
                null,

              // ==================================
              // TANGGAL MULAI OPERASI
              // ==================================

              tanggal_mulai_operasi:
                item.tanggal_mulai_operasi ||
                null,

              // ==================================
              // SERVICE TERAKHIR
              // ==================================

              tanggal_service_terakhir:
                item.tanggal_service_terakhir ||
                null,

              // ==================================
              // SERVICE MULAI
              // ==================================

              tanggal_mulai_service:
                item.tanggal_mulai_service ||
                null,

              // ==================================
              // SERVICE SELESAI
              // ==================================

              tanggal_selesai_service:
                item.tanggal_selesai_service ||
                null,

              // ==================================
              // SERVICE BERIKUTNYA
              // ==================================

              tanggal_service_berikutnya:
                item.tanggal_service_berikutnya ||
                null,

              // ==================================
              // INTERVAL SERVICE
              // ==================================

              interval_service:
                item.interval_service !== null &&
                item.interval_service !== undefined
                  ? Number(
                      item.interval_service
                    )
                  : 90,

              // ==================================
              // SERVICE LAMA
              // ==================================

              service:
                item.service ||
                "-",

              // ==================================
              // CATATAN
              // ==================================

              catatan:
                item.catatan ||
                "-",

              // ==================================
              // UPDATE TERAKHIR
              // ==================================

              terakhir_update:
                item.terakhir_update ||
                "",

              // ==================================
              // PENANDA DATABASE
              // ==================================

              isDummy: false,
            };

          });

        // ========================================
        // SIMPAN KE STATE
        // ========================================

        setAcData(
          formattedDatabaseData
        );

        // ========================================
        // DEBUG HASIL NORMALISASI
        // ========================================

        console.log(
          "================================="
        );

        console.log(
          "DATA AC SETELAH NORMALISASI:"
        );

        console.log(
          formattedDatabaseData
        );

        console.log(
          "JUMLAH DATA AC:",
          formattedDatabaseData.length
        );

        console.log(
          "================================="
        );

      } else {

        // ========================================
        // RESPONSE TIDAK BERHASIL
        // ========================================

        console.log(
          "API TIDAK MENGEMBALIKAN DATA VALID"
        );

        setAcData([]);

        Alert.alert(
          "Data AC",
          response.data?.message ||
            "Data AC tidak ditemukan."
        );
      }

    } catch (error) {

      // ==========================================
      // DEBUG ERROR
      // ==========================================

      console.log(
        "================================="
      );

      console.log(
        "ERROR GET DATA AC"
      );

      console.log(
        "ERROR:",
        error
      );

      console.log(
        "ERROR MESSAGE:",
        error?.message
      );

      console.log(
        "ERROR RESPONSE:",
        error?.response?.data
      );

      console.log(
        "ERROR STATUS:",
        error?.response?.status
      );

      console.log(
        "================================="
      );

      // ==========================================
      // KOSONGKAN DATA
      // ==========================================

      setAcData([]);

      // ==========================================
      // PESAN ERROR
      // ==========================================

      let message =
        "Data AC dari database tidak dapat diambil.";

      // ==========================================
      // SERVER MEMBERIKAN RESPONSE ERROR
      // ==========================================

      if (error?.response) {

        message =
          `Server memberikan error (${error.response.status}).`;

        // Jika backend mengirim pesan
        if (
          error.response.data?.message
        ) {

          message =
            error.response.data.message;
        }

      }

      // ==========================================
      // REQUEST TIDAK MENDAPAT RESPONSE
      // ==========================================

      else if (error?.request) {

        message =
          "Tidak dapat terhubung ke server XAMPP. Pastikan Apache aktif dan alamat IP pada services/api.js benar.";

      }

      // ==========================================
      // ERROR LAIN
      // ==========================================

      else if (error?.message) {

        message =
          error.message;
      }

      Alert.alert(
        "Koneksi Database",
        message
      );

    } finally {

      // ==========================================
      // SELESAI LOADING
      // ==========================================

      setLoading(false);

    }

  }, []);

  // ==================================================
  // LOAD DATA SAAT MAINSCREEN DIBUKA
  // ==================================================

  useEffect(() => {

    loadACData();

  }, [loadACData]);

  // ==================================================
  // TAMBAH DATA AC
  // ==================================================

  /*
    AddACScreen
        ↓
    add_ac.php
        ↓
    MySQL
        ↓
    berhasil
        ↓
    handleAddAC()
        ↓
    get_ac.php
        ↓
    acData diperbarui
  */

  const handleAddAC = useCallback(
    async () => {

      console.log(
        "================================="
      );

      console.log(
        "AC BERHASIL DITAMBAHKAN"
      );

      console.log(
        "MENGAMBIL DATA TERBARU..."
      );

      console.log(
        "================================="
      );

      await loadACData();

    },
    [loadACData]
  );

  // ==================================================
  // UPDATE DATA AC
  // ==================================================

  /*
    ServiceScreen
        ↓
    update/service API
        ↓
    MySQL
        ↓
    berhasil
        ↓
    handleUpdateAC()
        ↓
    get_ac.php
        ↓
    acData diperbarui
  */

  const handleUpdateAC = useCallback(
    async () => {

      console.log(
        "================================="
      );

      console.log(
        "MEMPERBARUI DATA AC..."
      );

      console.log(
        "================================="
      );

      await loadACData();

    },
    [loadACData]
  );

  // ==================================================
  // GANTI MENU
  // ==================================================

  const handleMenuChange = useCallback(
    (menu) => {

      setActive(menu);

    },
    []
  );

  // ==================================================
  // RENDER SCREEN (ROBUST MULTI-KEY SUPPORT)
  // ==================================================

  const renderScreen = () => {
    const raw = String(active || "").trim();
    const key = raw.toLowerCase().replace(/[\s_-]+/g, "");

    // DATA AC
    if (key === "dataac" || key === "data" || key === "ac") {
      return (
        <DataACScreen
          user={user}
          acData={acData}
          setAcData={setAcData}
          loading={loading}
          onRefresh={loadACData}
        />
      );
    }

    // TAMBAH AC
    if (key === "tambahac" || key === "tambah" || key === "addac") {
      return (
        <AddACScreen
          user={user}
          acData={acData}
          setAcData={setAcData}
          onAddAC={handleAddAC}
        />
      );
    }

    // SERVICE
    if (key === "service" || key === "servis") {
      return (
        <ServiceScreen
          user={user}
          acData={acData}
          setAcData={setAcData}
          onUpdateAC={handleUpdateAC}
          loading={loading}
        />
      );
    }

    // PROFILE
    if (key === "profile" || key === "profil") {
      return (
        <ProfileScreen
          navigation={navigation}
          user={user}
        />
      );
    }

    // LAPORAN MASALAH / LAPORAN SAYA
    if (
      key === "laporan" ||
      key === "lapormasalah" ||
      key === "laporkanmasalah" ||
      key === "lapor"
    ) {
      return (
        <LaporkanMasalahScreen
          user={user}
          acData={acData}
          onRefreshParent={loadACData}
        />
      );
    }

    // DEFAULT / HOME / BERANDA / DASHBOARD
    return (
      <DashboardScreen
        user={user}
        acData={acData}
        loading={loading}
        setActive={handleMenuChange}
        onNavigate={handleMenuChange}
        onRefresh={loadACData}
        onOpenNotifications={() => setShowNotifModal(true)}
      />
    );
  };

  // ==================================================
  // MAIN LAYOUT
  // ==================================================

  return (

    <View
      style={[
        styles.mainContainer,
        { backgroundColor: isDark ? "#0B1526" : "#EBF5FB" },
      ]}
    >

      {/* ==========================================
          CONTENT
      ========================================== */}
      <View style={{ flex: 1 }}>
        {renderScreen()}
      </View>

      {/* =========================================
          LOADING OVERLAY
      ========================================== */}
      {loading && (
        <View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: isDark ? "rgba(11, 21, 38, 0.45)" : "rgba(255,255,255,0.35)",
            pointerEvents: "none",
          }}
        >
          <ActivityIndicator size="large" color="#0284C7" />
        </View>
      )}

      <NotificationModal
        visible={showNotifModal}
        onClose={() => setShowNotifModal(false)}
        user={user}
        onSelectNotification={(notif) => {
          setShowNotifModal(false);
          if (notif.laporan_id) {
            setActive("Laporan");
          }
        }}
      />

      {/* ==========================================
          BOTTOM MENU
      ========================================== */}

      <BottomMenu
        user={user}
        active={active}
        setActive={handleMenuChange}
      />

    </View>

  );

}