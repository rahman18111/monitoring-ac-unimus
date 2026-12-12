import { StyleSheet } from "react-native";

export const getStyles = (isDark = false) =>
  StyleSheet.create({
    // ==================================================
    // CONTAINER
    // ==================================================
    container: {
      flex: 1,
      backgroundColor: isDark ? "#0B1526" : "#EBF5FB",
    },

    scrollContainer: {
      paddingHorizontal: 14,
      paddingTop: 12,
      paddingBottom: 100,
    },

    scrollContent: {
      paddingHorizontal: 14,
      paddingTop: 12,
      paddingBottom: 110,
    },

    searchRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      marginBottom: 12,
    },

    searchBox: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: isDark
        ? "rgba(30, 41, 59, 0.90)"
        : "rgba(255, 255, 255, 0.95)",
      borderRadius: 14,
      borderWidth: 1.2,
      borderColor: isDark
        ? "rgba(56, 189, 248, 0.3)"
        : "rgba(186, 230, 253, 0.9)",
      paddingHorizontal: 12,
      height: 46,
      shadowColor: isDark ? "#38BDF8" : "#0284C7",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 4,
      elevation: 2,
    },

    qrScanBtn: {
      width: 46,
      height: 46,
      borderRadius: 14,
      backgroundColor: "#0284C7",
      alignItems: "center",
      justifyContent: "center",
      shadowColor: "#0284C7",
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.3,
      shadowRadius: 6,
      elevation: 4,
    },

    filterRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      marginBottom: 14,
      flexWrap: "wrap",
    },

    filterChip: {
      paddingHorizontal: 14,
      paddingVertical: 7,
      borderRadius: 12,
      backgroundColor: isDark
        ? "rgba(30, 41, 59, 0.85)"
        : "rgba(255, 255, 255, 0.90)",
      borderWidth: 1.2,
      borderColor: isDark
        ? "rgba(56, 189, 248, 0.25)"
        : "rgba(186, 230, 253, 0.8)",
    },

    filterChipActive: {
      backgroundColor: "#0284C7",
      borderColor: "#0284C7",
      shadowColor: "#0284C7",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 4,
      elevation: 3,
    },

    filterChipText: {
      fontSize: 12,
      fontWeight: "700",
      color: isDark ? "#94A3B8" : "#64748B",
    },

    filterChipTextActive: {
      color: "#FFFFFF",
      fontWeight: "900",
    },

    statsCardRow: {
      flexDirection: "row",
      gap: 8,
      marginBottom: 16,
    },

    statBox: {
      flex: 1,
      backgroundColor: isDark
        ? "rgba(15, 23, 42, 0.90)"
        : "rgba(255, 255, 255, 0.95)",
      borderRadius: 12,
      paddingVertical: 10,
      paddingHorizontal: 4,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1.2,
      borderColor: isDark
        ? "rgba(56, 189, 248, 0.25)"
        : "rgba(186, 230, 253, 0.8)",
      shadowColor: isDark ? "#38BDF8" : "#0284C7",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 4,
      elevation: 2,
    },

    statBoxVal: {
      fontSize: 16,
      fontWeight: "900",
      color: isDark ? "#F8FAFC" : "#0F172A",
      marginBottom: 2,
    },

    statBoxLbl: {
      fontSize: 10,
      fontWeight: "700",
      color: isDark ? "#94A3B8" : "#64748B",
    },

    sectionHeaderRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 10,
      paddingHorizontal: 2,
    },

    sectionTitle: {
      fontSize: 13,
      fontWeight: "900",
      color: isDark ? "#38BDF8" : "#0284C7",
      letterSpacing: 0.6,
    },

    sectionCounter: {
      fontSize: 11,
      fontWeight: "600",
      color: isDark ? "#94A3B8" : "#64748B",
    },

    emptyContainer: {
      backgroundColor: isDark
        ? "rgba(15, 23, 42, 0.90)"
        : "rgba(255, 255, 255, 0.95)",
      borderRadius: 16,
      padding: 32,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1.2,
      borderColor: isDark
        ? "rgba(56, 189, 248, 0.25)"
        : "rgba(186, 230, 253, 0.8)",
      marginTop: 10,
    },

    cardKode: {
      fontSize: 16,
      fontWeight: "900",
      color: isDark ? "#F8FAFC" : "#0F172A",
      letterSpacing: 0.2,
    },

    idBadge: {
      backgroundColor: isDark ? "rgba(2, 132, 199, 0.25)" : "#E0F2FE",
      paddingHorizontal: 7,
      paddingVertical: 2,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: isDark ? "rgba(56, 189, 248, 0.35)" : "#BAE6FD",
    },

    idBadgeText: {
      fontSize: 9.5,
      fontWeight: "800",
      color: isDark ? "#38BDF8" : "#0284C7",
    },

    cardLocation: {
      fontSize: 11.5,
      fontWeight: "600",
      color: isDark ? "#94A3B8" : "#64748B",
      marginTop: 3,
    },

    cardStatusBadge: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 10,
      borderWidth: 1,
    },

    cardStatusText: {
      fontSize: 11,
      fontWeight: "800",
    },

    bgGreen: {
      backgroundColor: isDark ? "rgba(16, 185, 129, 0.15)" : "#DCFCE7",
      borderColor: isDark ? "rgba(16, 185, 129, 0.35)" : "#86EFAC",
    },

    bgRed: {
      backgroundColor: isDark ? "rgba(239, 68, 68, 0.15)" : "#FEE2E2",
      borderColor: isDark ? "rgba(239, 68, 68, 0.35)" : "#FECACA",
    },

    bgAmber: {
      backgroundColor: isDark ? "rgba(245, 158, 11, 0.15)" : "#FEF3C7",
      borderColor: isDark ? "rgba(245, 158, 11, 0.35)" : "#FDE68A",
    },

    specGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      backgroundColor: isDark ? "rgba(30, 41, 59, 0.6)" : "#F8FAFC",
      borderRadius: 12,
      borderWidth: 1,
      borderColor: isDark ? "rgba(56, 189, 248, 0.15)" : "#E2E8F0",
      padding: 10,
      marginBottom: 12,
    },

    specCol: {
      width: "50%",
      paddingVertical: 4,
      paddingHorizontal: 6,
    },

    specLbl: {
      fontSize: 9.5,
      fontWeight: "700",
      color: isDark ? "#94A3B8" : "#64748B",
      textTransform: "uppercase",
      letterSpacing: 0.3,
    },

    specVal: {
      fontSize: 11.5,
      fontWeight: "800",
      color: isDark ? "#F8FAFC" : "#0F172A",
      marginTop: 2,
    },

    cardActionRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      marginTop: 4,
    },

    btnRiwayat: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 5,
      paddingVertical: 9,
      paddingHorizontal: 10,
      borderRadius: 10,
      backgroundColor: isDark ? "rgba(2, 132, 199, 0.15)" : "#F0F9FF",
      borderWidth: 1.2,
      borderColor: isDark ? "rgba(56, 189, 248, 0.35)" : "#BAE6FD",
    },

    btnRiwayatText: {
      fontSize: 11.5,
      fontWeight: "700",
      color: isDark ? "#38BDF8" : "#0284C7",
    },

    btnActionPrimary: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 5,
      paddingVertical: 9,
      paddingHorizontal: 12,
      borderRadius: 10,
      backgroundColor: "#0284C7",
      shadowColor: "#0284C7",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 4,
      elevation: 2,
    },

    btnActionPrimaryText: {
      fontSize: 11.5,
      fontWeight: "800",
      color: "#FFFFFF",
    },

    // ==================================================
    // HEADER
    // ==================================================
    header: {
      marginBottom: 12,
    },

    headerText: {
      flex: 1,
    },

    title: {
      fontSize: 22,
      fontWeight: "900",
      color: isDark ? "#F8FAFC" : "#0F172A",
      letterSpacing: 0.3,
    },

    subtitle: {
      fontSize: 11.5,
      color: isDark ? "#94A3B8" : "#64748B",
      marginTop: 2,
    },

    // ==================================================
    // SEARCH
    // ==================================================
    searchContainer: {
      height: 45,
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: isDark
        ? "rgba(30, 41, 59, 0.90)"
        : "rgba(255, 255, 255, 0.90)",
      borderRadius: 12,
      borderWidth: 1.2,
      borderColor: isDark
        ? "rgba(56, 189, 248, 0.3)"
        : "rgba(186, 230, 253, 0.9)",
      paddingHorizontal: 11,
      marginBottom: 9,
      shadowColor: isDark ? "#38BDF8" : "#0284C7",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 4,
      elevation: 2,
    },

    searchInput: {
      flex: 1,
      fontSize: 12,
      color: isDark ? "#F8FAFC" : "#0F172A",
      marginLeft: 8,
      paddingVertical: 0,
    },

    // ==================================================
    // FILTER
    // ==================================================
    filterContainer: {
      paddingBottom: 11,
    },

    filterButton: {
      height: 34,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 13,
      borderRadius: 11,
      backgroundColor: isDark
        ? "rgba(30, 41, 59, 0.85)"
        : "rgba(255, 255, 255, 0.90)",
      borderWidth: 1.2,
      borderColor: isDark
        ? "rgba(56, 189, 248, 0.25)"
        : "rgba(186, 230, 253, 0.9)",
      marginRight: 6,
    },

    filterButtonActive: {
      borderColor: "#38BDF8",
      backgroundColor: "#0284C7",
    },

    filterText: {
      fontSize: 11,
      color: isDark ? "#94A3B8" : "#64748B",
      fontWeight: "600",
    },

    filterTextActive: {
      color: "#FFFFFF",
      fontWeight: "800",
    },

    filterDot: {
      width: 7,
      height: 7,
      borderRadius: 4,
      marginRight: 5,
    },

    filterDotGreen: {
      backgroundColor: "#10B981",
    },

    filterDotOrange: {
      backgroundColor: "#F59E0B",
    },

    filterDotRed: {
      backgroundColor: "#EF4444",
    },

    // ==================================================
    // SUMMARY
    // ==================================================
    summaryCard: {
      minHeight: 68,
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: isDark
        ? "rgba(15, 23, 42, 0.92)"
        : "rgba(255, 255, 255, 0.92)",
      borderRadius: 13,
      borderWidth: 1.2,
      borderColor: isDark
        ? "rgba(56, 189, 248, 0.28)"
        : "rgba(186, 230, 253, 0.9)",
      paddingVertical: 7,
      paddingHorizontal: 4,
      marginBottom: 10,
      shadowColor: isDark ? "#38BDF8" : "#0284C7",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 5,
      elevation: 2,
    },

    summaryItem: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
    },

    summaryDivider: {
      width: 1,
      height: 34,
      backgroundColor: isDark ? "rgba(255, 255, 255, 0.08)" : "#E2E8F0",
    },

    summaryTitle: {
      fontSize: 8,
      color: isDark ? "#94A3B8" : "#64748B",
      fontWeight: "700",
      textAlign: "center",
      letterSpacing: 0.2,
    },

    summaryNumber: {
      fontSize: 16,
      fontWeight: "900",
      color: isDark ? "#F8FAFC" : "#0F172A",
      marginTop: 1,
      marginBottom: 2,
    },

    summaryStatusDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
    },

    dotBeroperasi: {
      backgroundColor: "#10B981",
    },

    dotService: {
      backgroundColor: "#F59E0B",
    },

    dotRusak: {
      backgroundColor: "#EF4444",
    },

    // ==================================================
    // LIST TITLE
    // ==================================================
    listTitleRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 8,
    },

    listTitle: {
      fontSize: 13,
      fontWeight: "900",
      color: isDark ? "#38BDF8" : "#0284C7",
      letterSpacing: 0.3,
    },

    listSubtitle: {
      fontSize: 9.5,
      color: isDark ? "#94A3B8" : "#64748B",
      marginTop: 2,
    },

    // ==================================================
    // EMPTY CARD
    // ==================================================
    emptyCard: {
      backgroundColor: isDark
        ? "rgba(15, 23, 42, 0.92)"
        : "rgba(255, 255, 255, 0.92)",
      borderRadius: 16,
      borderWidth: 1.2,
      borderColor: isDark
        ? "rgba(56, 189, 248, 0.28)"
        : "rgba(186, 230, 253, 0.9)",
      paddingHorizontal: 16,
      paddingVertical: 24,
      alignItems: "center",
      shadowColor: isDark ? "#38BDF8" : "#0284C7",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 6,
      elevation: 2,
    },

    emptyIcon: {
      width: 54,
      height: 54,
      borderRadius: 16,
      backgroundColor: isDark ? "#1E293B" : "#E0F2FE",
      borderWidth: 1.2,
      borderColor: isDark ? "rgba(56, 189, 248, 0.3)" : "#BAE6FD",
      justifyContent: "center",
      alignItems: "center",
      marginBottom: 12,
    },

    emptyTitle: {
      fontSize: 15,
      fontWeight: "800",
      color: isDark ? "#F8FAFC" : "#0F172A",
      textAlign: "center",
    },

    emptyText: {
      fontSize: 11,
      lineHeight: 16,
      color: isDark ? "#94A3B8" : "#64748B",
      textAlign: "center",
      marginTop: 6,
      maxWidth: 270,
    },

    emptyInfo: {
      width: "100%",
      flexDirection: "row",
      alignItems: "flex-start",
      backgroundColor: isDark ? "#1E293B" : "#F0F9FF",
      borderRadius: 10,
      borderWidth: 1,
      borderColor: isDark ? "rgba(56, 189, 248, 0.25)" : "#BAE6FD",
      paddingHorizontal: 10,
      paddingVertical: 9,
      marginTop: 12,
    },

    emptyInfoText: {
      flex: 1,
      fontSize: 9.5,
      lineHeight: 14,
      color: isDark ? "#38BDF8" : "#0369A1",
      marginLeft: 6,
    },

    // ==================================================
    // LIST CONTAINER & AC CARD
    // ==================================================
    listContainer: {
      width: "100%",
    },

    acCard: {
      backgroundColor: isDark
        ? "rgba(15, 23, 42, 0.92)"
        : "rgba(255, 255, 255, 0.95)",
      borderRadius: 16,
      borderWidth: 1.2,
      borderColor: isDark
        ? "rgba(56, 189, 248, 0.28)"
        : "rgba(186, 230, 253, 0.85)",
      marginBottom: 10,
      paddingHorizontal: 13,
      paddingVertical: 12,
      shadowColor: isDark ? "#38BDF8" : "#0284C7",
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.08,
      shadowRadius: 6,
      elevation: 2,
    },

    cardHeader: {
      flexDirection: "row",
      alignItems: "flex-start",
      justifyContent: "space-between",
      marginBottom: 8,
    },

    codeRow: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 3,
    },

    acName: {
      fontSize: 15,
      fontWeight: "800",
      color: isDark ? "#F8FAFC" : "#0F172A",
      marginRight: 6,
    },

    acId: {
      fontSize: 9,
      color: isDark ? "#38BDF8" : "#0284C7",
      backgroundColor: isDark ? "rgba(2, 132, 199, 0.25)" : "#E0F2FE",
      borderRadius: 6,
      paddingHorizontal: 6,
      paddingVertical: 2,
      fontWeight: "800",
    },

    // ==================================================
    // LOCATION
    // ==================================================
    locationRow: {
      flexDirection: "row",
      alignItems: "center",
    },

    acLocation: {
      fontSize: 11.5,
      color: isDark ? "#94A3B8" : "#475569",
      marginLeft: 4,
      fontWeight: "500",
    },

    // ==================================================
    // SPESIFIKASI MERK & KAPASITAS (STRIP KOTAK RINGKAS)
    // ==================================================
    specStrip: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: isDark ? "#1E293B" : "#F8FAFC",
      borderRadius: 10,
      borderWidth: 1,
      borderColor: isDark ? "rgba(56, 189, 248, 0.2)" : "#E2E8F0",
      paddingVertical: 7,
      paddingHorizontal: 10,
      marginBottom: 8,
    },

    specItem: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
    },

    specDivider: {
      width: 1,
      height: 16,
      backgroundColor: isDark ? "rgba(255, 255, 255, 0.1)" : "#CBD5E1",
      marginHorizontal: 8,
    },

    specLabel: {
      fontSize: 11.5,
      color: isDark ? "#94A3B8" : "#64748B",
      fontWeight: "600",
    },

    specValue: {
      fontSize: 12,
      color: isDark ? "#F8FAFC" : "#0F172A",
      fontWeight: "800",
    },

    // ==================================================
    // DETAIL GRID (LEGACY COMPAT)
    // ==================================================
    detailGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      backgroundColor: isDark ? "#1E293B" : "#F8FAFC",
      borderRadius: 8,
      borderWidth: 1,
      borderColor: isDark ? "rgba(56, 189, 248, 0.2)" : "#E2E8F0",
      paddingHorizontal: 4,
      paddingVertical: 4,
      marginVertical: 4,
    },

    detailBox: {
      width: "50%",
      paddingVertical: 2,
      paddingHorizontal: 4,
    },

    detailLabel: {
      fontSize: 7.5,
      color: isDark ? "#38BDF8" : "#0284C7",
      fontWeight: "700",
    },

    detailValue: {
      fontSize: 10,
      fontWeight: "800",
      color: isDark ? "#F8FAFC" : "#0F172A",
      marginTop: 1,
    },

    // ==================================================
    // STATUS BADGE
    // ==================================================
    statusBadge: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 8,
      paddingHorizontal: 8,
      paddingVertical: 4,
    },

    statusBeroperasi: {
      backgroundColor: isDark ? "rgba(16, 185, 129, 0.18)" : "#DCFCE7",
      borderWidth: 1,
      borderColor: isDark ? "rgba(16, 185, 129, 0.4)" : "#86EFAC",
    },

    statusService: {
      backgroundColor: isDark ? "rgba(245, 158, 11, 0.18)" : "#FEF3C7",
      borderWidth: 1,
      borderColor: isDark ? "rgba(245, 158, 11, 0.4)" : "#FDE68A",
    },

    statusRusak: {
      backgroundColor: isDark ? "rgba(239, 68, 68, 0.18)" : "#FEE2E2",
      borderWidth: 1,
      borderColor: isDark ? "rgba(239, 68, 68, 0.4)" : "#FECACA",
    },

    statusDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      marginRight: 4,
    },

    statusText: {
      fontSize: 10.5,
      fontWeight: "800",
    },

    textBeroperasi: {
      color: isDark ? "#34D399" : "#15803D",
    },

    textService: {
      color: isDark ? "#FBBF24" : "#B45309",
    },

    textRusak: {
      color: isDark ? "#F87171" : "#B91C1C",
    },

    // ==================================================
    // INFO ROW
    // ==================================================
    infoRowLarge: {
      flexDirection: "row",
      alignItems: "center",
      minHeight: 21,
      borderTopWidth: 1,
      borderTopColor: isDark ? "rgba(255, 255, 255, 0.08)" : "#E2E8F0",
      paddingVertical: 3,
    },

    infoText: {
      fontSize: 8.5,
      color: isDark ? "#94A3B8" : "#64748B",
      marginLeft: 5,
      flex: 1,
    },

    infoValue: {
      fontSize: 8.5,
      color: isDark ? "#F8FAFC" : "#0F172A",
      fontWeight: "700",
      textAlign: "right",
      marginLeft: 6,
    },

    // ==================================================
    // NEXT SERVICE
    // ==================================================
    nextServiceRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      backgroundColor: isDark ? "rgba(30, 41, 59, 0.7)" : "#FEF9C3",
      borderWidth: 1.2,
      borderColor: isDark ? "rgba(245, 158, 11, 0.35)" : "#FDE047",
      borderRadius: 8,
      paddingHorizontal: 8,
      paddingVertical: 5,
      marginTop: 4,
      marginBottom: 3,
    },

    nextServiceRowDanger: {
      backgroundColor: isDark ? "rgba(239, 68, 68, 0.15)" : "#FEE2E2",
      borderColor: isDark ? "rgba(239, 68, 68, 0.35)" : "#FCA5A5",
    },

    nextServiceLeft: {
      flexDirection: "row",
      alignItems: "center",
      flex: 1,
    },

    nextServiceLabel: {
      fontSize: 7,
      fontWeight: "800",
      color: isDark ? "#FBBF24" : "#854D0E",
      letterSpacing: 0.3,
      marginLeft: 6,
      marginBottom: 1,
    },

    nextServiceDate: {
      fontSize: 10,
      fontWeight: "900",
      color: isDark ? "#F8FAFC" : "#0F172A",
      marginLeft: 6,
    },

    nextServiceDateDanger: {
      color: isDark ? "#F87171" : "#B91C1C",
    },

    // ==================================================
    // OVERDUE
    // ==================================================
    overdueBadge: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: isDark ? "rgba(239, 68, 68, 0.2)" : "#FEE2E2",
      borderRadius: 5,
      paddingHorizontal: 5,
      paddingVertical: 2,
      marginLeft: 5,
    },

    overdueText: {
      fontSize: 6.5,
      fontWeight: "900",
      color: isDark ? "#F87171" : "#DC2626",
      marginLeft: 3,
    },

    // ==================================================
    // NO SCHEDULE
    // ==================================================
    noScheduleRow: {
      flexDirection: "row",
      alignItems: "center",
      minHeight: 21,
      borderTopWidth: 1,
      borderTopColor: isDark ? "rgba(255, 255, 255, 0.08)" : "#E2E8F0",
      paddingVertical: 3,
    },

    noScheduleText: {
      fontSize: 8.5,
      color: isDark ? "#94A3B8" : "#64748B",
      marginLeft: 5,
    },

    // ==================================================
    // UPDATE
    // ==================================================
    updateRow: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: 4,
      paddingTop: 4,
      borderTopWidth: 1,
      borderTopColor: isDark ? "rgba(255, 255, 255, 0.08)" : "#E2E8F0",
    },

    updateText: {
      fontSize: 8,
      color: isDark ? "#38BDF8" : "#0284C7",
      marginLeft: 4,
    },

    // ==================================================
    // CHANGE STATUS BUTTON
    // ==================================================
    changeStatusBtn: {
      marginTop: 6,
      backgroundColor: "#0284C7",
      paddingVertical: 7,
      paddingHorizontal: 10,
      borderRadius: 8,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
    },

    changeStatusBtnText: {
      color: "#FFFFFF",
      fontSize: 11,
      fontWeight: "700",
      marginLeft: 5,
    },

    // ==================================================
    // BOTTOM SPACE
    // ==================================================
    bottomSpace: {
      height: 10,
    },
  });

export default getStyles(false);
