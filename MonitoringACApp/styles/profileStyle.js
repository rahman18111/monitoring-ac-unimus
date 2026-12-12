import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
  // ==================================================
  // CONTAINER UTAMA (ICE-BLUE SKY AESTHETIC)
  // ==================================================
  container: {
    flex: 1,
    backgroundColor: "#EBF5FB",
  },

  scrollContainer: {
    paddingBottom: 40,
  },

  // ==================================================
  // SECTION CARD (FROSTED WHITE GLASS)
  // ==================================================
  card: {
    marginHorizontal: 16,
    marginTop: 12,
    backgroundColor: "rgba(255, 255, 255, 0.90)",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 4,
    borderWidth: 1.2,
    borderColor: "rgba(186, 230, 253, 0.9)",
    shadowColor: "#0284C7",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.10,
    shadowRadius: 8,
    elevation: 3,
  },

  sectionTitle: {
    fontSize: 12,
    fontWeight: "900",
    color: "#0284C7",
    letterSpacing: 0.5,
    textTransform: "uppercase",
    marginBottom: 4,
  },

  // ==================================================
  // MENU ITEM
  // ==================================================
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 56,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },

  menuItemLast: {
    borderBottomWidth: 0,
  },

  leftMenu: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },

  menuIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: "#E0F2FE",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  menuTextContainer: {
    flex: 1,
  },

  menuTitle: {
    fontSize: 13.5,
    fontWeight: "800",
    color: "#0F172A",
  },

  menuSubtitle: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 1,
  },

  // ==================================================
  // THEME SWITCHER (DARK & LIGHT MODE)
  // ==================================================
  themeContainer: {
    flexDirection: "row",
    gap: 10,
    marginTop: 10,
    marginBottom: 8,
  },

  themeCard: {
    flex: 1,
    backgroundColor: "rgba(255, 255, 255, 0.70)",
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    paddingVertical: 14,
    paddingHorizontal: 10,
    alignItems: "center",
    justifyContent: "center",
  },

  themeCardActive: {
    borderColor: "#0284C7",
    backgroundColor: "#F0F9FF",
    shadowColor: "#0284C7",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 5,
    elevation: 3,
  },

  themeCardDarkActive: {
    borderColor: "#38BDF8",
    backgroundColor: "rgba(15, 23, 42, 0.95)",
    shadowColor: "#38BDF8",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 3,
  },

  themeIconContainer: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "#E0F2FE",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },

  themeIconContainerDark: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "#1E293B",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },

  themeTitle: {
    fontSize: 12.5,
    fontWeight: "800",
    color: "#0F172A",
    textAlign: "center",
  },

  themeTitleActive: {
    color: "#0284C7",
  },

  themeTitleDarkActive: {
    color: "#38BDF8",
  },

  themeSubtitle: {
    fontSize: 9.5,
    color: "#64748B",
    textAlign: "center",
    marginTop: 2,
  },

  themeActiveBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginTop: 8,
    backgroundColor: "rgba(2, 132, 199, 0.12)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },

  themeActiveBadgeDark: {
    backgroundColor: "rgba(56, 189, 248, 0.15)",
  },

  themeActiveText: {
    fontSize: 9.5,
    fontWeight: "800",
    color: "#0284C7",
  },

  themeActiveTextDark: {
    color: "#38BDF8",
  },

  // ==================================================
  // DARK MODE OVERRIDES
  // ==================================================
  containerDark: {
    backgroundColor: "#0B1526",
  },

  cardDark: {
    backgroundColor: "rgba(15, 23, 42, 0.90)",
    borderColor: "rgba(56, 189, 248, 0.25)",
  },

  menuTitleDark: {
    color: "#F8FAFC",
  },

  menuSubtitleDark: {
    color: "#94A3B8",
  },

  menuItemDark: {
    borderBottomColor: "rgba(255, 255, 255, 0.08)",
  },

  footerTextDark: {
    color: "#64748B",
  },

  // ==================================================
  // LOGOUT BUTTON
  // ==================================================
  logoutButton: {
    marginHorizontal: 16,
    marginTop: 18,
    backgroundColor: "#FEE2E2",
    borderRadius: 16,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1.2,
    borderColor: "#FECACA",
  },

  logoutText: {
    fontSize: 13.5,
    fontWeight: "900",
    color: "#DC2626",
  },

  footerText: {
    textAlign: "center",
    fontSize: 11,
    color: "#64748B",
    marginTop: 20,
    lineHeight: 16,
  },
});

export default styles;
