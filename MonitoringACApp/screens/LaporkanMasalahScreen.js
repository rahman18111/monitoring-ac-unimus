import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  RefreshControl,
  Alert,
  ActivityIndicator,
  Image,
  Platform,
  StatusBar,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";

import API, { SERVER_IP } from "../services/api";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getStyles } from "../styles/laporkanMasalahStyle";
import QRScannerModal from "../components/QRScannerModal";
import DetailLaporanMobileModal from "../components/DetailLaporanMobileModal";
import ACHistoryModal from "../components/ACHistoryModal";
import { useAppTheme } from "../context/ThemeContext";

const JENIS_MASALAH_OPTIONS = [
  "AC tidak menyala",
  "AC kurang dingin",
  "Mengeluarkan suara aneh",
  "Mengeluarkan air / bocor",
  "Remote tidak berfungsi",
  "Masalah lainnya",
];

export default function LaporkanMasalahScreen({
  user,
  acData = [],
  initialSelectedAC = null,
  onRefreshParent,
}) {
  const { isDark } = useAppTheme();
  const styles = useMemo(() => getStyles(isDark), [isDark]);
  const [activeTab, setActiveTab] = useState("buat"); // 'buat' | 'riwayat'

  // Form State
  const [selectedAcId, setSelectedAcId] = useState(
    initialSelectedAC?.id || (acData[0]?.id ? acData[0].id : null)
  );
  const [searchAC, setSearchAC] = useState("");
  const [jenisMasalah, setJenisMasalah] = useState(JENIS_MASALAH_OPTIONS[0]);
  const [deskripsi, setDeskripsi] = useState("");
  const [selectedPhoto, setSelectedPhoto] = useState(null); // { uri, base64 }
  const [submitting, setSubmitting] = useState(false);

  // History State
  const [myReports, setMyReports] = useState([]);
  const [loadingReports, setLoadingReports] = useState(false);

  // New Modals State
  const [showScanner, setShowScanner] = useState(false);
  const [selectedDetailLaporanId, setSelectedDetailLaporanId] = useState(null);
  const [selectedHistoryAC, setSelectedHistoryAC] = useState(null);
  const [verifyingTicketLap, setVerifyingTicketLap] = useState(null);

  const isTeknisiOrAdmin =
    user?.role === "petugas" || user?.role === "administrator";

  // Filter AC list for selection
  const filteredACList = useMemo(() => {
    if (!searchAC.trim()) return acData.slice(0, 10);
    const q = searchAC.toLowerCase();
    return acData.filter(
      (a) =>
        String(a.kode_ac || "").toLowerCase().includes(q) ||
        String(a.gedung || "").toLowerCase().includes(q) ||
        String(a.ruangan || "").toLowerCase().includes(q)
    );
  }, [acData, searchAC]);

  const loadReports = useCallback(async () => {
    try {
      setLoadingReports(true);
      const queryParts = [];
      if (user?.id) queryParts.push(`user_id=${encodeURIComponent(user.id)}`);
      if (user?.role) queryParts.push(`role=${encodeURIComponent(user.role)}`);
      const endpoint = `get_laporan_masalah.php?${queryParts.join("&")}`;

      const res = await API.get(endpoint);
      if (res.data?.success) {
        setMyReports(Array.isArray(res.data.data) ? res.data.data : []);
      } else {
        setMyReports([]);
      }
    } catch (err) {
      console.error("LOAD REPORTS ERROR:", err);
      setMyReports([]);
    } finally {
      setLoadingReports(false);
    }
  }, [user]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  // Gallery Picker
  const handlePickFromGallery = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Izin Akses",
          "Aplikasi memerlukan izin galeri untuk melampirkan bukti foto kendala AC."
        );
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.6,
        base64: true,
      });
      if (!result.canceled && result.assets && result.assets[0]) {
        setSelectedPhoto(result.assets[0]);
      }
    } catch (err) {
      Alert.alert("Error", "Gagal memilih foto: " + err.message);
    }
  };

  // Camera Picker
  const handleTakePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Izin Akses",
          "Aplikasi memerlukan izin kamera untuk memotret bukti kendala AC."
        );
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.6,
        base64: true,
      });
      if (!result.canceled && result.assets && result.assets[0]) {
        setSelectedPhoto(result.assets[0]);
      }
    } catch (err) {
      Alert.alert("Error", "Gagal mengambil foto: " + err.message);
    }
  };

  // Handle Submit Report
  const handleSubmitReport = async () => {
    if (!selectedAcId) {
      Alert.alert("Peringatan", "Pilih unit AC yang mengalami masalah terlebih dahulu.");
      return;
    }

    if (!jenisMasalah) {
      Alert.alert("Peringatan", "Pilih jenis masalah AC.");
      return;
    }

    try {
      setSubmitting(true);

      const photoPayload = selectedPhoto
        ? (selectedPhoto.base64
            ? `data:image/jpeg;base64,${selectedPhoto.base64}`
            : selectedPhoto.uri)
        : null;

      const res = await API.post("create_laporan_masalah.php", {
        user_id: Number(user?.id || 0),
        ac_id: Number(selectedAcId),
        jenis_masalah: jenisMasalah,
        deskripsi: deskripsi.trim(),
        foto: photoPayload,
      });

      if (res.data?.success) {
        const noTiket = res.data.data?.nomor_tiket || "";
        Alert.alert(
          "Laporan Berhasil Terkirim ✓",
          `Nomor Tiket: ${noTiket}\nStatus: Menunggu Validasi Admin\n\nLaporan kendala AC beserta bukti telah tersimpan di sistem. Administrator Sarpras akan segera memvalidasi laporan Anda.`
        );
        setDeskripsi("");
        setSelectedPhoto(null);
        setActiveTab("riwayat");
        loadReports();
        if (onRefreshParent) onRefreshParent();
      } else {
        Alert.alert("Gagal", res.data?.message || "Gagal mengirimkan laporan.");
      }
    } catch (err) {
      Alert.alert(
        "Koneksi Gagal",
        err?.response?.data?.message || "Tidak dapat terhubung ke server database."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Handle Update Report Status (for Teknisi on Mobile)
  const handleTeknisiAction = (reportItem, targetStatus) => {
    Alert.prompt
      ? Alert.prompt(
          `Ubah Status ke ${targetStatus}`,
          "Masukkan catatan perbaikan:",
          [
            { text: "Batal", style: "cancel" },
            {
              text: "Simpan",
              onPress: (catatan) =>
                executeTeknisiUpdate(reportItem, targetStatus, catatan),
            },
          ],
          "plain-text",
          targetStatus === "Diproses"
            ? "Teknisi sedang memeriksa unit."
            : "Perbaikan AC selesai."
        )
      : executeTeknisiUpdate(
          reportItem,
          targetStatus,
          targetStatus === "Diproses"
            ? "Teknisi sedang memeriksa unit."
            : "Perbaikan AC selesai."
        );
  };

  const executeTeknisiUpdate = async (reportItem, targetStatus, catatan) => {
    try {
      const res = await API.post("update_laporan_masalah.php", {
        id: reportItem.id,
        status: targetStatus,
        catatan_petugas: catatan || "",
        teknisi_id: user?.id || 0,
      });

      if (res.data?.success) {
        Alert.alert("Berhasil", `Laporan #${reportItem.id} diubah ke '${targetStatus}'.`);
        loadReports();
        if (onRefreshParent) onRefreshParent();
      } else {
        Alert.alert("Gagal", res.data?.message || "Gagal memperbarui status laporan.");
      }
    } catch (err) {
      Alert.alert("Error", err?.response?.data?.message || "Gagal menghubungi server.");
    }
  };

  const formatDate = (val) => {
    if (!val) return "-";
    const d = new Date(String(val).replace(" ", "T"));
    if (Number.isNaN(d.getTime())) return val;
    return d.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const selectedACItem = acData.find((a) => a.id === selectedAcId);

  return (
    <SafeAreaView
      style={[
        styles.container,
        isDark && { backgroundColor: "#0B1526" },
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
        contentContainerStyle={[styles.scrollContainer, { paddingTop: 12 }]}
        refreshControl={
          <RefreshControl
            refreshing={loadingReports}
            onRefresh={loadReports}
            tintColor="#0284C7"
          />
        }
      >

        {/* TABS */}
        <View style={styles.tabsWrapper}>
          {!isTeknisiOrAdmin && (
            <TouchableOpacity
              style={[styles.tabButton, activeTab === "buat" && styles.tabButtonActive]}
              onPress={() => setActiveTab("buat")}
            >
              <Text
                style={[styles.tabText, activeTab === "buat" && styles.tabTextActive]}
              >
                Buat Laporan Baru
              </Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={[
              styles.tabButton,
              (activeTab === "riwayat" || isTeknisiOrAdmin) && styles.tabButtonActive,
            ]}
            onPress={() => setActiveTab("riwayat")}
          >
            <Text
              style={[
                styles.tabText,
                (activeTab === "riwayat" || isTeknisiOrAdmin) &&
                  styles.tabTextActive,
              ]}
            >
              {isTeknisiOrAdmin ? "Daftar Laporan Masuk" : "Laporan Saya"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* ==================================================
            TAB 1: FORM BUAT LAPORAN BARU
        ================================================== */}
        {activeTab === "buat" && !isTeknisiOrAdmin && (
          <View style={styles.cardForm}>
            <Text style={styles.sectionTitle}>Formulir Kendala AC</Text>
            <Text style={styles.sectionDesc}>
              Pilih unit AC dan jenis kerusakan yang terjadi di ruangan Anda:
            </Text>

            {/* TOMBOL SCAN QR CODE AC */}
            <TouchableOpacity
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                backgroundColor: "#0284C7",
                borderRadius: 12,
                paddingVertical: 12,
                marginBottom: 14,
                shadowColor: "#0284C7",
                shadowOffset: { width: 0, height: 3 },
                shadowOpacity: 0.35,
                shadowRadius: 6,
                elevation: 3,
              }}
              onPress={() => setShowScanner(true)}
              activeOpacity={0.8}
            >
              <MaterialCommunityIcons name="qrcode-scan" size={20} color="#FFFFFF" />
              <Text style={{ color: "#FFFFFF", fontWeight: "800", fontSize: 13, letterSpacing: 0.3 }}>
                Pindai QR Code Unit AC
              </Text>
            </TouchableOpacity>

            {/* PILIH UNIT AC */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>1. Pilih Unit AC * (atau Pindai QR di atas)</Text>

              {/* TAMPILAN AC TERPILIH */}
              {selectedACItem ? (
                <View style={[styles.acPickerItem, styles.acPickerItemActive]}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.acPickerKode}>
                      {selectedACItem.kode_ac}
                    </Text>
                    <Text style={styles.acPickerDetail}>
                      Gedung {selectedACItem.gedung} • Lt. {selectedACItem.lantai} • Ruang{" "}
                      {selectedACItem.ruangan} ({selectedACItem.merk})
                    </Text>
                  </View>
                  <MaterialCommunityIcons
                    name="check-circle"
                    size={20}
                    color="#0284C7"
                  />
                </View>
              ) : null}

              {/* PENCARIAN AC JIKA INGIN GANTI */}
              <TextInput
                style={[styles.input, { marginBottom: 8 }]}
                placeholder="Cari gedung, ruangan, atau kode AC..."
                placeholderTextColor={isDark ? "#64748B" : "#94A3B8"}
                value={searchAC}
                onChangeText={setSearchAC}
              />

              <View style={{ maxHeight: 160 }}>
                <ScrollView nestedScrollEnabled>
                  {filteredACList.map((item) => (
                    <TouchableOpacity
                      key={item.id}
                      style={[
                        styles.acPickerItem,
                        selectedAcId === item.id && styles.acPickerItemActive,
                      ]}
                      onPress={() => {
                        setSelectedAcId(item.id);
                        AsyncStorage.setItem("@last_opened_ac_unit", JSON.stringify(item)).catch(() => {});
                      }}
                    >
                      <View style={{ flex: 1 }}>
                        <Text style={styles.acPickerKode}>{item.kode_ac}</Text>
                        <Text style={styles.acPickerDetail}>
                          Gedung {item.gedung} • Lt. {item.lantai} • Ruang {item.ruangan}
                        </Text>
                      </View>
                      {selectedAcId === item.id && (
                        <MaterialCommunityIcons
                          name="check"
                          size={18}
                          color="#0284C7"
                        />
                      )}
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            </View>

            {/* PILIH JENIS MASALAH */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>2. Jenis Masalah yang Dialami *</Text>
              <View style={styles.chipsContainer}>
                {JENIS_MASALAH_OPTIONS.map((opt) => (
                  <TouchableOpacity
                    key={opt}
                    style={[
                      styles.chipItem,
                      jenisMasalah === opt && styles.chipItemActive,
                    ]}
                    onPress={() => setJenisMasalah(opt)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        jenisMasalah === opt && styles.chipTextActive,
                      ]}
                    >
                      {opt}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* KETERANGAN TAMBAHAN */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>3. Keterangan / Deskripsi Tambahan</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Contoh: AC meneteskan air ke meja mahasiswa sejak pagi..."
                placeholderTextColor={isDark ? "#64748B" : "#94A3B8"}
                multiline
                numberOfLines={3}
                value={deskripsi}
                onChangeText={setDeskripsi}
              />
            </View>

            {/* BUKTI FOTO KENDALA */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>4. Bukti Foto Kerusakan (Opsional)</Text>
              <View style={styles.photoSection}>
                {selectedPhoto ? (
                  <View style={styles.photoPreviewContainer}>
                    <Image
                      source={{ uri: selectedPhoto.uri }}
                      style={styles.photoPreviewImage}
                      resizeMode="cover"
                    />
                    <TouchableOpacity
                      style={styles.photoRemoveBtn}
                      onPress={() => setSelectedPhoto(null)}
                    >
                      <Text style={styles.photoRemoveText}>Hapus Foto</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View style={styles.photoButtonsRow}>
                    <TouchableOpacity
                      style={styles.photoBtn}
                      onPress={handlePickFromGallery}
                      activeOpacity={0.7}
                    >
                      <MaterialCommunityIcons
                        name="image-outline"
                        size={18}
                        color="#0284C7"
                      />
                      <Text style={styles.photoBtnText}>Pilih dari Galeri</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.photoBtn}
                      onPress={handleTakePhoto}
                      activeOpacity={0.7}
                    >
                      <MaterialCommunityIcons
                        name="camera-outline"
                        size={18}
                        color="#0284C7"
                      />
                      <Text style={styles.photoBtnText}>Ambil Foto</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            </View>

            {/* SUBMIT BUTTON */}
            <TouchableOpacity
              style={[styles.submitBtn, submitting && styles.submitBtnDisabled]}
              onPress={handleSubmitReport}
              disabled={submitting}
              activeOpacity={0.8}
            >
              {submitting ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text style={styles.submitBtnText}>Kirim Laporan Masalah</Text>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* ==================================================
            TAB 2: RIWAYAT LAPORAN SAYA / LAPORAN MASUK
        ================================================== */}
        {(activeTab === "riwayat" || isTeknisiOrAdmin) && (
          <View>
            {loadingReports ? (
              <View style={styles.emptyState}>
                <ActivityIndicator color="#0284C7" size="large" />
                <Text style={[styles.emptyText, { marginTop: 12 }]}>
                  Mengambil data laporan...
                </Text>
              </View>
            ) : myReports.length === 0 ? (
              <View style={styles.emptyState}>
                <MaterialCommunityIcons
                  name="clipboard-text-outline"
                  size={46}
                  color={isDark ? "#334155" : "#94A3B8"}
                />
                <Text style={styles.emptyTitle}>Belum Ada Laporan</Text>
                <Text style={styles.emptyText}>
                  {isTeknisiOrAdmin
                    ? "Belum ada laporan kendala AC yang masuk dari mahasiswa."
                    : "Anda belum pernah mengirimkan laporan masalah AC. Klik tab 'Buat Laporan Baru' jika AC ruangan Anda bermasalah."}
                </Text>
              </View>
            ) : (
              myReports.map((item) => {
                const badgeStyle =
                  item.status === "Menunggu"
                    ? styles.statusBadgeMenunggu
                    : item.status === "Diproses"
                    ? styles.statusBadgeDiproses
                    : item.status === "Selesai"
                    ? styles.statusBadgeSelesai
                    : styles.statusBadgeDitolak;

                const textStyle =
                  item.status === "Menunggu"
                    ? styles.statusTextMenunggu
                    : item.status === "Diproses"
                    ? styles.statusTextDiproses
                    : item.status === "Selesai"
                    ? styles.statusTextSelesai
                    : styles.statusTextDitolak;

                return (
                  <View key={item.id} style={styles.reportCard}>
                    {/* CARD HEADER */}
                    <View style={styles.reportHeader}>
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontSize: 11, fontWeight: "800", color: "#0284C7", marginBottom: 2 }}>
                          {item.nomor_tiket || `Tiket #${item.id}`}
                        </Text>
                        <Text style={styles.reportUnit}>
                          {item.kode_ac || "Unit AC"}
                        </Text>
                        <Text style={styles.reportLocation}>
                          Gedung {item.gedung} • Ruang {item.ruangan}
                        </Text>
                        <Text style={styles.reportDate}>
                          Dilaporkan: {formatDate(item.tanggal_lapor)}
                        </Text>
                        {item.nama_teknisi && (
                          <Text style={[styles.reportDate, { color: "#059669", fontWeight: "600" }]}>
                            Teknisi: {item.nama_teknisi}
                          </Text>
                        )}
                        {isTeknisiOrAdmin && (
                          <Text style={[styles.reportDate, { color: "#0284C7" }]}>
                            Pelapor: {item.nama_pelapor} (NIM: {item.nim_pelapor || "-"})
                          </Text>
                        )}
                      </View>

                      {/* BADGE STATUS */}
                      <View style={[styles.statusBadge, badgeStyle]}>
                        <Text style={[styles.statusText, textStyle]}>
                          {item.status}
                        </Text>
                      </View>
                    </View>

                    {/* ISSUE DETAILS */}
                    <View style={styles.reportIssueBox}>
                      <Text style={styles.reportIssueTitle}>
                        {item.jenis_masalah}
                      </Text>
                      {item.deskripsi ? (
                        <Text style={styles.reportIssueDesc}>
                          {item.deskripsi}
                        </Text>
                      ) : null}
                    </View>

                    {/* BUKTI FOTO (JIKA ADA) */}
                    {item.foto ? (
                      <View style={styles.reportPhotoBox}>
                        <Image
                          source={{
                            uri: item.foto.startsWith("http")
                              ? item.foto
                              : `http://${SERVER_IP}/MonitoringAC/${item.foto}`,
                          }}
                          style={styles.reportPhotoImage}
                          resizeMode="cover"
                        />
                      </View>
                    ) : null}

                    {/* TECHNICIAN NOTE / FEEDBACK */}
                    {item.catatan_petugas ? (
                      <View style={styles.reportNoteBox}>
                        <Text style={styles.reportNoteLabel}>
                          Catatan Teknisi:
                        </Text>
                        <Text style={styles.reportNoteText}>
                          {item.catatan_petugas}
                        </Text>
                      </View>
                    ) : null}

                    {/* TOMBOL BUKA DETAIL ALUR & VALIDASI */}
                    <TouchableOpacity
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 6,
                        backgroundColor: "#0284C7",
                        borderRadius: 10,
                        paddingVertical: 10,
                        marginTop: 10,
                        shadowColor: "#0284C7",
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: 0.25,
                        shadowRadius: 4,
                        elevation: 2,
                      }}
                      onPress={() => setSelectedDetailLaporanId(item.id)}
                      activeOpacity={0.8}
                    >
                      <MaterialCommunityIcons name="timeline-text-outline" size={16} color="#FFFFFF" />
                      <Text style={{ color: "#FFFFFF", fontWeight: "800", fontSize: 12 }}>
                        {isTeknisiOrAdmin ? "Detail Alur & Tindakan Teknisi" : "Pantau Perkembangan & Tahapan"}
                      </Text>
                    </TouchableOpacity>
                  </View>
                );
              })
            )}
          </View>
        )}
      </ScrollView>

      {/* QR SCANNER MODAL */}
      <QRScannerModal
        visible={showScanner}
        onClose={() => {
          setShowScanner(false);
          setVerifyingTicketLap(null);
        }}
        acList={acData}
        targetAC={verifyingTicketLap}
        onScanSuccess={async (scannedAC) => {
          setShowScanner(false);
          if (verifyingTicketLap) {
            const isMatch =
              String(scannedAC.kode_ac).trim().toUpperCase() ===
                String(verifyingTicketLap.kode_ac).trim().toUpperCase() ||
              Number(scannedAC.id) === Number(verifyingTicketLap.ac_id);

            if (isMatch) {
              try {
                await API.post("submit_hasil_perbaikan.php", {
                  id: verifyingTicketLap.id,
                  teknisi_id: user?.id || 0,
                  aksi: "verifikasi_qr",
                  qr_scanned: scannedAC.kode_ac,
                });
                Alert.alert("QR Code Cocok & Terverifikasi! ✓", `Unit AC fisik ${scannedAC.kode_ac} terverifikasi. Anda dapat melanjutkan pemeriksaan/perbaikan.`);
              } catch (e) {
                // Ignore or log
              }
              const reOpenId = verifyingTicketLap.id;
              setVerifyingTicketLap(null);
              setSelectedDetailLaporanId(reOpenId);
            } else {
              setVerifyingTicketLap(null);
              Alert.alert(
                "Peringatan: QR Code Tidak Sesuai!",
                `QR yang Anda scan (${scannedAC.kode_ac}) tidak cocok dengan unit tiket ini (${verifyingTicketLap.kode_ac}). Pekerjaan tidak dapat dilanjutkan!`
              );
            }
          } else {
            setSelectedAcId(scannedAC.id);
            AsyncStorage.setItem("@last_opened_ac_unit", JSON.stringify(scannedAC)).catch(() => {});
            setActiveTab("buat");
          }
        }}
        role={user?.role}
      />

      {/* DETAIL & AUDIT TRAIL MODAL */}
      {selectedDetailLaporanId ? (
        <DetailLaporanMobileModal
          visible={!!selectedDetailLaporanId}
          onClose={() => setSelectedDetailLaporanId(null)}
          laporanId={selectedDetailLaporanId}
          user={user}
          onUpdated={loadReports}
          onOpenHistory={(ac) => setSelectedHistoryAC(ac)}
          onOpenQRScanner={(lapData) => {
            setVerifyingTicketLap(lapData);
            setShowScanner(true);
          }}
        />
      ) : null}

      {/* AC HISTORY MODAL */}
      {selectedHistoryAC ? (
        <ACHistoryModal
          visible={!!selectedHistoryAC}
          onClose={() => setSelectedHistoryAC(null)}
          ac={selectedHistoryAC}
        />
      ) : null}
    </SafeAreaView>
  );
}
