import { StyleSheet } from "react-native";

const styles = StyleSheet.create({

  // ==================================================
  // CONTAINER
  // ==================================================

  container: {
    flex: 1,
    backgroundColor: "#F7F9F8",
  },


  // ==================================================
  // HEADER
  // ==================================================

  header: {
    height: 72,

    backgroundColor: "#FFFFFF",

    flexDirection: "row",
    alignItems: "center",

    paddingHorizontal: 18,

    borderBottomWidth: 1,
    borderBottomColor: "#E5EAE8",

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 4,

    elevation: 2,
  },


  // ==================================================
  // BACK BUTTON
  // ==================================================

  backButton: {
    width: 42,
    height: 42,

    borderRadius: 12,

    backgroundColor: "#F1F6F4",

    justifyContent: "center",
    alignItems: "center",
  },


  // ==================================================
  // HEADER TEXT
  // ==================================================

  headerTextContainer: {
    marginLeft: 13,
    flex: 1,
  },


  headerTitle: {
    fontSize: 17,

    fontWeight: "800",

    color: "#163B36",

    letterSpacing: 0.1,
  },


  headerSubtitle: {
    fontSize: 11,

    color: "#71827E",

    marginTop: 2,
  },


  // ==================================================
  // CONTENT
  // ==================================================

  content: {
    paddingHorizontal: 16,

    paddingTop: 18,

    paddingBottom: 35,
  },


  // ==================================================
  // HERO CARD
  // ==================================================

  heroCard: {
    position: "relative",

    overflow: "hidden",

    backgroundColor: "#FFFFFF",

    borderRadius: 20,

    paddingHorizontal: 20,
    paddingVertical: 28,

    alignItems: "center",

    borderWidth: 1,
    borderColor: "#E2E9E6",

    shadowColor: "#000",

    shadowOffset: {
      width: 0,
      height: 4,
    },

    shadowOpacity: 0.07,

    shadowRadius: 10,

    elevation: 3,

    marginBottom: 15,
  },


  // ==================================================
  // HERO DECORATION
  // ==================================================

  heroCircleOne: {
    position: "absolute",

    width: 170,
    height: 170,

    borderRadius: 85,

    backgroundColor: "rgba(0, 143, 122, 0.045)",

    top: -105,
    left: -80,
  },


  heroCircleTwo: {
    position: "absolute",

    width: 150,
    height: 150,

    borderRadius: 75,

    backgroundColor: "rgba(40, 120, 181, 0.035)",

    bottom: -95,
    right: -70,
  },


  // ==================================================
  // HERO LOGO
  // ==================================================

  heroLogoContainer: {
    width: 96,
    height: 96,

    borderRadius: 48,

    backgroundColor: "#FFFFFF",

    justifyContent: "center",
    alignItems: "center",

    borderWidth: 1,

    borderColor: "#DDE7E3",

    shadowColor: "#000",

    shadowOffset: {
      width: 0,
      height: 3,
    },

    shadowOpacity: 0.08,

    shadowRadius: 7,

    elevation: 3,

    marginBottom: 15,
  },


  heroLogo: {
    width: 76,
    height: 76,
  },


  // ==================================================
  // HERO TITLE
  // ==================================================

  heroTitle: {
    fontSize: 20,

    fontWeight: "900",

    color: "#163B36",

    textAlign: "center",

    letterSpacing: 0.5,
  },


  heroSubtitle: {
    fontSize: 12.5,

    fontWeight: "600",

    color: "#5D706B",

    textAlign: "center",

    marginTop: 6,
  },


  heroUniversity: {
    fontSize: 11,

    color: "#008F7A",

    fontWeight: "700",

    textAlign: "center",

    marginTop: 5,
  },


  // ==================================================
  // HERO ACCENT
  // ==================================================

  heroAccent: {
    width: 48,
    height: 3,

    borderRadius: 10,

    backgroundColor: "#008F7A",

    marginTop: 15,
  },


  // ==================================================
  // SECTION CARD
  // ==================================================

  sectionCard: {
    backgroundColor: "#FFFFFF",

    borderRadius: 18,

    padding: 17,

    marginBottom: 14,

    borderWidth: 1,

    borderColor: "#E2E9E6",

    shadowColor: "#000",

    shadowOffset: {
      width: 0,
      height: 3,
    },

    shadowOpacity: 0.055,

    shadowRadius: 8,

    elevation: 2,
  },


  // ==================================================
  // SECTION HEADER
  // ==================================================

  sectionHeader: {
    flexDirection: "row",

    alignItems: "center",

    marginBottom: 13,
  },


  sectionIcon: {
    width: 42,
    height: 42,

    borderRadius: 12,

    justifyContent: "center",
    alignItems: "center",

    marginRight: 11,
  },


  iconGreen: {
    backgroundColor: "#E8F7F3",
  },


  iconBlue: {
    backgroundColor: "#EDF5FB",
  },


  iconPurple: {
    backgroundColor: "#F2EEFA",
  },


  sectionTitle: {
    flex: 1,

    fontSize: 15,

    fontWeight: "800",

    color: "#163B36",
  },


  // ==================================================
  // DESCRIPTION
  // ==================================================

  sectionDescription: {
    fontSize: 12.5,

    lineHeight: 21,

    color: "#5E6E6A",

    marginBottom: 11,

    textAlign: "left",
  },


  sectionDescriptionLast: {
    fontSize: 12.5,

    lineHeight: 21,

    color: "#5E6E6A",

    marginBottom: 0,

    textAlign: "left",
  },


  // ==================================================
  // OBJECTIVE
  // ==================================================

  objectiveItem: {
    flexDirection: "row",

    alignItems: "flex-start",

    marginBottom: 13,
  },


  objectiveItemLast: {
    flexDirection: "row",

    alignItems: "flex-start",

    marginBottom: 0,
  },


  checkCircle: {
    width: 22,
    height: 22,

    borderRadius: 11,

    backgroundColor: "#008F7A",

    justifyContent: "center",
    alignItems: "center",

    marginRight: 10,

    marginTop: 1,
  },


  objectiveText: {
    flex: 1,

    fontSize: 12.5,

    lineHeight: 19,

    color: "#5E6E6A",
  },


  // ==================================================
  // SYSTEM DESCRIPTION
  // ==================================================

  systemDescription: {
    fontSize: 12.5,

    lineHeight: 21,

    color: "#5E6E6A",

    marginBottom: 15,
  },


  // ==================================================
  // INFO ROW
  // ==================================================

  infoRow: {
    flexDirection: "row",

    alignItems: "center",

    justifyContent: "space-between",

    paddingVertical: 11,
  },


  infoLabel: {
    fontSize: 11.5,

    fontWeight: "700",

    color: "#7A8985",

    width: "38%",
  },


  infoValue: {
    fontSize: 12,

    fontWeight: "700",

    color: "#294640",

    textAlign: "right",

    flex: 1,
  },


  infoDivider: {
    height: 1,

    backgroundColor: "#EDF1EF",
  },


  // ==================================================
  // FOOTER
  // ==================================================

  footerContainer: {
    alignItems: "center",

    paddingTop: 13,

    paddingBottom: 10,
  },


  // ==================================================
  // FOOTER LOGO
  // ==================================================

  footerLogoContainer: {
    width: 48,
    height: 48,

    borderRadius: 24,

    backgroundColor: "#FFFFFF",

    justifyContent: "center",
    alignItems: "center",

    borderWidth: 1,

    borderColor: "#E0E8E5",

    marginBottom: 8,
  },


  footerLogo: {
    width: 38,
    height: 38,
  },


  footerTitle: {
    fontSize: 12.5,

    fontWeight: "800",

    color: "#31544D",

    marginBottom: 3,
  },


  footerText: {
    fontSize: 10.5,

    color: "#7A8985",

    marginBottom: 3,
  },


  footerVersion: {
    fontSize: 9.5,

    color: "#A0AAA7",
  },

});

export default styles;