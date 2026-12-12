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

    paddingHorizontal: 16,

    flexDirection: "row",

    alignItems: "center",

    backgroundColor: "#FFFFFF",

    borderBottomWidth: 1,

    borderBottomColor: "#E5EBE9",
  },


  backButton: {
    width: 42,

    height: 42,

    borderRadius: 11,

    alignItems: "center",

    justifyContent: "center",

    backgroundColor: "#F0F7F5",

    borderWidth: 1,

    borderColor: "#DCEAE6",
  },


  headerTextContainer: {
    flex: 1,

    marginLeft: 12,
  },


  headerTitle: {
    fontSize: 19,

    fontWeight: "800",

    color: "#163B36",

    letterSpacing: 0.1,
  },


  headerSubtitle: {
    fontSize: 11,

    color: "#71837F",

    marginTop: 3,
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
  // HERO
  // ==================================================

  heroCard: {
    position: "relative",

    overflow: "hidden",

    backgroundColor: "#FFFFFF",

    borderRadius: 18,

    padding: 18,

    marginBottom: 24,

    borderWidth: 1,

    borderColor: "#E1EAE7",

    shadowColor: "#163B36",

    shadowOffset: {
      width: 0,
      height: 3,
    },

    shadowOpacity: 0.06,

    shadowRadius: 8,

    elevation: 2,
  },


  heroAccentTop: {
    position: "absolute",

    left: 0,

    top: 0,

    width: 5,

    height: "100%",

    backgroundColor: "#008F7A",
  },


  heroContent: {
    flexDirection: "row",

    alignItems: "flex-start",

    paddingLeft: 4,
  },


  heroIconContainer: {
    width: 58,

    height: 58,

    borderRadius: 15,

    alignItems: "center",

    justifyContent: "center",

    backgroundColor: "#EDF8F5",

    borderWidth: 1,

    borderColor: "#D6EEE8",
  },


  heroTextContainer: {
    flex: 1,

    marginLeft: 14,
  },


  heroTitle: {
    fontSize: 17,

    fontWeight: "800",

    color: "#163B36",
  },


  heroSubtitle: {
    fontSize: 12,

    fontWeight: "700",

    color: "#008F7A",

    marginTop: 2,
  },


  heroDescription: {
    fontSize: 11,

    lineHeight: 17,

    color: "#687B76",

    marginTop: 8,
  },


  heroBottom: {
    flexDirection: "row",

    alignItems: "center",

    marginTop: 16,

    paddingTop: 13,

    borderTopWidth: 1,

    borderTopColor: "#E8EFED",
  },


  heroBottomText: {
    flex: 1,

    fontSize: 10,

    lineHeight: 15,

    color: "#71837F",

    marginLeft: 7,
  },


  // ==================================================
  // SECTION HEADING
  // ==================================================

  sectionHeading: {
    marginBottom: 12,

    paddingHorizontal: 2,
  },


  sectionHeadingTitle: {
    fontSize: 11,

    fontWeight: "800",

    color: "#52706A",

    letterSpacing: 1.3,
  },


  sectionHeadingSubtitle: {
    fontSize: 11,

    color: "#8A9995",

    marginTop: 3,
  },


  // ==================================================
  // GUIDE CARD
  // ==================================================

  guideCard: {
    position: "relative",

    flexDirection: "row",

    alignItems: "flex-start",

    backgroundColor: "#FFFFFF",

    borderRadius: 16,

    padding: 15,

    paddingTop: 17,

    marginBottom: 10,

    borderWidth: 1,

    borderColor: "#E3EAE8",

    shadowColor: "#163B36",

    shadowOffset: {
      width: 0,
      height: 2,
    },

    shadowOpacity: 0.035,

    shadowRadius: 6,

    elevation: 1,
  },


  // ==================================================
  // NUMBER
  // ==================================================

  numberContainer: {
    position: "absolute",

    top: 10,

    right: 12,

    minWidth: 29,

    height: 22,

    borderRadius: 6,

    alignItems: "center",

    justifyContent: "center",

    backgroundColor: "#F3F6F5",
  },


  numberText: {
    fontSize: 9,

    fontWeight: "800",

    color: "#78908A",

    letterSpacing: 0.5,
  },


  // ==================================================
  // ICON GREEN
  // ==================================================

  guideIconGreen: {
    width: 45,

    height: 45,

    borderRadius: 12,

    alignItems: "center",

    justifyContent: "center",

    backgroundColor: "#EDF8F5",

    borderWidth: 1,

    borderColor: "#D8EEE8",
  },


  // ==================================================
  // ICON BLUE
  // ==================================================

  guideIconBlue: {
    width: 45,

    height: 45,

    borderRadius: 12,

    alignItems: "center",

    justifyContent: "center",

    backgroundColor: "#EFF6FB",

    borderWidth: 1,

    borderColor: "#DCEAF3",
  },


  // ==================================================
  // ICON PURPLE
  // ==================================================

  guideIconPurple: {
    width: 45,

    height: 45,

    borderRadius: 12,

    alignItems: "center",

    justifyContent: "center",

    backgroundColor: "#F5F1FB",

    borderWidth: 1,

    borderColor: "#E8DFF5",
  },


  // ==================================================
  // ICON ORANGE
  // ==================================================

  guideIconOrange: {
    width: 45,

    height: 45,

    borderRadius: 12,

    alignItems: "center",

    justifyContent: "center",

    backgroundColor: "#FFF8E8",

    borderWidth: 1,

    borderColor: "#F4E8C8",
  },


  // ==================================================
  // ICON RED
  // ==================================================

  guideIconRed: {
    width: 45,

    height: 45,

    borderRadius: 12,

    alignItems: "center",

    justifyContent: "center",

    backgroundColor: "#FFF2F2",

    borderWidth: 1,

    borderColor: "#F4DEDE",
  },


  // ==================================================
  // GUIDE CONTENT
  // ==================================================

  guideContent: {
    flex: 1,

    marginLeft: 12,

    paddingRight: 28,
  },


  guideTitle: {
    fontSize: 14,

    fontWeight: "800",

    color: "#163B36",

    marginBottom: 5,
  },


  guideDescription: {
    fontSize: 10.5,

    lineHeight: 16,

    color: "#687B76",
  },


  // ==================================================
  // GUIDE INFORMATION
  // ==================================================

  guideInfoRow: {
    flexDirection: "row",

    alignItems: "flex-start",

    marginTop: 9,

    paddingTop: 8,

    borderTopWidth: 1,

    borderTopColor: "#EEF2F1",
  },


  guideInfoText: {
    flex: 1,

    fontSize: 9.5,

    lineHeight: 14,

    color: "#71837F",

    marginLeft: 6,
  },


  // ==================================================
  // TIPS / INFORMATION
  // ==================================================

  tipCard: {
    flexDirection: "row",

    alignItems: "flex-start",

    backgroundColor: "#F1F8F6",

    borderRadius: 15,

    padding: 15,

    marginTop: 8,

    borderWidth: 1,

    borderColor: "#D9ECE7",
  },


  tipIcon: {
    width: 42,

    height: 42,

    borderRadius: 12,

    alignItems: "center",

    justifyContent: "center",

    backgroundColor: "#FFFFFF",

    borderWidth: 1,

    borderColor: "#D8EAE5",
  },


  tipContent: {
    flex: 1,

    marginLeft: 11,
  },


  tipTitle: {
    fontSize: 13,

    fontWeight: "800",

    color: "#163B36",

    marginBottom: 4,
  },


  tipDescription: {
    fontSize: 10,

    lineHeight: 15,

    color: "#687B76",
  },


  // ==================================================
  // FOOTER
  // ==================================================

  footerContainer: {
    alignItems: "center",

    marginTop: 28,

    paddingTop: 20,
  },


  footerLine: {
    width: 45,

    height: 3,

    borderRadius: 2,

    backgroundColor: "#008F7A",

    marginBottom: 14,
  },


  footerTitle: {
    fontSize: 11,

    fontWeight: "800",

    color: "#52706A",
  },


  footerInstitution: {
    fontSize: 9.5,

    color: "#879691",

    marginTop: 3,
  },


  footerVersion: {
    fontSize: 9,

    color: "#A0ACA9",

    marginTop: 5,
  },

});

export default styles;