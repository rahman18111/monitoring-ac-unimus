import { StyleSheet } from "react-native";

export const getStyles = (isDark = false) =>
  StyleSheet.create({
    // ==================================================
    // CONTAINER (ICE-BLUE SKY AESTHETIC / MIDNIGHT BLUE GLASS)
    // ==================================================
    container: {
      flex: 1,
      backgroundColor: isDark ? "#0B1526" : "#EBF5FB",
    },

    mainContainer: {
      flex: 1,
      backgroundColor: isDark ? "#0B1526" : "#EBF5FB",
    },

    content: {
      flex: 1,
    },

    scrollContainer: {
      paddingBottom: 120,
    },

    // ==================================================
    // QUICK ACTIONS ROW (AKSI CEPAT: SCAN QR, DATA AC, LAPOR, SERVIS)
    // ==================================================
    quickActionRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      paddingHorizontal: 16,
      marginTop: 8,
      marginBottom: 12,
      gap: 10,
    },

    quickActionButton: {
      flex: 1,
      alignItems: "center",
      backgroundColor: isDark
        ? "rgba(30, 41, 59, 0.90)"
        : "rgba(255, 255, 255, 0.90)",
      paddingVertical: 11,
      paddingHorizontal: 6,
      borderRadius: 14,
      borderWidth: 1.2,
      borderColor: isDark
        ? "rgba(56, 189, 248, 0.3)"
        : "rgba(186, 230, 253, 0.9)",
      shadowColor: isDark ? "#38BDF8" : "#0284C7",
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: isDark ? 0.18 : 0.1,
      shadowRadius: 6,
      elevation: 3,
    },

    quickActionIconContainer: {
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 5,
    },

    quickActionText: {
      fontSize: 11,
      fontWeight: "600",
      color: isDark ? "#F8FAFC" : "#334155",
      textAlign: "center",
    },

    // ==================================================
    // SECTION HEADER: RINGKASAN UNIT AC
    // ==================================================
    sectionHeaderRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 16,
      marginTop: 8,
      marginBottom: 10,
    },

    sectionTitle: {
      fontSize: 15.5,
      fontWeight: "700",
      color: isDark ? "#F8FAFC" : "#0F172A",
      letterSpacing: 0,
    },

    sectionSubtitle: {
      fontSize: 11.5,
      color: isDark ? "#94A3B8" : "#64748B",
      marginTop: 2,
    },

    buildingPill: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: isDark
        ? "rgba(30, 41, 59, 0.85)"
        : "rgba(255, 255, 255, 0.90)",
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 14,
      borderWidth: 1.2,
      borderColor: isDark
        ? "rgba(56, 189, 248, 0.3)"
        : "rgba(186, 230, 253, 0.9)",
      shadowColor: isDark ? "#38BDF8" : "#0284C7",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 4,
      elevation: 2,
    },

    buildingPillText: {
      fontSize: 11,
      fontWeight: "600",
      color: isDark ? "#38BDF8" : "#0284C7",
      marginLeft: 4,
    },

    // ==================================================
    // 2x2 STATISTIC CARDS GRID
    // ==================================================
    statGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      paddingHorizontal: 12,
      gap: 10,
      marginBottom: 10,
    },

    statCard: {
      width: "48.2%",
      backgroundColor: isDark
        ? "rgba(15, 23, 42, 0.92)"
        : "rgba(255, 255, 255, 0.90)",
      borderRadius: 15,
      paddingVertical: 9,
      paddingHorizontal: 11,
      borderWidth: 1.2,
      borderColor: isDark
        ? "rgba(56, 189, 248, 0.28)"
        : "rgba(186, 230, 253, 0.9)",
      shadowColor: isDark ? "#38BDF8" : "#0284C7",
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: isDark ? 0.18 : 0.08,
      shadowRadius: 5,
      elevation: 2,
    },

    statTopRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 6,
    },

    statIconContainer: {
      width: 30,
      height: 30,
      borderRadius: 15,
      alignItems: "center",
      justifyContent: "center",
    },

    statBadge: {
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 8,
    },

    statBadgeText: {
      fontSize: 9.5,
      fontWeight: "700",
    },

    statNumberRow: {
      flexDirection: "row",
      alignItems: "baseline",
      marginBottom: 2,
    },

    statNumber: {
      fontSize: 19,
      fontWeight: "700",
      color: isDark ? "#F8FAFC" : "#0F172A",
      marginRight: 4,
    },

    statUnitText: {
      fontSize: 11,
      fontWeight: "700",
      color: isDark ? "#94A3B8" : "#64748B",
    },

    statLabel: {
      fontSize: 10.5,
      fontWeight: "700",
      color: isDark ? "#94A3B8" : "#64748B",
    },

    // ==================================================
    // CARD: DISTRIBUSI KONDISI AC
    // ==================================================
    distCard: {
      marginHorizontal: 16,
      backgroundColor: isDark
        ? "rgba(15, 23, 42, 0.92)"
        : "rgba(255, 255, 255, 0.90)",
      borderRadius: 16,
      paddingHorizontal: 13,
      paddingVertical: 11,
      marginBottom: 10,
      borderWidth: 1.2,
      borderColor: isDark
        ? "rgba(56, 189, 248, 0.28)"
        : "rgba(186, 230, 253, 0.9)",
      shadowColor: isDark ? "#38BDF8" : "#0284C7",
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: isDark ? 0.18 : 0.08,
      shadowRadius: 5,
      elevation: 2,
    },

    distHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 10,
    },

    distHeaderTitleRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },

    distTitle: {
      fontSize: 12,
      fontWeight: "700",
      color: isDark ? "#F8FAFC" : "#0F172A",
      letterSpacing: 0.5,
    },

    realtimeBadge: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: isDark ? "rgba(2, 132, 199, 0.25)" : "#E0F2FE",
      paddingHorizontal: 7,
      paddingVertical: 2,
      borderRadius: 8,
      gap: 4,
    },

    realtimeDot: {
      width: 5,
      height: 5,
      borderRadius: 2.5,
      backgroundColor: isDark ? "#38BDF8" : "#0284C7",
    },

    realtimeText: {
      fontSize: 9.5,
      fontWeight: "600",
      color: isDark ? "#38BDF8" : "#0284C7",
    },

    distRow: {
      marginBottom: 8,
    },

    distMetaRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 4,
    },

    distLabelRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
    },

    distColorDot: {
      width: 7,
      height: 7,
      borderRadius: 3.5,
    },

    distLabelText: {
      fontSize: 11,
      fontWeight: "700",
      color: isDark ? "#E2E8F0" : "#334155",
    },

    distCountText: {
      fontSize: 11,
      fontWeight: "700",
      color: isDark ? "#F8FAFC" : "#0F172A",
    },

    distPercentText: {
      fontSize: 10,
      fontWeight: "700",
      color: isDark ? "#38BDF8" : "#0284C7",
    },

    progressBarBg: {
      height: 6,
      backgroundColor: isDark ? "#1E293B" : "#F1F5F9",
      borderRadius: 3,
      overflow: "hidden",
    },

    progressBarFill: {
      height: "100%",
      borderRadius: 3,
    },

    // ==================================================
    // BAGIAN: UNIT BARU SELESAI MAINTENANCE
    // ==================================================
    maintenanceSectionHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 16,
      marginBottom: 8,
      marginTop: 2,
    },

    maintenanceSectionTitle: {
      fontSize: 11.5,
      fontWeight: "700",
      color: isDark ? "#38BDF8" : "#0284C7",
      letterSpacing: 0.5,
    },

    maintenanceLiveCheck: {
      fontSize: 11,
      fontWeight: "600",
      color: isDark ? "#38BDF8" : "#0284C7",
    },

    maintenanceCard: {
      marginHorizontal: 16,
      backgroundColor: isDark
        ? "rgba(15, 23, 42, 0.92)"
        : "rgba(255, 255, 255, 0.90)",
      borderRadius: 16,
      padding: 12,
      marginBottom: 10,
      borderWidth: 1.2,
      borderColor: isDark
        ? "rgba(56, 189, 248, 0.28)"
        : "rgba(186, 230, 253, 0.9)",
      shadowColor: isDark ? "#38BDF8" : "#0284C7",
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: isDark ? 0.18 : 0.08,
      shadowRadius: 5,
      elevation: 2,
    },

    unitHeaderRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 10,
    },

    unitIconBox: {
      width: 36,
      height: 36,
      borderRadius: 11,
      backgroundColor: "#0284C7",
      alignItems: "center",
      justifyContent: "center",
      marginRight: 10,
      shadowColor: "#0284C7",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 4,
      elevation: 3,
    },

    unitTitle: {
      fontSize: 13.5,
      fontWeight: "700",
      color: isDark ? "#F8FAFC" : "#0F172A",
      letterSpacing: 0.2,
    },

    unitSpecs: {
      fontSize: 10.5,
      color: isDark ? "#94A3B8" : "#64748B",
      marginTop: 2,
    },

    unitStatusBadge: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: "#DCFCE7",
      paddingHorizontal: 7,
      paddingVertical: 3,
      borderRadius: 8,
      gap: 4,
      borderWidth: 1,
      borderColor: "#86EFAC",
    },

    unitStatusDot: {
      width: 5,
      height: 5,
      borderRadius: 2.5,
      backgroundColor: "#16A34A",
    },

    unitStatusText: {
      fontSize: 9.5,
      fontWeight: "600",
      color: "#16A34A",
    },

    // 3 KOTAK METRIK
    metricsRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      gap: 6,
      marginBottom: 10,
    },

    metricBox: {
      flex: 1,
      backgroundColor: isDark ? "#1E293B" : "#F8FAFC",
      borderRadius: 10,
      paddingVertical: 7,
      paddingHorizontal: 6,
      alignItems: "center",
      borderWidth: 1,
      borderColor: isDark ? "rgba(56, 189, 248, 0.2)" : "#E2E8F0",
    },

    metricLabel: {
      fontSize: 8.5,
      fontWeight: "700",
      color: isDark ? "#94A3B8" : "#64748B",
      marginBottom: 3,
    },

    metricValue: {
      fontSize: 11.5,
      fontWeight: "700",
      color: isDark ? "#F8FAFC" : "#0F172A",
    },

    // LOKASI RUANGAN
    locationRow: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: isDark ? "#1E293B" : "#F8FAFC",
      borderRadius: 10,
      paddingVertical: 6,
      paddingHorizontal: 8,
      marginBottom: 10,
      borderWidth: 1,
      borderColor: isDark ? "rgba(56, 189, 248, 0.2)" : "#E2E8F0",
    },

    locationText: {
      fontSize: 10.5,
      color: isDark ? "#E2E8F0" : "#334155",
      marginLeft: 6,
      flex: 1,
      fontWeight: "600",
    },

    // TOMBOL BUKA RIWAYAT UNIT AC LENGKAP
    btnFullHistory: {
      backgroundColor: "#0284C7",
      borderRadius: 10,
      paddingVertical: 10,
      alignItems: "center",
      justifyContent: "center",
      shadowColor: "#0284C7",
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.2,
      shadowRadius: 6,
      elevation: 3,
    },

    btnFullHistoryText: {
      fontSize: 11.5,
      fontWeight: "600",
      color: "#FFFFFF",
      letterSpacing: 0.2,
    },

    // ==================================================
    // BAGIAN: AKTIVITAS TERBARU (HASIL PEKERJAAN TEKNISI)
    // ==================================================
    activityCard: {
      marginHorizontal: 16,
      backgroundColor: isDark
        ? "rgba(15, 23, 42, 0.92)"
        : "rgba(255, 255, 255, 0.90)",
      borderRadius: 16,
      paddingHorizontal: 13,
      paddingVertical: 11,
      marginBottom: 14,
      borderWidth: 1.2,
      borderColor: isDark
        ? "rgba(56, 189, 248, 0.28)"
        : "rgba(186, 230, 253, 0.9)",
      shadowColor: isDark ? "#38BDF8" : "#0284C7",
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: isDark ? 0.18 : 0.08,
      shadowRadius: 5,
      elevation: 2,
    },

    activityHeader: {
      marginBottom: 8,
    },

    activityHeaderTitle: {
      fontSize: 12,
      fontWeight: "700",
      color: isDark ? "#F8FAFC" : "#0F172A",
      letterSpacing: 0.5,
    },

    activityHeaderSubtitle: {
      fontSize: 10,
      color: isDark ? "#94A3B8" : "#64748B",
      marginTop: 2,
    },

    activityItem: {
      flexDirection: "row",
      alignItems: "flex-start",
      paddingVertical: 7,
      borderBottomWidth: 1,
      borderBottomColor: isDark
        ? "rgba(255, 255, 255, 0.08)"
        : "#F1F5F9",
    },

    activityItemLast: {
      borderBottomWidth: 0,
    },

    activityIconBlue: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: "#0284C7",
      alignItems: "center",
      justifyContent: "center",
      marginRight: 9,
      marginTop: 2,
    },

    activityIconOrange: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: "#F59E0B",
      alignItems: "center",
      justifyContent: "center",
      marginRight: 9,
      marginTop: 2,
    },

    activityIconRed: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: "#EF4444",
      alignItems: "center",
      justifyContent: "center",
      marginRight: 9,
      marginTop: 2,
    },

    activityContent: {
      flex: 1,
    },

    activityTopRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 2,
    },

    activityUnitName: {
      fontSize: 12.5,
      fontWeight: "600",
      color: isDark ? "#F8FAFC" : "#0F172A",
    },

    activityTimeBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 3,
    },

    activityTimeText: {
      fontSize: 9.5,
      fontWeight: "600",
      color: isDark ? "#38BDF8" : "#0284C7",
    },

    activityTindakanText: {
      fontSize: 11,
      color: isDark ? "#94A3B8" : "#64748B",
      marginBottom: 5,
    },

    activityMetaRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      flexWrap: "wrap",
    },

    activityMetaPill: {
      backgroundColor: isDark ? "#1E293B" : "#F1F5F9",
      paddingHorizontal: 7,
      paddingVertical: 2,
      borderRadius: 6,
    },

    activityMetaPillText: {
      fontSize: 9.5,
      fontWeight: "700",
      color: isDark ? "#94A3B8" : "#64748B",
    },
  });

export default getStyles(false);
