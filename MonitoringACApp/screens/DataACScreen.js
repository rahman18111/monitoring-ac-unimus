import React, { useState, useMemo } from "react";
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  StatusBar,
  StyleSheet,
  RefreshControl,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { getStyles } from "../styles/dataACStyle";
import API from "../services/api";
import AsyncStorage from "@react-native-async-storage/async-storage";
import ACHistoryModal from "../components/ACHistoryModal";
import QRScannerModal from "../components/QRScannerModal";
import { useAppTheme } from "../context/ThemeContext";

const STATUS_OPTIONS = [
  {
    key: "Beroperasi",
    label: "Beroperasi Normal",
    tag: "Normal & Dingin",
    desc: "Unit berfungsi prima, suhu stabil dan hembusan dingin lancar.",
    icon: "fan",
    color: "#10B981",
    bg: "rgba(16, 185, 129, 0.12)",
  },
  {
    key: "Perlu Service",
    label: "Perlu Service Rutin",
    tag: "Jadwal Berkala",
    desc: "Membutuhkan pembersihan filter atau servis berkala 90 hari.",
    icon: "alert-circle-outline",
    color: "#F59E0B",
    bg: "rgba(245, 158, 11, 0.12)",
  },
  {
    key: "Service",
    label: "Sedang Dalam Service",
    tag: "Penanganan Teknisi",
    desc: "Unit sedang diperiksa atau dalam pengerjaan pemeliharaan.",
    icon: "wrench-outline",
    color: "#0284C7",
    bg: "rgba(2, 132, 199, 0.12)",
  },
  {
    key: "Rusak",
    label: "Rusak / Nonaktif",
    tag: "Kendala Fatal",
    desc: "Kompresor mati total atau komponen utama mengalami kerusakan.",
    icon: "close-circle-outline",
    color: "#EF4444",
    bg: "rgba(239, 68, 68, 0.12)",
  },
];

