import React, { useMemo } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { useAppTheme } from "../context/ThemeContext";
import { getStyles } from "../styles/bottomStyle";

export default function BottomMenu({
  user,
  active = "Home",
  setActive = () => {},
}) {
  const { isDark } = useAppTheme();
  const styles = useMemo(() => getStyles(isDark), [isDark]);
  const role = String(user?.role || "mahasiswa").trim().toLowerCase();
  const rawKey = String(active || "").trim().toLowerCase().replace(/[\s_-]+/g, "");

  const isHomeActive = ["home", "dashboard", "beranda"].includes(rawKey) || rawKey === "";
  const isDataActive = ["dataac", "data", "ac"].includes(rawKey);
  const isAddActive = ["tambahac", "tambah", "laporan", "lapormasalah", "laporkanmasalah"].includes(rawKey);
  const isServiceActive = ["service", "servis"].includes(rawKey);
  const isProfileActive = ["profile", "profil"].includes(rawKey);

  const activeColor = isDark ? "#38BDF8" : "#0284C7";
  const inactiveColor = isDark ? "#94A3B8" : "#64748B";

  return (
    <View style={styles.bottomWrapper}>
      {/* ICE-BLUE / FROSTED LIQUID GLASS NAV */}
      <BlurView
        intensity={85}
        tint={isDark ? "dark" : "light"}
        style={styles.bottomBlur}
      >
        <View style={styles.bottomMenu}>
          {/* ==========================================
              BERANDA / HOME
          ========================================== */}
          <TouchableOpacity
            style={styles.bottomItem}
            onPress={() => setActive("Home")}
            activeOpacity={0.75}
          >
            <View
              style={[
                styles.itemBubble,
                isHomeActive && styles.itemBubbleActive,
              ]}
            >
              <View
                style={[
                  styles.iconContainer,
                  isHomeActive && styles.iconContainerActive,
                ]}
              >
                <MaterialCommunityIcons
                  name={isHomeActive ? "home" : "home-outline"}
                  size={21}
                  color={isHomeActive ? activeColor : inactiveColor}
                />
              </View>

              <Text
                style={[
                  styles.bottomText,
                  isHomeActive && styles.bottomTextActive,
                ]}
              >
                Beranda
              </Text>
            </View>
          </TouchableOpacity>

          {/* ==========================================
              DATA AC (SNOWFLAKE)
          ========================================== */}
          <TouchableOpacity
            style={styles.bottomItem}
            onPress={() => setActive("DataAC")}
            activeOpacity={0.75}
          >
            <View
              style={[
                styles.itemBubble,
                isDataActive && styles.itemBubbleActive,
              ]}
            >
              <View
                style={[
                  styles.iconContainer,
                  isDataActive && styles.iconContainerActive,
                ]}
              >
                <MaterialCommunityIcons
                  name="snowflake"
                  size={20}
                  color={isDataActive ? activeColor : inactiveColor}
                />
              </View>

              <Text
                style={[
                  styles.bottomText,
                  isDataActive && styles.bottomTextActive,
                ]}
              >
                Data AC
              </Text>
            </View>
          </TouchableOpacity>

          {/* ==========================================
              TOMBOL TENGAH: TAMBAH AC (ADMIN) / LAPOR (LAINNYA)
          ========================================== */}
          <TouchableOpacity
            style={styles.bottomItem}
            onPress={() => {
              if (role === "administrator") {
                setActive("TambahAC");
              } else {
                setActive("Laporan");
              }
            }}
            activeOpacity={0.8}
          >
            <View
              style={[
                styles.addButton,
                isAddActive && styles.addButtonActive,
              ]}
            >
              <MaterialCommunityIcons
                name="plus"
                size={26}
                color="#FFFFFF"
              />
            </View>

            <Text
              style={[
                styles.bottomText,
                isAddActive && styles.bottomTextActive,
              ]}
            >
              {role === "administrator" ? "Tambah" : "Lapor"}
            </Text>
          </TouchableOpacity>

          {/* ==========================================
              SERVICE (WRENCH / STATUS TIKET)
          ========================================== */}
          <TouchableOpacity
            style={styles.bottomItem}
            onPress={() => setActive("Service")}
            activeOpacity={0.75}
          >
            <View
              style={[
                styles.itemBubble,
                isServiceActive && styles.itemBubbleActive,
              ]}
            >
              <View
                style={[
                  styles.iconContainer,
                  isServiceActive && styles.iconContainerActive,
                ]}
              >
                <MaterialCommunityIcons
                  name={
                    role === "mahasiswa"
                      ? "clipboard-text-clock-outline"
                      : "wrench-outline"
                  }
                  size={19}
                  color={isServiceActive ? activeColor : inactiveColor}
                />
              </View>

              <Text
                style={[
                  styles.bottomText,
                  isServiceActive && styles.bottomTextActive,
                ]}
              >
                {role === "mahasiswa" ? "Status" : "Service"}
              </Text>
            </View>
          </TouchableOpacity>

          {/* ==========================================
              PROFIL (USER)
          ========================================== */}
          <TouchableOpacity
            style={styles.bottomItem}
            onPress={() => setActive("Profile")}
            activeOpacity={0.75}
          >
            <View
              style={[
                styles.itemBubble,
                isProfileActive && styles.itemBubbleActive,
              ]}
            >
              <View
                style={[
                  styles.iconContainer,
                  isProfileActive && styles.iconContainerActive,
                ]}
              >
                <MaterialCommunityIcons
                  name={isProfileActive ? "account" : "account-outline"}
                  size={21}
                  color={isProfileActive ? activeColor : inactiveColor}
                />
              </View>

              <Text
                style={[
                  styles.bottomText,
                  isProfileActive && styles.bottomTextActive,
                ]}
              >
                Profil
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      </BlurView>
    </View>
  );
}
