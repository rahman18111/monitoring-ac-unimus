import React from "react";
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  Alert,
  Platform,
  StatusBar,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useAppTheme } from "../context/ThemeContext";
import AsyncStorage from "@react-native-async-storage/async-storage";
import styles from "../styles/profileStyle";

export default function ProfileScreen({ navigation, user }) {
  const { isDark, toggleTheme } = useAppTheme();

  const nama = user?.nama || "Pengguna";
  const nim = user?.nim;
  const username = user?.username || user?.nim || "-";

  let roleLabel = "User sebagai Mahasiswa";
  if (user?.role === "administrator") {
    roleLabel = "User sebagai Administrator";
  } else if (user?.role === "petugas") {
    roleLabel = "User sebagai Teknisi AC";
  }

  const handleTentangAplikasi = () => {
    navigation.navigate("TentangAplikasi");
  };

  const handlePanduan = () => {
    navigation.navigate("Panduan");
  };

  const handleHubungiAdmin = () => {
    navigation.navigate("HubungiAdmin");
  };

  const handleLogout = () => {
    Alert.alert(
      "Konfirmasi Logout",
      "Apakah Anda yakin ingin keluar dari sistem Monitoring AC?",
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Keluar",
          style: "destructive",
          onPress: async () => {
            try {
              await AsyncStorage.removeItem("@current_user");
            } catch {
              // ignore storage error
            }
            navigation.replace("Login");
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView
      style={[
        styles.container,
        isDark && styles.containerDark,
        {
          paddingTop:
            Platform?.OS === "android"
              ? (StatusBar.currentHeight || 24)
              : 0,
        },
      ]}
    >
      <StatusBar
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor={isDark ? "#0B1526" : "#EBF5FB"}
      />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContainer, { paddingTop: 14 }]}
      >
        {/* ==================================================
            PROFESSIONAL PROFILE HEADER (BLUE GRADIENT TANPA IKON)
        ================================================== */}
        <LinearGradient
          colors={["#0284C7", "#0369A1", "#075985"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            marginHorizontal: 16,
            borderRadius: 20,
            paddingVertical: 18,
            paddingHorizontal: 20,
            marginBottom: 6,
            borderWidth: 1.2,
            borderColor: "rgba(186, 230, 253, 0.7)",
            shadowColor: "#0284C7",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.25,
            shadowRadius: 10,
            elevation: 5,
          }}
        >
          {/* LABEL SESI LOGIN */}
          <Text
            style={{
              fontSize: 11,
              fontWeight: "700",
              color: "#BAE6FD",
              letterSpacing: 1.2,
              textTransform: "uppercase",
              marginBottom: 4,
            }}
          >
            PENGGUNA AKTIF
          </Text>

          {/* TULISAN NAMA PENGGUNA */}
          <Text
            style={{
              fontSize: 20,
              fontWeight: "700",
              color: "#FFFFFF",
              letterSpacing: 0.3,
            }}
            numberOfLines={1}
          >
            {nama}
          </Text>

          {/* BADGE ROLE / SEBAGAI APA */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              marginTop: 6,
            }}
          >
            <View
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.20)",
                paddingHorizontal: 8,
                paddingVertical: 3,
                borderRadius: 8,
                borderWidth: 1,
                borderColor: "rgba(255, 255, 255, 0.30)",
              }}
            >
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: "600",
                  color: "#FFFFFF",
                }}
              >
                {roleLabel}
              </Text>
            </View>

            <Text
              style={{
                fontSize: 11.5,
                fontWeight: "600",
                color: "#E0F2FE",
              }}
            >
              • {nim ? `NIM: ${nim}` : `User: ${username}`}
            </Text>
          </View>
        </LinearGradient>

        {/* ==================================================
            AKUN & IDENTITAS
        ================================================== */}
        <View style={[styles.card, isDark && styles.cardDark]}>
          <Text style={styles.sectionTitle}>AKUN & IDENTITAS</Text>

          {/* USERNAME */}
          <View style={[styles.menuItem, isDark && styles.menuItemDark]}>
            <View style={styles.leftMenu}>
              <View
                style={[
                  styles.menuIconContainer,
                  isDark && { backgroundColor: "#1E293B" },
                ]}
              >
                <MaterialCommunityIcons
                  name="badge-account-outline"
                  size={18}
                  color={isDark ? "#38BDF8" : "#0284C7"}
                />
              </View>
              <View style={styles.menuTextContainer}>
                <Text
                  style={[styles.menuTitle, isDark && styles.menuTitleDark]}
                >
                  Username / Akun
                </Text>
                <Text
                  style={[
                    styles.menuSubtitle,
                    isDark && styles.menuSubtitleDark,
                  ]}
                >
                  {username}
                </Text>
              </View>
            </View>
          </View>

          {/* PERAN SISTEM */}
          <View style={[styles.menuItem, styles.menuItemLast]}>
            <View style={styles.leftMenu}>
              <View
                style={[
                  styles.menuIconContainer,
                  isDark && { backgroundColor: "#1E293B" },
                ]}
              >
                <MaterialCommunityIcons
                  name="shield-check-outline"
                  size={18}
                  color={isDark ? "#38BDF8" : "#0284C7"}
                />
              </View>
              <View style={styles.menuTextContainer}>
                <Text
                  style={[styles.menuTitle, isDark && styles.menuTitleDark]}
                >
                  Hak Akses
                </Text>
                <Text
                  style={[
                    styles.menuSubtitle,
                    isDark && styles.menuSubtitleDark,
                  ]}
                >
                  {roleLabel}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* ==================================================
            PENGATURAN TEMA APLIKASI
        ================================================== */}
        <View style={[styles.card, isDark && styles.cardDark]}>
          <Text style={styles.sectionTitle}>PENGATURAN TEMA</Text>

          <TouchableOpacity
            style={[styles.menuItem, styles.menuItemLast]}
            activeOpacity={0.75}
            onPress={toggleTheme}
          >
            <View style={styles.leftMenu}>
              <View
                style={[
                  styles.menuIconContainer,
                  isDark && { backgroundColor: "#1E293B" },
                ]}
              >
                <MaterialCommunityIcons
                  name={isDark ? "white-balance-sunny" : "moon-waning-crescent"}
                  size={19}
                  color={isDark ? "#FACC15" : "#0284C7"}
                />
              </View>
              <View style={styles.menuTextContainer}>
                <Text
                  style={[styles.menuTitle, isDark && styles.menuTitleDark]}
                >
                  Tema: {isDark ? "Mode Gelap" : "Mode Terang"}
                </Text>
                <Text
                  style={[
                    styles.menuSubtitle,
                    isDark && styles.menuSubtitleDark,
                  ]}
                >
                  {isDark
                    ? "Midnight Sky Blue (Ketuk untuk ganti terang)"
                    : "Putih Biru Bersih (Ketuk untuk ganti gelap)"}
                </Text>
              </View>
            </View>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                backgroundColor: isDark ? "rgba(56, 189, 248, 0.15)" : "#E0F2FE",
                paddingHorizontal: 9,
                paddingVertical: 5,
                borderRadius: 10,
                borderWidth: 1,
                borderColor: isDark ? "rgba(56, 189, 248, 0.3)" : "#BAE6FD",
                gap: 4,
              }}
            >
              <MaterialCommunityIcons
                name={isDark ? "weather-night" : "weather-sunny"}
                size={14}
                color={isDark ? "#38BDF8" : "#0284C7"}
              />
              <Text
                style={{
                  fontSize: 10.5,
                  fontWeight: "600",
                  color: isDark ? "#38BDF8" : "#0284C7",
                }}
              >
                {isDark ? "DARK" : "LIGHT"}
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* ==================================================
            PENGATURAN & BANTUAN
        ================================================== */}
        <View style={[styles.card, isDark && styles.cardDark]}>
          <Text style={styles.sectionTitle}>BANTUAN & INFORMASI</Text>

          {/* PANDUAN APLIKASI */}
          <TouchableOpacity
            style={[styles.menuItem, isDark && styles.menuItemDark]}
            activeOpacity={0.7}
            onPress={handlePanduan}
          >
            <View style={styles.leftMenu}>
              <View
                style={[
                  styles.menuIconContainer,
                  isDark && { backgroundColor: "#1E293B" },
                ]}
              >
                <MaterialCommunityIcons
                  name="book-open-outline"
                  size={18}
                  color={isDark ? "#38BDF8" : "#0284C7"}
                />
              </View>
              <View style={styles.menuTextContainer}>
                <Text
                  style={[styles.menuTitle, isDark && styles.menuTitleDark]}
                >
                  Panduan Penggunaan
                </Text>
                <Text
                  style={[
                    styles.menuSubtitle,
                    isDark && styles.menuSubtitleDark,
                  ]}
                >
                  Cara pelaporan, monitoring & fitur
                </Text>
              </View>
            </View>
            <MaterialCommunityIcons
              name="chevron-right"
              size={20}
              color="#94A3B8"
            />
          </TouchableOpacity>

          {/* TENTANG APLIKASI */}
          <TouchableOpacity
            style={[styles.menuItem, isDark && styles.menuItemDark]}
            activeOpacity={0.7}
            onPress={handleTentangAplikasi}
          >
            <View style={styles.leftMenu}>
              <View
                style={[
                  styles.menuIconContainer,
                  isDark && { backgroundColor: "#1E293B" },
                ]}
              >
                <MaterialCommunityIcons
                  name="information-outline"
                  size={18}
                  color={isDark ? "#38BDF8" : "#0284C7"}
                />
              </View>
              <View style={styles.menuTextContainer}>
                <Text
                  style={[styles.menuTitle, isDark && styles.menuTitleDark]}
                >
                  Tentang Aplikasi
                </Text>
                <Text
                  style={[
                    styles.menuSubtitle,
                    isDark && styles.menuSubtitleDark,
                  ]}
                >
                  Monitoring AC UNIMUS v1.0.0
                </Text>
              </View>
            </View>
            <MaterialCommunityIcons
              name="chevron-right"
              size={20}
              color="#94A3B8"
            />
          </TouchableOpacity>

          {/* HUBUNGI ADMIN */}
          <TouchableOpacity
            style={[styles.menuItem, styles.menuItemLast]}
            activeOpacity={0.7}
            onPress={handleHubungiAdmin}
          >
            <View style={styles.leftMenu}>
              <View
                style={[
                  styles.menuIconContainer,
                  isDark && { backgroundColor: "#1E293B" },
                ]}
              >
                <MaterialCommunityIcons
                  name="headset"
                  size={18}
                  color={isDark ? "#38BDF8" : "#0284C7"}
                />
              </View>
              <View style={styles.menuTextContainer}>
                <Text
                  style={[styles.menuTitle, isDark && styles.menuTitleDark]}
                >
                  Pusat Bantuan & Admin
                </Text>
                <Text
                  style={[
                    styles.menuSubtitle,
                    isDark && styles.menuSubtitleDark,
                  ]}
                >
                  Kontak teknis & layanan pengaduan
                </Text>
              </View>
            </View>
            <MaterialCommunityIcons
              name="chevron-right"
              size={20}
              color="#94A3B8"
            />
          </TouchableOpacity>
        </View>

        {/* ==================================================
            TOMBOL LOGOUT
        ================================================== */}
        <TouchableOpacity
          style={styles.logoutButton}
          activeOpacity={0.8}
          onPress={handleLogout}
        >
          <MaterialCommunityIcons
            name="logout"
            size={18}
            color="#DC2626"
          />
          <Text style={styles.logoutText}>Keluar dari Aplikasi</Text>
        </TouchableOpacity>

        <Text
          style={[styles.footerText, isDark && styles.footerTextDark]}
        >
          Sistem Monitoring Pemeliharaan AC{"\n"}Universitas Muhammadiyah Semarang
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
