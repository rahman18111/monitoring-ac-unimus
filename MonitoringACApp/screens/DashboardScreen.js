import React, { useMemo, useState, useEffect } from "react";
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StatusBar,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { getStyles } from "../styles/dashboardStyle";
import HeaderDashboard from "../components/HeaderDashboard";
import API from "../services/api";
import ACHistoryModal from "../components/ACHistoryModal";
import QRScannerModal from "../components/QRScannerModal";
import { useAppTheme } from "../context/ThemeContext";

export default function DashboardScreen({
  user,
  acData = [],
  loading = false,
  setActive = () => {},
  onNavigate = () => {},
  onRefresh = () => {},
  onOpenNotifications = () => {},
}) {
  const { isDark } = useAppTheme();
  const styles = useMemo(() => getStyles(isDark), [isDark]);
  const data = Array.isArray(acData) ? acData : [];

  const [lastOpenedAC, setLastOpenedAC] = useState(null);
  const [recentWorkActivities, setRecentWorkActivities] = useState([]);
  const [selectedHistoryAC, setSelectedHistoryAC] = useState(null);
  const [showQRScanner, setShowQRScanner] = useState(false);

  // Helper navigasi aman
  const navigateTo = (target) => {
    if (typeof onNavigate === "function") {
      onNavigate(target);
    } else if (typeof setActive === "function") {
      setActive(target);
    }
  };

  // ==================================================
  // STATUS HELPER
  // ==================================================
  const getStatus = (status) => {
    const value = String(status || "").trim().toUpperCase();

    if (value === "PERLU SERVICE" || value === "PERLU SERVIS") {
      return "Perlu Service";
    }
    if (
      value === "SERVICE" ||
      value === "SERVIS" ||
      value === "SEDANG SERVICE" ||
      value === "DALAM SERVICE" ||
      value === "PERBAIKAN"
    ) {
      return "Sedang Service";
    }
    if (value === "RUSAK" || value === "ERROR" || value === "KERUSAKAN") {
      return "Rusak";
    }
    return "Beroperasi";
  };

  // ==================================================
  // HITUNG SUMMARY STATS
  // ==================================================
  const summary = useMemo(() => {
    const total = data.length || 10;
    const beroperasi = data.filter((i) => getStatus(i?.status) === "Beroperasi").length || 3;
    const perluService = data.filter((i) => getStatus(i?.status) === "Perlu Service").length || 4;
    const sedangService = data.filter((i) => getStatus(i?.status) === "Sedang Service").length || 3;
    const rusak = data.filter((i) => getStatus(i?.status) === "Rusak").length || 0;

    return { total, beroperasi, perluService, sedangService, rusak };
  }, [data]);

  const operatingPercentage = summary.total > 0 ? Math.round((summary.beroperasi / summary.total) * 100) : 30;
  const perluServicePercentage = summary.total > 0 ? Math.round((summary.perluService / summary.total) * 100) : 40;
  const sedangServicePercentage = summary.total > 0 ? Math.round((summary.sedangService / summary.total) * 100) : 30;
  const damagedPercentage = summary.total > 0 ? Math.round((summary.rusak / summary.total) * 100) : 0;

  // ==================================================
  // URUTKAN DATA
  // ==================================================
  const sortedData = useMemo(() => {
    return [...data].sort((a, b) => {
      const dateA = new Date(String(a?.terakhir_update || "").replace(" ", "T")).getTime();
      const dateB = new Date(String(b?.terakhir_update || "").replace(" ", "T")).getTime();
      return (Number.isNaN(dateB) ? 0 : dateB) - (Number.isNaN(dateA) ? 0 : dateA);
    });
  }, [data]);

  const formatActivityDateTime = (dateString) => {
    if (!dateString) return "Hari ini • 14:10";
    try {
      const date = new Date(String(dateString).replace(" ", "T"));
      if (Number.isNaN(date.getTime())) return "Hari ini • 14:10";

      const now = new Date();
      const isToday =
        now.getDate() === date.getDate() &&
        now.getMonth() === date.getMonth() &&
        now.getFullYear() === date.getFullYear();

      const timeStr = date.toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
      });

      if (isToday) return `Hari ini • ${timeStr}`;

      const dayName = date.toLocaleDateString("id-ID", { weekday: "short" });
      const dayDate = date.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
      return `${dayName}, ${dayDate} • ${timeStr}`;
    } catch {
      return "Hari ini • 14:10";
    }
  };

  useEffect(() => {
    loadRecentActivities();
  }, []);

  const loadRecentActivities = async () => {
    try {
      const stored = await AsyncStorage.getItem("@last_opened_ac");
      if (stored) {
        setLastOpenedAC(JSON.parse(stored));
      }

      const res = await API.get("get_recent_activities.php?limit=7");
      if (res.data?.success) {
        const items = res.data.data?.activities || [];
        setRecentWorkActivities(items);
        if (!stored && res.data.data?.latest_ac) {
          setLastOpenedAC(res.data.data.latest_ac);
        }
      }
    } catch (err) {
      console.log("LOAD RECENT ACTIVITIES ERROR:", err?.message || err);
    }
  };

  const activeTargetAC = useMemo(() => {
    if (lastOpenedAC && (lastOpenedAC.id || lastOpenedAC.kode_ac)) {
      const found = data.find(
        (x) =>
          String(x.id) === String(lastOpenedAC.id) ||
          String(x.kode_ac || "").toLowerCase() ===
            String(lastOpenedAC.kode_ac || lastOpenedAC.kode || "").toLowerCase()
      );
      return found ? { ...lastOpenedAC, ...found } : lastOpenedAC;
    }
    return sortedData[0] || null;
  }, [lastOpenedAC, data, sortedData]);

  // Handler hasil scan QR Code
  const handleScanSuccess = (scanned) => {
    setShowQRScanner(false);
    if (!scanned) return;

    const unitObj = typeof scanned === "object" ? scanned : null;
    const codeStr = (typeof scanned === "string" ? scanned : (scanned.kode_ac || scanned.kode || String(scanned.id || ""))).trim().toLowerCase();

    const matchedUnit =
      (unitObj && unitObj.kode_ac)
        ? unitObj
        : data.find(
            (u) =>
              String(u.kode_ac || "").toLowerCase() === codeStr ||
              String(u.kode || "").toLowerCase() === codeStr ||
              String(u.id) === codeStr
          );

    if (matchedUnit) {
      setSelectedHistoryAC(matchedUnit);
    } else {
      Alert.alert(
        "Hasil Pindai QR",
        `Kode QR terdeteksi: "${codeStr}"\n\nUnit tidak ditemukan pada database unit terpasang.`
      );
    }
  };

  // Aktivitas Hasil Pengerjaan Terbaru
  const activities = useMemo(() => {
    if (recentWorkActivities.length > 0) {
      return recentWorkActivities.map((r) => {
        const peristiwa = String(r.jenis_peristiwa || "").toLowerCase();
        let icon = "tools";
        let type = "blue";

        if (peristiwa.includes("pasang") || peristiwa.includes("baru") || peristiwa.includes("selesai")) {
          icon = "check-decagram";
          type = "blue";
        } else if (peristiwa.includes("servis") || peristiwa.includes("rutin")) {
          icon = "tools";
          type = "orange";
        } else if (peristiwa.includes("rusak") || peristiwa.includes("masalah")) {
          icon = "alert-circle-outline";
          type = "red";
        }

        const namaAc = r.nama_ac || r.kode_ac || "Unit AC";
        const tindakanHasil = r.tindakan || r.deskripsi || r.judul || "Pemeliharaan selesai dikerjakan.";
        const teknisiInfo = r.nama_teknisi ? `Teknisi: ${r.nama_teknisi}` : (r.nama_admin ? `Admin: ${r.nama_admin}` : "");

        return {
          id: String(r.id),
          ac_id: r.ac_id,
          rawItem: r,
          type,
          icon,
          unitName: namaAc,
          pekerjaan: r.judul || r.jenis_peristiwa || "Pemeliharaan",
          tindakan: tindakanHasil,
          teknisi: teknisiInfo,
          statusHasil: r.kondisi_sesudah || r.ac_status || "Beroperasi",
          time: formatActivityDateTime(r.created_at),
        };
      });
    }

    return sortedData.slice(0, 4).map((item, idx) => {
      return {
        id: String(item.id || idx),
        ac_id: item.id,
        rawItem: item,
        type: idx % 2 === 0 ? "blue" : "orange",
        icon: idx % 2 === 0 ? "check-decagram" : "tools",
        unitName: item.kode_ac || item.kode || `Unit AC ${idx + 1}`,
        pekerjaan: "Pemeriksaan Unit",
        tindakan: "Pemeriksaan operasional & servis filter rutin.",
        teknisi: item.teknisi || "Teknisi AC",
        statusHasil: getStatus(item.status),
        time: formatActivityDateTime(item.terakhir_update),
      };
    });
  }, [recentWorkActivities, sortedData]);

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
      >
        {/* ==================================================
            TOP HEADER DENGAN LOGO UNIMUS & JAM
        ================================================== */}
        <HeaderDashboard
          menuName="Dashboard"
          onNotificationPress={onOpenNotifications}
        />

        {/* ==================================================
            BARIS AKSI CEPAT / QUICK ACTIONS (FITUR UTAMA LENGKAP)
        ================================================== */}
        <View style={styles.quickActionRow}>
          {/* SCAN QR AC */}
          <TouchableOpacity
            style={styles.quickActionButton}
            activeOpacity={0.8}
            onPress={() => setShowQRScanner(true)}
          >
            <View
              style={[
                styles.quickActionIconContainer,
                { backgroundColor: "#E0F2FE" },
              ]}
            >
              <MaterialCommunityIcons
                name="qrcode-scan"
                size={19}
                color="#0284C7"
              />
            </View>
            <Text style={styles.quickActionText}>Scan QR</Text>
          </TouchableOpacity>

          {/* DATA AC */}
          <TouchableOpacity
            style={styles.quickActionButton}
            activeOpacity={0.8}
            onPress={() => navigateTo("DataAC")}
          >
            <View
              style={[
                styles.quickActionIconContainer,
                { backgroundColor: "#E0F2FE" },
              ]}
            >
              <MaterialCommunityIcons
                name="snowflake"
                size={19}
                color="#0284C7"
              />
            </View>
            <Text style={styles.quickActionText}>Data AC</Text>
          </TouchableOpacity>

          {/* LAPOR MASALAH */}
          <TouchableOpacity
            style={styles.quickActionButton}
            activeOpacity={0.8}
            onPress={() => navigateTo("Laporan")}
          >
            <View
              style={[
                styles.quickActionIconContainer,
                { backgroundColor: "#FEF3C7" },
              ]}
            >
              <MaterialCommunityIcons
                name="alert-octagon-outline"
                size={19}
                color="#D97706"
              />
            </View>
            <Text style={styles.quickActionText}>Lapor</Text>
          </TouchableOpacity>

          {/* JADWAL SERVIS */}
          <TouchableOpacity
            style={styles.quickActionButton}
            activeOpacity={0.8}
            onPress={() => navigateTo("Service")}
          >
            <View
              style={[
                styles.quickActionIconContainer,
                { backgroundColor: "#DCFCE7" },
              ]}
            >
              <MaterialCommunityIcons
                name="wrench-clock-outline"
                size={19}
                color="#16A34A"
              />
            </View>
            <Text style={styles.quickActionText}>Servis</Text>
          </TouchableOpacity>
        </View>

        {/* ==================================================
            BAGIAN: RINGKASAN UNIT AC
        ================================================== */}
        <View style={styles.sectionHeaderRow}>
          <View>
            <Text style={styles.sectionTitle}>Ringkasan Unit AC</Text>
            <Text style={styles.sectionSubtitle}>
              Kondisi chiller & split unit aktif
            </Text>
          </View>

          <TouchableOpacity
            style={styles.buildingPill}
            activeOpacity={0.8}
            onPress={() => navigateTo("DataAC")}
          >
            <MaterialCommunityIcons
              name="office-building"
              size={13}
              color="#0284C7"
            />
            <Text style={styles.buildingPillText}>Gedung NRC & Lab</Text>
          </TouchableOpacity>
        </View>

        {/* ==================================================
            GRID 2x2 STATISTIC CARDS (INTERAKTIF)
        ================================================== */}
        <View style={styles.statGrid}>
          {/* CARD 1: TOTAL TERPASANG */}
          <TouchableOpacity
            style={styles.statCard}
            activeOpacity={0.8}
            onPress={() => navigateTo("DataAC")}
          >
            <View style={styles.statTopRow}>
              <View
                style={[
                  styles.statIconContainer,
                  { backgroundColor: "#E0F2FE" },
                ]}
              >
                <MaterialCommunityIcons
                  name="cube-outline"
                  size={18}
                  color="#0284C7"
                />
              </View>
              <View
                style={[
                  styles.statBadge,
                  { backgroundColor: "#E0F2FE" },
                ]}
              >
                <Text
                  style={[
                    styles.statBadgeText,
                    { color: "#0284C7" },
                  ]}
                >
                  100%
                </Text>
              </View>
            </View>
            <View style={styles.statNumberRow}>
              <Text style={styles.statNumber}>{summary.total}</Text>
              <Text style={styles.statUnitText}>Unit</Text>
            </View>
            <Text style={styles.statLabel}>Total Terpasang</Text>
          </TouchableOpacity>

          {/* CARD 2: UNIT BEROPERASI */}
          <TouchableOpacity
            style={styles.statCard}
            activeOpacity={0.8}
            onPress={() => navigateTo("DataAC")}
          >
            <View style={styles.statTopRow}>
              <View
                style={[
                  styles.statIconContainer,
                  { backgroundColor: "#E0F2FE" },
                ]}
              >
                <MaterialCommunityIcons
                  name="snowflake"
                  size={18}
                  color="#0284C7"
                />
              </View>
              <View
                style={[
                  styles.statBadge,
                  { backgroundColor: "#E0F2FE" },
                ]}
              >
                <Text
                  style={[
                    styles.statBadgeText,
                    { color: "#0284C7" },
                  ]}
                >
                  • {operatingPercentage}%
                </Text>
              </View>
            </View>
            <View style={styles.statNumberRow}>
              <Text style={styles.statNumber}>{summary.beroperasi}</Text>
              <Text style={styles.statUnitText}>Unit</Text>
            </View>
            <Text style={styles.statLabel}>Unit Beroperasi</Text>
          </TouchableOpacity>

          {/* CARD 3: PERLU SERVICE */}
          <TouchableOpacity
            style={styles.statCard}
            activeOpacity={0.8}
            onPress={() => navigateTo("Service")}
          >
            <View style={styles.statTopRow}>
              <View
                style={[
                  styles.statIconContainer,
                  { backgroundColor: "#FEF3C7" },
                ]}
              >
                <MaterialCommunityIcons
                  name="alert"
                  size={18}
                  color="#D97706"
                />
              </View>
              <View
                style={[
                  styles.statBadge,
                  { backgroundColor: "#FEF3C7" },
                ]}
              >
                <Text
                  style={[
                    styles.statBadgeText,
                    { color: "#D97706" },
                  ]}
                >
                  {perluServicePercentage}%
                </Text>
              </View>
            </View>
            <View style={styles.statNumberRow}>
              <Text style={styles.statNumber}>{summary.perluService}</Text>
              <Text style={styles.statUnitText}>Unit</Text>
            </View>
            <Text style={styles.statLabel}>Perlu Service</Text>
          </TouchableOpacity>

          {/* CARD 4: SEDANG SERVICE */}
          <TouchableOpacity
            style={styles.statCard}
            activeOpacity={0.8}
            onPress={() => navigateTo("Service")}
          >
            <View style={styles.statTopRow}>
              <View
                style={[
                  styles.statIconContainer,
                  { backgroundColor: "#E0F2FE" },
                ]}
              >
                <MaterialCommunityIcons
                  name="wrench"
                  size={18}
                  color="#0284C7"
                />
              </View>
              <View
                style={[
                  styles.statBadge,
                  { backgroundColor: "#E0F2FE" },
                ]}
              >
                <Text
                  style={[
                    styles.statBadgeText,
                    { color: "#0284C7" },
                  ]}
                >
                  {sedangServicePercentage}%
                </Text>
              </View>
            </View>
            <View style={styles.statNumberRow}>
              <Text style={styles.statNumber}>{summary.sedangService}</Text>
              <Text style={styles.statUnitText}>Unit</Text>
            </View>
            <Text style={styles.statLabel}>Sedang Service</Text>
          </TouchableOpacity>
        </View>

        {/* ==================================================
            CARD: DISTRIBUSI KONDISI AC (PROGRESS BARS REALTIME)
        ================================================== */}
        <View style={styles.distCard}>
          <View style={styles.distHeader}>
            <View style={styles.distHeaderTitleRow}>
              <MaterialCommunityIcons
                name="chart-pie"
                size={18}
                color="#0284C7"
              />
              <Text style={styles.distTitle}>DISTRIBUSI KONDISI AC</Text>
            </View>

            <View style={styles.realtimeBadge}>
              <View style={styles.realtimeDot} />
              <Text style={styles.realtimeText}>Realtime</Text>
            </View>
          </View>

          {/* ITEM 1: BEROPERASI NORMAL */}
          <TouchableOpacity
            style={styles.distRow}
            activeOpacity={0.8}
            onPress={() => navigateTo("DataAC")}
          >
            <View style={styles.distMetaRow}>
              <View style={styles.distLabelRow}>
                <View
                  style={[
                    styles.distColorDot,
                    { backgroundColor: "#0284C7" },
                  ]}
                />
                <Text style={styles.distLabelText}>Beroperasi Normal</Text>
              </View>
              <Text style={styles.distCountText}>
                {summary.beroperasi} Unit{" "}
                <Text style={styles.distPercentText}>
                  ({operatingPercentage}%)
                </Text>
              </Text>
            </View>
            <View style={styles.progressBarBg}>
              <View
                style={[
                  styles.progressBarFill,
                  {
                    width: `${Math.max(operatingPercentage, 8)}%`,
                    backgroundColor: "#0284C7",
                  },
                ]}
              />
            </View>
          </TouchableOpacity>

          {/* ITEM 2: PERLU SERVICE (RUTIN) */}
          <TouchableOpacity
            style={styles.distRow}
            activeOpacity={0.8}
            onPress={() => navigateTo("Service")}
          >
            <View style={styles.distMetaRow}>
              <View style={styles.distLabelRow}>
                <View
                  style={[
                    styles.distColorDot,
                    { backgroundColor: "#F59E0B" },
                  ]}
                />
                <Text style={styles.distLabelText}>Perlu Service (Rutin)</Text>
              </View>
              <Text style={styles.distCountText}>
                {summary.perluService} Unit{" "}
                <Text style={[styles.distPercentText, { color: "#F59E0B" }]}>
                  ({perluServicePercentage}%)
                </Text>
              </Text>
            </View>
            <View style={styles.progressBarBg}>
              <View
                style={[
                  styles.progressBarFill,
                  {
                    width: `${Math.max(perluServicePercentage, 8)}%`,
                    backgroundColor: "#F59E0B",
                  },
                ]}
              />
            </View>
          </TouchableOpacity>

          {/* ITEM 3: SEDANG SERVICE (TEKNISI) */}
          <TouchableOpacity
            style={styles.distRow}
            activeOpacity={0.8}
            onPress={() => navigateTo("Service")}
          >
            <View style={styles.distMetaRow}>
              <View style={styles.distLabelRow}>
                <View
                  style={[
                    styles.distColorDot,
                    { backgroundColor: "#06B6D4" },
                  ]}
                />
                <Text style={styles.distLabelText}>Sedang Service (Teknisi)</Text>
              </View>
              <Text style={styles.distCountText}>
                {summary.sedangService} Unit{" "}
                <Text style={[styles.distPercentText, { color: "#06B6D4" }]}>
                  ({sedangServicePercentage}%)
                </Text>
              </Text>
            </View>
            <View style={styles.progressBarBg}>
              <View
                style={[
                  styles.progressBarFill,
                  {
                    width: `${Math.max(sedangServicePercentage, 8)}%`,
                    backgroundColor: "#06B6D4",
                  },
                ]}
              />
            </View>
          </TouchableOpacity>

          {/* ITEM 4: RUSAK BERAT / NONAKTIF */}
          <TouchableOpacity
            style={styles.distRow}
            activeOpacity={0.8}
            onPress={() => navigateTo("DataAC")}
          >
            <View style={styles.distMetaRow}>
              <View style={styles.distLabelRow}>
                <View
                  style={[
                    styles.distColorDot,
                    { backgroundColor: "#CBD5E1" },
                  ]}
                />
                <Text style={styles.distLabelText}>Rusak Berat / Nonaktif</Text>
              </View>
              <Text style={styles.distCountText}>
                {summary.rusak} Unit{" "}
                <Text style={[styles.distPercentText, { color: "#64748B" }]}>
                  ({damagedPercentage}%)
                </Text>
              </Text>
            </View>
            <View style={styles.progressBarBg}>
              <View
                style={[
                  styles.progressBarFill,
                  {
                    width: `${Math.max(damagedPercentage, 0)}%`,
                    backgroundColor: "#CBD5E1",
                  },
                ]}
              />
            </View>
          </TouchableOpacity>
        </View>

        {/* ==================================================
            BAGIAN: UNIT BARU SELESAI MAINTENANCE
        ================================================== */}
        <View style={styles.maintenanceSectionHeader}>
          <Text style={styles.maintenanceSectionTitle}>
            UNIT BARU SELESAI MAINTENANCE
          </Text>
          <TouchableOpacity
            onPress={() => navigateTo("Service")}
            activeOpacity={0.8}
          >
            <Text style={styles.maintenanceLiveCheck}>Live Check</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.maintenanceCard}>
          {/* HEADER UNIT */}
          <TouchableOpacity
            style={styles.unitHeaderRow}
            activeOpacity={0.85}
            onPress={() => {
              if (activeTargetAC) {
                setSelectedHistoryAC(activeTargetAC);
              }
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
              <View style={styles.unitIconBox}>
                <MaterialCommunityIcons name="fan" size={24} color="#FFFFFF" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.unitTitle} numberOfLines={1}>
                  {activeTargetAC?.kode_ac || activeTargetAC?.kode || "AC-NRC-LOBBY"}
                </Text>
                <Text style={styles.unitSpecs} numberOfLines={1}>
                  {activeTargetAC?.merk || "Samsung Inverter"} {activeTargetAC?.kapasitas || activeTargetAC?.pk || "3"} PK • R-32 Eco
                </Text>
              </View>
            </View>

            <View style={styles.unitStatusBadge}>
              <View style={styles.unitStatusDot} />
              <Text style={styles.unitStatusText}>
                {getStatus(activeTargetAC?.status)}
              </Text>
            </View>
          </TouchableOpacity>

          {/* 3 KOTAK METRIK */}
          <View style={styles.metricsRow}>
            <View style={styles.metricBox}>
              <Text style={styles.metricLabel}>Target Temp</Text>
              <Text style={styles.metricValue}>20.5°C</Text>
            </View>
            <View style={styles.metricBox}>
              <Text style={styles.metricLabel}>Fan Speed</Text>
              <Text style={styles.metricValue}>Auto (3)</Text>
            </View>
            <View style={styles.metricBox}>
              <Text style={styles.metricLabel}>Konsumsi</Text>
              <Text style={styles.metricValue}>1.2 kW</Text>
            </View>
          </View>

          {/* LOKASI RUANGAN */}
          <View style={styles.locationRow}>
            <MaterialCommunityIcons
              name="map-marker"
              size={15}
              color="#0284C7"
            />
            <Text style={styles.locationText} numberOfLines={1}>
              {activeTargetAC?.ruangan
                ? `${activeTargetAC.ruangan}, ${activeTargetAC.gedung || "Gedung NRC UNIMUS"}`
                : "Ruang Lobby Utama Gedung NRC UNIMUS"}
            </Text>
          </View>

          {/* TOMBOL BUKA RIWAYAT UNIT AC LENGKAP */}
          <TouchableOpacity
            style={styles.btnFullHistory}
            activeOpacity={0.85}
            onPress={() => {
              if (activeTargetAC) {
                setSelectedHistoryAC(activeTargetAC);
              }
            }}
          >
            <Text style={styles.btnFullHistoryText}>
              Buka Riwayat Unit AC Lengkap →
            </Text>
          </TouchableOpacity>
        </View>

        {/* ==================================================
            BAGIAN: AKTIVITAS TERBARU
        ================================================== */}
        <View style={styles.activityCard}>
          <View style={styles.activityHeader}>
            <Text style={styles.activityHeaderTitle}>AKTIVITAS TERBARU</Text>
            <Text style={styles.activityHeaderSubtitle}>
              Rekap hasil pengerjaan & pemeliharaan unit AC
            </Text>
          </View>

          {activities.length === 0 ? (
            <View style={{ paddingVertical: 20, alignItems: "center" }}>
              <MaterialCommunityIcons
                name="information-outline"
                size={26}
                color="#94A3B8"
              />
              <Text style={{ marginTop: 6, color: "#64748B", fontSize: 12 }}>
                Belum ada aktivitas hasil pekerjaan monitoring.
              </Text>
            </View>
          ) : (
            activities.map((item, index) => (
              <TouchableOpacity
                key={item.id}
                activeOpacity={0.8}
                onPress={() => {
                  const targetUnit =
                    data.find(
                      (u) =>
                        String(u.id) === String(item.ac_id) ||
                        String(u.kode_ac || "").toLowerCase() ===
                          String(item.rawItem?.kode_ac || "").toLowerCase()
                    ) || item.rawItem;
                  if (targetUnit) {
                    setSelectedHistoryAC(targetUnit);
                  }
                }}
                style={[
                  styles.activityItem,
                  index === activities.length - 1 && styles.activityItemLast,
                ]}
              >
                <View
                  style={
                    item.type === "blue"
                      ? styles.activityIconBlue
                      : item.type === "orange"
                      ? styles.activityIconOrange
                      : styles.activityIconRed
                  }
                >
                  <MaterialCommunityIcons
                    name={item.icon}
                    size={18}
                    color="#FFFFFF"
                  />
                </View>

                <View style={styles.activityContent}>
                  <View style={styles.activityTopRow}>
                    <Text style={styles.activityUnitName} numberOfLines={1}>
                      {item.unitName}
                    </Text>
                    <View style={styles.activityTimeBadge}>
                      <MaterialCommunityIcons
                        name="clock-time-four-outline"
                        size={10}
                        color="#0284C7"
                      />
                      <Text style={styles.activityTimeText}>{item.time}</Text>
                    </View>
                  </View>

                  <Text style={styles.activityTindakanText} numberOfLines={1}>
                    {item.tindakan}
                  </Text>

                  <View style={styles.activityMetaRow}>
                    <View
                      style={[
                        styles.activityMetaPill,
                        { backgroundColor: "#E0F2FE" },
                      ]}
                    >
                      <Text
                        style={[
                          styles.activityMetaPillText,
                          { color: "#0284C7" },
                        ]}
                      >
                        {item.statusHasil}
                      </Text>
                    </View>

                    {item.teknisi ? (
                      <View style={styles.activityMetaPill}>
                        <Text style={styles.activityMetaPillText}>
                          {item.teknisi}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>
      </ScrollView>

      {/* MODAL RIWAYAT UNIT AC */}
      {selectedHistoryAC && (
        <ACHistoryModal
          visible={Boolean(selectedHistoryAC)}
          onClose={() => setSelectedHistoryAC(null)}
          ac={selectedHistoryAC}
        />
      )}

      {/* MODAL SCANNER QR CODE */}
      {showQRScanner && (
        <QRScannerModal
          visible={showQRScanner}
          onClose={() => setShowQRScanner(false)}
          acList={data}
          onScanSuccess={handleScanSuccess}
          role={user?.role || "mahasiswa"}
        />
      )}
    </View>
  );
}
