import { StyleSheet } from "react-native";

export const getStyles = (isDark = false) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: isDark ? "#0B1526" : "#F0F9FF",
    },
    scrollContainer: {
      paddingHorizontal: 16,
      paddingTop: 16,
      paddingBottom: 110,
    },
    header: {
      marginBottom: 16,
    },
    title: {
      fontSize: 22,
      fontWeight: "900",
      color: isDark ? "#F8FAFC" : "#0F172A",
      letterSpacing: 0.3,
    },
    subtitle: {
      fontSize: 12,
      color: isDark ? "#94A3B8" : "#64748B",
      marginTop: 4,
      lineHeight: 18,
    },

    // TABS
    tabsWrapper: {
      flexDirection: "row",
      backgroundColor: isDark ? "rgba(15, 23, 42, 0.92)" : "rgba(255, 255, 255, 0.95)",
      borderRadius: 12,
      padding: 3,
      marginBottom: 12,
      borderWidth: 1.2,
      borderColor: isDark ? "rgba(56, 189, 248, 0.25)" : "rgba(186, 230, 253, 0.9)",
    },
    tabButton: {
      flex: 1,
      paddingVertical: 8,
      alignItems: "center",
      borderRadius: 9,
    },
    tabButtonActive: {
      backgroundColor: "#0284C7",
      shadowColor: "#0284C7",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.3,
      shadowRadius: 4,
      elevation: 2,
    },
    tabText: {
      fontSize: 11.5,
      fontWeight: "700",
      color: isDark ? "#94A3B8" : "#64748B",
    },
    tabTextActive: {
      color: "#FFFFFF",
      fontWeight: "800",
    },

    // CARD FORM
    cardForm: {
      backgroundColor: isDark ? "rgba(15, 23, 42, 0.92)" : "rgba(255, 255, 255, 0.95)",
      borderRadius: 14,
      padding: 13,
      borderWidth: 1.2,
      borderColor: isDark ? "rgba(56, 189, 248, 0.25)" : "rgba(186, 230, 253, 0.9)",
      shadowColor: isDark ? "#000" : "#0284C7",
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: isDark ? 0.25 : 0.08,
      shadowRadius: 6,
      elevation: 3,
    },
    sectionTitle: {
      fontSize: 13.5,
      fontWeight: "800",
      color: isDark ? "#F8FAFC" : "#0F172A",
      marginBottom: 3,
    },
    sectionDesc: {
      fontSize: 10.5,
      color: isDark ? "#94A3B8" : "#64748B",
      marginBottom: 12,
    },
    fieldGroup: {
      marginBottom: 10,
    },
    label: {
      fontSize: 11,
      fontWeight: "700",
      color: isDark ? "#E2E8F0" : "#334155",
      marginBottom: 5,
    },
    input: {
      backgroundColor: isDark ? "rgba(30, 41, 59, 0.85)" : "#F8FAFC",
      borderWidth: 1,
      borderColor: isDark ? "rgba(56, 189, 248, 0.28)" : "#BAE6FD",
      borderRadius: 10,
      paddingHorizontal: 11,
      paddingVertical: 9,
      fontSize: 12,
      color: isDark ? "#F8FAFC" : "#0F172A",
    },
    textArea: {
      height: 85,
      textAlignVertical: "top",
    },

    // CHIP OPTIONS (JENIS MASALAH)
    chipsContainer: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
    },
    chipItem: {
      paddingVertical: 8,
      paddingHorizontal: 12,
      borderRadius: 9,
      backgroundColor: isDark ? "rgba(30, 41, 59, 0.85)" : "#F8FAFC",
      borderWidth: 1,
      borderColor: isDark ? "rgba(51, 65, 85, 0.7)" : "#BAE6FD",
    },
    chipItemActive: {
      backgroundColor: isDark ? "rgba(2, 132, 199, 0.28)" : "rgba(2, 132, 199, 0.12)",
      borderColor: isDark ? "#38BDF8" : "#0284C7",
    },
    chipText: {
      fontSize: 11.5,
      fontWeight: "600",
      color: isDark ? "#94A3B8" : "#64748B",
    },
    chipTextActive: {
      color: isDark ? "#38BDF8" : "#0284C7",
      fontWeight: "800",
    },

    // SELECTOR UNIT AC
    acPickerItem: {
      padding: 12,
      borderRadius: 11,
      backgroundColor: isDark ? "rgba(30, 41, 59, 0.85)" : "#F8FAFC",
      borderWidth: 1,
      borderColor: isDark ? "rgba(56, 189, 248, 0.25)" : "#BAE6FD",
      marginBottom: 8,
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    acPickerItemActive: {
      borderColor: isDark ? "#38BDF8" : "#0284C7",
      backgroundColor: isDark ? "rgba(2, 132, 199, 0.28)" : "rgba(2, 132, 199, 0.12)",
    },
    acPickerKode: {
      fontSize: 13.5,
      fontWeight: "800",
      color: isDark ? "#F8FAFC" : "#0F172A",
    },
    acPickerDetail: {
      fontSize: 11.5,
      color: isDark ? "#94A3B8" : "#64748B",
      marginTop: 2,
    },

    // SUBMIT BUTTON
    submitBtn: {
      backgroundColor: "#0284C7",
      borderRadius: 12,
      paddingVertical: 13,
      alignItems: "center",
      justifyContent: "center",
      marginTop: 10,
      shadowColor: "#0284C7",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.35,
      shadowRadius: 8,
      elevation: 4,
    },
    submitBtnDisabled: {
      opacity: 0.6,
    },
    submitBtnText: {
      color: "#FFFFFF",
      fontSize: 14,
      fontWeight: "800",
      letterSpacing: 0.3,
    },

    // RIWAYAT LIST
    reportCard: {
      backgroundColor: isDark ? "rgba(15, 23, 42, 0.92)" : "rgba(255, 255, 255, 0.95)",
      borderRadius: 13,
      padding: 12,
      marginBottom: 9,
      borderWidth: 1.2,
      borderColor: isDark ? "rgba(56, 189, 248, 0.25)" : "rgba(186, 230, 253, 0.9)",
      shadowColor: isDark ? "#000" : "#0284C7",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: isDark ? 0.25 : 0.07,
      shadowRadius: 5,
      elevation: 2,
    },
    reportHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: 6,
    },
    reportUnit: {
      fontSize: 13.5,
      fontWeight: "800",
      color: isDark ? "#F8FAFC" : "#0F172A",
    },
    reportLocation: {
      fontSize: 10.5,
      color: isDark ? "#94A3B8" : "#64748B",
      marginTop: 2,
    },
    reportDate: {
      fontSize: 10,
      color: isDark ? "#94A3B8" : "#64748B",
      marginTop: 2,
    },

    // STATUS BADGE
    statusBadge: {
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 6,
    },
    statusBadgeMenunggu: {
      backgroundColor: "rgba(245, 158, 11, 0.15)",
      borderWidth: 1,
      borderColor: "#F59E0B",
    },
    statusBadgeDiproses: {
      backgroundColor: "rgba(249, 115, 22, 0.15)",
      borderWidth: 1,
      borderColor: "#F97316",
    },
    statusBadgeSelesai: {
      backgroundColor: "rgba(16, 185, 129, 0.15)",
      borderWidth: 1,
      borderColor: "#10B981",
    },
    statusBadgeDitolak: {
      backgroundColor: "rgba(239, 68, 68, 0.15)",
      borderWidth: 1,
      borderColor: "#EF4444",
    },
    statusText: {
      fontSize: 11,
      fontWeight: "800",
    },
    statusTextMenunggu: { color: "#F59E0B" },
    statusTextDiproses: { color: "#F97316" },
    statusTextSelesai: { color: "#10B981" },
    statusTextDitolak: { color: "#EF4444" },

    // REPORT BODY
    reportIssueBox: {
      backgroundColor: isDark ? "rgba(30, 41, 59, 0.8)" : "#F0F9FF",
      padding: 10,
      borderRadius: 10,
      marginVertical: 8,
      borderWidth: 1,
      borderColor: isDark ? "rgba(56, 189, 248, 0.2)" : "#BAE6FD",
    },
    reportIssueTitle: {
      fontSize: 12.5,
      fontWeight: "700",
      color: "#F59E0B",
    },
    reportIssueDesc: {
      fontSize: 12,
      color: isDark ? "#CBD5E1" : "#334155",
      marginTop: 4,
      lineHeight: 16,
    },
    reportNoteBox: {
      backgroundColor: isDark ? "rgba(2, 132, 199, 0.18)" : "rgba(2, 132, 199, 0.08)",
      borderLeftWidth: 3,
      borderLeftColor: isDark ? "#38BDF8" : "#0284C7",
      padding: 10,
      borderRadius: 8,
      marginTop: 6,
    },
    reportNoteLabel: {
      fontSize: 11,
      fontWeight: "700",
      color: isDark ? "#38BDF8" : "#0284C7",
    },
    reportNoteText: {
      fontSize: 11.5,
      color: isDark ? "#CBD5E1" : "#334155",
      marginTop: 2,
      lineHeight: 16,
    },

    // EMPTY STATE
    emptyState: {
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 50,
    },
    emptyTitle: {
      fontSize: 15,
      fontWeight: "800",
      color: isDark ? "#F8FAFC" : "#0F172A",
      marginTop: 10,
    },

    // FOTO BUKTI
    photoSection: {
      backgroundColor: isDark ? "rgba(30, 41, 59, 0.85)" : "#F8FAFC",
      borderWidth: 1,
      borderColor: isDark ? "rgba(56, 189, 248, 0.25)" : "#BAE6FD",
      borderRadius: 12,
      padding: 14,
      marginTop: 4,
    },
    photoButtonsRow: {
      flexDirection: "row",
      gap: 10,
    },
    photoBtn: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      paddingVertical: 10,
      borderRadius: 9,
      backgroundColor: isDark ? "rgba(2, 132, 199, 0.22)" : "rgba(2, 132, 199, 0.1)",
      borderWidth: 1,
      borderColor: isDark ? "rgba(56, 189, 248, 0.4)" : "rgba(2, 132, 199, 0.3)",
    },
    photoBtnText: {
      fontSize: 12,
      fontWeight: "700",
      color: isDark ? "#38BDF8" : "#0284C7",
    },
    photoPreviewContainer: {
      position: "relative",
      borderRadius: 10,
      overflow: "hidden",
      marginTop: 8,
      borderWidth: 1,
      borderColor: isDark ? "rgba(56, 189, 248, 0.3)" : "#BAE6FD",
    },
    photoPreviewImage: {
      width: "100%",
      height: 180,
      borderRadius: 10,
    },
    photoRemoveBtn: {
      position: "absolute",
      top: 8,
      right: 8,
      backgroundColor: "rgba(239, 68, 68, 0.9)",
      paddingVertical: 4,
      paddingHorizontal: 10,
      borderRadius: 6,
    },
    photoRemoveText: {
      color: "#FFFFFF",
      fontSize: 11,
      fontWeight: "800",
    },
    reportPhotoBox: {
      marginTop: 8,
      borderRadius: 10,
      overflow: "hidden",
      borderWidth: 1,
      borderColor: isDark ? "rgba(56, 189, 248, 0.3)" : "#BAE6FD",
    },
    reportPhotoImage: {
      width: "100%",
      height: 160,
    },
  });

export default getStyles(false);
