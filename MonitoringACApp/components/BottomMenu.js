import React, { useMemo } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { useAppTheme } from "../context/ThemeContext";
import { getStyles } from "../styles/bottomStyle";

/**
 * Bottom Navigation Bar berbasis Role:
 * - Mahasiswa (Pelapor): Beranda, Buat Laporan, Riwayat, Notifikasi, Profil
 * - Teknisi: Beranda, Tugas Saya, Scan QR, Riwayat, Notifikasi, Profil
 * - Admin: Beranda, Laporan, Penugasan, Validasi, Notifikasi, Profil
 */
export default function BottomMenu({
  user,
  active = "Home",
  unreadCount = 0,
  setActive = () => {},
}) {
  const { isDark } = useAppTheme();
  const styles = useMemo(() => getStyles(isDark), [isDark]);
  const role = String(user?.role || "mahasiswa").trim().toLowerCase();
  const rawKey = String(active || "").trim().toLowerCase().replace(/[\s_-]+/g, "");

  const activeColor = isDark ? "#38BDF8" : "#0284C7";
  const inactiveColor = isDark ? "#94A3B8" : "#64748B";

  const isAdmin = role === "administrator";
  const isTeknisi = role === "petugas" || role === "teknisi";

  const menuItems = useMemo(() => {
    if (isTeknisi) {
      return [
        { key: "Home", label: "Beranda", icon: "home-outline", iconActive: "home" },
        { key: "TugasSaya", label: "Tugas Saya", icon: "wrench-outline", iconActive: "wrench" },
        { key: "ScanQR", label: "Scan QR", icon: "qrcode-scan", iconActive: "qrcode-scan", isCenter: true },
        { key: "RiwayatPekerjaan", label: "Riwayat", icon: "clipboard-check-outline", iconActive: "clipboard-check" },
        { key: "Notifikasi", label: "Notifikasi", icon: "bell-outline", iconActive: "bell", badge: unreadCount },
        { key: "Profile", label: "Profil", icon: "account-outline", iconActive: "account" },
      ];
    }

    if (isAdmin) {
      return [
        { key: "Home", label: "Beranda", icon: "home-outline", iconActive: "home" },
        { key: "LaporanMasuk", label: "Laporan", icon: "inbox-arrow-down-outline", iconActive: "inbox-arrow-down" },
        { key: "Penugasan", label: "Penugasan", icon: "account-hard-hat-outline", iconActive: "account-hard-hat" },
        { key: "ValidasiHasil", label: "Validasi", icon: "check-decagram-outline", iconActive: "check-decagram" },
        { key: "Notifikasi", label: "Notifikasi", icon: "bell-outline", iconActive: "bell", badge: unreadCount },
        { key: "Profile", label: "Profil", icon: "account-outline", iconActive: "account" },
      ];
    }

    // Mahasiswa (Pelapor)
    return [
      { key: "Home", label: "Beranda", icon: "home-outline", iconActive: "home" },
      { key: "BuatLaporan", label: "Buat Laporan", icon: "plus", iconActive: "plus", isCenter: true },
      { key: "RiwayatLaporan", label: "Riwayat", icon: "clipboard-text-clock-outline", iconActive: "clipboard-text-clock" },
      { key: "Notifikasi", label: "Notifikasi", icon: "bell-outline", iconActive: "bell", badge: unreadCount },
      { key: "Profile", label: "Profil", icon: "account-outline", iconActive: "account" },
    ];
  }, [isAdmin, isTeknisi, unreadCount]);

  const checkIsActive = (itemKey) => {
    const k = itemKey.toLowerCase();
    if (k === "home") return ["home", "dashboard", "beranda", ""].includes(rawKey);
    if (k === "buatlaporan") return ["buatlaporan", "laporan", "lapormasalah", "laporkanmasalah"].includes(rawKey);
    if (k === "riwayatlaporan") return ["riwayatlaporan", "riwayat"].includes(rawKey);
    if (k === "tugassaya") return ["tugassaya", "service", "servis"].includes(rawKey);
    if (k === "riwayatpekerjaan") return ["riwayatpekerjaan"].includes(rawKey);
    if (k === "laporanmasuk") return ["laporanmasuk", "laporan"].includes(rawKey);
    if (k === "penugasan") return ["penugasan"].includes(rawKey);
    if (k === "validasihasil") return ["validasihasil"].includes(rawKey);
    if (k === "notifikasi") return ["notifikasi", "notif"].includes(rawKey);
    if (k === "profile") return ["profile", "profil"].includes(rawKey);
    return rawKey === k;
  };

  return (
    <View style={styles.bottomWrapper}>
      <BlurView
        intensity={85}
        tint={isDark ? "dark" : "light"}
        style={styles.bottomBlur}
      >
        <View style={styles.bottomMenu}>
          {menuItems.map((item) => {
            const isActive = checkIsActive(item.key);
            if (item.isCenter) {
              return (
                <TouchableOpacity
                  key={item.key}
                  style={styles.bottomItem}
                  onPress={() => setActive(item.key)}
                  activeOpacity={0.8}
                >
                  <View style={[styles.addButton, isActive && styles.addButtonActive]}>
                    <MaterialCommunityIcons name={item.icon} size={23} color="#FFFFFF" />
                  </View>
                  <Text
                    style={[styles.bottomText, isActive && styles.bottomTextActive]}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.82}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            }

            return (
              <TouchableOpacity
                key={item.key}
                style={styles.bottomItem}
                onPress={() => setActive(item.key)}
                activeOpacity={0.75}
              >
                <View style={[styles.itemBubble, isActive && styles.itemBubbleActive]}>
                  <View style={[styles.iconContainer, isActive && styles.iconContainerActive]}>
                    <MaterialCommunityIcons
                      name={isActive ? item.iconActive : item.icon}
                      size={20}
                      color={isActive ? activeColor : inactiveColor}
                    />
                    {item.badge > 0 && (
                      <View
                        style={{
                          position: "absolute",
                          top: -2,
                          right: -4,
                          minWidth: 14,
                          height: 14,
                          borderRadius: 7,
                          backgroundColor: "#EF4444",
                          alignItems: "center",
                          justifyContent: "center",
                          paddingHorizontal: 3,
                        }}
                      >
                        <Text style={{ color: "#FFFFFF", fontSize: 9, fontWeight: "700" }}>
                          {item.badge > 9 ? "9+" : item.badge}
                        </Text>
                      </View>
                    )}
                  </View>

                  <Text
                    style={[styles.bottomText, isActive && styles.bottomTextActive]}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.82}
                  >
                    {item.label}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </BlurView>
    </View>
  );
}
