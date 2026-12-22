import { StyleSheet } from "react-native";

export const getStyles = (isDark = false) =>
  StyleSheet.create({
    // ==================================================
    // CONTAINER & LAYOUT
    // ==================================================
    container: {
      flex: 1,
      backgroundColor: isDark ? "#0B1526" : "#F0F7FF",
    },

    scrollContainer: {
      paddingHorizontal: 14,
      paddingTop: 12,
      paddingBottom: 110,
    },

    // ==================================================
    // HEADER
    // ==================================================
    header: {
      marginBottom: 12,
    },

    headerRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },

    title: {
      fontSize: 22,
      fontWeight: "700",
      color: isDark ? "#F8FAFC" : "#0F172A",
      letterSpacing: 0.3,
    },

    subtitle: {
      fontSize: 11.5,
      color: isDark ? "#94A3B8" : "#64748B",
      marginTop: 2,
    },

    roleBadge: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: isDark ? "rgba(56, 189, 248, 0.2)" : "#E0F2FE",
      borderWidth: 1,
      borderColor: isDark ? "rgba(56, 189, 248, 0.4)" : "#BAE6FD",
      borderRadius: 12,
      paddingHorizontal: 9,
      paddingVertical: 4,
      alignSelf: "flex-start",
      marginTop: 6,
    },

    roleBadgeText: {
      fontSize: 10,
      fontWeight: "600",
      color: isDark ? "#38BDF8" : "#0284C7",
      marginLeft: 4,
      textTransform: "uppercase",
      letterSpacing: 0.5,
    },

    // ==================================================
    // TOP SEGMENTED TAB SWITCHER
    // ==================================================
    tabSwitchWrapper: {
      flexDirection: "row",
      backgroundColor: isDark ? "rgba(30, 41, 59, 0.85)" : "rgba(224, 242, 254, 0.7)",
      borderRadius: 14,
      padding: 3,
      borderWidth: 1.2,
      borderColor: isDark ? "rgba(56, 189, 248, 0.3)" : "#BAE6FD",
      marginBottom: 12,
      shadowColor: "#0284C7",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 4,
      elevation: 2,
    },

    tabSwitchBtn: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 9,
      borderRadius: 11,
      gap: 6,
    },

    tabSwitchBtnActive: {
      backgroundColor: "#0284C7",
      shadowColor: "#38BDF8",
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.35,
      shadowRadius: 6,
      elevation: 4,
    },

    tabSwitchText: {
      fontSize: 12,
      fontWeight: "700",
      color: isDark ? "#94A3B8" : "#64748B",
    },

    tabSwitchTextActive: {
      color: "#FFFFFF",
      fontWeight: "700",
    },

    tabBadge: {
      backgroundColor: "#EF4444",
      borderRadius: 10,
      paddingHorizontal: 6,
      paddingVertical: 1,
      marginLeft: 2,
    },

    tabBadgeText: {
      color: "#FFFFFF",
      fontSize: 9.5,
      fontWeight: "700",
    },

    // ==================================================
    // SEARCH BOX
    // ==================================================
    searchBox: {
      height: 44,
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: isDark ? "rgba(30, 41, 59, 0.9)" : "#FFFFFF",
      borderRadius: 12,
      borderWidth: 1.2,
      borderColor: isDark ? "rgba(56, 189, 248, 0.3)" : "rgba(186, 230, 253, 0.9)",
      paddingHorizontal: 11,
      marginBottom: 10,
      shadowColor: "#0284C7",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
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
    // FILTER BUTTONS
    // ==================================================
    filterButton: {
      height: 33,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 12,
      borderRadius: 10,
      backgroundColor: isDark ? "rgba(30, 41, 59, 0.85)" : "#FFFFFF",
      borderWidth: 1.2,
      borderColor: isDark ? "rgba(56, 189, 248, 0.25)" : "rgba(186, 230, 253, 0.8)",
      marginRight: 6,
    },

    filterButtonActive: {
      borderColor: "#38BDF8",
      backgroundColor: "#0284C7",
    },

    filterButtonText: {
      fontSize: 11,
      color: isDark ? "#94A3B8" : "#64748B",
      fontWeight: "700",
    },

    filterButtonTextActive: {
      color: "#FFFFFF",
      fontWeight: "700",
    },

    // ==================================================
    // COUNTER TILES
    // ==================================================
    counterRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: 12,
      gap: 6,
    },

    counterBox: {
      flex: 1,
      backgroundColor: isDark ? "rgba(15, 23, 42, 0.85)" : "#FFFFFF",
      borderRadius: 12,
      borderWidth: 1.2,
      borderColor: isDark ? "rgba(56, 189, 248, 0.2)" : "#E0F2FE",
      paddingVertical: 8,
      paddingHorizontal: 4,
      alignItems: "center",
      justifyContent: "center",
      shadowColor: "#0284C7",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 4,
      elevation: 2,
    },

    counterVal: {
      fontSize: 16,
      fontWeight: "700",
      color: isDark ? "#F8FAFC" : "#0F172A",
    },

    counterLbl: {
      fontSize: 8.5,
      color: isDark ? "#94A3B8" : "#64748B",
      fontWeight: "700",
      marginTop: 2,
      textAlign: "center",
    },

    // ==================================================
    // TICKET CARD (TUGAS PERBAIKAN)
    // ==================================================
    ticketCard: {
      backgroundColor: isDark ? "rgba(15, 23, 42, 0.92)" : "#FFFFFF",
      borderRadius: 15,
      borderWidth: 1.3,
      borderColor: isDark ? "rgba(56, 189, 248, 0.3)" : "#BAE6FD",
      padding: 13,
      marginBottom: 12,
      shadowColor: "#0284C7",
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.1,
      shadowRadius: 6,
      elevation: 3,
    },

    ticketHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 8,
      paddingBottom: 8,
      borderBottomWidth: 1,
      borderBottomColor: isDark ? "rgba(255, 255, 255, 0.08)" : "#F1F5F9",
    },

    ticketNoRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
    },

    ticketNoText: {
      fontSize: 12.5,
      fontWeight: "700",
      color: isDark ? "#38BDF8" : "#0284C7",
      letterSpacing: 0.2,
    },

    ticketDateText: {
      fontSize: 10,
      color: isDark ? "#94A3B8" : "#64748B",
    },

    statusBadge: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 8,
      paddingVertical: 3.5,
      borderRadius: 8,
      gap: 4,
    },

    badgeAmber: {
      backgroundColor: isDark ? "rgba(245, 158, 11, 0.2)" : "#FEF3C7",
      borderWidth: 1,
      borderColor: isDark ? "rgba(245, 158, 11, 0.4)" : "#FDE68A",
    },

    badgeCyan: {
      backgroundColor: isDark ? "rgba(6, 182, 212, 0.2)" : "#CFFAFE",
      borderWidth: 1,
      borderColor: isDark ? "rgba(6, 182, 212, 0.4)" : "#A5F3FC",
    },

    badgeBlue: {
      backgroundColor: isDark ? "rgba(2, 132, 199, 0.2)" : "#E0F2FE",
      borderWidth: 1,
      borderColor: isDark ? "rgba(56, 189, 248, 0.4)" : "#BAE6FD",
    },

    badgeIndigo: {
      backgroundColor: isDark ? "rgba(99, 102, 241, 0.2)" : "#EEF2FF",
      borderWidth: 1,
      borderColor: isDark ? "rgba(99, 102, 241, 0.4)" : "#C7D2FE",
    },

    badgeRed: {
      backgroundColor: isDark ? "rgba(239, 68, 68, 0.2)" : "#FEE2E2",
      borderWidth: 1,
      borderColor: isDark ? "rgba(239, 68, 68, 0.4)" : "#FECACA",
    },

    badgeGreen: {
      backgroundColor: isDark ? "rgba(16, 185, 129, 0.2)" : "#DCFCE7",
      borderWidth: 1,
      borderColor: isDark ? "rgba(16, 185, 129, 0.4)" : "#A7F3D0",
    },

    badgeGray: {
      backgroundColor: isDark ? "rgba(100, 116, 139, 0.2)" : "#F1F5F9",
      borderWidth: 1,
      borderColor: isDark ? "rgba(100, 116, 139, 0.4)" : "#CBD5E1",
    },

    statusText: {
      fontSize: 9.5,
      fontWeight: "600",
    },

    // UNIT INFO SECTION
    unitBox: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: isDark ? "#1E293B" : "#F8FAFC",
      borderRadius: 10,
      padding: 9,
      marginBottom: 8,
      borderWidth: 1,
      borderColor: isDark ? "rgba(56, 189, 248, 0.2)" : "#E2E8F0",
    },

    unitCode: {
      fontSize: 13,
      fontWeight: "700",
      color: isDark ? "#F8FAFC" : "#0F172A",
    },

    unitLocation: {
      fontSize: 10.5,
      color: isDark ? "#94A3B8" : "#475569",
      marginTop: 2,
    },

    // PROBLEM SECTION
    problemBox: {
      marginBottom: 8,
    },

    problemTitle: {
      fontSize: 12,
      fontWeight: "600",
      color: isDark ? "#F8FAFC" : "#0F172A",
      marginBottom: 3,
    },

    problemDesc: {
      fontSize: 11,
      lineHeight: 16,
      color: isDark ? "#CBD5E1" : "#475569",
    },

    pelaporInfo: {
      fontSize: 10,
      color: isDark ? "#94A3B8" : "#64748B",
      marginTop: 4,
      fontStyle: "italic",
    },

    // ALERT CALLOUT (INSTRUKSI / REVISI)
    calloutBox: {
      flexDirection: "row",
      alignItems: "flex-start",
      borderRadius: 9,
      padding: 8,
      marginBottom: 8,
      gap: 6,
    },

    calloutAmber: {
      backgroundColor: isDark ? "rgba(245, 158, 11, 0.15)" : "#FEF3C7",
      borderWidth: 1,
      borderColor: isDark ? "rgba(245, 158, 11, 0.35)" : "#FDE68A",
    },

    calloutRed: {
      backgroundColor: isDark ? "rgba(239, 68, 68, 0.15)" : "#FEE2E2",
      borderWidth: 1,
      borderColor: isDark ? "rgba(239, 68, 68, 0.35)" : "#FECACA",
    },

    calloutBlue: {
      backgroundColor: isDark ? "rgba(2, 132, 199, 0.15)" : "#E0F2FE",
      borderWidth: 1,
      borderColor: isDark ? "rgba(56, 189, 248, 0.35)" : "#BAE6FD",
    },

    calloutText: {
      flex: 1,
      fontSize: 10,
      lineHeight: 14,
      fontWeight: "600",
    },

    // ACTION ROW
    actionRow: {
      flexDirection: "row",
      gap: 8,
      marginTop: 4,
    },

    btnPrimary: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: "#0284C7",
      borderRadius: 10,
      paddingVertical: 9,
      gap: 6,
      shadowColor: "#0284C7",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 4,
      elevation: 2,
    },

    btnPrimaryText: {
      color: "#FFFFFF",
      fontSize: 11.5,
      fontWeight: "600",
      letterSpacing: 0.2,
    },

    btnSecondary: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: isDark ? "#1E293B" : "#F0F7FF",
      borderRadius: 10,
      paddingVertical: 9,
      paddingHorizontal: 12,
      borderWidth: 1.2,
      borderColor: isDark ? "rgba(56, 189, 248, 0.3)" : "#BAE6FD",
      gap: 5,
    },

    btnSecondaryText: {
      color: isDark ? "#38BDF8" : "#0284C7",
      fontSize: 11,
      fontWeight: "700",
    },

    // ==================================================
    // SCHEDULE CARD (JADWAL SERVIS BERKALA)
    // ==================================================
    serviceCard: {
      backgroundColor: isDark ? "rgba(15, 23, 42, 0.92)" : "#FFFFFF",
      borderRadius: 14,
      borderWidth: 1.2,
      borderColor: isDark ? "rgba(56, 189, 248, 0.28)" : "#BAE6FD",
      padding: 12,
      marginBottom: 10,
      shadowColor: "#0284C7",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 4,
      elevation: 2,
    },

    cardHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: 8,
    },

    scheduleBanner: {
      flexDirection: "row",
      alignItems: "center",
      borderRadius: 9,
      paddingHorizontal: 10,
      paddingVertical: 6,
      marginBottom: 8,
      gap: 6,
    },

    bannerRed: {
      backgroundColor: isDark ? "rgba(239, 68, 68, 0.18)" : "#FEE2E2",
      borderWidth: 1,
      borderColor: isDark ? "rgba(239, 68, 68, 0.35)" : "#FECACA",
    },

    bannerAmber: {
      backgroundColor: isDark ? "rgba(245, 158, 11, 0.18)" : "#FEF3C7",
      borderWidth: 1,
      borderColor: isDark ? "rgba(245, 158, 11, 0.35)" : "#FDE68A",
    },

    bannerBlue: {
      backgroundColor: isDark ? "rgba(2, 132, 199, 0.18)" : "#E0F2FE",
      borderWidth: 1,
      borderColor: isDark ? "rgba(56, 189, 248, 0.35)" : "#BAE6FD",
    },

    scheduleBannerText: {
      fontSize: 10.5,
      fontWeight: "600",
    },

    metaGrid: {
      flexDirection: "row",
      gap: 8,
      marginBottom: 8,
    },

    metaCol: {
      flex: 1,
      backgroundColor: isDark ? "#1E293B" : "#F8FAFC",
      borderRadius: 8,
      padding: 7,
      borderWidth: 1,
      borderColor: isDark ? "rgba(56, 189, 248, 0.15)" : "#E2E8F0",
    },

    metaLbl: {
      fontSize: 8.5,
      fontWeight: "700",
      color: isDark ? "#94A3B8" : "#64748B",
    },

    metaVal: {
      fontSize: 11,
      fontWeight: "600",
      color: isDark ? "#F8FAFC" : "#0F172A",
      marginTop: 2,
    },

    // ==================================================
    // EMPTY & LOADING STATES
    // ==================================================
    emptyBox: {
      backgroundColor: isDark ? "rgba(15, 23, 42, 0.85)" : "#FFFFFF",
      borderRadius: 14,
      borderWidth: 1.2,
      borderColor: isDark ? "rgba(56, 189, 248, 0.2)" : "#E0F2FE",
      padding: 24,
      alignItems: "center",
      justifyContent: "center",
      marginTop: 10,
    },

    emptyText: {
      fontSize: 11.5,
      color: isDark ? "#94A3B8" : "#64748B",
      textAlign: "center",
      marginTop: 8,
      fontWeight: "600",
    },
  });

export default getStyles(false);
