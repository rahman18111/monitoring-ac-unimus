import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
  /* ===================================================
      BACKGROUND (FOTO REKTORAT DENGAN TINT BIRU HALUS)
  =================================================== */
  background: {
    flex: 1,
    width: "100%",
    height: "100%",
  },

  backgroundImage: {
    width: "100%",
    height: "100%",
  },

  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(8, 24, 48, 0.45)",
    paddingHorizontal: 20,
  },

  /* ===================================================
      BLUE GLASSMORPHISM LOGIN PANEL (LIQUID GLASS)
  =================================================== */
  cardBlur: {
    width: "100%",
    maxWidth: 370,
    borderRadius: 24,
    overflow: "hidden",
    borderWidth: 1.5,
    borderColor: "rgba(56, 189, 248, 0.42)",
    backgroundColor: "rgba(10, 28, 54, 0.70)",
    shadowColor: "#0284C7",
    shadowOffset: {
      width: 0,
      height: 12,
    },
    shadowOpacity: 0.35,
    shadowRadius: 22,
    elevation: 14,
  },

  cardContent: {
    paddingHorizontal: 22,
    paddingVertical: 26,
  },

  /* ===================================================
      LOGO
  =================================================== */
  logoBox: {
    alignItems: "center",
    marginBottom: 18,
  },

  logoImage: {
    width: 64,
    height: 64,
    resizeMode: "contain",
    marginBottom: 10,
  },

  logo: {
    fontSize: 19,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 0.6,
    textAlign: "center",
  },

  institution: {
    fontSize: 10,
    fontWeight: "500",
    color: "#BAE6FD",
    letterSpacing: 0.5,
    marginTop: 4,
    textTransform: "uppercase",
    textAlign: "center",
  },

  /* ===================================================
      PILIHAN MASUK / ROLE SELECTOR TABS
  =================================================== */
  roleContainer: {
    marginTop: 6,
    marginBottom: 18,
  },

  roleLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: "#BAE6FD",
    letterSpacing: 0.6,
    textTransform: "uppercase",
    marginBottom: 10,
    textAlign: "center",
  },

  roleTabsWrapper: {
    flexDirection: "row",
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    borderRadius: 12,
    padding: 3,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.15)",
    gap: 4,
  },

  roleTab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
  },

  roleTabActive: {
    backgroundColor: "#0284C7",
    shadowColor: "#38BDF8",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 4,
  },

  roleTabText: {
    fontSize: 13.5,
    fontWeight: "500",
    color: "#94A3B8",
  },

  roleTabTextActive: {
    color: "#FFFFFF",
    fontWeight: "600",
  },



  /* ===================================================
      BLUE GLASS INPUT FIELDS
  =================================================== */
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    height: 48,
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 14,
    backgroundColor: "rgba(255, 255, 255, 0.12)",
    borderWidth: 1.2,
    borderColor: "rgba(255, 255, 255, 0.28)",
  },

  input: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 14,
    marginLeft: 10,
    fontWeight: "500",
  },

  inputIcon: {
    color: "#FFFFFF",
  },

  eyeButton: {
    padding: 6,
  },

  /* ===================================================
      ACTION BUTTON (BIRU MENONJOL DENGAN GLOW)
  =================================================== */
  button: {
    marginTop: 6,
    height: 46,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#0284C7",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.35)",
    shadowColor: "#0284C7",
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.45,
    shadowRadius: 12,
    elevation: 8,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
    letterSpacing: 0.8,
  },

  /* ===================================================
      FOOTER
  =================================================== */
  footer: {
    textAlign: "center",
    color: "#BAE6FD",
    marginTop: 18,
    fontSize: 11,
    fontWeight: "400",
    lineHeight: 16,
  },
});

export default styles;
