import React, { useEffect, useRef } from "react";
import {
  Animated,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

/**
 * Notifikasi pop-up mengambang di bagian atas layar (gaya WhatsApp heads-up)
 * untuk pesan 2 arah Admin <-> Teknisi maupun pembaruan laporan penting.
 */
export default function WhatsAppToast({ notification, onPress, onDismiss }) {
  const slideAnim = useRef(new Animated.Value(-160)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!notification) {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: -160,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0,
          duration: 180,
          useNativeDriver: true,
        }),
      ]).start();
      return;
    }

    Animated.parallel([
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 65,
        friction: 10,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 220,
        useNativeDriver: true,
      }),
    ]).start();

    const timer = setTimeout(() => {
      if (onDismiss) onDismiss();
    }, 5500);

    return () => clearTimeout(timer);
  }, [notification, onDismiss, opacityAnim, slideAnim]);

  if (!notification) return null;

  const isMessage =
    String(notification.judul || "").toLowerCase().includes("pesan") ||
    String(notification.tipe || "").toLowerCase() === "info";

  const topOffset =
    Platform?.OS === "android" ? (StatusBar.currentHeight || 24) + 8 : 50;

  return (
    <Animated.View
      style={[
        styles.wrapper,
        {
          top: topOffset,
          opacity: opacityAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
      pointerEvents="box-none"
    >
      <TouchableOpacity
        activeOpacity={0.92}
        onPress={() => onPress && onPress(notification)}
        style={styles.banner}
      >
        <View
          style={[
            styles.avatar,
            { backgroundColor: isMessage ? "#059669" : "#0284C7" },
          ]}
        >
          <MaterialCommunityIcons
            name={isMessage ? "message-text" : "bell-ring"}
            size={20}
            color="#FFFFFF"
          />
        </View>

        <View style={styles.content}>
          <View style={styles.headerRow}>
            <Text style={styles.title} numberOfLines={1}>
              {notification.judul || "Notifikasi Monitoring AC"}
            </Text>
            <Text style={styles.time}>Baru saja</Text>
          </View>
          <Text style={styles.message} numberOfLines={2}>
            {notification.pesan || ""}
          </Text>
        </View>

        <TouchableOpacity
          onPress={(e) => {
            e?.stopPropagation?.();
            if (onDismiss) onDismiss();
          }}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          style={styles.closeBtn}
        >
          <MaterialCommunityIcons name="close" size={17} color="#94A3B8" />
        </TouchableOpacity>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    left: 12,
    right: 12,
    zIndex: 9999,
    elevation: 20,
  },
  banner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#0F172A",
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderWidth: 1,
    borderColor: "rgba(56, 189, 248, 0.32)",
    shadowColor: "#000000",
    shadowOpacity: 0.32,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    gap: 10,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
    marginBottom: 2,
  },
  title: {
    flex: 1,
    fontSize: 13,
    fontWeight: "700",
    color: "#F8FAFC",
  },
  time: {
    fontSize: 10.5,
    fontWeight: "600",
    color: "#34D399",
  },
  message: {
    fontSize: 12,
    lineHeight: 16.5,
    color: "#CBD5E1",
  },
  closeBtn: {
    padding: 4,
  },
});
