import { StyleSheet } from "react-native";

const styles = StyleSheet.create({

  // ==================================================
  // CONTAINER
  // ==================================================

  container: {
    flex: 1,

    backgroundColor: "#F7FAF9",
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

    borderBottomColor: "#E7EFEC",
  },


  backButton: {
    width: 42,

    height: 42,

    borderRadius: 12,

    alignItems: "center",

    justifyContent: "center",

    backgroundColor: "#F0F6F4",
  },


  headerTextContainer: {
    flex: 1,

    marginLeft: 12,
  },


  headerTitle: {
    fontSize: 18,

    fontWeight: "800",

    color: "#163B36",
  },


  headerSubtitle: {
    fontSize: 11,

    color: "#78908A",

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
  // HERO CARD
  // ==================================================

  heroCard: {
    position: "relative",

    overflow: "hidden",

    backgroundColor: "#EAF7F3",

    borderRadius: 20,

    paddingHorizontal: 20,

    paddingVertical: 24,

    marginBottom: 24,

    borderWidth: 1,

    borderColor: "#D8EEE8",

    alignItems: "center",
  },


  heroCircleOne: {
    position: "absolute",

    width: 130,

    height: 130,

    borderRadius: 65,

    backgroundColor: "rgba(0,143,122,0.06)",

    top: -65,

    right: -35,
  },


  heroCircleTwo: {
    position: "absolute",

    width: 100,

    height: 100,

    borderRadius: 50,

    backgroundColor: "rgba(40,120,181,0.05)",

    bottom: -55,

    left: -30,
  },


  heroIconContainer: {
    width: 64,

    height: 64,

    borderRadius: 20,

    alignItems: "center",

    justifyContent: "center",

    backgroundColor: "#FFFFFF",

    marginBottom: 14,

    borderWidth: 1,

    borderColor: "#D8EEE8",

    elevation: 2,

    shadowColor: "#163B36",

    shadowOffset: {
      width: 0,
      height: 2,
    },

    shadowOpacity: 0.06,

    shadowRadius: 5,
  },


  heroTitle: {
    fontSize: 20,

    fontWeight: "800",

    color: "#163B36",

    textAlign: "center",

    marginBottom: 8,
  },


  heroDescription: {
    fontSize: 12,

    lineHeight: 19,

    color: "#647A75",

    textAlign: "center",

    maxWidth: 330,
  },


  // ==================================================
  // CONTACT HEADER
  // ==================================================

  contactHeader: {
    marginBottom: 12,

    paddingHorizontal: 2,
  },


  contactTitle: {
    fontSize: 16,

    fontWeight: "800",

    color: "#163B36",
  },


  contactSubtitle: {
    fontSize: 11,

    color: "#78908A",

    marginTop: 3,
  },


  // ==================================================
  // CONTACT CARD
  // ==================================================

  contactCard: {
    flexDirection: "row",

    alignItems: "center",

    backgroundColor: "#FFFFFF",

    borderRadius: 16,

    padding: 14,

    marginBottom: 10,

    borderWidth: 1,

    borderColor: "#E4ECE9",

    minHeight: 84,

    elevation: 1,

    shadowColor: "#163B36",

    shadowOffset: {
      width: 0,

      height: 1,
    },

    shadowOpacity: 0.04,

    shadowRadius: 4,
  },


  // ==================================================
  // WHATSAPP ICON
  // ==================================================

  contactIconWhatsapp: {
    width: 48,

    height: 48,

    borderRadius: 14,

    alignItems: "center",

    justifyContent: "center",

    backgroundColor: "#EAF8EF",
  },


  // ==================================================
  // EMAIL ICON
  // ==================================================

  contactIconEmail: {
    width: 48,

    height: 48,

    borderRadius: 14,

    alignItems: "center",

    justifyContent: "center",

    backgroundColor: "#EAF3FA",
  },


  // ==================================================
  // INSTAGRAM ICON
  // ==================================================

  contactIconInstagram: {
    width: 48,

    height: 48,

    borderRadius: 14,

    alignItems: "center",

    justifyContent: "center",

    backgroundColor: "#F4ECFA",
  },


  // ==================================================
  // CONTACT CONTENT
  // ==================================================

  contactContent: {
    flex: 1,

    marginLeft: 13,

    paddingRight: 8,
  },


  contactLabel: {
    fontSize: 13,

    fontWeight: "800",

    color: "#163B36",

    marginBottom: 3,
  },


  contactValue: {
    fontSize: 12,

    fontWeight: "600",

    color: "#415D57",

    lineHeight: 17,
  },


  contactAction: {
    fontSize: 9.5,

    color: "#849893",

    marginTop: 3,
  },


  // ==================================================
  // ARROW
  // ==================================================

  arrowContainer: {
    width: 28,

    height: 28,

    alignItems: "center",

    justifyContent: "center",
  },


  // ==================================================
  // INFORMATION CARD
  // ==================================================

  infoCard: {
    flexDirection: "row",

    alignItems: "flex-start",

    backgroundColor: "#F0F7F5",

    borderRadius: 15,

    padding: 14,

    marginTop: 8,

    borderWidth: 1,

    borderColor: "#DCECE8",
  },


  infoIcon: {
    width: 38,

    height: 38,

    borderRadius: 11,

    alignItems: "center",

    justifyContent: "center",

    backgroundColor: "#FFFFFF",
  },


  infoContent: {
    flex: 1,

    marginLeft: 11,
  },


  infoTitle: {
    fontSize: 12,

    fontWeight: "800",

    color: "#163B36",

    marginBottom: 4,
  },


  infoDescription: {
    fontSize: 10.5,

    lineHeight: 16,

    color: "#718681",
  },


  // ==================================================
  // FOOTER
  // ==================================================

  footerContainer: {
    alignItems: "center",

    marginTop: 28,

    paddingBottom: 10,
  },


  footerIcon: {
    width: 36,

    height: 36,

    borderRadius: 11,

    alignItems: "center",

    justifyContent: "center",

    backgroundColor: "#EAF7F3",

    marginBottom: 8,
  },


  footerTitle: {
    fontSize: 11,

    fontWeight: "800",

    color: "#42635C",
  },


  footerText: {
    fontSize: 9.5,

    color: "#82958F",

    marginTop: 3,
  },


  footerVersion: {
    fontSize: 9,

    color: "#A0AEAA",

    marginTop: 4,
  },

});

export default styles;