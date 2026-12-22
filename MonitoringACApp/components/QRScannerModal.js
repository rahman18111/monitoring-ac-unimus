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
  ActivityIndicator,
  Linking,
  Platform,
  StatusBar,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import {
  Camera,
  CameraView,
  scanFromURLAsync,
  useCameraPermissions,
} from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import API from "../services/api";
import { useAppTheme } from "../context/ThemeContext";

const extractQrCandidates = (rawData) => {
  const raw = String(rawData || "").trim();
  if (!raw) return [];
  const candidates = new Set([raw.toUpperCase()]);

  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") {
      ["qr_code", "kode_ac", "kode", "id"].forEach((k) => {
        if (parsed[k] !== undefined && parsed[k] !== null) {
          candidates.add(String(parsed[k]).trim().toUpperCase());
        }
      });
    }
  } catch {
    // plain text or URL
  }

  if (raw.includes("/")) {
    const lastSeg = raw.split("?")[0].split("/").filter(Boolean).pop();
    if (lastSeg) candidates.add(lastSeg.trim().toUpperCase());
  }

  return Array.from(candidates).filter(Boolean);
};

export default function QRScannerModal({
  visible,
  onClose,
  acList = [],
  targetAC = null,
  onScanSuccess,
  role = "mahasiswa",
}) {
  const { isDark } = useAppTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const [manualPermGranted, setManualPermGranted] = useState(false);
  const [cameraActive, setCameraActive] = useState(true);
  const [cameraError, setCameraError] = useState("");
  const [scanLocked, setScanLocked] = useState(false);
  const hasCameraPermission = Boolean(permission?.granted || manualPermGranted);
  const [search, setSearch] = useState("");
  const [manualCode, setManualCode] = useState("");
  const [units, setUnits] = useState(acList);
  const [scannedUnit, setScannedUnit] = useState(null);
  const [unitHistory, setUnitHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const scanLineAnim = useRef(new Animated.Value(0)).current;

  // Reset saat modal dibuka/tutup & ambil daftar AC terdaftar jika acList kosong
  useEffect(() => {
    if (!visible) {
      setScannedUnit(null);
      setUnitHistory([]);
      setManualCode("");
      setScanLocked(false);
      return;
    }
    setScanLocked(false);
    setCameraActive(true);
    setCameraError("");
    if (Array.isArray(acList) && acList.length > 0) {
      setUnits(acList);
    } else {
      API.get("get_ac.php")
        .then((res) => {
          if (res.data?.success && Array.isArray(res.data.data)) {
            setUnits(res.data.data);
          }
        })
        .catch(() => {});
    }
  }, [acList, visible]);

  // Minta izin kamera eksplisit (mendukung tombol & fallback buka Pengaturan)
  const handleRequestCameraPermission = async () => {
    try {
      setCameraError("");
      let res = null;
      if (typeof Camera?.requestCameraPermissionsAsync === "function") {
        res = await Camera.requestCameraPermissionsAsync();
      }
      if (!res?.granted && typeof requestPermission === "function") {
        res = await requestPermission();
      }
      if (res?.granted) {
        setManualPermGranted(true);
        setCameraActive(true);
        return;
      }
      if (res?.canAskAgain === false) {
        Alert.alert(
          "Izin Kamera Diblokir",
          "Izin kamera untuk Expo Go / aplikasi ini ditolak permanen di HP. Buka Pengaturan -> Izin -> Kamera lalu pilih Izinkan.",
          [
            { text: "Batal", style: "cancel" },
            { text: "Buka Pengaturan", onPress: () => Linking.openSettings().catch(() => {}) },
          ]
        );
      } else {
        setCameraError("Izin kamera belum diberikan. Coba tekan lagi atau buka Pengaturan HP.");
      }
    } catch (err) {
      setCameraError(
        err?.message || "Modul kamera Expo tidak tersedia pada perangkat / versi Expo Go ini."
      );
    }
  };

  // Sinkronkan & minta izin kamera saat modal dibuka
  useEffect(() => {
    if (!visible) return;
    if (typeof Camera?.getCameraPermissionsAsync === "function") {
      Camera.getCameraPermissionsAsync()
        .then((statusRes) => {
          if (statusRes?.granted) {
            setManualPermGranted(true);
          } else if (statusRes?.canAskAgain && typeof Camera?.requestCameraPermissionsAsync === "function") {
            Camera.requestCameraPermissionsAsync()
              .then((reqRes) => {
                if (reqRes?.granted) setManualPermGranted(true);
              })
              .catch(() => {});
          }
        })
        .catch(() => {});
    } else if (permission && !permission.granted && permission.canAskAgain) {
      requestPermission().catch(() => {});
    }
  }, [visible, permission, requestPermission]);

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

  const handleSelectAC = async (unit) => {
    if (!unit) return;
    setScannedUnit(unit);
    setUnitHistory([]);
    try {
      setLoadingHistory(true);
      const res = await API.get(
        `get_ac_history.php?ac_id=${encodeURIComponent(unit.id || "")}&kode_ac=${encodeURIComponent(
          unit.kode_ac || unit.kode || ""
        )}`
      );
      if (res.data?.success) {
        if (res.data.data?.ac) {
          setScannedUnit((prev) => ({ ...prev, ...res.data.data.ac }));
        }
        const hist = Array.isArray(res.data.data?.history) ? res.data.data.history : [];
        setUnitHistory(hist);
      }
    } catch {
      setUnitHistory([]);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleConfirmScannedUnit = () => {
    if (!scannedUnit) return;
    if (onScanSuccess) onScanSuccess(scannedUnit);
    onClose();
  };

  const findMatchingUnit = (rawValue) => {
    const candidates = extractQrCandidates(rawValue);
    if (candidates.length === 0) return null;

    const unitMatches = (u) => {
      if (!u) return false;
      const keys = [u.kode_ac, u.kode, u.qr_code, u.id]
        .filter((v) => v !== undefined && v !== null && String(v).trim() !== "")
        .map((v) => String(v).trim().toUpperCase());
      return candidates.some((cand) => keys.includes(cand) || keys.some((k) => cand.includes(k)));
    };

    if (targetAC && unitMatches(targetAC)) {
      return targetAC;
    }
    return units.find(unitMatches) || null;
  };

  const handleBarcodeScanned = ({ data }) => {
    if (scanLocked || scannedUnit || !data) return;
    setScanLocked(true);

    const match = findMatchingUnit(data);
    if (targetAC) {
      const targetKeys = [targetAC.kode_ac, targetAC.kode, targetAC.qr_code, targetAC.id]
        .filter((v) => v !== undefined && v !== null && String(v).trim() !== "")
        .map((v) => String(v).trim().toUpperCase());
      const candidates = extractQrCandidates(data);
      const isTargetMatch = candidates.some((c) => targetKeys.includes(c) || targetKeys.some((k) => c.includes(k)));

      if (isTargetMatch) {
        handleSelectAC(match || targetAC);
        return;
      }

      Alert.alert(
        "QR Code Tidak Sesuai",
        `QR yang dipindai (${String(data).slice(0, 60)}) tidak cocok dengan unit tiket ${targetAC.kode_ac || targetAC.kode}.`,
        [{ text: "Pindai Ulang", onPress: () => setScanLocked(false) }]
      );
      return;
    }

    if (match) {
      handleSelectAC(match);
    } else {
      Alert.alert(
        "QR Tidak Terdaftar",
        `Kode QR "${String(data).slice(0, 60)}" tidak ditemukan pada data unit AC kampus yang terdaftar.`,
        [{ text: "Pindai Ulang", onPress: () => setScanLocked(false) }]
      );
    }
  };

  const handleManualInput = () => {
    const raw = manualCode.trim().toUpperCase();
    if (!raw) {
      Alert.alert("Perhatian", "Masukkan kode unit AC atau nomor QR.");
      return;
    }
    const match = findMatchingUnit(raw);

    if (match) {
      handleSelectAC(match);
    } else {
      Alert.alert(
        "QR Tidak Terdaftar",
        `Kode "${manualCode.trim()}" tidak ditemukan pada data AC kampus yang terdaftar.`
      );
    }
  };

  const handlePickFromGallery = async () => {
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: false,
        quality: 0.9,
      });

      if (!res.canceled && res.assets && res.assets.length > 0) {
        const assetUri = res.assets[0].uri;
        if (assetUri && typeof scanFromURLAsync === "function") {
          try {
            const decoded = await scanFromURLAsync(assetUri, ["qr"]);
            if (Array.isArray(decoded) && decoded.length > 0 && decoded[0]?.data) {
              handleBarcodeScanned({ data: decoded[0].data });
              return;
            }
            Alert.alert(
              "QR Tidak Terbaca dari Gambar",
              "Pastikan gambar QR jelas dan tidak terpotong, atau pilih unit dari daftar di bawah."
            );
            return;
          } catch {
            // fallback jika perangkat tidak mendukung scanFromURLAsync
          }
        }
        if (targetAC) {
          handleSelectAC(targetAC);
          return;
        }
        Alert.alert("Info", "Silakan pindai langsung atau ketik kode unit AC di bawah.");
      }
    } catch (err) {
      Alert.alert("Gagal", "Tidak dapat membuka galeri foto: " + (err?.message || ""));
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={onClose}>
      <View
        style={[
          styles.overlay,
          {
            backgroundColor: isDark ? "#0B1526" : "#F1F5F9",
            paddingTop: Platform?.OS === "android" ? (StatusBar.currentHeight || 24) + 8 : 48,
          },
        ]}
      >
        <View
          style={[
            styles.container,
            isDark && {
              backgroundColor: "#0F172A",
              borderColor: "rgba(56, 189, 248, 0.35)",
            },
          ]}
        >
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

          {/* HASIL PINDAI QR: TAMPILKAN INFO AC + RIWAYAT PERBAIKAN */}
          {scannedUnit ? (
            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 460 }}>
              <View style={[styles.resultCard, isDark && { backgroundColor: "#1E293B", borderColor: "rgba(56, 189, 248, 0.35)" }]}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.resultLabel}>UNIT AC TERIDENTIFIKASI</Text>
                    <Text style={[styles.resultCode, isDark && { color: "#FFFFFF" }]}>
                      {scannedUnit.kode_ac || scannedUnit.kode}
                    </Text>
                    <Text style={[styles.resultMeta, isDark && { color: "#94A3B8" }]}>
                      {scannedUnit.merk || "AC"} {scannedUnit.kapasitas ? `• ${scannedUnit.kapasitas} PK` : ""}
                    </Text>
                  </View>
                  <View style={[styles.statusBadge, isDark && { backgroundColor: "rgba(14, 165, 233, 0.2)" }]}>
                    <Text style={[styles.statusBadgeText, isDark && { color: "#38BDF8" }]}>
                      {scannedUnit.status || "Beroperasi"}
                    </Text>
                  </View>
                </View>

                <View style={[styles.resultLocBox, isDark && { backgroundColor: "#0F172A" }]}>
                  <MaterialCommunityIcons name="map-marker-outline" size={16} color="#0284C7" />
                  <Text style={[styles.resultLocText, isDark && { color: "#E2E8F0" }]}>
                    Gedung {scannedUnit.gedung || "-"} • Lt. {scannedUnit.lantai || "-"} • Ruang {scannedUnit.ruangan || "-"}
                  </Text>
                </View>

                <Text style={[styles.resultHistTitle, isDark && { color: "#F8FAFC" }]}>
                  Riwayat Perbaikan & Pemeliharaan:
                </Text>

                {loadingHistory ? (
                  <View style={{ paddingVertical: 14, alignItems: "center" }}>
                    <ActivityIndicator size="small" color="#0284C7" />
                    <Text style={{ fontSize: 11, color: "#64748B", marginTop: 4 }}>Memuat riwayat unit...</Text>
                  </View>
                ) : unitHistory.length === 0 ? (
                  <Text style={{ fontSize: 11.5, color: "#64748B", fontStyle: "italic", paddingVertical: 8 }}>
                    Belum ada catatan riwayat perbaikan untuk unit ini.
                  </Text>
                ) : (
                  unitHistory.slice(0, 4).map((h, i) => (
                    <View key={h.id || i} style={[styles.resultHistItem, isDark && { borderColor: "rgba(255,255,255,0.08)" }]}>
                      <Text style={[styles.resultHistHead, isDark && { color: "#38BDF8" }]}>
                        {h.jenis_peristiwa || "Pemeliharaan"}
                      </Text>
                      <Text style={[styles.resultHistDesc, isDark && { color: "#CBD5E1" }]} numberOfLines={2}>
                        {h.tindakan || h.deskripsi || h.judul || "-"}
                      </Text>
                      <Text style={{ fontSize: 9.5, color: "#94A3B8", marginTop: 2 }}>
                        {h.created_at ? String(h.created_at).slice(0, 16) : ""} {h.nama_teknisi ? `• ${h.nama_teknisi}` : ""}
                      </Text>
                    </View>
                  ))
                )}

                <View style={{ flexDirection: "row", gap: 8, marginTop: 14 }}>
                  <TouchableOpacity
                    style={[styles.resultBtnSecondary, isDark && { borderColor: "#334155" }]}
                    onPress={() => {
                      setScannedUnit(null);
                      setScanLocked(false);
                    }}
                  >
                    <Text style={[styles.resultBtnSecondaryText, isDark && { color: "#CBD5E1" }]}>Pindai Ulang</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.resultBtnPrimary}
                    onPress={handleConfirmScannedUnit}
                  >
                    <MaterialCommunityIcons name="check-circle-outline" size={16} color="#FFFFFF" />
                    <Text style={styles.resultBtnPrimaryText}>
                      {targetAC ? "Verifikasi Unit" : "Gunakan Unit Ini"}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </ScrollView>
          ) : (
            <>
              {/* VIEWFINDER CAMERA FRAME (LIVE EXPO-CAMERA + FALLBACK MANUAL) */}
              <View style={styles.viewfinderBox}>
            <View
              style={[
                styles.scannerFrame,
                cameraActive && hasCameraPermission && !cameraError
                  ? { backgroundColor: "#000000", overflow: "visible" }
                  : isDark && {
                      backgroundColor: "rgba(15, 23, 42, 0.8)",
                      borderColor: "rgba(56, 189, 248, 0.3)",
                    },
              ]}
            >
              {cameraActive && hasCameraPermission && !cameraError ? (
                <CameraView
                  style={{ width: 276, height: 231 }}
                  facing="back"
                  autofocus="on"
                  barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
                  onBarcodeScanned={scanLocked ? undefined : handleBarcodeScanned}
                  onMountError={(e) => {
                    setCameraError(
                      e?.nativeEvent?.message || "Pratinjau kamera gagal dimuat pada perangkat."
                    );
                  }}
                />
              ) : (
                <View style={styles.permissionFallbackBox}>
                  <MaterialCommunityIcons
                    name="camera-off-outline"
                    size={36}
                    color={isDark ? "#38BDF8" : "#0284C7"}
                  />
                  <Text style={[styles.permissionText, isDark && { color: "#CBD5E1" }]}>
                    {cameraError
                      ? cameraError
                      : permission?.canAskAgain === false
                      ? "Izin kamera ditolak di HP. Buka Pengaturan lalu izinkan kamera untuk Expo Go."
                      : "Aktifkan izin kamera untuk memindai QR Code secara langsung."}
                  </Text>
                  <View style={{ flexDirection: "row", gap: 6, flexWrap: "wrap", justifyContent: "center" }}>
                    {permission?.canAskAgain === false ? (
                      <TouchableOpacity
                        style={styles.permissionBtn}
                        onPress={() => Linking.openSettings().catch(() => {})}
                      >
                        <Text style={styles.permissionBtnText}>Buka Pengaturan</Text>
                      </TouchableOpacity>
                    ) : (
                      <TouchableOpacity
                        style={styles.permissionBtn}
                        onPress={handleRequestCameraPermission}
                      >
                        <Text style={styles.permissionBtnText}>Izinkan Kamera</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              )}

              <View style={[styles.corner, styles.cornerTL]} />
              <View style={[styles.corner, styles.cornerTR]} />
              <View style={[styles.corner, styles.cornerBL]} />
              <View style={[styles.corner, styles.cornerBR]} />

              {cameraActive && hasCameraPermission && !cameraError && (
                <Animated.View
                  style={[
                    styles.laserLine,
                    { transform: [{ translateY }] },
                  ]}
                />
              )}
            </View>

            <Text style={[styles.hintText, isDark && { color: "#94A3B8" }]}>
              Arahkan kamera ke stiker QR Code resmi pada unit AC UNIMUS
            </Text>

            {/* ACTION ROW: TOGGLE KAMERA & FOTO GALERI */}
            <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
              <TouchableOpacity
                style={[
                  styles.galleryBtn,
                  { marginTop: 0 },
                  isDark && {
                    backgroundColor: "rgba(14, 165, 233, 0.15)",
                    borderColor: "rgba(56, 189, 248, 0.3)",
                  },
                ]}
                onPress={() => {
                  if (!hasCameraPermission) {
                    handleRequestCameraPermission();
                  } else {
                    setCameraError("");
                    setCameraActive((prev) => !prev);
                    setScanLocked(false);
                  }
                }}
              >
                <MaterialCommunityIcons
                  name={cameraActive && hasCameraPermission ? "camera-outline" : "camera"}
                  size={16}
                  color="#0284C7"
                />
                <Text style={[styles.galleryBtnText, isDark && { color: "#38BDF8" }]}>
                  {cameraActive && hasCameraPermission ? "Jeda Kamera" : "Aktifkan Kamera"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.galleryBtn,
                  { marginTop: 0 },
                  isDark && {
                    backgroundColor: "rgba(14, 165, 233, 0.15)",
                    borderColor: "rgba(56, 189, 248, 0.3)",
                  },
                ]}
                onPress={handlePickFromGallery}
              >
                <MaterialCommunityIcons name="image-outline" size={16} color="#0284C7" />
                <Text style={[styles.galleryBtnText, isDark && { color: "#38BDF8" }]}>
                  Dari Galeri
                </Text>
              </TouchableOpacity>
            </View>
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
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 14,
    paddingBottom: 14,
    justifyContent: "flex-start",
  },
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 16,
    borderWidth: 1.2,
    borderColor: "rgba(186, 230, 253, 0.9)",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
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
    fontWeight: "700",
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
    fontWeight: "600",
  },
  viewfinderBox: {
    alignItems: "center",
    marginBottom: 10,
  },
  scannerFrame: {
    width: 280,
    height: 235,
    backgroundColor: "rgba(240, 249, 255, 0.9)",
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "rgba(186, 230, 253, 0.8)",
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  permissionFallbackBox: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14,
    gap: 8,
  },
  permissionText: {
    fontSize: 10.5,
    color: "#475569",
    textAlign: "center",
    lineHeight: 14,
  },
  permissionBtn: {
    backgroundColor: "#0284C7",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  permissionBtnText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "600",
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
    fontWeight: "600",
  },
  quickSelectHeader: {
    marginTop: 2,
    marginBottom: 6,
  },
  quickSelectTitle: {
    fontSize: 11.5,
    fontWeight: "600",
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
    fontWeight: "600",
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
  resultCard: {
    backgroundColor: "#F8FAFC",
    borderRadius: 16,
    borderWidth: 1.2,
    borderColor: "#BAE6FD",
    padding: 14,
    marginBottom: 8,
  },
  resultLabel: {
    fontSize: 9.5,
    fontWeight: "600",
    color: "#0284C7",
    letterSpacing: 0.6,
    marginBottom: 2,
  },
  resultCode: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
  },
  resultMeta: {
    fontSize: 11.5,
    color: "#64748B",
    marginTop: 2,
    fontWeight: "600",
  },
  resultLocBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginTop: 10,
    marginBottom: 12,
  },
  resultLocText: {
    flex: 1,
    fontSize: 12,
    fontWeight: "700",
    color: "#334155",
  },
  resultHistTitle: {
    fontSize: 12,
    fontWeight: "600",
    color: "#0F172A",
    marginBottom: 6,
  },
  resultHistItem: {
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderColor: "#E2E8F0",
  },
  resultHistHead: {
    fontSize: 11,
    fontWeight: "600",
    color: "#0284C7",
  },
  resultHistDesc: {
    fontSize: 11,
    color: "#475569",
    marginTop: 1,
  },
  resultBtnSecondary: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 10,
    borderWidth: 1.2,
    borderColor: "#CBD5E1",
    alignItems: "center",
    justifyContent: "center",
  },
  resultBtnSecondaryText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#475569",
  },
  resultBtnPrimary: {
    flex: 1.4,
    flexDirection: "row",
    gap: 6,
    paddingVertical: 11,
    borderRadius: 10,
    backgroundColor: "#0284C7",
    alignItems: "center",
    justifyContent: "center",
  },
  resultBtnPrimaryText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#FFFFFF",
  },
});
