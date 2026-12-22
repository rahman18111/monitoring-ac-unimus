import React, { useEffect, useState, useCallback } from "react";
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Platform,
  StatusBar,
  StyleSheet,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import API from "../services/api";
import { useAppTheme } from "../context/ThemeContext";
import DetailLaporanMobileModal from "../components/DetailLaporanMobileModal";

export default function NotificationScreen({ user, onNotificationsUpdated }) {
  const { isDark } = useAppTheme();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedLaporanId, setSelectedLaporanId] = useState(null);

  const loadNotifications = useCallback(async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const res = await API.get(`get_notifikasi.php?user_id=${user.id}`);
      if (res.data?.success) {
        setNotifications(res.data.data?.notifications || []);
      } else {
        setNotifications([]);
      }
    } catch {
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const handleMarkAllRead = async () => {
    if (!user?.id) return;
    try {
      await API.post("mark_notifikasi_read.php", { user_id: user.id });
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: 1 })));
      if (onNotificationsUpdated) onNotificationsUpdated();
    } catch {
      // ignore
    }
  };

  const unreadCount = notifications.filter((n) => Number(n.is_read) === 0).length;

  const getIconByType = (tipe) => {
    const t = String(tipe || "").toLowerCase();
    if (t.includes("selesai")) return { name: "check-circle", color: "#10B981" };
    if (t.includes("penolakan") || t.includes("revisi")) return { name: "alert-circle", color: "#EF4444" };
    if (t.includes("penugasan")) return { name: "wrench", color: "#0284C7" };
    return { name: "bell-ring", color: "#0284C7" };
  };

  const formatTime = (val) => {
    if (!val) return "";
    try {
      const parts = String(val).split(" ");
      const dParts = parts[0].split("-");
      const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
      const m = months[parseInt(dParts[1], 10) - 1] || dParts[1];
      const time = parts[1] ? parts[1].slice(0, 5) : "";
      return `${dParts[2]} ${m} ${time}`;
    } catch {
      return String(val);
    }
  };

  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: isDark ? "#0B1526" : "#EBF5FB" },
        { paddingTop: Platform?.OS === "android" ? StatusBar.currentHeight || 24 : 0 },
      ]}
    >
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />

      {/* HEADER */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: isDark ? "#F8FAFC" : "#0F172A" }]}>Notifikasi</Text>
          <Text style={[styles.subtitle, { color: isDark ? "#94A3B8" : "#64748B" }]}>
            {unreadCount > 0 ? `${unreadCount} pesan belum dibaca` : "Pembaruan status laporan & perbaikan"}
          </Text>
        </View>

        {unreadCount > 0 && (
          <TouchableOpacity style={styles.markBtn} onPress={handleMarkAllRead} activeOpacity={0.8}>
            <MaterialCommunityIcons name="check-all" size={16} color="#0284C7" />
            <Text style={styles.markBtnText}>Tandai Dibaca</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={loadNotifications} colors={["#0284C7"]} />
        }
      >
        {loading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color="#0284C7" />
            <Text style={[styles.emptyText, { color: isDark ? "#94A3B8" : "#64748B" }]}>
              Memuat notifikasi...
            </Text>
          </View>
        ) : notifications.length === 0 ? (
          <View
            style={[
              styles.emptyCard,
              {
                backgroundColor: isDark ? "rgba(15, 23, 42, 0.9)" : "#FFFFFF",
                borderColor: isDark ? "rgba(56, 189, 248, 0.25)" : "#BAE6FD",
              },
            ]}
          >
            <MaterialCommunityIcons name="bell-outline" size={44} color="#94A3B8" />
            <Text style={[styles.emptyTitle, { color: isDark ? "#F8FAFC" : "#0F172A" }]}>
              Belum Ada Notifikasi
            </Text>
            <Text style={[styles.emptyText, { color: isDark ? "#94A3B8" : "#64748B" }]}>
              Notifikasi akan muncul saat status laporan atau perbaikan diperbarui.
            </Text>
          </View>
        ) : (
          notifications.map((n) => {
            const ic = getIconByType(n.tipe);
            const isUnread = Number(n.is_read) === 0;
            return (
              <TouchableOpacity
                key={n.id}
                activeOpacity={0.8}
                onPress={() => {
                  if (n.laporan_id) setSelectedLaporanId(n.laporan_id);
                }}
                style={[
                  styles.notifCard,
                  {
                    backgroundColor: isDark
                      ? isUnread
                        ? "rgba(2, 132, 199, 0.16)"
                        : "rgba(15, 23, 42, 0.9)"
                      : isUnread
                      ? "#F0F9FF"
                      : "#FFFFFF",
                    borderColor: isUnread
                      ? "#38BDF8"
                      : isDark
                      ? "rgba(56, 189, 248, 0.2)"
                      : "#E2E8F0",
                  },
                ]}
              >
                <View style={[styles.iconBox, { backgroundColor: `${ic.color}18` }]}>
                  <MaterialCommunityIcons name={ic.name} size={20} color={ic.color} />
                </View>

                <View style={{ flex: 1 }}>
                  <View style={styles.cardTop}>
                    <Text style={[styles.cardTitle, { color: isDark ? "#F8FAFC" : "#0F172A" }]} numberOfLines={1}>
                      {n.judul}
                    </Text>
                    {isUnread && <View style={styles.unreadDot} />}
                  </View>
                  <Text style={[styles.cardMsg, { color: isDark ? "#CBD5E1" : "#475569" }]}>
                    {n.pesan}
                  </Text>
                  <Text style={styles.cardTime}>{formatTime(n.created_at)}</Text>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>

      {selectedLaporanId ? (
        <DetailLaporanMobileModal
          visible={!!selectedLaporanId}
          onClose={() => setSelectedLaporanId(null)}
          laporanId={selectedLaporanId}
          user={user}
          onUpdated={loadNotifications}
        />
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 10,
  },
  title: { fontSize: 21, fontWeight: "700" },
  subtitle: { fontSize: 12, marginTop: 2 },
  markBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#E0F2FE",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  markBtnText: { fontSize: 11.5, fontWeight: "700", color: "#0284C7" },
  scrollContent: { paddingHorizontal: 16, paddingBottom: 105 },
  centerBox: { paddingVertical: 50, alignItems: "center" },
  emptyCard: {
    marginTop: 16,
    padding: 28,
    borderRadius: 16,
    borderWidth: 1.2,
    alignItems: "center",
  },
  emptyTitle: { fontSize: 15, fontWeight: "600", marginTop: 10 },
  emptyText: { fontSize: 12, textAlign: "center", marginTop: 4 },
  notifCard: {
    flexDirection: "row",
    gap: 12,
    padding: 13,
    borderRadius: 14,
    borderWidth: 1.2,
    marginBottom: 10,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  cardTitle: { flex: 1, fontSize: 13.5, fontWeight: "600" },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#0284C7" },
  cardMsg: { fontSize: 12, lineHeight: 17, marginTop: 3 },
  cardTime: { fontSize: 10.5, color: "#94A3B8", marginTop: 5, fontWeight: "600" },
});
