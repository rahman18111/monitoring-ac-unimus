import { StyleSheet } from "react-native";

export const getStyles = (isDark = false) =>
  StyleSheet.create({
    /*
    ==========================================
    BOTTOM NAVBAR WRAPPER (FLOATING ICE-BLUE LIQUID GLASS)
    ==========================================
    */
    bottomWrapper: {
      position: "absolute",
      left: 12,
      right: 12,
      bottom: 12,
      height: 66,
      borderRadius: 33,
      shadowColor: isDark ? "#000" : "#0284C7",
      shadowOffset: {
        width: 0,
        height: 8,
      },
      shadowOpacity: isDark ? 0.45 : 0.2,
      shadowRadius: 18,
      elevation: 12,
      zIndex: 99,
    },

    /*
    ==========================================
    FROSTED WHITE / SKY BLUE GLASSMORPHISM
    ==========================================
    */
    bottomBlur: {
      flex: 1,
      borderRadius: 35,
      overflow: "hidden",
      backgroundColor: isDark ? "rgba(15, 23, 42, 0.92)" : "rgba(255, 255, 255, 0.92)",
      borderWidth: 1.5,
      borderColor: isDark ? "rgba(56, 189, 248, 0.35)" : "rgba(186, 230, 253, 0.9)",
    },

    /*
    ==========================================
    MENU CONTAINER
    ==========================================
    */
    bottomMenu: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-around",
      paddingHorizontal: 6,
      gap: 2,
    },

    /*
    ==========================================
    MENU ITEM
    ==========================================
    */
    bottomItem: {
      flex: 1,
      height: "100%",
      alignItems: "center",
      justifyContent: "center",
    },

    /*
    ==========================================
    GELEMBUNG AKTIF (IOS BUBBLE)
    ==========================================
    */
    itemBubble: {
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 5,
      paddingHorizontal: 4,
      borderRadius: 16,
      backgroundColor: "transparent",
      borderWidth: 1,
      borderColor: "transparent",
    },

    itemBubbleActive: {
      backgroundColor: isDark ? "rgba(2, 132, 199, 0.28)" : "#E0F2FE",
      borderColor: isDark ? "rgba(56, 189, 248, 0.5)" : "#BAE6FD",
      shadowColor: "#0284C7",
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.15,
      shadowRadius: 6,
    },

    iconContainer: {
      width: 26,
      height: 26,
      alignItems: "center",
      justifyContent: "center",
    },

    iconContainerActive: {
      transform: [{ scale: 1.1 }],
    },

    /*
    ==========================================
    TAMBAH AC BUTTON (GLOWING BLUE ORB)
    ==========================================
    */
    addButton: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: "#0284C7",
      alignItems: "center",
      justifyContent: "center",
      marginTop: -8,
      borderWidth: 2,
      borderColor: isDark ? "rgba(56, 189, 248, 0.8)" : "rgba(255, 255, 255, 0.95)",
      shadowColor: "#0284C7",
      shadowOffset: {
        width: 0,
        height: 5,
      },
      shadowOpacity: 0.4,
      shadowRadius: 10,
      elevation: 8,
    },

    addButtonActive: {
      backgroundColor: "#0369A1",
      borderColor: "#38BDF8",
    },

    /*
    ==========================================
    TEXT LABEL
    ==========================================
    */
    bottomText: {
      marginTop: 2,
      fontSize: 10,
      color: isDark ? "#94A3B8" : "#64748B",
      fontWeight: "500",
      letterSpacing: 0,
      textAlign: "center",
    },

    bottomTextActive: {
      color: isDark ? "#38BDF8" : "#0284C7",
      fontWeight: "600",
    },
  });

export default getStyles(false);