export default function DataACScreen({
  user,
  acData = [],
  setAcData,
  onRefresh,
  loading = false,
}) {
  const { isDark } = useAppTheme();
  const styles = useMemo(() => getStyles(isDark), [isDark]);

  const userRole = String(user?.role || "").trim().toLowerCase();
  const isMahasiswa = ["mahasiswa", "pelapor", "user", "student"].includes(userRole);
  const isAdmin = userRole === "administrator";

  // MODAL STATES
  const [selectedHistoryUnit, setSelectedHistoryUnit] = useState(null);
  const [showScanner, setShowScanner] = useState(false);
  const [targetStatusUnit, setTargetStatusUnit] = useState(null);
  const [selectedNewStatus, setSelectedNewStatus] = useState("Beroperasi");
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // SEARCH & FILTER
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("Semua");

  const dataAC = useMemo(() => (Array.isArray(acData) ? acData.filter(Boolean) : []), [acData]);

  // STATUS HELPERS
  const normalizeStatus = (s) => String(s || "").trim().toLowerCase();
  const isOperating = (s) => ["beroperasi", "baik", "normal", "aktif"].includes(normalizeStatus(s));
  const isService = (s) => ["service", "servis", "sedang service", "perlu service"].includes(normalizeStatus(s));
  const isBroken = (s) => ["rusak", "error", "mati", "nonaktif"].includes(normalizeStatus(s));

  // COUNTER SUMMARY
  const totalAC = dataAC.length;
  const totalBeroperasi = dataAC.filter((i) => isOperating(i?.status)).length;
  const totalService = dataAC.filter((i) => isService(i?.status)).length;
  const totalRusak = dataAC.filter((i) => isBroken(i?.status)).length;

  // FILTERED DATA
  const filteredData = useMemo(() => {
    let result = [...dataAC];
    if (filter !== "Semua") {
      result = result.filter((item) => {
        if (filter === "Beroperasi") return isOperating(item?.status);
        if (filter === "Service") return isService(item?.status);
        if (filter === "Rusak") return isBroken(item?.status);
        return false;
      });
    }

    const keyword = search.toLowerCase().trim();
    if (keyword !== "") {
      result = result.filter((item) => {
        const str = `${item.kode_ac || ""} ${item.merk || ""} ${item.gedung || ""} ${item.ruangan || ""} ${item.status || ""}`.toLowerCase();
        return str.includes(keyword);
      });
    }
    return result;
  }, [dataAC, filter, search]);

  // FORMAT DATE AMAN (BEBAS ERROR DI ANDROID)
  const formatDate = (val) => {
    if (!val || val === "0000-00-00" || val === "null") return "-";
    try {
      const parts = String(val).split(" ")[0].split("-");
      if (parts.length === 3) {
        const year = parts[0];
        const monthNum = parseInt(parts[1], 10);
        const day = parts[2];
        const months = [
          "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
          "Jul", "Agu", "Sep", "Okt", "Nov", "Des"
        ];
        const monthName = months[monthNum - 1] || parts[1];
        return `${day} ${monthName} ${year}`;
      }
      const d = new Date(String(val).replace(" ", "T"));
      if (Number.isNaN(d.getTime())) return String(val);
      return d.toLocaleDateString();
    } catch {
      return String(val);
    }
  };

  // OPEN UBAH STATUS MODAL
  const openUbahStatusModal = (item) => {
    setTargetStatusUnit(item);
    setSelectedNewStatus(item.status || "Beroperasi");
  };

  // SUBMIT UBAH STATUS
  const handleSaveStatus = async () => {
    if (!targetStatusUnit) return;
    try {
      setUpdatingStatus(true);
      const res = await API.post("update_ac.php", {
        id: Number(targetStatusUnit.id),
        aksi: "update_status",
        status: selectedNewStatus,
        role: user?.role || "",
      });

      if (res?.data?.success) {
        Alert.alert("Status Diperbarui ✓", `Unit ${targetStatusUnit.kode_ac} berhasil diubah ke '${selectedNewStatus}'.`);
        if (setAcData) {
          setAcData((prev) =>
            prev.map((ac) => (ac.id === targetStatusUnit.id ? { ...ac, status: selectedNewStatus } : ac))
          );
        }
        setTargetStatusUnit(null);
        if (onRefresh) onRefresh();
      } else {
        Alert.alert("Gagal", res?.data?.message || "Gagal mengubah status unit AC.");
      }
    } catch (e) {
      Alert.alert("Error", "Gagal memperbarui status ke server.");
    } finally {
      setUpdatingStatus(false);
    }
  };

  // LAPORKAN KENDALA (MAHASISWA / PELAPOR)
  const handleLaporkanAC = (item) => {
    Alert.alert(
      "Laporkan Kendala AC",
      `Laporkan kendala unit ${item.kode_ac} di Gedung ${item.gedung}, Ruang ${item.ruangan}?`,
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Lanjut Laporkan",
          onPress: async () => {
            try {
              const res = await API.post("create_laporan_masalah.php", {
                user_id: Number(user?.id || 5),
                ac_id: Number(item.id),
                jenis_masalah: "AC Bermasalah",
                deskripsi: `Laporan langsung dari menu Data AC untuk unit ${item.kode_ac}.`,
              });
              if (res.data?.success) {
                Alert.alert(
                  "Laporan Terkirim ✓",
                  `Nomor Tiket: ${res.data.data?.nomor_tiket || "-"}\nStatus: Menunggu Validasi Admin`
                );
                if (onRefresh) onRefresh();
              } else {
                Alert.alert("Gagal", res.data?.message || "Gagal mengirimkan laporan.");
              }
            } catch (e) {
              Alert.alert(
                "Error",
                e?.response?.data?.message || "Gagal mengirimkan laporan ke server."
              );
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.container, isDark && { backgroundColor: "#0B1526" }]}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={onRefresh}
            colors={["#0284C7"]}
            tintColor="#0284C7"
          />
        }
      >
        {/* SEARCH BAR & SCANNER */}
        <View style={styles.searchRow}>
          <View style={styles.searchBox}>
            <MaterialCommunityIcons name="magnify" size={20} color={isDark ? "#64748B" : "#94A3B8"} />
            <TextInput
              style={styles.searchInput}
              placeholder="Cari kode, merk, gedung, ruangan..."
              placeholderTextColor={isDark ? "#64748B" : "#94A3B8"}
              value={search}
              onChangeText={setSearch}
            />
            {search.length > 0 && (
              <TouchableOpacity onPress={() => setSearch("")}>
                <MaterialCommunityIcons name="close-circle" size={16} color="#94A3B8" />
              </TouchableOpacity>
            )}
          </View>

          <TouchableOpacity style={styles.qrScanBtn} onPress={() => setShowScanner(true)}>
            <MaterialCommunityIcons name="qrcode-scan" size={18} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* FILTER BUTTONS */}
        <View style={styles.filterRow}>
          {["Semua", "Beroperasi", "Service", "Rusak"].map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.filterChip, filter === tab && styles.filterChipActive]}
              onPress={() => setFilter(tab)}
            >
              <Text style={[styles.filterChipText, filter === tab && styles.filterChipTextActive]}>
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* COUNTER STATS TILES */}
        <View style={styles.statsCardRow}>
          <View style={styles.statBox}>
            <Text style={styles.statBoxVal}>{totalAC}</Text>
            <Text style={styles.statBoxLbl}>Total AC</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={[styles.statBoxVal, { color: "#10B981" }]}>{totalBeroperasi}</Text>
            <Text style={styles.statBoxLbl}>Beroperasi</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={[styles.statBoxVal, { color: "#0284C7" }]}>{totalService}</Text>
            <Text style={styles.statBoxLbl}>Service</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={[styles.statBoxVal, { color: "#EF4444" }]}>{totalRusak}</Text>
            <Text style={styles.statBoxLbl}>Rusak</Text>
          </View>
        </View>

        {/* HEADER DAFTAR */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>DAFTAR UNIT AC</Text>
          <Text style={styles.sectionCounter}>{filteredData.length} unit ditampilkan</Text>
        </View>

        {/* AC CARD LIST */}
        {loading ? (
          <View style={styles.emptyContainer}>
            <ActivityIndicator size="large" color="#0284C7" />
            <Text style={styles.emptyText}>Memuat data unit AC...</Text>
          </View>
        ) : filteredData.length === 0 ? (
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons name="air-conditioner" size={48} color={isDark ? "#334155" : "#CBD5E1"} />
            <Text style={styles.emptyText}>Tidak ada data AC yang sesuai.</Text>
            {onRefresh && (
              <TouchableOpacity
                onPress={onRefresh}
                activeOpacity={0.8}
                style={{
                  marginTop: 12,
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                  backgroundColor: "#0284C7",
                  borderRadius: 10,
                }}
              >
                <Text style={{ color: "#FFFFFF", fontWeight: "700", fontSize: 13 }}>
                  Muat Ulang Data
                </Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          filteredData.map((item, index) => {
            const st = item.status || "Beroperasi";
            const isNormal = isOperating(st);
            const isBrokenUnit = isBroken(st);

            return (
              <View key={item.id || item.kode_ac || index} style={styles.acCard}>
                {/* CARD HEADER */}
                <View style={styles.cardHeader}>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                      <Text style={styles.cardKode}>{item.kode_ac}</Text>
                      <View style={styles.idBadge}>
                        <Text style={styles.idBadgeText}>ID #{item.id}</Text>
                      </View>
                    </View>
                    <Text style={styles.cardLocation}>
                      Gedung {item.gedung} • Lt. {item.lantai} • R. {item.ruangan}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.cardStatusBadge,
                      isNormal ? styles.bgGreen : isBrokenUnit ? styles.bgRed : styles.bgAmber,
                    ]}
                  >
                    <Text
                      style={[
                        styles.cardStatusText,
                        isNormal ? { color: "#10B981" } : isBrokenUnit ? { color: "#EF4444" } : { color: "#D97706" },
                      ]}
                    >
                      {st}
                    </Text>
                  </View>
                </View>

                {/* SPEC GRID */}
                <View style={styles.specGrid}>
                  <View style={styles.specCol}>
                    <Text style={styles.specLbl}>Merek</Text>
                    <Text style={styles.specVal}>{item.merk || "-"}</Text>
                  </View>
                  <View style={styles.specCol}>
                    <Text style={styles.specLbl}>Kapasitas</Text>
                    <Text style={styles.specVal}>{item.kapasitas || item.pk || "2"} PK</Text>
                  </View>
                  <View style={styles.specCol}>
                    <Text style={styles.specLbl}>Service Terakhir</Text>
                    <Text style={styles.specVal}>{formatDate(item.tanggal_service_terakhir)}</Text>
                  </View>
                  <View style={styles.specCol}>
                    <Text style={styles.specLbl}>Service Berikutnya</Text>
                    <Text style={[styles.specVal, { color: "#0284C7", fontWeight: "700" }]}>
                      {formatDate(item.tanggal_service_berikutnya)}
                    </Text>
                  </View>
                </View>

                {/* CARD ACTIONS ROW */}
                <View style={styles.cardActionRow}>
                  {/* BUTTON RIWAYAT UNIT */}
                  <TouchableOpacity
                    style={styles.btnRiwayat}
                    onPress={() => setSelectedHistoryUnit(item)}
                    activeOpacity={0.8}
                  >
                    <MaterialCommunityIcons name="history" size={15} color="#0284C7" />
                    <Text style={styles.btnRiwayatText}>Riwayat Unit</Text>
                  </TouchableOpacity>

                  {/* BUTTON UBAH STATUS (ADMIN ONLY) ATAU LAPOR (MAHASISWA) */}
                  {isMahasiswa ? (
                    <TouchableOpacity
                      style={[styles.btnActionPrimary, { backgroundColor: "#D97706" }]}
                      onPress={() => handleLaporkanAC(item)}
                      activeOpacity={0.8}
                    >
                      <MaterialCommunityIcons name="alert-circle-outline" size={15} color="#FFFFFF" />
                      <Text style={styles.btnActionPrimaryText}>Lapor Kendala</Text>
                    </TouchableOpacity>
                  ) : isAdmin ? (
                    <TouchableOpacity
                      style={styles.btnActionPrimary}
                      onPress={() => openUbahStatusModal(item)}
                      activeOpacity={0.8}
                    >
                      <MaterialCommunityIcons name="swap-horizontal" size={15} color="#FFFFFF" />
                      <Text style={styles.btnActionPrimaryText}>Ubah Status</Text>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity
                      style={styles.btnActionPrimary}
                      onPress={() => setShowScanner(true)}
                      activeOpacity={0.8}
                    >
                      <MaterialCommunityIcons name="qrcode-scan" size={15} color="#FFFFFF" />
                      <Text style={styles.btnActionPrimaryText}>Scan QR</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      {/* =======================================================
          MODAL UBAH STATUS OPERASIONAL AC (CUSTOM STYLED)
      ======================================================= */}
      {targetStatusUnit && (
        <Modal visible={!!targetStatusUnit} transparent animationType="slide" onRequestClose={() => setTargetStatusUnit(null)}>
          <View style={modalStyles.overlay}>
            <View style={[modalStyles.container, isDark && modalStyles.containerDark]}>
              {/* MODAL HEADER */}
              <View style={modalStyles.headerRow}>
                <View style={{ flex: 1 }}>
                  <Text style={[modalStyles.title, isDark && { color: "#FFFFFF" }]}>Ubah Status Operasional AC</Text>
                  <Text style={modalStyles.subtitle}>
                    {targetStatusUnit.kode_ac} • Gedung {targetStatusUnit.gedung} - Ruang {targetStatusUnit.ruangan}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => setTargetStatusUnit(null)} style={modalStyles.closeBtn}>
                  <MaterialCommunityIcons name="close" size={20} color={isDark ? "#FFFFFF" : "#64748B"} />
                </TouchableOpacity>
              </View>

              {/* OPTIONS CARDS */}
              <Text style={modalStyles.sectionPrompt}>Pilih kondisi operasional unit saat ini:</Text>
              <View style={modalStyles.optionsList}>
                {STATUS_OPTIONS.map((opt) => {
                  const isSelected = selectedNewStatus === opt.key;
                  return (
                    <TouchableOpacity
                      key={opt.key}
                      style={[
                        modalStyles.optionCard,
                        isDark && modalStyles.optionCardDark,
                        isSelected && { borderColor: opt.color, backgroundColor: opt.bg },
                      ]}
                      onPress={() => setSelectedNewStatus(opt.key)}
                      activeOpacity={0.8}
                    >
                      <View style={[modalStyles.optionIconBox, { backgroundColor: opt.color }]}>
                        <MaterialCommunityIcons name={opt.icon} size={20} color="#FFFFFF" />
                      </View>
                      <View style={{ flex: 1 }}>
                        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                          <Text style={[modalStyles.optionLabel, isDark && { color: "#FFFFFF" }]}>{opt.label}</Text>
                          <Text style={[modalStyles.optionTag, { color: opt.color }]}>{opt.tag}</Text>
                        </View>
                        <Text style={modalStyles.optionDesc}>{opt.desc}</Text>
                      </View>
                      <View style={[modalStyles.radioCircle, isSelected && { borderColor: opt.color }]}>
                        {isSelected && <View style={[modalStyles.radioInner, { backgroundColor: opt.color }]} />}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* ACTION BUTTONS */}
              <View style={modalStyles.btnRow}>
                <TouchableOpacity
                  style={[modalStyles.btnSubmit, updatingStatus && { opacity: 0.7 }]}
                  onPress={handleSaveStatus}
                  disabled={updatingStatus}
                >
                  <MaterialCommunityIcons name="check" size={18} color="#FFFFFF" />
                  <Text style={modalStyles.btnSubmitText}>
                    {updatingStatus ? "Menyimpan Perubahan..." : "Simpan Status Baru"}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity style={modalStyles.btnCancel} onPress={() => setTargetStatusUnit(null)}>
                  <Text style={modalStyles.btnCancelText}>Batal</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}

      {/* RIWAYAT AC MODAL */}
      {selectedHistoryUnit && (
        <ACHistoryModal
          visible={!!selectedHistoryUnit}
          onClose={() => setSelectedHistoryUnit(null)}
          ac={selectedHistoryUnit}
          user={user}
          onUpdated={onRefresh}
        />
      )}

      {/* QR SCANNER MODAL */}
      <QRScannerModal
        visible={showScanner}
        onClose={() => setShowScanner(false)}
        acList={acData}
        onScanSuccess={(scannedAC) => {
          setSelectedHistoryUnit(scannedAC);
          if (scannedAC.kode_ac) setSearch(scannedAC.kode_ac);
          AsyncStorage.setItem("@last_opened_ac_unit", JSON.stringify(scannedAC)).catch(() => {});
        }}
        role={user?.role}
      />
    </SafeAreaView>
  );
}

// MODAL UBAH STATUS STYLES
const modalStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.65)",
    justifyContent: "flex-end",
  },
  container: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: "rgba(186, 230, 253, 0.9)",
  },
  containerDark: {
    backgroundColor: "#0F172A",
    borderColor: "rgba(56, 189, 248, 0.3)",
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  title: {
    fontSize: 15,
    fontWeight: "600",
    color: "#0F172A",
  },
  subtitle: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 2,
  },
  closeBtn: {
    padding: 4,
    borderRadius: 16,
    backgroundColor: "rgba(148, 163, 184, 0.15)",
  },
  sectionPrompt: {
    fontSize: 11,
    fontWeight: "700",
    color: "#64748B",
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  optionsList: {
    gap: 8,
    marginBottom: 14,
  },
  optionCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#F8FAFC",
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    padding: 10,
  },
  optionCardDark: {
    backgroundColor: "#1E293B",
    borderColor: "#334155",
  },
  optionIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  optionLabel: {
    fontSize: 12.5,
    fontWeight: "600",
    color: "#0F172A",
  },
  optionTag: {
    fontSize: 10,
    fontWeight: "700",
  },
  optionDesc: {
    fontSize: 10,
    color: "#64748B",
    marginTop: 2,
  },
  radioCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: "#CBD5E1",
    alignItems: "center",
    justifyContent: "center",
  },
  radioInner: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  btnRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 4,
  },
  btnSubmit: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#0284C7",
    paddingVertical: 11,
    borderRadius: 10,
  },
  btnSubmitText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
  btnCancel: {
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    alignItems: "center",
    justifyContent: "center",
  },
  btnCancelText: {
    color: "#64748B",
    fontSize: 12,
    fontWeight: "600",
  },
});
