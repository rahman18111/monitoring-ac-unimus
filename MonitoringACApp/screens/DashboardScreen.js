import React, { useMemo, useState } from "react";
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StatusBar,
  RefreshControl,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { getStyles } from "../styles/dashboardStyle";
import HeaderDashboard from "../components/HeaderDashboard";
import ACHistoryModal from "../components/ACHistoryModal";
import DetailLaporanMobileModal from "../components/DetailLaporanMobileModal";
import { useAppTheme } from "../context/ThemeContext";
import { getRoleStatusDisplay } from "../utils/statusHelper";

export default function DashboardScreen({
  user,
  acData = [],
  reports = [],
  unreadCount = 0,
  loading = false,
  setActive = () => {},
  onNavigate = () => {},
  onRefresh = () => {},
  onOpenQRScanner = () => {},
  onOpenNotifications = () => {},
}) {
  const { isDark } = useAppTheme();
  const styles = useMemo(() => getStyles(isDark), [isDark]);

  const role = String(user?.role || "mahasiswa").trim().toLowerCase();
  const isAdmin = role === "administrator";
  const isTeknisi = role === "petugas" || role === "teknisi";
  const isMahasiswa = !isAdmin && !isTeknisi;

  const [selectedHistoryAC, setSelectedHistoryAC] = useState(null);
  const [selectedLaporanId, setSelectedLaporanId] = useState(null);

  const navigateTo = (target) => {
    if (typeof onNavigate === "function") onNavigate(target);
    else if (typeof setActive === "function") setActive(target);
  };

  const data = Array.isArray(acData) ? acData : [];
  const reportList = Array.isArray(reports) ? reports : [];

  const getStatus = (status) => {
    const value = String(status || "").trim().toUpperCase();
    if (value === "PERLU SERVICE" || value === "PERLU SERVIS") return "Perlu Service";
    if (["SERVICE", "SERVIS", "SEDANG SERVICE", "DALAM SERVICE", "PERBAIKAN"].includes(value)) return "Service";
    if (["RUSAK", "ERROR", "KERUSAKAN"].includes(value)) return "Rusak";
    return "Beroperasi";
  };

  // Ringkasan AC
  const acStats = useMemo(() => {
    const total = data.length;
    const beroperasi = data.filter((i) => getStatus(i?.status) === "Beroperasi").length;
    const perluService = data.filter((i) => getStatus(i?.status) === "Perlu Service").length;
    const service = data.filter((i) => getStatus(i?.status) === "Service").length;
    const rusak = data.filter((i) => getStatus(i?.status) === "Rusak").length;
    return { total, beroperasi, perluService, service, rusak };
  }, [data]);

  // Ringkasan Laporan per Role
  const reportStats = useMemo(() => {
    const masuk = reportList.filter((r) => ["Menunggu Validasi Admin", "Menunggu Validasi", "Menunggu"].includes(r.status)).length;
    const tugasBaru = reportList.filter((r) => r.status === "Ditugaskan").length;
    const proses = reportList.filter((r) =>
      ["Ditugaskan", "Dalam Perjalanan", "Dalam Pemeriksaan", "Menunggu Validasi Temuan & Biaya", "Dalam Perbaikan", "Perlu Perbaikan Ulang"].includes(r.status)
    ).length;
    const prosesTeknisi = reportList.filter((r) =>
      ["Dalam Perjalanan", "Dalam Pemeriksaan", "Menunggu Validasi Temuan & Biaya", "Dalam Perbaikan", "Perlu Perbaikan Ulang"].includes(r.status)
    ).length;
    const validasiHasil = reportList.filter((r) => r.status === "Menunggu Validasi Hasil Perbaikan").length;
    const selesai = reportList.filter((r) => r.status === "Selesai").length;
    return { total: reportList.length, masuk, tugasBaru, proses, prosesTeknisi, validasiHasil, selesai };
  }, [reportList]);

  // Item prioritas tampil di Beranda (maksimal 3 kartu ringkas)
  const highlightedReports = useMemo(() => {
    if (isAdmin) {
      return reportList
        .filter((r) => ["Menunggu Validasi Admin", "Menunggu", "Menunggu Validasi Temuan & Biaya", "Menunggu Validasi Hasil Perbaikan"].includes(r.status))
        .slice(0, 3);
    }
    if (isTeknisi) {
      return reportList
        .filter((r) => r.status !== "Selesai" && r.status !== "Ditolak")
        .slice(0, 3);
    }
    return reportList.slice(0, 3);
  }, [reportList, isAdmin, isTeknisi]);

  return (
    <View style={[styles.mainContainer, { flex: 1 }, isDark && { backgroundColor: "#0B1526" }]}>
      <StatusBar
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor={isDark ? "#0B1526" : "#EBF5FB"}
      />

      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContainer}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={onRefresh} colors={["#0284C7"]} />
        }
      >
        {/* TOP HEADER DENGAN NOTIFIKASI */}
        <HeaderDashboard
          unreadCount={unreadCount}
          onNotificationPress={onOpenNotifications}
        />

        {/* QUICK ACTIONS BERDASARKAN ROLE */}
        {isMahasiswa && (
          <View style={styles.quickActionRow}>
            <TouchableOpacity
              style={styles.quickActionButton}
              activeOpacity={0.8}
              onPress={() => navigateTo("BuatLaporan")}
            >
              <View style={[styles.quickActionIconContainer, { backgroundColor: "#E0F2FE" }]}>
                <MaterialCommunityIcons name="plus-circle-outline" size={20} color="#0284C7" />
              </View>
              <Text style={styles.quickActionText}>Buat Laporan</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickActionButton}
              activeOpacity={0.8}
              onPress={onOpenQRScanner}
            >
              <View style={[styles.quickActionIconContainer, { backgroundColor: "#DCFCE7" }]}>
                <MaterialCommunityIcons name="qrcode-scan" size={19} color="#059669" />
              </View>
              <Text style={styles.quickActionText}>Scan QR AC</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickActionButton}
              activeOpacity={0.8}
              onPress={() => navigateTo("RiwayatLaporan")}
            >
              <View style={[styles.quickActionIconContainer, { backgroundColor: "#FEF3C7" }]}>
                <MaterialCommunityIcons name="clipboard-text-clock-outline" size={19} color="#D97706" />
              </View>
              <Text style={styles.quickActionText}>Riwayat</Text>
            </TouchableOpacity>
          </View>
        )}

        {isTeknisi && (
          <View style={styles.quickActionRow}>
            <TouchableOpacity
              style={styles.quickActionButton}
              activeOpacity={0.8}
              onPress={() => navigateTo("TugasSaya")}
            >
              <View style={[styles.quickActionIconContainer, { backgroundColor: "#E0F2FE" }]}>
                <MaterialCommunityIcons name="wrench-outline" size={20} color="#0284C7" />
              </View>
              <Text style={styles.quickActionText}>Tugas Saya</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickActionButton}
              activeOpacity={0.8}
              onPress={onOpenQRScanner}
            >
              <View style={[styles.quickActionIconContainer, { backgroundColor: "#DCFCE7" }]}>
                <MaterialCommunityIcons name="qrcode-scan" size={20} color="#059669" />
              </View>
              <Text style={styles.quickActionText}>Scan QR Unit</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickActionButton}
              activeOpacity={0.8}
              onPress={() => navigateTo("RiwayatPekerjaan")}
            >
              <View style={[styles.quickActionIconContainer, { backgroundColor: "#F1F5F9" }]}>
                <MaterialCommunityIcons name="clipboard-check-outline" size={20} color="#475569" />
              </View>
              <Text style={styles.quickActionText}>Riwayat</Text>
            </TouchableOpacity>
          </View>
        )}

        {isAdmin && (
          <View style={styles.quickActionRow}>
            <TouchableOpacity
              style={styles.quickActionButton}
              activeOpacity={0.8}
              onPress={() => navigateTo("LaporanMasuk")}
            >
              <View style={[styles.quickActionIconContainer, { backgroundColor: "#FEF3C7" }]}>
                <MaterialCommunityIcons name="inbox-arrow-down-outline" size={19} color="#D97706" />
              </View>
              <Text style={styles.quickActionText}>Laporan</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickActionButton}
              activeOpacity={0.8}
              onPress={() => navigateTo("Penugasan")}
            >
              <View style={[styles.quickActionIconContainer, { backgroundColor: "#E0F2FE" }]}>
                <MaterialCommunityIcons name="account-hard-hat-outline" size={19} color="#0284C7" />
              </View>
              <Text style={styles.quickActionText}>Penugasan</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickActionButton}
              activeOpacity={0.8}
              onPress={() => navigateTo("ValidasiHasil")}
            >
              <View style={[styles.quickActionIconContainer, { backgroundColor: "#DCFCE7" }]}>
                <MaterialCommunityIcons name="check-decagram-outline" size={19} color="#059669" />
              </View>
              <Text style={styles.quickActionText}>Validasi</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickActionButton}
              activeOpacity={0.8}
              onPress={() => navigateTo("DataAC")}
            >
              <View style={[styles.quickActionIconContainer, { backgroundColor: "#E0F2FE" }]}>
                <MaterialCommunityIcons name="snowflake" size={19} color="#0284C7" />
              </View>
              <Text style={styles.quickActionText}>Data AC</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* RINGKASAN UTAMA SESUAI ROLE (GRID 2x2) */}
        <View style={styles.sectionHeaderRow}>
          <View>
            <Text style={styles.sectionTitle}>
              {isTeknisi
                ? "Ringkasan Tugas"
                : isAdmin
                ? "Ringkasan Sistem"
                : "Laporan Saya"}
            </Text>
            <Text style={styles.sectionSubtitle}>
              {isTeknisi
                ? `Halo, ${user?.nama || "Teknisi"}`
                : isAdmin
                ? "Laporan & status pemeliharaan"
                : `Halo, ${user?.nama || "Mahasiswa"}`}
            </Text>
          </View>
        </View>

        {isMahasiswa && (
          <View style={styles.statGrid}>
            <TouchableOpacity style={styles.statCard} onPress={() => navigateTo("RiwayatLaporan")}>
              <View style={styles.statTopRow}>
                <View style={[styles.statIconContainer, { backgroundColor: "#E0F2FE" }]}>
                  <MaterialCommunityIcons name="clipboard-text-outline" size={18} color="#0284C7" />
                </View>
              </View>
              <View style={styles.statNumberRow}>
                <Text style={styles.statNumber}>{reportStats.total}</Text>
                <Text style={styles.statUnitText}>Tiket</Text>
              </View>
              <Text style={styles.statLabel}>Total Laporan</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.statCard} onPress={() => navigateTo("RiwayatLaporan")}>
              <View style={styles.statTopRow}>
                <View style={[styles.statIconContainer, { backgroundColor: "#FEF3C7" }]}>
                  <MaterialCommunityIcons name="clock-outline" size={18} color="#D97706" />
                </View>
              </View>
              <View style={styles.statNumberRow}>
                <Text style={styles.statNumber}>{reportStats.masuk}</Text>
                <Text style={styles.statUnitText}>Tiket</Text>
              </View>
              <Text style={styles.statLabel}>Menunggu Validasi</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.statCard} onPress={() => navigateTo("RiwayatLaporan")}>
              <View style={styles.statTopRow}>
                <View style={[styles.statIconContainer, { backgroundColor: "#E0F2FE" }]}>
                  <MaterialCommunityIcons name="wrench-outline" size={18} color="#0284C7" />
                </View>
              </View>
              <View style={styles.statNumberRow}>
                <Text style={styles.statNumber}>{reportStats.proses + reportStats.validasiHasil}</Text>
                <Text style={styles.statUnitText}>Tiket</Text>
              </View>
              <Text style={styles.statLabel}>Diproses</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.statCard} onPress={() => navigateTo("RiwayatLaporan")}>
              <View style={styles.statTopRow}>
                <View style={[styles.statIconContainer, { backgroundColor: "#DCFCE7" }]}>
                  <MaterialCommunityIcons name="check-circle-outline" size={18} color="#059669" />
                </View>
              </View>
              <View style={styles.statNumberRow}>
                <Text style={styles.statNumber}>{reportStats.selesai}</Text>
                <Text style={styles.statUnitText}>Tiket</Text>
              </View>
              <Text style={styles.statLabel}>Selesai</Text>
            </TouchableOpacity>
          </View>
        )}

        {isTeknisi && (
          <View style={styles.statGrid}>
            <TouchableOpacity style={styles.statCard} onPress={() => navigateTo("TugasSaya")}>
              <View style={styles.statTopRow}>
                <View style={[styles.statIconContainer, { backgroundColor: "#CFFAFE" }]}>
                  <MaterialCommunityIcons name="clipboard-alert-outline" size={18} color="#0891B2" />
                </View>
              </View>
              <View style={styles.statNumberRow}>
                <Text style={styles.statNumber}>{reportStats.tugasBaru}</Text>
                <Text style={styles.statUnitText}>Tugas</Text>
              </View>
              <Text style={styles.statLabel}>Tugas Baru</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.statCard} onPress={() => navigateTo("TugasSaya")}>
              <View style={styles.statTopRow}>
                <View style={[styles.statIconContainer, { backgroundColor: "#E0F2FE" }]}>
                  <MaterialCommunityIcons name="wrench" size={18} color="#0284C7" />
                </View>
              </View>
              <View style={styles.statNumberRow}>
                <Text style={styles.statNumber}>{reportStats.prosesTeknisi}</Text>
                <Text style={styles.statUnitText}>Unit</Text>
              </View>
              <Text style={styles.statLabel}>Sedang Dikerjakan</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.statCard} onPress={() => navigateTo("RiwayatPekerjaan")}>
              <View style={styles.statTopRow}>
                <View style={[styles.statIconContainer, { backgroundColor: "#E0E7FF" }]}>
                  <MaterialCommunityIcons name="shield-check-outline" size={18} color="#4F46E5" />
                </View>
              </View>
              <View style={styles.statNumberRow}>
                <Text style={styles.statNumber}>{reportStats.validasiHasil}</Text>
                <Text style={styles.statUnitText}>Tiket</Text>
              </View>
              <Text style={styles.statLabel}>Menunggu Validasi</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.statCard} onPress={() => navigateTo("RiwayatPekerjaan")}>
              <View style={styles.statTopRow}>
                <View style={[styles.statIconContainer, { backgroundColor: "#DCFCE7" }]}>
                  <MaterialCommunityIcons name="check-decagram" size={18} color="#059669" />
                </View>
              </View>
              <View style={styles.statNumberRow}>
                <Text style={styles.statNumber}>{reportStats.selesai}</Text>
                <Text style={styles.statUnitText}>Unit</Text>
              </View>
              <Text style={styles.statLabel}>Selesai</Text>
            </TouchableOpacity>
          </View>
        )}

        {isAdmin && (
          <View style={styles.statGrid}>
            <TouchableOpacity style={styles.statCard} onPress={() => navigateTo("LaporanMasuk")}>
              <View style={styles.statTopRow}>
                <View style={[styles.statIconContainer, { backgroundColor: "#FEF3C7" }]}>
                  <MaterialCommunityIcons name="inbox-arrow-down-outline" size={18} color="#D97706" />
                </View>
              </View>
              <View style={styles.statNumberRow}>
                <Text style={styles.statNumber}>{reportStats.masuk}</Text>
                <Text style={styles.statUnitText}>Laporan</Text>
              </View>
              <Text style={styles.statLabel}>Laporan Masuk</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.statCard} onPress={() => navigateTo("Penugasan")}>
              <View style={styles.statTopRow}>
                <View style={[styles.statIconContainer, { backgroundColor: "#E0F2FE" }]}>
                  <MaterialCommunityIcons name="wrench-outline" size={18} color="#0284C7" />
                </View>
              </View>
              <View style={styles.statNumberRow}>
                <Text style={styles.statNumber}>{reportStats.proses}</Text>
                <Text style={styles.statUnitText}>Tiket</Text>
              </View>
              <Text style={styles.statLabel}>Diproses Teknisi</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.statCard} onPress={() => navigateTo("ValidasiHasil")}>
              <View style={styles.statTopRow}>
                <View style={[styles.statIconContainer, { backgroundColor: "#E0E7FF" }]}>
                  <MaterialCommunityIcons name="check-decagram-outline" size={18} color="#4F46E5" />
                </View>
              </View>
              <View style={styles.statNumberRow}>
                <Text style={styles.statNumber}>{reportStats.validasiHasil}</Text>
                <Text style={styles.statUnitText}>Hasil</Text>
              </View>
              <Text style={styles.statLabel}>Perlu Validasi</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.statCard} onPress={() => navigateTo("DataAC")}>
              <View style={styles.statTopRow}>
                <View style={[styles.statIconContainer, { backgroundColor: "#DCFCE7" }]}>
                  <MaterialCommunityIcons name="snowflake" size={18} color="#059669" />
                </View>
              </View>
              <View style={styles.statNumberRow}>
                <Text style={styles.statNumber}>{acStats.beroperasi}/{acStats.total}</Text>
                <Text style={styles.statUnitText}>Unit</Text>
              </View>
              <Text style={styles.statLabel}>AC Beroperasi</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* DAFTAR RINGKAS TIKET / TUGAS TERBARU */}
        <View style={styles.activityCard}>
          <View style={styles.activityHeader}>
            <Text style={styles.activityHeaderTitle}>
              {isTeknisi
                ? "TUGAS AKTIF"
                : isAdmin
                ? "PERLU VALIDASI ADMIN"
                : "STATUS LAPORAN TERBARU"}
            </Text>
            <Text style={styles.activityHeaderSubtitle}>
              {isTeknisi
                ? "Ketuk tugas untuk scan QR & mulai pemeriksaan"
                : isAdmin
                ? "Ketuk laporan untuk validasi atau penugasan"
                : "Pantau perkembangan laporan Anda"}
            </Text>
          </View>

          {highlightedReports.length === 0 ? (
            <View style={{ paddingVertical: 18, alignItems: "center" }}>
              <MaterialCommunityIcons name="check-circle-outline" size={26} color="#94A3B8" />
              <Text style={{ marginTop: 6, color: "#64748B", fontSize: 12 }}>
                {isTeknisi
                  ? "Tidak ada tugas aktif saat ini."
                  : isAdmin
                  ? "Semua laporan sudah ditangani."
                  : "Belum ada laporan yang dikirim."}
              </Text>
            </View>
          ) : (
            highlightedReports.map((item, index) => {
              const stDisplay = getRoleStatusDisplay(item.status, role);
              return (
                <TouchableOpacity
                  key={item.id}
                  activeOpacity={0.8}
                  onPress={() => setSelectedLaporanId(item.id)}
                  style={[
                    styles.activityItem,
                    index === highlightedReports.length - 1 && styles.activityItemLast,
                  ]}
                >
                  <View style={styles.activityIconBlue}>
                    <MaterialCommunityIcons name="snowflake" size={18} color="#FFFFFF" />
                  </View>

                  <View style={styles.activityContent}>
                    <View style={styles.activityTopRow}>
                      <Text style={styles.activityUnitName} numberOfLines={1}>
                        {item.kode_ac || "Unit AC"}
                      </Text>
                      <View
                        style={[
                          styles.activityMetaPill,
                          { backgroundColor: stDisplay.bg, borderColor: stDisplay.border, borderWidth: 1 },
                        ]}
                      >
                        <Text style={[styles.activityMetaPillText, { color: stDisplay.color }]}>
                          {stDisplay.label}
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.activityTindakanText} numberOfLines={1}>
                      {item.jenis_masalah} • Gedung {item.gedung} R. {item.ruangan}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </View>

        {/* RINGKASAN KONDISI AC KAMPUS (MINIMAL) */}
        <View style={styles.distCard}>
          <View style={styles.distHeader}>
            <View style={styles.distHeaderTitleRow}>
              <MaterialCommunityIcons name="air-conditioner" size={18} color="#0284C7" />
              <Text style={styles.distTitle}>KONDISI UNIT AC KAMPUS</Text>
            </View>
            <Text style={{ fontSize: 11, fontWeight: "700", color: "#0284C7" }}>{acStats.total} Unit</Text>
          </View>

          <View style={{ flexDirection: "row", justifyContent: "space-between", paddingTop: 4 }}>
            <View style={{ alignItems: "center", flex: 1 }}>
              <Text style={{ fontSize: 16, fontWeight: "700", color: "#059669" }}>{acStats.beroperasi}</Text>
              <Text style={{ fontSize: 10.5, color: "#64748B", fontWeight: "600" }}>Beroperasi</Text>
            </View>
            <View style={{ alignItems: "center", flex: 1 }}>
              <Text style={{ fontSize: 16, fontWeight: "700", color: "#D97706" }}>{acStats.perluService + acStats.service}</Text>
              <Text style={{ fontSize: 10.5, color: "#64748B", fontWeight: "600" }}>Perbaikan/Service</Text>
            </View>
            <View style={{ alignItems: "center", flex: 1 }}>
              <Text style={{ fontSize: 16, fontWeight: "700", color: "#EF4444" }}>{acStats.rusak}</Text>
              <Text style={{ fontSize: 10.5, color: "#64748B", fontWeight: "600" }}>Rusak</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {selectedHistoryAC ? (
        <ACHistoryModal
          visible={!!selectedHistoryAC}
          onClose={() => setSelectedHistoryAC(null)}
          ac={selectedHistoryAC}
          user={user}
          onUpdated={onRefresh}
        />
      ) : null}

      {selectedLaporanId ? (
        <DetailLaporanMobileModal
          visible={!!selectedLaporanId}
          onClose={() => setSelectedLaporanId(null)}
          laporanId={selectedLaporanId}
          user={user}
          onUpdated={onRefresh}
          onOpenHistory={(ac) => setSelectedHistoryAC(ac)}
        />
      ) : null}
    </View>
  );
}
