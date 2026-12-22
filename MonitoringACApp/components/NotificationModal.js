import React, { useEffect, useState } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import API from "../services/api";
import { useAppTheme } from "../context/ThemeContext";

export default function NotificationModal({ visible, onClose, user, onSelectNotification }) {
  const { isDark } = useAppTheme();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (visible && user?.id) {
      loadNotifications();
    }
  }, [visible, user]);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const res = await API.get(`get_notifikasi.php?user_id=${user.id}`);
      if (res.data?.success) {
        setNotifications(res.data.data?.notifications || []);
      }
    } catch (err) {
      console.error("LOAD MOBILE NOTIFICATIONS ERROR:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAllRead = async () => {
    if (!user?.id) return;
    try {
      await API.post("mark_notifikasi_read.php", { user_id: user.id });
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: 1 })));
    } catch (e) {
      console.error("MARK ALL READ ERROR:", e);
    }
  };

  if (!visible) return null;

  return (
    <Modal visible={visible} animationType="slide" transparent={true} onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View
          style={[
            styles.container,
            {
              backgroundColor: isDark ? "#0F172A" : "#FFFFFF",
              borderColor: isDark ? "rgba(56, 189, 248, 0.35)" : "#BAE6FD",
            },
          ]}
        >
          <View style={styles.header}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <MaterialCommunityIcons name="bell-ring-outline" size={20} color="#0284C7" />
              <Text
                style={[
                  styles.title,
                  { color: isDark ? "#FFFFFF" : "#0F172A" },
                ]}
              >
                Notifikasi Sistem
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={[
                styles.closeBtn,
                { backgroundColor: isDark ? "rgba(255, 255, 255, 0.1)" : "#F1F5F9" },
              ]}
            >
              <MaterialCommunityIcons
                name="close"
                size={22}
                color={isDark ? "#FFFFFF" : "#64748B"}
              />
            </TouchableOpacity>
          </View>

          {notifications.some((n) => !n.is_read) && (
            <TouchableOpacity style={styles.markReadBtn} onPress={handleMarkAllRead}>
              <Text style={styles.markReadText}>Tandai Semua Sudah Dibaca</Text>
            </TouchableOpacity>
          )}

          {loading ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator size="large" color="#0284C7" />
              <Text
                style={[
                  styles.loadingText,
                  { color: isDark ? "#94A3B8" : "#64748B" },
                ]}
              >
                Memuat notifikasi...
              </Text>
            </View>
          ) : notifications.length === 0 ? (
            <View style={styles.emptyBox}>
              <MaterialCommunityIcons name="bell-outline" size={44} color="#64748B" />
              <Text
                style={[
                  styles.emptyTitle,
                  { color: isDark ? "#FFFFFF" : "#0F172A" },
                ]}
              >
                Tidak Ada Notifikasi
              </Text>
              <Text
                style={[
                  styles.emptyText,
                  { color: isDark ? "#94A3B8" : "#64748B" },
                ]}
              >
                Semua pembaruan status dan penugasan akan muncul di sini.
              </Text>
            </View>
          ) : (
            <ScrollView style={styles.listScroll} showsVerticalScrollIndicator={false}>
              {notifications.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.notifCard,
                    {
                      backgroundColor: isDark
                        ? item.is_read
                          ? "#0B1526"
                          : "rgba(2, 132, 199, 0.12)"
                        : item.is_read
                        ? "#F8FAFC"
                        : "#F0F9FF",
                      borderColor: isDark
                        ? item.is_read
                          ? "rgba(56, 189, 248, 0.25)"
                          : "rgba(56, 189, 248, 0.6)"
                        : item.is_read
                        ? "#E2E8F0"
                        : "#BAE6FD",
                    },
                  ]}
                  onPress={() => {
                    if (onSelectNotification) onSelectNotification(item);
                  }}
                  activeOpacity={0.7}
                >
                  <View style={styles.notifIconBox}>
                    <MaterialCommunityIcons
                      name={
                        item.tipe === "penugasan"
                          ? "account-wrench"
                          : item.tipe === "selesai"
                          ? "check-circle"
                          : item.tipe === "revisi"
                          ? "alert-circle"
                          : item.tipe === "hasil_perbaikan"
                          ? "clipboard-check"
                          : "information"
                      }
                      size={20}
                      color="#0284C7"
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[
                        styles.notifTitle,
                        { color: isDark ? "#FFFFFF" : "#0F172A" },
                      ]}
                    >
                      {item.judul}
                    </Text>
                    <Text
                      style={[
                        styles.notifMsg,
                        { color: isDark ? "#CBD5E1" : "#475569" },
                      ]}
                    >
                      {item.pesan}
                    </Text>
                    <Text style={styles.notifTime}>
                      {new Date(item.created_at).toLocaleString("id-ID", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })} WIB
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}

          <TouchableOpacity style={styles.btnBottomClose} onPress={onClose}>
            <Text style={styles.btnBottomCloseText}>Tutup</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(8, 20, 40, 0.75)",
    justifyContent: "flex-end",
  },
  container: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 18,
    maxHeight: "85%",
    borderWidth: 1.2,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
  },
  closeBtn: {
    padding: 6,
    borderRadius: 20,
  },
  markReadBtn: {
    alignSelf: "flex-end",
    marginBottom: 8,
  },
  markReadText: {
    fontSize: 11,
    color: "#0284C7",
    fontWeight: "700",
  },
  loadingBox: {
    padding: 30,
    alignItems: "center",
  },
  loadingText: {
    fontSize: 12,
    marginTop: 8,
  },
  emptyBox: {
    padding: 30,
    alignItems: "center",
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: "700",
    marginTop: 8,
  },
  emptyText: {
    fontSize: 11,
    textAlign: "center",
    marginTop: 4,
  },
  listScroll: {
    maxHeight: 380,
  },
  notifCard: {
    flexDirection: "row",
    gap: 10,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
  },
  notifIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: "rgba(2, 132, 199, 0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  notifTitle: {
    fontSize: 12.5,
    fontWeight: "600",
  },
  notifMsg: {
    fontSize: 11.5,
    marginTop: 2,
    lineHeight: 16,
  },
  notifTime: {
    fontSize: 9.5,
    color: "#64748B",
    marginTop: 4,
  },
  btnBottomClose: {
    backgroundColor: "#0284C7",
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 10,
    shadowColor: "#0284C7",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 3,
  },
  btnBottomCloseText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 13,
    letterSpacing: 0.3,
  },
});
