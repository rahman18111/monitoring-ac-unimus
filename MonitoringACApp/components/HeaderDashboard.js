import React, { useState, useEffect } from "react";
import { View, Text, Platform, StatusBar, Image, TouchableOpacity } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useAppTheme } from "../context/ThemeContext";

export default function HeaderDashboard({
  menuName = "",
  onNotificationPress = () => { },
}) {
  const { isDark } = useAppTheme();
  const [currentDate, setCurrentDate] = useState("");
  const [currentTime, setCurrentTime] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const today = new Date();
      setCurrentDate(
        today.toLocaleDateString("id-ID", {
          weekday: "short",
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      );
      setCurrentTime(
        today.toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    };

    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  const statusBarHeight =
    Platform?.OS === "android" ? (StatusBar.currentHeight || 24) : 0;
  const topPadding = statusBarHeight + 10;

  return (
    <View
      style={{
        width: "100%",
        paddingHorizontal: 16,
        paddingTop: topPadding,
        paddingBottom: 10,
      }}
    >
      {/* ==================================================
          BARIS ATAS: LOGO UNIMUS + MONITORING AC IOT 4.0 + THEME + NOTIFIKASI
      ================================================== */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 12,
        }}
      >
        {/* KIRI: LOGO DALAM KOTAK KACA LEMBUT & IDENTITAS */}
        <View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
          <View
            style={{
              width: 48,
              height: 48,
              borderRadius: 16,
              backgroundColor: isDark
                ? "rgba(30, 41, 59, 0.90)"
                : "rgba(255, 255, 255, 0.90)",
              borderWidth: 1.5,
              borderColor: isDark
                ? "rgba(56, 189, 248, 0.35)"
                : "rgba(186, 230, 253, 0.9)",
              alignItems: "center",
              justifyContent: "center",
              marginRight: 12,
              shadowColor: isDark ? "#38BDF8" : "#0284C7",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.12,
              shadowRadius: 8,
              elevation: 4,
            }}
          >
            <Image
              source={require("../assets/logo_unimus.png")}
              style={{
                width: 34,
                height: 34,
                resizeMode: "contain",
              }}
            />
          </View>

          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "900",
                  color: isDark ? "#F8FAFC" : "#0F172A",
                  letterSpacing: -0.2,
                }}
              >
                Monitoring AC
              </Text>
            </View>

            <View style={{ flexDirection: "row", alignItems: "center", marginTop: 2 }}>
              <MaterialCommunityIcons
                name="office-building-marker"
                size={13}
                color={isDark ? "#38BDF8" : "#0284C7"}
                style={{ marginRight: 4 }}
              />
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: "700",
                  color: isDark ? "#38BDF8" : "#0284C7",
                }}
              >
                UNIMUS Semarang
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* ==================================================
          BARIS DUA PILL: WAKTU / TANGGAL & LOKASI KAMPUS
      ================================================== */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
        }}
      >
        {/* PILL TANGGAL & JAM */}
        <View
          style={{
            flex: 1,
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: isDark
              ? "rgba(15, 23, 42, 0.85)"
              : "rgba(255, 255, 255, 0.85)",
            paddingHorizontal: 10,
            paddingVertical: 7,
            borderRadius: 14,
            borderWidth: 1.2,
            borderColor: isDark
              ? "rgba(56, 189, 248, 0.25)"
              : "rgba(186, 230, 253, 0.8)",
            shadowColor: isDark ? "#38BDF8" : "#0284C7",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08,
            shadowRadius: 4,
            elevation: 2,
          }}
        >
          <MaterialCommunityIcons
            name="calendar-clock-outline"
            size={14}
            color={isDark ? "#38BDF8" : "#0284C7"}
            style={{ marginRight: 6 }}
          />
          <Text
            style={{
              fontSize: 11,
              fontWeight: "700",
              color: isDark ? "#E2E8F0" : "#334155",
            }}
            numberOfLines={1}
          >
            {currentDate || "Sab, 14 Nov 2026"} • {currentTime || "15:29"} WIB
          </Text>
        </View>

        {/* PILL LOKASI KAMPUS */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: isDark
              ? "rgba(15, 23, 42, 0.85)"
              : "rgba(255, 255, 255, 0.85)",
            paddingHorizontal: 10,
            paddingVertical: 7,
            borderRadius: 14,
            borderWidth: 1.2,
            borderColor: isDark
              ? "rgba(56, 189, 248, 0.25)"
              : "rgba(186, 230, 253, 0.8)",
            shadowColor: isDark ? "#38BDF8" : "#0284C7",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08,
            shadowRadius: 4,
            elevation: 2,
          }}
        >
          <MaterialCommunityIcons
            name="map-marker-radius"
            size={14}
            color={isDark ? "#38BDF8" : "#0284C7"}
            style={{ marginRight: 4 }}
          />
          <Text
            style={{
              fontSize: 11,
              fontWeight: "700",
              color: isDark ? "#E2E8F0" : "#334155",
            }}
          >
            Kampus Kedungmundu
          </Text>
        </View>
      </View>
    </View>
  );
}
