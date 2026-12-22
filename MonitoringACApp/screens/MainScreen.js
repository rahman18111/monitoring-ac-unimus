import React, {
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";

import {
  View,
  ActivityIndicator,
  Alert,
} from "react-native";
import NotificationModal from "../components/NotificationModal";
import QRScannerModal from "../components/QRScannerModal";
import ACHistoryModal from "../components/ACHistoryModal";
import DetailLaporanMobileModal from "../components/DetailLaporanMobileModal";
import WhatsAppToast from "../components/WhatsAppToast";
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
import NotificationScreen from "./NotificationScreen";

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
    username: "admin",
    nim: null,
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
  const [reports, setReports] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifModal, setShowNotifModal] = useState(false);
  const [showQuickScanner, setShowQuickScanner] = useState(false);
  const [quickHistoryAC, setQuickHistoryAC] = useState(null);
  const [quickTicketId, setQuickTicketId] = useState(null);
  const [preselectedReportAC, setPreselectedReportAC] = useState(null);
  const [toastNotif, setToastNotif] = useState(null);
  const notifInitializedRef = useRef(false);
  const lastSeenNotifIdRef = useRef(0);

  const loadReports = useCallback(async () => {
    try {
      const role = String(user?.role || "mahasiswa").toLowerCase();
      const parts = [];
      if (role === "petugas" || role === "teknisi") {
        parts.push("role=petugas");
        if (user?.id) parts.push(`teknisi_id=${encodeURIComponent(user.id)}`);
      } else if (role === "mahasiswa" || role === "pelapor") {
        parts.push("role=mahasiswa");
        if (user?.id) parts.push(`user_id=${encodeURIComponent(user.id)}`);
      } else {
        parts.push("role=administrator");
      }
      const res = await API.get(`get_laporan_masalah.php?${parts.join("&")}`);
      if (res.data?.success) {
        setReports(Array.isArray(res.data.data) ? res.data.data : []);
      }
    } catch {
      // ignore
    }
  }, [user?.id, user?.role]);

  const loadNotifications = useCallback(async () => {
    if (!user?.id) return;
    try {
      const res = await API.get(`get_notifikasi.php?user_id=${user.id}`);
      if (res.data?.success) {
        const list = Array.isArray(res.data.data?.notifications)
          ? res.data.data.notifications
          : [];
        setUnreadCount(res.data.data?.unread_count || 0);

        const latestId = list.reduce(
          (max, item) => Math.max(max, Number(item.id) || 0),
          0
        );
        if (!notifInitializedRef.current) {
          notifInitializedRef.current = true;
          lastSeenNotifIdRef.current = latestId;
        } else if (latestId > lastSeenNotifIdRef.current) {
          lastSeenNotifIdRef.current = latestId;
          const newestUnread =
            list.find(
              (n) => Number(n.is_read) === 0 && Number(n.id) === latestId
            ) || list.find((n) => Number(n.is_read) === 0);
          if (newestUnread) {
            setToastNotif(newestUnread);
            loadReports();
          }
        }
      }
    } catch {
      // ignore
    }
  }, [user?.id, loadReports]);

  const handlePressToast = useCallback(
    (notif) => {
      setToastNotif(null);
      if (notif?.id) {
        API.post("mark_notifikasi_read.php", { notifikasi_id: notif.id })
          .then(() => loadNotifications())
          .catch(() => {});
      }
      if (notif?.laporan_id) {
        setQuickTicketId(notif.laporan_id);
      }
    },
    [loadNotifications]
  );

  useEffect(() => {
    loadNotifications();
    loadReports();
    const notifTimer = setInterval(() => {
      loadNotifications();
    }, 5000);
    const reportTimer = setInterval(() => {
      loadReports();
    }, 20000);
    return () => {
      clearInterval(notifTimer);
      clearInterval(reportTimer);
    };
  }, [loadNotifications, loadReports]);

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

  // ==================================================
  // GANTI MENU
  // ==================================================

  const handleRefreshAll = useCallback(async () => {
    await Promise.all([loadACData(), loadReports(), loadNotifications()]);
  }, [loadACData, loadReports, loadNotifications]);

  const handleMenuChange = useCallback((menu) => {
    const k = String(menu || "").trim().toLowerCase().replace(/[\s_-]+/g, "");
    if (k === "scanqr") {
      setShowQuickScanner(true);
      return;
    }
    setActive(menu);
  }, []);

  // ==================================================
  // RENDER SCREEN (ROLE-BASED CLEAN ROUTING)
  // ==================================================

  const renderScreen = () => {
    const raw = String(active || "").trim();
    const key = raw.toLowerCase().replace(/[\s_-]+/g, "");

    // DATA AC (Akses Admin / Quick Check)
    if (key === "dataac" || key === "data" || key === "ac") {
      return (
        <DataACScreen
          user={user}
          acData={acData}
          setAcData={setAcData}
          loading={loading}
          onRefresh={handleRefreshAll}
        />
      );
    }

    // TAMBAH AC (Admin)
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

    // TUGAS TEKNISI & VALIDASI ADMIN (ServiceScreen terfokus)
    if (key === "tugassaya" || key === "service" || key === "servis") {
      return (
        <ServiceScreen
          user={user}
          acData={acData}
          setAcData={setAcData}
          onUpdateAC={handleRefreshAll}
          loading={loading}
          mode="tugas"
        />
      );
    }

    if (key === "riwayatpekerjaan") {
      return (
        <ServiceScreen
          user={user}
          acData={acData}
          setAcData={setAcData}
          onUpdateAC={handleRefreshAll}
          loading={loading}
          mode="riwayat"
        />
      );
    }

    if (key === "laporanmasuk") {
      return (
        <ServiceScreen
          user={user}
          acData={acData}
          setAcData={setAcData}
          onUpdateAC={handleRefreshAll}
          loading={loading}
          mode="laporan_masuk"
        />
      );
    }

    if (key === "penugasan") {
      return (
        <ServiceScreen
          user={user}
          acData={acData}
          setAcData={setAcData}
          onUpdateAC={handleRefreshAll}
          loading={loading}
          mode="penugasan"
        />
      );
    }

    if (key === "validasihasil") {
      return (
        <ServiceScreen
          user={user}
          acData={acData}
          setAcData={setAcData}
          onUpdateAC={handleRefreshAll}
          loading={loading}
          mode="validasi_hasil"
        />
      );
    }

    // NOTIFIKASI
    if (key === "notifikasi" || key === "notif") {
      return (
        <NotificationScreen
          user={user}
          onNotificationsUpdated={loadNotifications}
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

    // BUAT LAPORAN & RIWAYAT LAPORAN (MAHASISWA)
    if (key === "buatlaporan" || key === "laporan" || key === "lapormasalah" || key === "laporkanmasalah" || key === "lapor") {
      return (
        <LaporkanMasalahScreen
          user={user}
          acData={acData}
          initialTab="buat"
          initialSelectedAC={preselectedReportAC}
          onRefreshParent={handleRefreshAll}
        />
      );
    }

    if (key === "riwayatlaporan" || key === "riwayat") {
      return (
        <LaporkanMasalahScreen
          user={user}
          acData={acData}
          initialTab="riwayat"
          onRefreshParent={handleRefreshAll}
        />
      );
    }

    // DEFAULT / BERANDA
    return (
      <DashboardScreen
        user={user}
        acData={acData}
        reports={reports}
        unreadCount={unreadCount}
        loading={loading}
        setActive={handleMenuChange}
        onNavigate={handleMenuChange}
        onRefresh={handleRefreshAll}
        onOpenQRScanner={() => setShowQuickScanner(true)}
        onOpenNotifications={() => setActive("Notifikasi")}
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
        onClose={() => {
          setShowNotifModal(false);
          loadNotifications();
        }}
        user={user}
        onSelectNotification={(notif) => {
          setShowNotifModal(false);
          loadNotifications();
          if (notif.laporan_id) {
            setQuickTicketId(notif.laporan_id);
          }
        }}
      />

      {/* QUICK QR SCANNER MODAL */}
      <QRScannerModal
        visible={showQuickScanner}
        onClose={() => setShowQuickScanner(false)}
        acList={acData}
        role={user?.role || "mahasiswa"}
        onScanSuccess={(scannedAC) => {
          setShowQuickScanner(false);
          const roleLower = String(user?.role || "").toLowerCase();
          if (roleLower === "mahasiswa" || roleLower === "pelapor") {
            setPreselectedReportAC(scannedAC);
            setActive("BuatLaporan");
            return;
          }
          if (roleLower === "petugas" || roleLower === "teknisi") {
            const matchTicket = reports.find(
              (r) =>
                r.status !== "Selesai" &&
                r.status !== "Ditolak" &&
                (String(r.ac_id) === String(scannedAC.id) ||
                  String(r.kode_ac || "").toUpperCase() === String(scannedAC.kode_ac || "").toUpperCase())
            );
            if (matchTicket) {
              setQuickTicketId(matchTicket.id);
              return;
            }
          }
          setQuickHistoryAC(scannedAC);
        }}
      />

      {quickHistoryAC ? (
        <ACHistoryModal
          visible={!!quickHistoryAC}
          onClose={() => setQuickHistoryAC(null)}
          ac={quickHistoryAC}
          user={user}
          onUpdated={handleRefreshAll}
        />
      ) : null}

      {quickTicketId ? (
        <DetailLaporanMobileModal
          visible={!!quickTicketId}
          onClose={() => setQuickTicketId(null)}
          laporanId={quickTicketId}
          user={user}
          onUpdated={handleRefreshAll}
          onOpenHistory={(ac) => setQuickHistoryAC(ac)}
        />
      ) : null}

      {/* ==========================================
          BOTTOM MENU
      ========================================== */}

      <BottomMenu
        user={user}
        active={active}
        unreadCount={unreadCount}
        setActive={handleMenuChange}
      />

      {/* FLOATING HEADS-UP TOAST NOTIFICATION (GAYA WHATSAPP) */}
      <WhatsAppToast
        notification={toastNotif}
        onPress={handlePressToast}
        onDismiss={() => setToastNotif(null)}
      />

    </View>

  );

}