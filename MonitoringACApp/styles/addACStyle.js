import { StyleSheet } from "react-native";

export const getStyles = (isDark = false) =>
  StyleSheet.create({
    // ==================================================
    // CONTAINER
    // ==================================================
    container: {
      flex: 1,
      backgroundColor: isDark ? "#0B1526" : "#F0F9FF",
    },

    scrollContainer: {
      paddingHorizontal: 16,
      paddingTop: 12,
      paddingBottom: 110,
    },

    // ==================================================
    // HEADER
    // ==================================================
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 15,
    },

    headerText: {
      flex: 1,
      paddingRight: 10,
    },

    title: {
      fontSize: 24,
      fontWeight: "900",
      color: isDark ? "#F8FAFC" : "#0F172A",
      letterSpacing: 0.3,
    },

    subtitle: {
      fontSize: 11,
      color: isDark ? "#94A3B8" : "#64748B",
      marginTop: 4,
    },

    headerIcon: {
      width: 42,
      height: 42,
      borderRadius: 13,
      backgroundColor: isDark ? "rgba(14, 165, 233, 0.15)" : "#E0F2FE",
      borderWidth: 1,
      borderColor: isDark ? "rgba(56, 189, 248, 0.35)" : "#BAE6FD",
      alignItems: "center",
      justifyContent: "center",
    },

    // ==================================================
    // FORM CARD
    // ==================================================
    formCard: {
      backgroundColor: isDark ? "rgba(15, 23, 42, 0.92)" : "rgba(255, 255, 255, 0.95)",
      borderRadius: 15,
      borderWidth: 1.2,
      borderColor: isDark ? "rgba(56, 189, 248, 0.25)" : "rgba(186, 230, 253, 0.9)",
      paddingHorizontal: 13,
      paddingVertical: 14,
      shadowColor: isDark ? "#000" : "#0284C7",
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: isDark ? 0.25 : 0.08,
      shadowRadius: 6,
      elevation: 3,
    },

    // ==================================================
    // FORM HEADER
    // ==================================================
    formHeader: {
      flexDirection: "row",
      alignItems: "center",
      paddingBottom: 10,
      marginBottom: 2,
      borderBottomWidth: 1,
      borderBottomColor: isDark ? "rgba(51, 65, 85, 0.6)" : "#E2E8F0",
    },

    formHeaderIcon: {
      width: 32,
      height: 32,
      borderRadius: 9,
      backgroundColor: isDark ? "rgba(14, 165, 233, 0.2)" : "#E0F2FE",
      borderWidth: 1,
      borderColor: isDark ? "rgba(56, 189, 248, 0.35)" : "#BAE6FD",
      alignItems: "center",
      justifyContent: "center",
      marginRight: 9,
    },

    formTitle: {
      fontSize: 13,
      fontWeight: "800",
      color: isDark ? "#F8FAFC" : "#0F172A",
    },

    formSubtitle: {
      fontSize: 9.5,
      color: isDark ? "#94A3B8" : "#64748B",
      marginTop: 2,
    },

    // ==================================================
    // FIELD
    // ==================================================
    field: {
      marginTop: 10,
    },

    label: {
      fontSize: 10.5,
      fontWeight: "700",
      color: isDark ? "#E2E8F0" : "#334155",
      marginBottom: 5,
    },

    // ==================================================
    // INPUT
    // ==================================================
    inputContainer: {
      height: 40,
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: isDark ? "rgba(30, 41, 59, 0.85)" : "#F8FAFC",
      borderRadius: 10,
      borderWidth: 1,
      borderColor: isDark ? "rgba(56, 189, 248, 0.28)" : "#BAE6FD",
      paddingHorizontal: 10,
    },

    inputIcon: {
      marginRight: 8,
    },

    input: {
      flex: 1,
      height: 40,
      color: isDark ? "#F8FAFC" : "#0F172A",
      fontSize: 12,
      paddingVertical: 0,
    },

    // ==================================================
    // STATUS SELECTOR
    // ==================================================
    statusContainer: {
      flexDirection: "row",
      gap: 7,
    },

    statusButton: {
      flex: 1,
      minHeight: 38,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 9,
      borderWidth: 1,
      borderColor: isDark ? "rgba(51, 65, 85, 0.7)" : "#E2E8F0",
      backgroundColor: isDark ? "rgba(30, 41, 59, 0.8)" : "#F8FAFC",
      paddingHorizontal: 5,
    },

    statusButtonActiveGreen: {
      borderColor: "#10B981",
      backgroundColor: isDark ? "rgba(16, 185, 129, 0.25)" : "rgba(16, 185, 129, 0.12)",
    },

    statusButtonActiveOrange: {
      borderColor: "#F59E0B",
      backgroundColor: isDark ? "rgba(245, 158, 11, 0.25)" : "rgba(245, 158, 11, 0.12)",
    },

    statusButtonActiveRed: {
      borderColor: "#EF4444",
      backgroundColor: isDark ? "rgba(239, 68, 68, 0.25)" : "rgba(239, 68, 68, 0.12)",
    },

    statusDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      marginRight: 4,
    },

    dotGreen: {
      backgroundColor: "#10B981",
    },

    dotOrange: {
      backgroundColor: "#F59E0B",
    },

    dotRed: {
      backgroundColor: "#EF4444",
    },

    statusText: {
      fontSize: 9.5,
      color: isDark ? "#94A3B8" : "#64748B",
      fontWeight: "600",
    },

    statusTextActive: {
      color: isDark ? "#FFFFFF" : "#0F172A",
      fontWeight: "800",
    },

    // ==================================================
    // SAVE BUTTON
    // ==================================================
    saveButton: {
      height: 42,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: "#0284C7",
      borderRadius: 10,
      marginTop: 15,
      shadowColor: "#0284C7",
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.3,
      shadowRadius: 6,
      elevation: 3,
    },

    saveButtonText: {
      fontSize: 11.5,
      fontWeight: "900",
      color: "#FFFFFF",
      marginLeft: 7,
      letterSpacing: 0.5,
    },

    // ==================================================
    // INFO
    // ==================================================
    infoBox: {
      flexDirection: "row",
      alignItems: "flex-start",
      backgroundColor: isDark ? "rgba(15, 23, 42, 0.8)" : "#F0F9FF",
      borderRadius: 10,
      borderWidth: 1,
      borderColor: isDark ? "rgba(56, 189, 248, 0.28)" : "#BAE6FD",
      paddingHorizontal: 10,
      paddingVertical: 8,
      marginTop: 11,
    },

    infoText: {
      flex: 1,
      fontSize: 9.5,
      color: isDark ? "#93C5FD" : "#0369A1",
      lineHeight: 14,
      marginLeft: 6,
    },

    // ==================================================
    // BOTTOM SPACE
    // ==================================================
    bottomSpace: {
      height: 24,
    },
  });

export default getStyles(false);
