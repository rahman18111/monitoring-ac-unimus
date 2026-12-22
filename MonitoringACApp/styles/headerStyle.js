import { StyleSheet } from "react-native";

const styles = StyleSheet.create({

  // ==================================================
  // HEADER
  // ==================================================

  header: {

    width: "100%",

    paddingHorizontal: 14,

    paddingTop: 12,

    paddingBottom: 12,

    flexDirection: "row",

    alignItems: "center",

    justifyContent: "space-between",

  },


  // ==================================================
  // USER SECTION
  // ==================================================

  userSection: {

    flex: 1,

    flexDirection: "row",

    alignItems: "center",

    marginRight: 9,

    minWidth: 0,

  },


  // ==================================================
  // PROFILE
  // ==================================================

  profileIcon: {

    width: 52,

    height: 52,

    borderRadius: 26,

    borderWidth: 1,

    borderColor: "rgba(255,255,255,0.14)",

    backgroundColor: "rgba(255,255,255,0.02)",

    justifyContent: "center",

    alignItems: "center",

    flexShrink: 0,

  },


  // ==================================================
  // USER INFORMATION
  // ==================================================

  userInfo: {

    flex: 1,

    minWidth: 0,

    marginLeft: 9,

  },


  greeting: {

    fontSize: 10,

    fontWeight: "400",

    color: "#FFFFFF",

    marginBottom: 2,

    letterSpacing: 0,

  },


  username: {

    fontSize: 16,

    fontWeight: "600",

    color: "#FFFFFF",

    letterSpacing: 0,

  },


  // ==================================================
  // MONITORING BOX
  // ==================================================

  monitoringBox: {

    width: 190,

    minHeight: 86,

    borderRadius: 16,

    borderWidth: 1,

    borderColor: "rgba(255,255,255,0.18)",

    paddingHorizontal: 11,

    paddingVertical: 9,

    justifyContent: "center",

    flexShrink: 1,

    overflow: "hidden",

  },


  // ==================================================
  // MONITORING TITLE
  // ==================================================

  monitoringTitle: {

    fontSize: 13,

    fontWeight: "600",

    color: "#FFFFFF",

    marginBottom: 2,

    letterSpacing: 0.1,

  },


  // ==================================================
  // UNIVERSITY
  // ==================================================

  universityText: {

    fontSize: 9.5,

    fontWeight: "400",

    color: "#FFFFFF",

    lineHeight: 13,

  },


  // ==================================================
  // DATE
  // ==================================================

  dateContainer: {

    flexDirection: "row",

    alignItems: "center",

    marginTop: 6,

    minWidth: 0,

  },


  dateText: {

    flex: 1,

    fontSize: 8.5,

    fontWeight: "400",

    color: "#FFFFFF",

    marginLeft: 4,

  },

});

export default styles;