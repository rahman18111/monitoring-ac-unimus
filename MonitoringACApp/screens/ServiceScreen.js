import React, { useMemo, useState, useEffect, useCallback } from "react";
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StatusBar,
  RefreshControl,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import API from "../services/api";
import { getStyles } from "../styles/serviceStyle";
import ACHistoryModal from "../components/ACHistoryModal";
import DetailLaporanMobileModal from "../components/DetailLaporanMobileModal";
import QRScannerModal from "../components/QRScannerModal";
import { useAppTheme } from "../context/ThemeContext";
import { getRoleStatusDisplay } from "../utils/statusHelper";

export default function ServiceScreen({
  user,
  acData = [],
  onUpdateAC,
  loading: mainLoading = false,
  mode = "tugas", // 'tugas' | 'riwayat' | 'laporan_masuk' | 'penugasan' | 'validasi_hasil'
}) {
  const { isDark } = useAppTheme();
  const styles = useMemo(() => getStyles(isDark), [isDark]);
  const rawRole = String(user?.role || "petugas").trim().toLowerCase();
  const role = rawRole === "teknisi" ? "petugas" : rawRole;

  // TOP SEGMENTED TAB ('tugas' | 'jadwal')
  const [activeTab, setActiveTab] = useState("tugas");

  // STATE REPAIR TICKETS
  const [reports, setReports] = useState([]);
  const [loadingReports, setLoadingReports] = useState(false);
  const [ticketFilter, setTicketFilter] = useState("Semua");
  const [ticketSearch, setTicketSearch] = useState("");
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const [showScannerModal, setShowScannerModal] = useState(false);

  // STATE JADWAL SERVIS BERKALA
  const [scheduleSearch, setScheduleSearch] = useState("");
  const [scheduleFilter, setScheduleFilter] = useState("Semua");
  const [selectedHistoryAC, setSelectedHistoryAC] = useState(null);

  useEffect(() => {
    setActiveTab("tugas");
    setTicketFilter("Semua");
  }, [mode]);

  // STATUS HELPERS
  const normalizeStatus = (s) => String(s || "").trim().toLowerCase();
  const isNeedService = (s) => ["perlu service", "perlu servis"].includes(normalizeStatus(s));
  const isService = (s) => ["service", "servis", "dalam service", "dalam servis", "perbaikan"].includes(normalizeStatus(s));

  // FORMAT DATE
  const formatDate = (val) => {
    if (!val) return "-";
    const d = new Date(String(val).replace(" ", "T"));
    if (Number.isNaN(d.getTime())) return val;
    return d.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // SERVICE SCHEDULE STATUS
  const getScheduleStatus = (dateString) => {
    if (!dateString) return "none";
    const d = new Date(String(dateString).replace(" ", "T"));
    if (Number.isNaN(d.getTime())) return "none";
    d.setHours(0, 0, 0, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const diffDays = Math.ceil((d.getTime() - today.getTime()) / (1000 * 3600 * 24));
    if (diffDays < 0) return "overdue";
    if (diffDays === 0) return "today";
    if (diffDays <= 7) return "soon";
    return "upcoming";
  };

  // LOAD REPAIR TICKETS FROM DATABASE
  const loadReports = useCallback(async () => {
    try {
      setLoadingReports(true);
      const queryParts = [];
      if (role === "petugas") {
        queryParts.push("role=petugas");
        if (user?.id) queryParts.push(`teknisi_id=${encodeURIComponent(user.id)}`);
      } else if (role === "mahasiswa") {
        queryParts.push("role=mahasiswa");
        if (user?.id) queryParts.push(`user_id=${encodeURIComponent(user.id)}`);
      } else {
        queryParts.push("role=administrator");
      }

      const res = await API.get(`get_laporan_masalah.php?${queryParts.join("&")}`);
      if (res.data?.success) {
        setReports(Array.isArray(res.data.data) ? res.data.data : []);
      } else {
        setReports([]);
      }
    } catch (err) {
      console.log("LOAD REPORTS ERROR:", err);
      setReports([]);
    } finally {
      setLoadingReports(false);
    }
  }, [role, user?.id]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  // REFRESH ALL
  const handleRefresh = async () => {
    await loadReports();
    if (onUpdateAC) await onUpdateAC();
  };

  // MODE-SCOPED REPORTS
  const scopedReports = useMemo(() => {
    if (mode === "riwayat") {
      return reports.filter((t) => t.status === "Selesai" || t.status === "Menunggu Validasi Hasil Perbaikan");
    }
    if (mode === "laporan_masuk") {
      return reports.filter((t) => t.status === "Menunggu Validasi Admin" || t.status === "Menunggu" || t.status === "Ditolak");
    }
    if (mode === "penugasan") {
      return reports.filter((t) =>
        ["Menunggu Validasi Admin", "Ditugaskan", "Dalam Perjalanan", "Dalam Pemeriksaan", "Menunggu Validasi Temuan & Biaya", "Dalam Perbaikan", "Perlu Perbaikan Ulang"].includes(t.status)
      );
    }
    if (mode === "validasi_hasil") {
      return reports.filter((t) =>
        t.status === "Menunggu Validasi Hasil Perbaikan" ||
        t.status === "Menunggu Validasi Temuan & Biaya" ||
        t.status === "Selesai"
      );
    }
    if (mode === "tugas" && role === "petugas") {
      return reports.filter((t) => t.status !== "Selesai" && t.status !== "Ditolak");
    }
    return reports;
  }, [reports, mode, role]);

  // FILTERED TICKETS
  const filteredTickets = useMemo(() => {
    let result = [...scopedReports];

    // Status filter
    if (ticketFilter !== "Semua") {
      result = result.filter((t) => {
        if (ticketFilter === "Tugas Baru" || ticketFilter === "Ditugaskan") return t.status === "Ditugaskan";
        if (ticketFilter === "Dalam Perjalanan") return t.status === "Dalam Perjalanan";
        if (ticketFilter === "Pemeriksaan")
          return t.status === "Dalam Pemeriksaan" || t.status === "Menunggu Validasi Temuan & Biaya";
        if (ticketFilter === "Diperbaiki" || ticketFilter === "Dalam Pengerjaan")
          return (
            t.status === "Dalam Pemeriksaan" ||
            t.status === "Menunggu Validasi Temuan & Biaya" ||
            t.status === "Dalam Perbaikan"
          );
        if (ticketFilter === "Perlu Revisi") return t.status === "Perlu Perbaikan Ulang";
        if (ticketFilter === "Menunggu Validasi")
          return (
            t.status === "Menunggu Validasi Admin" ||
            t.status === "Menunggu Validasi Temuan & Biaya" ||
            t.status === "Menunggu Validasi Hasil Perbaikan"
          );
        if (ticketFilter === "Selesai") return t.status === "Selesai";
        return true;
      });
    }

    // Search keyword
    const q = ticketSearch.toLowerCase().trim();
    if (q) {
      result = result.filter((t) => {
        const text = `${t.nomor_tiket || ""} ${t.kode_ac || ""} ${t.gedung || ""} ${t.ruangan || ""} ${t.jenis_masalah || ""} ${t.nama_pelapor || ""}`.toLowerCase();
        return text.includes(q);
      });
    }

    return result;
  }, [scopedReports, ticketFilter, ticketSearch]);

  // JADWAL DATA & COUNTERS
  const serviceData = useMemo(() => (Array.isArray(acData) ? acData.filter(Boolean) : []), [acData]);
  const totalAC = serviceData.length;
  const totalPerluService = serviceData.filter((i) => isNeedService(i?.status)).length;
  const totalSedangService = serviceData.filter((i) => isService(i?.status)).length;
  const totalTerlewat = serviceData.filter((i) => getScheduleStatus(i?.tanggal_service_berikutnya) === "overdue").length;

  // FILTERED JADWAL
  const filteredSchedule = useMemo(() => {
    let result = [...serviceData];

    if (scheduleFilter !== "Semua") {
      result = result.filter((item) => {
        const sch = getScheduleStatus(item?.tanggal_service_berikutnya);
        if (scheduleFilter === "Perlu Service") return isNeedService(item?.status);
        if (scheduleFilter === "Sedang Service") return isService(item?.status);
        if (scheduleFilter === "Jadwal Dekat") return sch === "today" || sch === "soon";
        if (scheduleFilter === "Terlewat") return sch === "overdue";
        return true;
      });
    }

    const keyword = scheduleSearch.toLowerCase().trim();
    if (keyword !== "") {
      result = result.filter((item) => {
        const str = `${item.kode_ac || ""} ${item.merk || ""} ${item.gedung || ""} ${item.ruangan || ""} ${item.status || ""}`.toLowerCase();
        return str.includes(keyword);
      });
    }

    return result;
  }, [serviceData, scheduleFilter, scheduleSearch]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />

      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={loadingReports || mainLoading}
            onRefresh={handleRefresh}
            colors={["#0284C7"]}
          />
        }
      >
        {/* HEADER RINGKAS SESUAI MODE */}
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.title}>
                {mode === "riwayat"
                  ? "Riwayat Pekerjaan"
                  : mode === "laporan_masuk"
                  ? "Laporan Masuk"
                  : mode === "penugasan"
                  ? "Penugasan Teknisi"
                  : mode === "validasi_hasil"
                  ? "Validasi Hasil Perbaikan"
                  : role === "petugas"
                  ? "Tugas Saya"
                  : "Kelola Tiket AC"}
              </Text>
              <Text style={styles.subtitle}>
                {mode === "riwayat"
                  ? "Daftar pekerjaan perbaikan yang telah selesai"
                  : mode === "laporan_masuk"
                  ? "Periksa & validasi laporan kerusakan baru"
                  : mode === "penugasan"
                  ? "Tentukan teknisi dan pantau pengerjaan"
                  : mode === "validasi_hasil"
                  ? "Verifikasi hasil pekerjaan sebelum unit beroperasi"
                  : "Pindai QR unit di lokasi untuk memulai pemeriksaan"}
              </Text>
            </View>
          </View>
        </View>

        {/* ==================================================
            KONTEN TAB 1: TUGAS PERBAIKAN / VALIDASI TIKET
        ================================================== */}
        {activeTab === "tugas" && (
          <View>
            {/* SEARCH BAR TIKET */}
            <View style={styles.searchBox}>
              <MaterialCommunityIcons name="magnify" size={20} color={isDark ? "#64748B" : "#94A3B8"} />
              <TextInput
                style={styles.searchInput}
                placeholder="Cari nomor tiket, kode AC, keluhan..."
                placeholderTextColor={isDark ? "#64748B" : "#94A3B8"}
                value={ticketSearch}
                onChangeText={setTicketSearch}
              />
              {ticketSearch.length > 0 && (
                <TouchableOpacity onPress={() => setTicketSearch("")}>
                  <MaterialCommunityIcons name="close-circle" size={16} color="#94A3B8" />
                </TouchableOpacity>
              )}
              <TouchableOpacity
                onPress={() => setShowScannerModal(true)}
                style={{ padding: 4, marginLeft: 6 }}
                activeOpacity={0.7}
              >
                <MaterialCommunityIcons name="qrcode-scan" size={18} color="#0284C7" />
              </TouchableOpacity>
            </View>

            {/* FILTER BUTTONS TIKET */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
              <View style={{ flexDirection: "row", gap: 6 }}>
                {(role === "petugas" && mode === "tugas"
                  ? ["Semua", "Tugas Baru", "Dalam Perjalanan", "Pemeriksaan", "Diperbaiki", "Perlu Revisi"]
                  : ["Semua", "Menunggu Validasi", "Ditugaskan", "Dalam Pengerjaan", "Perlu Revisi", "Selesai"]
                ).map((tab) => (
                  <TouchableOpacity
                    key={tab}
                    style={[styles.filterButton, ticketFilter === tab && styles.filterButtonActive]}
                    onPress={() => setTicketFilter(tab)}
                  >
                    <Text style={[styles.filterButtonText, ticketFilter === tab && styles.filterButtonTextActive]}>
                      {tab}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            {/* COUNTER TILES TIKET */}
            <View style={styles.counterRow}>
              <View style={styles.counterBox}>
                <Text style={styles.counterVal}>{scopedReports.length}</Text>
                <Text style={styles.counterLbl}>Total</Text>
              </View>
              <View style={styles.counterBox}>
                <Text style={[styles.counterVal, { color: "#0284C7" }]}>
                  {scopedReports.filter((r) => r.status === "Ditugaskan" || r.status === "Menunggu Validasi Admin").length}
                </Text>
                <Text style={styles.counterLbl}>{role === "petugas" ? "Tugas Baru" : "Antrian"}</Text>
              </View>
              <View style={styles.counterBox}>
                <Text style={[styles.counterVal, { color: "#F59E0B" }]}>
                  {scopedReports.filter((r) => ["Dalam Perjalanan", "Dalam Pemeriksaan", "Dalam Perbaikan"].includes(r.status)).length}
                </Text>
                <Text style={styles.counterLbl}>Proses</Text>
              </View>
              <View style={styles.counterBox}>
                <Text style={[styles.counterVal, { color: "#10B981" }]}>
                  {scopedReports.filter((r) => r.status === "Selesai").length}
                </Text>
                <Text style={styles.counterLbl}>Selesai</Text>
              </View>
            </View>

            {/* TICKET LIST */}
            {loadingReports ? (
              <View style={styles.emptyBox}>
                <ActivityIndicator size="large" color="#0284C7" />
                <Text style={styles.emptyText}>Memuat tugas perbaikan AC...</Text>
              </View>
            ) : filteredTickets.length === 0 ? (
              <View style={styles.emptyBox}>
                <MaterialCommunityIcons name="checkbox-marked-circle-outline" size={46} color={isDark ? "#334155" : "#CBD5E1"} />
                <Text style={styles.emptyText}>
                  {role === "petugas"
                    ? "Tidak ada tugas perbaikan aktif yang ditugaskan kepada Anda saat ini."
                    : "Tidak ada tiket laporan pada kategori ini."}
                </Text>
              </View>
            ) : (
              filteredTickets.map((ticket) => {
                const stDisplay = getRoleStatusDisplay(ticket.status, role);
                const hasRevisi = ticket.status === "Perlu Perbaikan Ulang" && ticket.catatan_revisi_admin;
                const hasInstruksi = ticket.instruksi_admin && ticket.instruksi_admin.trim() !== "";

                return (
                  <View key={ticket.id} style={styles.ticketCard}>
                    {/* TICKET HEADER */}
                    <View style={styles.ticketHeader}>
                      <View>
                        <View style={styles.ticketNoRow}>
                          <MaterialCommunityIcons name="ticket-confirmation-outline" size={15} color="#0284C7" />
                          <Text style={styles.ticketNoText}>{ticket.nomor_tiket || `#${ticket.id}`}</Text>
                        </View>
                        <Text style={styles.ticketDateText}>{formatDate(ticket.tanggal_lapor || ticket.created_at)}</Text>
                      </View>

                      <View style={[styles.statusBadge, { backgroundColor: stDisplay.bg, borderColor: stDisplay.border, borderWidth: 1 }]}>
                        <Text style={[styles.statusText, { color: stDisplay.color }]}>{stDisplay.label}</Text>
                      </View>
                    </View>

                    {/* UNIT INFO */}
                    <View style={styles.unitBox}>
                      <MaterialCommunityIcons name="snowflake" size={24} color="#0284C7" style={{ marginRight: 8 }} />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.unitCode}>{ticket.kode_ac || "Unit AC UNIMUS"}</Text>
                        <Text style={styles.unitLocation}>
                          Gedung {ticket.gedung || "-"} • Lt. {ticket.lantai || "-"} • Ruang {ticket.ruangan || "-"}
                        </Text>
                      </View>
                    </View>

                    {/* PROBLEM DETAILS */}
                    <View style={styles.problemBox}>
                      <Text style={styles.problemTitle}>{ticket.jenis_masalah || "Kendala AC"}</Text>
                      <Text style={styles.problemDesc} numberOfLines={3}>
                        {ticket.deskripsi || "Tidak ada deskripsi keluhan tambahan."}
                      </Text>
                      <Text style={styles.pelaporInfo}>
                        Pelapor: {ticket.nama_pelapor || "Mahasiswa / Civitas"}
                      </Text>
                    </View>

                    {/* INSTRUKSI ADMIN CALLOUT */}
                    {hasInstruksi && (
                      <View style={[styles.calloutBox, styles.calloutAmber]}>
                        <MaterialCommunityIcons name="information" size={15} color="#D97706" />
                        <Text style={[styles.calloutText, { color: "#B45309" }]}>
                          Instruksi Admin: {ticket.instruksi_admin}
                        </Text>
                      </View>
                    )}

                    {/* REVISI ADMIN CALLOUT */}
                    {hasRevisi && (
                      <View style={[styles.calloutBox, styles.calloutRed]}>
                        <MaterialCommunityIcons name="alert-circle" size={15} color="#DC2626" />
                        <Text style={[styles.calloutText, { color: "#B91C1C" }]}>
                          Catatan Revisi Perbaikan Ulang: {ticket.catatan_revisi_admin}
                        </Text>
                      </View>
                    )}

                    {/* ACTION BUTTONS */}
                    <View style={styles.actionRow}>
                      <TouchableOpacity
                        style={styles.btnPrimary}
                        onPress={() => setSelectedTicketId(ticket.id)}
                        activeOpacity={0.85}
                      >
                        <MaterialCommunityIcons
                          name={role === "petugas" ? "wrench" : role === "administrator" ? "shield-check" : "eye"}
                          size={15}
                          color="#FFFFFF"
                        />
                        <Text style={styles.btnPrimaryText}>
                          {role === "petugas"
                            ? ticket.status === "Selesai"
                              ? "Lihat Detail Pekerjaan"
                              : "Buka & Kerjakan Perbaikan"
                            : role === "administrator"
                            ? "Validasi & Kelola Tiket"
                            : "Tracking Detail Tiket"}
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.btnSecondary}
                        onPress={() => {
                          // Find AC item in acData
                          const acMatch = acData.find((a) => String(a.id) === String(ticket.ac_id)) || {
                            id: ticket.ac_id,
                            kode_ac: ticket.kode_ac,
                            gedung: ticket.gedung,
                            lantai: ticket.lantai,
                            ruangan: ticket.ruangan,
                          };
                          setSelectedHistoryAC(acMatch);
                        }}
                        activeOpacity={0.8}
                      >
                        <MaterialCommunityIcons name="history" size={15} color={isDark ? "#38BDF8" : "#0284C7"} />
                        <Text style={styles.btnSecondaryText}>Riwayat Unit</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })
            )}
          </View>
        )}

        {/* ==================================================
            KONTEN TAB 2: JADWAL SERVIS BERKALA
        ================================================== */}
        {activeTab === "jadwal" && (
          <View>
            {/* SEARCH BAR JADWAL */}
            <View style={styles.searchBox}>
              <MaterialCommunityIcons name="magnify" size={20} color={isDark ? "#64748B" : "#94A3B8"} />
              <TextInput
                style={styles.searchInput}
                placeholder="Cari kode AC, merk, ruangan..."
                placeholderTextColor={isDark ? "#64748B" : "#94A3B8"}
                value={scheduleSearch}
                onChangeText={setScheduleSearch}
              />
              {scheduleSearch.length > 0 && (
                <TouchableOpacity onPress={() => setScheduleSearch("")}>
                  <MaterialCommunityIcons name="close-circle" size={16} color="#94A3B8" />
                </TouchableOpacity>
              )}
            </View>

            {/* FILTER BUTTONS JADWAL */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
              <View style={{ flexDirection: "row", gap: 6 }}>
                {["Semua", "Perlu Service", "Sedang Service", "Jadwal Dekat", "Terlewat"].map((tab) => (
                  <TouchableOpacity
                    key={tab}
                    style={[styles.filterButton, scheduleFilter === tab && styles.filterButtonActive]}
                    onPress={() => setScheduleFilter(tab)}
                  >
                    <Text style={[styles.filterButtonText, scheduleFilter === tab && styles.filterButtonTextActive]}>
                      {tab}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            {/* COUNTER TILES JADWAL */}
            <View style={styles.counterRow}>
              <View style={styles.counterBox}>
                <Text style={styles.counterVal}>{totalAC}</Text>
                <Text style={styles.counterLbl}>Total Unit</Text>
              </View>
              <View style={styles.counterBox}>
                <Text style={[styles.counterVal, { color: "#F59E0B" }]}>{totalPerluService}</Text>
                <Text style={styles.counterLbl}>Perlu Service</Text>
              </View>
              <View style={styles.counterBox}>
                <Text style={[styles.counterVal, { color: "#0284C7" }]}>{totalSedangService}</Text>
                <Text style={styles.counterLbl}>Sedang Service</Text>
              </View>
              <View style={styles.counterBox}>
                <Text style={[styles.counterVal, { color: "#EF4444" }]}>{totalTerlewat}</Text>
                <Text style={styles.counterLbl}>Terlewat</Text>
              </View>
            </View>

            {/* SCHEDULE LIST */}
            {mainLoading ? (
              <View style={styles.emptyBox}>
                <ActivityIndicator size="large" color="#0284C7" />
                <Text style={styles.emptyText}>Memuat jadwal pemeliharaan AC...</Text>
              </View>
            ) : filteredSchedule.length === 0 ? (
              <View style={styles.emptyBox}>
                <MaterialCommunityIcons name="wrench-clock-outline" size={46} color={isDark ? "#334155" : "#CBD5E1"} />
                <Text style={styles.emptyText}>Tidak ada data unit pada filter ini.</Text>
              </View>
            ) : (
              filteredSchedule.map((item) => {
                const st = item.status || "Beroperasi";
                const isNeed = isNeedService(st);
                const isSedang = isService(st);
                const sch = getScheduleStatus(item.tanggal_service_berikutnya);

                return (
                  <View key={item.id} style={styles.serviceCard}>
                    {/* CARD HEADER */}
                    <View style={styles.cardHeader}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.unitCode}>{item.kode_ac}</Text>
                        <Text style={styles.unitLocation}>
                          Gedung {item.gedung} • Lt. {item.lantai} • Ruang {item.ruangan}
                        </Text>
                      </View>

                      <View
                        style={[
                          styles.statusBadge,
                          isSedang ? styles.badgeBlue : isNeed ? styles.badgeAmber : styles.badgeGreen,
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusText,
                            isSedang ? { color: "#0284C7" } : isNeed ? { color: "#D97706" } : { color: "#16A34A" },
                          ]}
                        >
                          {st}
                        </Text>
                      </View>
                    </View>

                    {/* SCHEDULE BANNER */}
                    <View
                      style={[
                        styles.scheduleBanner,
                        sch === "overdue"
                          ? styles.bannerRed
                          : sch === "today" || sch === "soon"
                          ? styles.bannerAmber
                          : styles.bannerBlue,
                      ]}
                    >
                      <MaterialCommunityIcons
                        name={sch === "overdue" ? "alert-circle" : "calendar-clock"}
                        size={15}
                        color={sch === "overdue" ? "#EF4444" : sch === "today" ? "#D97706" : "#0284C7"}
                      />
                      <Text
                        style={[
                          styles.scheduleBannerText,
                          { color: sch === "overdue" ? "#EF4444" : sch === "today" ? "#D97706" : "#0284C7" },
                        ]}
                      >
                        {sch === "overdue"
                          ? `Jadwal Terlewat: ${formatDate(item.tanggal_service_berikutnya)}`
                          : sch === "today"
                          ? "Jadwal Service Hari Ini!"
                          : `Service Berikutnya: ${formatDate(item.tanggal_service_berikutnya)}`}
                      </Text>
                    </View>

                    {/* DATES META */}
                    <View style={styles.metaGrid}>
                      <View style={styles.metaCol}>
                        <Text style={styles.metaLbl}>Service Terakhir</Text>
                        <Text style={styles.metaVal}>{formatDate(item.tanggal_service_terakhir)}</Text>
                      </View>
                      <View style={styles.metaCol}>
                        <Text style={styles.metaLbl}>Interval Rutin</Text>
                        <Text style={styles.metaVal}>{item.interval_service || 90} hari</Text>
                      </View>
                    </View>

                    {/* ACTION ROW */}
                    <View style={styles.actionRow}>
                      <TouchableOpacity
                        style={styles.btnPrimary}
                        onPress={() => setSelectedHistoryAC(item)}
                        activeOpacity={0.8}
                      >
                        <MaterialCommunityIcons name="history" size={15} color="#FFFFFF" />
                        <Text style={styles.btnPrimaryText}>Buka Riwayat Pemeliharaan Unit</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })
            )}
          </View>
        )}
      </ScrollView>

      {/* DETAIL & WORKFLOW MODAL */}
      {selectedTicketId && (
        <DetailLaporanMobileModal
          visible={!!selectedTicketId}
          onClose={() => setSelectedTicketId(null)}
          laporanId={selectedTicketId}
          user={user}
          onUpdated={handleRefresh}
          onOpenHistory={(ac) => setSelectedHistoryAC(ac)}
        />
      )}

      {/* RIWAYAT AC TERPUSAT MODAL */}
      {selectedHistoryAC && (
        <ACHistoryModal
          visible={!!selectedHistoryAC}
          onClose={() => setSelectedHistoryAC(null)}
          ac={selectedHistoryAC}
          user={user}
          onUpdated={handleRefresh}
        />
      )}

      {/* QR SCANNER MODAL */}
      {showScannerModal && (
        <QRScannerModal
          visible={showScannerModal}
          onClose={() => setShowScannerModal(false)}
          acList={acData}
          role={role}
          onScanSuccess={(scannedAC) => {
            setShowScannerModal(false);
            const kode = scannedAC.kode_ac || scannedAC.kode || "";
            const matchingTicket = reports.find(
              (r) =>
                String(r.kode_ac).toUpperCase() === String(kode).toUpperCase() ||
                String(r.ac_id) === String(scannedAC.id)
            );
            if (matchingTicket) {
              setSelectedTicketId(matchingTicket.id);
            } else {
              setTicketSearch(kode);
            }
          }}
        />
      )}
    </SafeAreaView>
  );
}
