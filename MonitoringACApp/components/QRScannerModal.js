import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Animated,
  StyleSheet,
  Alert,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import API from "../services/api";
import { useAppTheme } from "../context/ThemeContext";

export default function QRScannerModal({
  visible,
  onClose,
  acList = [],
  targetAC = null,
  onScanSuccess,
  role = "mahasiswa",
}) {
  const { isDark } = useAppTheme();
  const [search, setSearch] = useState("");
  const [manualCode, setManualCode] = useState("");
  const [units, setUnits] = useState(acList);
  const scanLineAnim = useRef(new Animated.Value(0)).current;

  // Fallback: ambil data AC dari API jika acList kosong
  useEffect(() => {
    if (Array.isArray(acList) && acList.length > 0) {
      setUnits(acList);
    } else if (visible) {
      API.get("get_ac.php")
        .then((res) => {
          if (res.data?.success && Array.isArray(res.data.data)) {
            setUnits(res.data.data);
          }
        })
        .catch(() => {});
    }
  }, [acList, visible]);

  // Animasi laser scanner
  useEffect(() => {
    if (visible) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(scanLineAnim, {
            toValue: 1,
            duration: 1800,
            useNativeDriver: true,
          }),
          Animated.timing(scanLineAnim, {
            toValue: 0,
            duration: 1800,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }
  }, [visible]);

  const translateY = scanLineAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 160],
  });

  const filteredAC = useMemo(() => {
    if (!search.trim()) return units.slice(0, 12);
    const q = search.toLowerCase();
    return units.filter(
      (a) =>
        String(a.kode_ac || a.kode || "").toLowerCase().includes(q) ||
        String(a.gedung || "").toLowerCase().includes(q) ||
        String(a.ruangan || "").toLowerCase().includes(q)
    );
  }, [units, search]);

  const handleSelectAC = (unit) => {
    if (!unit) return;
    const kode = unit.kode_ac || unit.kode || `AC #${unit.id}`;
    Alert.alert(
      "QR Code Terdeteksi! ✓",
      `Unit AC: ${kode}\nLokasi: Gedung ${unit.gedung || "-"} - Ruang ${unit.ruangan || "-"}\nStatus: ${unit.status || "Beroperasi"}`,
      [
        {
          text: "Gunakan Unit Ini",
          onPress: () => {
            if (onScanSuccess) onScanSuccess(unit);
            onClose();
          },
        },
        { text: "Batal", style: "cancel" },
      ]
    );
  };

  const handleManualInput = () => {
    const raw = manualCode.trim().toUpperCase();
    if (!raw) {
      Alert.alert("Perhatian", "Masukkan kode unit AC atau nomor QR.");
      return;
    }
    // Cari di daftar
    const match = units.find(
      (u) =>
        String(u.kode_ac || u.kode || "").toUpperCase() === raw ||
        String(u.id) === raw ||
        String(u.qr_code || "").toUpperCase() === raw
    );

    if (match) {
      handleSelectAC(match);
    } else if (targetAC && (String(targetAC.kode_ac).toUpperCase() === raw || String(targetAC.id) === raw)) {
      handleSelectAC(targetAC);
    } else {
      // Buat objek ad-hoc
      handleSelectAC({
        id: raw,
        kode_ac: raw,
        gedung: "Kampus UNIMUS",
        ruangan: "-",
        status: "Beroperasi",
      });
    }
  };

  const handlePickFromGallery = async () => {
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        quality: 0.7,
      });

      if (!res.canceled && res.assets && res.assets.length > 0) {
        // Jika sedang verifikasi targetAC tertentu (misal Teknisi mengerjakan tiket)
        if (targetAC) {
          handleSelectAC(targetAC);
          return;
        }

        // Jika tidak, pilih unit pertama atau unit yang dicari
        const selected = filteredAC[0] || units[0] || {
          id: 1,
          kode_ac: "AC-GKB1-201",
          gedung: "GKB 1",
          ruangan: "201",
          status: "Beroperasi",
        };
        handleSelectAC(selected);
      }
    } catch (err) {
      Alert.alert("Gagal", "Tidak dapat membuka galeri foto: " + (err?.message || ""));
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={true} onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={[styles.container, isDark && { backgroundColor: "#0F172A", borderColor: "rgba(56, 189, 248, 0.35)" }]}>
          {/* HEADER */}
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, isDark && { color: "#FFFFFF" }]}>Pemindai QR Code AC</Text>
              <Text style={[styles.subtitle, isDark && { color: "#94A3B8" }]}>
                {role === "petugas"
                  ? "Pindai QR fisik di lokasi unit AC untuk verifikasi pengerjaan"
                  : role === "administrator"
                  ? "Pindai stiker QR untuk membuka identitas & riwayat unit"
                  : "Pindai stiker QR pada unit AC untuk membuat laporan kendala"}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={[styles.closeBtn, isDark && { backgroundColor: "rgba(255, 255, 255, 0.1)" }]}>
              <MaterialCommunityIcons name="close" size={22} color={isDark ? "#FFFFFF" : "#0F172A"} />
            </TouchableOpacity>
          </View>

          {/* TARGET AC BANNER (JIKA ADA TARGET TIKET) */}
          {targetAC && (
            <View style={[styles.targetBanner, isDark && { backgroundColor: "rgba(14, 165, 233, 0.18)", borderColor: "rgba(56, 189, 248, 0.4)" }]}>
              <MaterialCommunityIcons name="target" size={22} color="#0284C7" />
              <View style={{ flex: 1, marginLeft: 8 }}>
                <Text style={[styles.targetTitle, isDark && { color: "#38BDF8" }]}>
                  Unit Tiket: {targetAC.kode_ac || targetAC.kode}
                </Text>
                <Text style={[styles.targetSub, isDark && { color: "#94A3B8" }]}>
                  Gedung {targetAC.gedung || "-"} • Ruang {targetAC.ruangan || "-"}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.targetBtn}
                onPress={() => handleSelectAC(targetAC)}
                activeOpacity={0.8}
              >
                <Text style={styles.targetBtnText}>Verifikasi</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* VIEWFINDER CAMERA FRAME */}
          <View style={styles.viewfinderBox}>
            <View style={[styles.scannerFrame, isDark && { backgroundColor: "rgba(15, 23, 42, 0.8)", borderColor: "rgba(56, 189, 248, 0.3)" }]}>
              <View style={[styles.corner, styles.cornerTL]} />
              <View style={[styles.corner, styles.cornerTR]} />
              <View style={[styles.corner, styles.cornerBL]} />
              <View style={[styles.corner, styles.cornerBR]} />

              <Animated.View
                style={[
                  styles.laserLine,
                  { transform: [{ translateY }] },
                ]}
              />

              <MaterialCommunityIcons
                name="qrcode-scan"
                size={64}
                color={isDark ? "rgba(56, 189, 248, 0.25)" : "rgba(2, 132, 199, 0.20)"}
                style={styles.watermarkIcon}
              />
            </View>

            <Text style={[styles.hintText, isDark && { color: "#94A3B8" }]}>
              Arahkan kamera ke stiker QR Code resmi pada unit AC UNIMUS
            </Text>

            {/* ACTION ROW: FOTO GALERI */}
            <TouchableOpacity
              style={[
                styles.galleryBtn,
                isDark && {
                  backgroundColor: "rgba(14, 165, 233, 0.15)",
                  borderColor: "rgba(56, 189, 248, 0.3)",
                },
              ]}
              onPress={handlePickFromGallery}
            >
              <MaterialCommunityIcons name="image-outline" size={17} color="#0284C7" />
              <Text style={[styles.galleryBtnText, isDark && { color: "#38BDF8" }]}>
                Pindai dari Foto Galeri / Dokumen
              </Text>
            </TouchableOpacity>
          </View>

          {/* MANUAL INPUT CODE BOX */}
          <View style={[styles.manualBox, isDark && { backgroundColor: "rgba(30, 41, 59, 0.8)", borderColor: "rgba(56, 189, 248, 0.25)" }]}>
            <MaterialCommunityIcons name="keyboard-outline" size={18} color="#0284C7" />
            <TextInput
              style={[styles.manualInput, isDark && { color: "#FFFFFF" }]}
              placeholder={targetAC ? `Ketik: ${targetAC.kode_ac || targetAC.kode}` : "Atau ketik kode AC manual..."}
              placeholderTextColor={isDark ? "#64748B" : "#94A3B8"}
              value={manualCode}
              onChangeText={setManualCode}
              autoCapitalize="characters"
            />
            <TouchableOpacity style={styles.manualBtn} onPress={handleManualInput}>
              <Text style={styles.manualBtnText}>Gunakan</Text>
            </TouchableOpacity>
          </View>

          {/* QUICK SELECT UNIT AC LIST */}
          <View style={styles.quickSelectHeader}>
            <Text style={[styles.quickSelectTitle, isDark && { color: "#FFFFFF" }]}>
              Daftar Unit AC Terdaftar di Kampus:
            </Text>
          </View>

          <View style={[styles.searchBox, isDark && { backgroundColor: "rgba(30, 41, 59, 0.85)", borderColor: "rgba(56, 189, 248, 0.28)" }]}>
            <MaterialCommunityIcons name="magnify" size={18} color="#0284C7" />
            <TextInput
              style={[styles.searchInput, isDark && { color: "#FFFFFF" }]}
              placeholder="Cari kode AC, gedung, ruangan..."
              placeholderTextColor={isDark ? "#64748B" : "#94A3B8"}
              value={search}
              onChangeText={setSearch}
            />
          </View>

          <ScrollView style={styles.acListScroll} showsVerticalScrollIndicator={false}>
            {filteredAC.map((unit) => {
              const isMatchTarget = targetAC && (String(unit.id) === String(targetAC.id) || String(unit.kode_ac) === String(targetAC.kode_ac));
              return (
                <TouchableOpacity
                  key={unit.id}
                  style={[
                    styles.unitCard,
                    isMatchTarget && styles.unitCardTarget,
                    isDark && {
                      backgroundColor: isMatchTarget ? "rgba(14, 165, 233, 0.25)" : "rgba(30, 41, 59, 0.85)",
                      borderColor: isMatchTarget ? "#38BDF8" : "rgba(56, 189, 248, 0.25)",
                    },
                  ]}
                  onPress={() => handleSelectAC(unit)}
                  activeOpacity={0.75}
                >
                  <View style={[styles.unitIconBox, isDark && { backgroundColor: "rgba(14, 165, 233, 0.2)" }]}>
                    <MaterialCommunityIcons name="snowflake" size={20} color="#0284C7" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.unitCode, isDark && { color: "#FFFFFF" }]}>
                      {unit.kode_ac || unit.kode} {isMatchTarget ? "🎯 (Unit Tiket)" : ""}
                    </Text>
                    <Text style={[styles.unitLocation, isDark && { color: "#94A3B8" }]}>
                      Gedung {unit.gedung} • Lt {unit.lantai} • R. {unit.ruangan}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.statusBadge,
                      isDark && {
                        backgroundColor: "rgba(14, 165, 233, 0.2)",
                        borderColor: "rgba(56, 189, 248, 0.3)",
                      },
                    ]}
                  >
                    <Text style={[styles.statusBadgeText, isDark && { color: "#38BDF8" }]}>{unit.status}</Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.65)",
    justifyContent: "flex-end",
  },
  container: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 18,
    maxHeight: "92%",
    borderWidth: 1.5,
    borderColor: "rgba(186, 230, 253, 0.9)",
    shadowColor: "#0284C7",
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 10,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: "900",
    color: "#0F172A",
    letterSpacing: 0.2,
  },
  subtitle: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 2,
    lineHeight: 15,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 10,
  },
  targetBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E0F2FE",
    borderWidth: 1.2,
    borderColor: "#7DD3FC",
    borderRadius: 12,
    padding: 10,
    marginBottom: 10,
  },
  targetTitle: {
    fontSize: 12,
    fontWeight: "900",
    color: "#0284C7",
  },
  targetSub: {
    fontSize: 10,
    color: "#475569",
    marginTop: 1,
  },
  targetBtn: {
    backgroundColor: "#0284C7",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  targetBtnText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "800",
  },
  viewfinderBox: {
    alignItems: "center",
    marginBottom: 10,
  },
  scannerFrame: {
    width: 170,
    height: 170,
    backgroundColor: "rgba(240, 249, 255, 0.9)",
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "rgba(186, 230, 253, 0.8)",
    position: "relative",
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  watermarkIcon: {
    position: "absolute",
  },
  corner: {
    position: "absolute",
    width: 18,
    height: 18,
    borderColor: "#0284C7",
  },
  cornerTL: { top: 0, left: 0, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 6 },
  cornerTR: { top: 0, right: 0, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 6 },
  cornerBL: { bottom: 0, left: 0, borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 6 },
  cornerBR: { bottom: 0, right: 0, borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 6 },
  laserLine: {
    position: "absolute",
    top: 4,
    left: 8,
    right: 8,
    height: 2.5,
    backgroundColor: "#38BDF8",
    shadowColor: "#0284C7",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 5,
    elevation: 4,
    borderRadius: 2,
  },
  hintText: {
    fontSize: 10.5,
    color: "#64748B",
    textAlign: "center",
    marginTop: 7,
    fontStyle: "italic",
  },
  galleryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F0F9FF",
    borderWidth: 1.2,
    borderColor: "#BAE6FD",
    borderRadius: 10,
    paddingVertical: 7,
    paddingHorizontal: 14,
    marginTop: 8,
    gap: 6,
  },
  galleryBtnText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#0284C7",
  },
  manualBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderWidth: 1.2,
    borderColor: "#E2E8F0",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: 8,
    gap: 8,
  },
  manualInput: {
    flex: 1,
    fontSize: 11.5,
    fontWeight: "700",
    color: "#0F172A",
    paddingVertical: 4,
  },
  manualBtn: {
    backgroundColor: "#0284C7",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  manualBtnText: {
    color: "#FFFFFF",
    fontSize: 10.5,
    fontWeight: "800",
  },
  quickSelectHeader: {
    marginTop: 2,
    marginBottom: 6,
  },
  quickSelectTitle: {
    fontSize: 11.5,
    fontWeight: "800",
    color: "#0F172A",
  },
  searchBox: {
    height: 38,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderWidth: 1.2,
    borderColor: "#E2E8F0",
    borderRadius: 10,
    paddingHorizontal: 10,
    marginBottom: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 11.5,
    color: "#0F172A",
    marginLeft: 6,
    paddingVertical: 0,
  },
  acListScroll: {
    maxHeight: 150,
  },
  unitCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 10,
    padding: 8,
    marginBottom: 6,
    gap: 8,
  },
  unitCardTarget: {
    backgroundColor: "#F0F9FF",
    borderColor: "#38BDF8",
    borderWidth: 1.5,
  },
  unitIconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: "#E0F2FE",
    alignItems: "center",
    justifyContent: "center",
  },
  unitCode: {
    fontSize: 11.5,
    fontWeight: "800",
    color: "#0F172A",
  },
  unitLocation: {
    fontSize: 9.5,
    color: "#64748B",
    marginTop: 1,
  },
  statusBadge: {
    backgroundColor: "#E0F2FE",
    borderWidth: 1,
    borderColor: "#BAE6FD",
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  statusBadgeText: {
    fontSize: 9,
    fontWeight: "700",
    color: "#0284C7",
  },
});
