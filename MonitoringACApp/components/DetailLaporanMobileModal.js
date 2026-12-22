import React, { useState, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Alert,
  Image,
  StyleSheet,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import API, { SERVER_IP } from "../services/api";
import { useAppTheme } from "../context/ThemeContext";
import { getRoleStatusDisplay } from "../utils/statusHelper";
import QRScannerModal from "./QRScannerModal";

export default function DetailLaporanMobileModal({
  visible,
  onClose,
  laporanId,
  user,
  onUpdated,
  onOpenHistory,
}) {
  const { isDark } = useAppTheme();
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // QR Verification for Technician
  const [qrVerified, setQrVerified] = useState(false);
  const [showInternalScanner, setShowInternalScanner] = useState(false);
  const [showManualQrInput, setShowManualQrInput] = useState(false);
  const [manualQrText, setManualQrText] = useState("");

  // Technician Actions Form States
  const [catatanPemeriksaan, setCatatanPemeriksaan] = useState("");
  const [showPemeriksaanForm, setShowPemeriksaanForm] = useState(false);
  const [tindakan, setTindakan] = useState("");
  const [komponen, setKomponen] = useState("");
  const [kondisiSetelah, setKondisiSetelah] = useState("Normal");
  const [catatanTeknisi, setCatatanTeknisi] = useState("");
  const [fotoSebelum, setFotoSebelum] = useState(null);
  const [fotoSesudah, setFotoSesudah] = useState(null);
  const [showTechForm, setShowTechForm] = useState(false);

  // Admin Actions States
  const [technicians, setTechnicians] = useState([]);
  const [selectedTeknisiId, setSelectedTeknisiId] = useState("");
  const [instruksiAdmin, setInstruksiAdmin] = useState("");
  const [showAssignForm, setShowAssignForm] = useState(false);

  const [alasanTolak, setAlasanTolak] = useState("");
  const [showRejectForm, setShowRejectForm] = useState(false);

  const [showReworkForm, setShowReworkForm] = useState(false);
  const [revisiAdmin, setRevisiAdmin] = useState("");
  const [adminApprovalNotes] = useState("");

  // Optional Component Finding & Cost Validation States
  const [showTemuanForm, setShowTemuanForm] = useState(false);
  const [temuanKomponen, setTemuanKomponen] = useState("");
  const [temuanAlasan, setTemuanAlasan] = useState("");
  const [estimasiBiaya, setEstimasiBiaya] = useState("");
  const [fotoTemuan, setFotoTemuan] = useState(null);

  const [temuanApprovalNotes, setTemuanApprovalNotes] = useState("");
  const [showTemuanRejectForm, setShowTemuanRejectForm] = useState(false);
  const [temuanRejectNotes, setTemuanRejectNotes] = useState("");

  // 2-Way Communication States (Admin <-> Assigned Teknisi)
  const [newComment, setNewComment] = useState("");
  const [sendingComment, setSendingComment] = useState(false);

  const formatRupiah = (val) => {
    const num = Number(val);
    if (!Number.isFinite(num) || num <= 0) return "-";
    return `Rp ${Math.round(num).toLocaleString("id-ID")}`;
  };

  const rawRole = String(user?.role || "mahasiswa").trim().toLowerCase();
  const role = rawRole === "teknisi" ? "petugas" : rawRole;

  useEffect(() => {
    if (visible && laporanId) {
      loadDetail();
      if (role === "administrator") {
        loadTechnicians();
      }
    }
  }, [visible, laporanId]);

  const loadDetail = async () => {
    try {
      setLoading(true);
      const res = await API.get(
        `get_laporan_detail.php?id=${laporanId}&role=${encodeURIComponent(role)}`
      );
      if (res.data?.success) {
        setDetail(res.data.data);
        const curStatus = res.data.data?.laporan?.status;
        if (
          curStatus === "Dalam Pemeriksaan" ||
          curStatus === "Menunggu Validasi Temuan & Biaya" ||
          curStatus === "Dalam Perbaikan" ||
          curStatus === "Menunggu Validasi Hasil Perbaikan" ||
          curStatus === "Selesai"
        ) {
          setQrVerified(true);
        } else {
          setQrVerified(false);
        }
      } else {
        setDetail(null);
      }
    } catch (err) {
      console.error("LOAD MOBILE REPORT DETAIL ERROR:", err);
      setDetail(null);
    } finally {
      setLoading(false);
    }
  };

  const loadTechnicians = async () => {
    try {
      const res = await API.get("get_users.php?role=petugas");
      if (res.data?.success) {
        const list = Array.isArray(res.data.data) ? res.data.data : [];
        setTechnicians(list);
        if (list.length > 0 && !selectedTeknisiId) {
          setSelectedTeknisiId(list[0].id);
        }
      }
    } catch (err) {
      console.error("LOAD TECHNICIANS ERROR:", err);
    }
  };

  if (!visible || !laporanId) return null;

  const lap = detail?.laporan;
  const timeline = detail?.timeline || [];
  const status = lap?.status || "Menunggu Validasi Admin";

  // Verifikasi QR Code AC
  const handleVerifyQR = async (scannedCode) => {
    const code = (scannedCode || manualQrText).trim();
    if (!code) {
      Alert.alert("Perhatian", "Masukkan atau scan kode QR unit AC.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await API.post("submit_hasil_perbaikan.php", {
        id: laporanId,
        teknisi_id: user?.id || 0,
        aksi: "verifikasi_qr",
        qr_scanned: code,
      });

      if (res.data?.success) {
        setQrVerified(true);
        setShowManualQrInput(false);
        setManualQrText("");
        if (status === "Ditugaskan" || status === "Dalam Perjalanan" || status === "Perlu Perbaikan Ulang") {
          setShowPemeriksaanForm(true);
        }
        Alert.alert("QR Terverifikasi! ✓", "Unit AC cocok. Silakan isi hasil diagnosis / kondisi awal sebelum perbaikan.");
      } else {
        setQrVerified(false);
        Alert.alert("Peringatan: QR Code Tidak Sesuai", res.data?.message || "Kode QR tidak cocok dengan unit tiket ini!");
      }
    } catch (err) {
      Alert.alert("Gagal", err?.response?.data?.message || "Verifikasi QR gagal diproses.");
    } finally {
      setSubmitting(false);
    }
  };

  // Teknisi: Dalam Perjalanan ke Lokasi
  const handleStartTravel = async () => {
    try {
      setSubmitting(true);
      const res = await API.post("submit_hasil_perbaikan.php", {
        id: laporanId,
        teknisi_id: user?.id || 0,
        aksi: "dalam_perjalanan",
      });
      if (res.data?.success) {
        Alert.alert("Status Diperbarui", "Status tugas diubah menjadi 'Dalam Perjalanan'.");
        await loadDetail();
        if (onUpdated) onUpdated();
      } else {
        Alert.alert("Gagal", res.data?.message || "Gagal memperbarui status perjalanan.");
      }
    } catch {
      Alert.alert("Error", "Gagal memperbarui status perjalanan.");
    } finally {
      setSubmitting(false);
    }
  };

  // Teknisi: Mulai Pemeriksaan & Catat Diagnosis Awal
  const handleStartInspection = async () => {
    if (!qrVerified) {
      Alert.alert("Verifikasi Diperlukan", "Anda wajib memindai QR Code unit AC sebelum memulai pemeriksaan.");
      return;
    }

    if (!catatanPemeriksaan.trim()) {
      Alert.alert("Diagnosis Wajib Diisi", "Tuliskan hasil diagnosis / kondisi kerusakan sebelum perbaikan.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await API.post("submit_hasil_perbaikan.php", {
        id: laporanId,
        teknisi_id: user?.id || 0,
        aksi: "mulai_pemeriksaan",
        catatan_pemeriksaan: catatanPemeriksaan.trim(),
        foto_sebelum: fotoSebelum?.base64 || fotoSebelum?.uri || null,
      });

      if (res.data?.success) {
        Alert.alert("Sukses", "Diagnosis awal tercatat. Status diubah ke 'Dalam Pemeriksaan'.");
        setShowPemeriksaanForm(false);
        setCatatanPemeriksaan("");
        await loadDetail();
        if (onUpdated) onUpdated();
      } else {
        Alert.alert("Gagal", res.data?.message || "Gagal memulai pemeriksaan.");
      }
    } catch {
      Alert.alert("Error", "Gagal memperbarui status pemeriksaan.");
    } finally {
      setSubmitting(false);
    }
  };

  // Teknisi: Mulai Perbaikan
  const handleStartRepair = async () => {
    if (!qrVerified) {
      Alert.alert("Verifikasi Diperlukan", "Anda wajib memverifikasi QR Code unit AC terlebih dahulu.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await API.post("submit_hasil_perbaikan.php", {
        id: laporanId,
        teknisi_id: user?.id || 0,
        aksi: "mulai_perbaikan",
      });

      if (res.data?.success) {
        Alert.alert("Sukses", "Tindakan perbaikan sedang dikerjakan. Status diubah ke 'Dalam Perbaikan'.");
        await loadDetail();
        if (onUpdated) onUpdated();
      } else {
        Alert.alert("Gagal", res.data?.message || "Gagal mengubah status pengerjaan.");
      }
    } catch {
      Alert.alert("Error", "Gagal memperbarui status pengerjaan.");
    } finally {
      setSubmitting(false);
    }
  };

  // Pilih foto sebelum / sesudah
  const pickPhoto = async (type) => {
    Alert.alert("Dokumentasi Foto", "Pilih sumber foto:", [
      {
        text: "Kamera",
        onPress: async () => {
          try {
            const { status: permStatus } = await ImagePicker.requestCameraPermissionsAsync();
            if (permStatus !== "granted") {
              Alert.alert("Izin Ditolak", "Izin akses kamera diperlukan.");
              return;
            }
            const res = await ImagePicker.launchCameraAsync({
              allowsEditing: true,
              aspect: [4, 3],
              quality: 0.6,
              base64: true,
            });
            if (!res.canceled && res.assets && res.assets.length > 0) {
              const img = {
                uri: res.assets[0].uri,
                base64: res.assets[0].base64 ? `data:image/jpeg;base64,${res.assets[0].base64}` : null,
              };
              if (type === "sebelum") setFotoSebelum(img);
              else if (type === "temuan") setFotoTemuan(img);
              else setFotoSesudah(img);
            }
          } catch {
            Alert.alert("Error", "Gagal membuka kamera.");
          }
        },
      },
      {
        text: "Galeri Foto",
        onPress: async () => {
          try {
            const res = await ImagePicker.launchImageLibraryAsync({
              allowsEditing: true,
              aspect: [4, 3],
              quality: 0.6,
              base64: true,
            });
            if (!res.canceled && res.assets && res.assets.length > 0) {
              const img = {
                uri: res.assets[0].uri,
                base64: res.assets[0].base64 ? `data:image/jpeg;base64,${res.assets[0].base64}` : null,
              };
              if (type === "sebelum") setFotoSebelum(img);
              else if (type === "temuan") setFotoTemuan(img);
              else setFotoSesudah(img);
            }
          } catch {
            Alert.alert("Error", "Gagal membuka galeri.");
          }
        },
      },
      { text: "Batal", style: "cancel" },
    ]);
  };

  // Teknisi: Ajukan Temuan Kerusakan & Estimasi Biaya Komponen (Opsional saat Pemeriksaan)
  const handleSubmitTemuanBiaya = async () => {
    if (!temuanKomponen.trim()) {
      Alert.alert("Validasi", "Nama/daftar komponen yang perlu diganti wajib diisi.");
      return;
    }
    if (!temuanAlasan.trim()) {
      Alert.alert("Validasi", "Alasan / hasil pemeriksaan wajib diisi.");
      return;
    }
    const cleanCost = Number(String(estimasiBiaya || "").replace(/[^\d]/g, ""));
    if (!cleanCost || cleanCost <= 0) {
      Alert.alert("Validasi", "Masukkan estimasi biaya penggantian komponen dalam Rupiah (> 0).");
      return;
    }

    try {
      setSubmitting(true);
      const res = await API.post("submit_hasil_perbaikan.php", {
        id: laporanId,
        teknisi_id: user?.id || 0,
        aksi: "ajukan_temuan_biaya",
        temuan_komponen: temuanKomponen.trim(),
        temuan_alasan: temuanAlasan.trim(),
        estimasi_biaya: cleanCost,
        foto_temuan: fotoTemuan?.base64 || fotoTemuan?.uri || null,
      });

      if (res.data?.success) {
        Alert.alert(
          "Pengajuan Terkirim ✓",
          res.data?.message || "Temuan komponen & estimasi biaya dikirim ke Admin untuk divalidasi."
        );
        setShowTemuanForm(false);
        setTemuanKomponen("");
        setTemuanAlasan("");
        setEstimasiBiaya("");
        setFotoTemuan(null);
        await loadDetail();
        if (onUpdated) onUpdated();
      } else {
        Alert.alert("Gagal", res.data?.message || "Gagal mengajukan temuan & biaya.");
      }
    } catch (err) {
      Alert.alert("Error", err?.response?.data?.message || "Gagal mengirim pengajuan temuan & biaya.");
    } finally {
      setSubmitting(false);
    }
  };

  // Admin: Setujui Temuan & Biaya Penggantian Komponen
  const handleAdminApproveTemuan = async () => {
    try {
      setSubmitting(true);
      const res = await API.post("validate_temuan_biaya.php", {
        laporan_id: laporanId,
        admin_id: user?.id || 1,
        role: user?.role || "administrator",
        keputusan: "setujui",
        catatan: temuanApprovalNotes.trim(),
      });
      if (res.data?.success) {
        Alert.alert("Disetujui ✓", res.data?.message || "Penggantian & biaya disetujui. Teknisi dapat melanjutkan perbaikan.");
        setTemuanApprovalNotes("");
        setShowTemuanRejectForm(false);
        await loadDetail();
        if (onUpdated) onUpdated();
      } else {
        Alert.alert("Gagal", res.data?.message || "Gagal menyetujui temuan & biaya.");
      }
    } catch (err) {
      Alert.alert("Error", err?.response?.data?.message || "Gagal memproses persetujuan biaya.");
    } finally {
      setSubmitting(false);
    }
  };

  // Admin: Tolak / Minta Penyesuaian Temuan & Biaya
  const handleAdminRejectTemuan = async () => {
    if (!temuanRejectNotes.trim()) {
      Alert.alert("Validasi", "Catatan wajib diisi saat menolak atau meminta penyesuaian biaya.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await API.post("validate_temuan_biaya.php", {
        laporan_id: laporanId,
        admin_id: user?.id || 1,
        role: user?.role || "administrator",
        keputusan: "tolak",
        catatan: temuanRejectNotes.trim(),
      });
      if (res.data?.success) {
        Alert.alert("Dikembalikan", res.data?.message || "Permintaan penyesuaian temuan & biaya dikirim ke teknisi.");
        setTemuanRejectNotes("");
        setShowTemuanRejectForm(false);
        await loadDetail();
        if (onUpdated) onUpdated();
      } else {
        Alert.alert("Gagal", res.data?.message || "Gagal memproses penolakan biaya.");
      }
    } catch (err) {
      Alert.alert("Error", err?.response?.data?.message || "Gagal menolak pengajuan biaya.");
    } finally {
      setSubmitting(false);
    }
  };

  // Teknisi: Submit Laporan Hasil Pekerjaan
  const handleSubmitHasilTeknisi = async () => {
    if (!tindakan.trim()) {
      Alert.alert("Validasi", "Tuliskan tindakan perbaikan yang telah Anda lakukan.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await API.post("submit_hasil_perbaikan.php", {
        id: laporanId,
        teknisi_id: user?.id || 0,
        aksi: "submit_hasil",
        tindakan_perbaikan: tindakan.trim(),
        komponen_diganti: komponen.trim(),
        kondisi_setelah_perbaikan: kondisiSetelah.trim() || "Beroperasi Normal",
        catatan_teknisi: catatanTeknisi.trim(),
        foto_sebelum: fotoSebelum?.base64 || fotoSebelum?.uri || null,
        foto_sesudah: fotoSesudah?.base64 || fotoSesudah?.uri || null,
      });

      if (res.data?.success) {
        Alert.alert(
          "Laporan Terkirim! ✓",
          "Laporan hasil perbaikan Anda telah dikirim ke Administrator Sarpras untuk divalidasi. Unit AC akan berstatus Beroperasi setelah disetujui Admin."
        );
        setShowTechForm(false);
        await loadDetail();
        if (onUpdated) onUpdated();
      } else {
        Alert.alert("Gagal", res.data?.message || "Gagal mengirim hasil perbaikan.");
      }
    } catch {
      Alert.alert("Error", "Terjadi kesalahan saat mengirim hasil perbaikan.");
    } finally {
      setSubmitting(false);
    }
  };

  // Admin: Terima & Tugaskan Teknisi
  const handleAdminAssign = async () => {
    if (!selectedTeknisiId) {
      Alert.alert("Validasi", "Pilih teknisi yang akan ditugaskan.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await API.post("assign_teknisi.php", {
        id: laporanId,
        aksi: "terima",
        teknisi_id: selectedTeknisiId,
        instruksi_admin: instruksiAdmin.trim(),
        admin_id: user?.id || 1,
      });

      if (res.data?.success) {
        Alert.alert("Sukses", "Laporan diterima dan teknisi berhasil ditugaskan!");
        setShowAssignForm(false);
        setInstruksiAdmin("");
        await loadDetail();
        if (onUpdated) onUpdated();
      } else {
        Alert.alert("Gagal", res.data?.message || "Gagal menugaskan teknisi.");
      }
    } catch {
      Alert.alert("Error", "Gagal menugaskan teknisi.");
    } finally {
      setSubmitting(false);
    }
  };

  // Admin: Tolak Laporan (Wajib Alasan)
  const handleAdminReject = async () => {
    if (!alasanTolak.trim()) {
      Alert.alert("Validasi", "Alasan penolakan laporan wajib diisi.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await API.post("assign_teknisi.php", {
        id: laporanId,
        aksi: "tolak",
        alasan_penolakan: alasanTolak.trim(),
        admin_id: user?.id || 1,
      });

      if (res.data?.success) {
        Alert.alert("Laporan Ditolak", "Laporan telah ditolak dan alasan penolakan dikirim ke pelapor.");
        setShowRejectForm(false);
        setAlasanTolak("");
        await loadDetail();
        if (onUpdated) onUpdated();
      } else {
        Alert.alert("Gagal", res.data?.message || "Gagal menolak laporan.");
      }
    } catch {
      Alert.alert("Error", "Gagal menolak laporan.");
    } finally {
      setSubmitting(false);
    }
  };

  // Admin & Teknisi: Kirim Pesan Diskusi 2 Arah
  const handleSendComment = async () => {
    const pesan = newComment.trim();
    if (!pesan) return;

    try {
      setSendingComment(true);
      const res = await API.post("send_komunikasi_laporan.php", {
        laporan_id: laporanId,
        user_id: user?.id || 0,
        pesan,
      });

      if (res.data?.success) {
        setNewComment("");
        await loadDetail();
        if (onUpdated) onUpdated();
      } else {
        Alert.alert("Gagal", res.data?.message || "Gagal mengirim pesan diskusi.");
      }
    } catch (err) {
      Alert.alert("Error", err?.response?.data?.message || "Gagal mengirim pesan diskusi.");
    } finally {
      setSendingComment(false);
    }
  };

  // Admin: Setujui Perbaikan
  const handleAdminApprove = async () => {
    Alert.alert(
      "Konfirmasi Persetujuan",
      "Apakah Anda yakin hasil pekerjaan teknisi sudah sesuai? Unit AC akan dipulihkan menjadi status Beroperasi.",
      [
        {
          text: "Ya, Setujui",
          onPress: async () => {
            try {
              setSubmitting(true);
              const res = await API.post("validate_hasil_perbaikan.php", {
                id: laporanId,
                admin_id: user?.id || 1,
                keputusan: "setujui",
                catatan_admin: adminApprovalNotes.trim(),
              });
              if (res.data?.success) {
                Alert.alert("Berhasil", res.data?.message || "Perbaikan disetujui! Unit AC kembali beroperasi normal.");
                await loadDetail();
                if (onUpdated) onUpdated();
              } else {
                Alert.alert("Gagal", res.data?.message || "Gagal memproses persetujuan.");
              }
            } catch {
              Alert.alert("Error", "Gagal memproses persetujuan.");
            } finally {
              setSubmitting(false);
            }
          },
        },
        { text: "Batal", style: "cancel" },
      ]
    );
  };

  // Admin: Kembalikan untuk Perbaikan Ulang
  const handleAdminRework = async () => {
    if (!revisiAdmin.trim()) {
      Alert.alert("Validasi", "Tuliskan catatan revisi untuk teknisi.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await API.post("validate_hasil_perbaikan.php", {
        id: laporanId,
        admin_id: user?.id || 1,
        keputusan: "perlu_perbaikan_ulang",
        catatan_revisi: revisiAdmin.trim(),
      });
      if (res.data?.success) {
        Alert.alert("Dikembalikan", "Laporan dikembalikan ke teknisi untuk perbaikan ulang.");
        setShowReworkForm(false);
        setRevisiAdmin("");
        await loadDetail();
        if (onUpdated) onUpdated();
      } else {
        Alert.alert("Gagal", res.data?.message || "Gagal mengembalikan laporan.");
      }
    } catch {
      Alert.alert("Error", "Gagal mengembalikan laporan.");
    } finally {
      setSubmitting(false);
    }
  };

  // Status Theme Colors (Konsisten Pelapor, Teknisi, Admin)
  const roleStatus = getRoleStatusDisplay(status, role);
  const isSelesai = status === "Selesai" || status.includes("Selesai");
  const badgeColor = roleStatus.color;
  const badgeBg = roleStatus.bg;

  const themeStyles = {
    overlay: { backgroundColor: "rgba(15, 23, 42, 0.75)" },
    container: {
      backgroundColor: isDark ? "#0F172A" : "#FFFFFF",
      borderColor: isDark ? "rgba(56, 189, 248, 0.3)" : "#E2E8F0",
    },
    headerTitle: { color: isDark ? "#FFFFFF" : "#0F172A" },
    subtitle: { color: isDark ? "#94A3B8" : "#64748B" },
    card: {
      backgroundColor: isDark ? "#1E293B" : "#F8FAFC",
      borderColor: isDark ? "rgba(255, 255, 255, 0.08)" : "#E2E8F0",
    },
    cardTitle: { color: isDark ? "#F8FAFC" : "#0F172A" },
    bodyText: { color: isDark ? "#CBD5E1" : "#334155" },
    mutedText: { color: isDark ? "#94A3B8" : "#64748B" },
    input: {
      backgroundColor: isDark ? "#0F172A" : "#FFFFFF",
      borderColor: isDark ? "rgba(255, 255, 255, 0.15)" : "#CBD5E1",
      color: isDark ? "#FFFFFF" : "#0F172A",
    },
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={true} onRequestClose={onClose}>
      <View style={[styles.overlay, themeStyles.overlay]}>
        <View style={[styles.container, themeStyles.container]}>
          {/* HEADER MODAL */}
          <View style={styles.header}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <View style={styles.statusRow}>
                <Text style={[styles.title, themeStyles.headerTitle]}>
                  {lap?.nomor_tiket || `Tiket #${laporanId}`}
                </Text>
                <View style={[styles.statusBadge, { backgroundColor: badgeBg }]}>
                  <Text style={[styles.statusBadgeText, { color: badgeColor }]}>{roleStatus.label}</Text>
                </View>
              </View>
              <Text style={[styles.subtitle, themeStyles.subtitle]}>
                {lap?.kode_ac} • Gedung {lap?.gedung} - Ruang {lap?.ruangan}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <MaterialCommunityIcons name="close" size={22} color={isDark ? "#FFFFFF" : "#475569"} />
            </TouchableOpacity>
          </View>

          {loading ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator size="large" color="#0284C7" />
              <Text style={[styles.loadingText, themeStyles.mutedText]}>Memuat alur tiket laporan...</Text>
            </View>
          ) : !lap ? (
            <View style={styles.emptyBox}>
              <Text style={[styles.emptyText, themeStyles.mutedText]}>Data laporan tidak ditemukan.</Text>
            </View>
          ) : (
            <ScrollView style={styles.bodyScroll} showsVerticalScrollIndicator={false}>
              {/* STEPPER PROGRESS 6 TAHAP */}
              <View style={[styles.progressCard, themeStyles.card]}>
                <Text style={[styles.sectionTitle, themeStyles.cardTitle]}>Alur Tahapan Penanganan:</Text>
                <View style={styles.stepperRow}>
                  {/* Step 1: Lapor */}
                  <View style={[styles.stepDot, { backgroundColor: "#0284C7" }]}>
                    <Text style={styles.stepNum}>1</Text>
                  </View>
                  <View style={[styles.stepLine, (status !== "Menunggu Validasi Admin" && status !== "Ditolak") && { backgroundColor: "#0284C7" }]} />

                  {/* Step 2: Ditugaskan */}
                  <View style={[styles.stepDot, (status !== "Menunggu Validasi Admin" && status !== "Ditolak") && { backgroundColor: "#0284C7" }]}>
                    <Text style={styles.stepNum}>2</Text>
                  </View>
                  <View style={[styles.stepLine, (status === "Dalam Pemeriksaan" || status === "Menunggu Validasi Temuan & Biaya" || status === "Dalam Perbaikan" || status === "Menunggu Validasi Hasil Perbaikan" || status === "Selesai") && { backgroundColor: "#0284C7" }]} />

                  {/* Step 3: Pemeriksaan */}
                  <View style={[styles.stepDot, (status === "Dalam Pemeriksaan" || status === "Menunggu Validasi Temuan & Biaya" || status === "Dalam Perbaikan" || status === "Menunggu Validasi Hasil Perbaikan" || status === "Selesai") && { backgroundColor: "#0284C7" }]}>
                    <Text style={styles.stepNum}>3</Text>
                  </View>
                  <View style={[styles.stepLine, (status === "Dalam Perbaikan" || status === "Menunggu Validasi Hasil Perbaikan" || status === "Selesai") && { backgroundColor: "#0284C7" }]} />

                  {/* Step 4: Perbaikan */}
                  <View style={[styles.stepDot, (status === "Dalam Perbaikan" || status === "Menunggu Validasi Hasil Perbaikan" || status === "Selesai") && { backgroundColor: "#0284C7" }]}>
                    <Text style={styles.stepNum}>4</Text>
                  </View>
                  <View style={[styles.stepLine, (status === "Menunggu Validasi Hasil Perbaikan" || status === "Selesai") && { backgroundColor: "#0284C7" }]} />

                  {/* Step 5: Validasi Hasil */}
                  <View style={[styles.stepDot, (status === "Menunggu Validasi Hasil Perbaikan" || status === "Selesai") && { backgroundColor: "#0284C7" }]}>
                    <Text style={styles.stepNum}>5</Text>
                  </View>
                  <View style={[styles.stepLine, status === "Selesai" && { backgroundColor: "#0284C7" }]} />

                  {/* Step 6: Selesai */}
                  <View style={[styles.stepDot, status === "Selesai" && { backgroundColor: "#10B981" }]}>
                    <Text style={styles.stepNum}>6</Text>
                  </View>
                </View>
                <View style={styles.stepLabelsRow}>
                  <Text style={[styles.stepLbl, themeStyles.mutedText]}>Lapor</Text>
                  <Text style={[styles.stepLbl, themeStyles.mutedText]}>Tugaskan</Text>
                  <Text style={[styles.stepLbl, themeStyles.mutedText]}>Periksa</Text>
                  <Text style={[styles.stepLbl, themeStyles.mutedText]}>Perbaikan</Text>
                  <Text style={[styles.stepLbl, themeStyles.mutedText]}>Validasi</Text>
                  <Text style={[styles.stepLbl, themeStyles.mutedText]}>Selesai</Text>
                </View>
              </View>

              {/* CARD UNIT AC & VERIFIKASI QR */}
              <View style={[styles.infoCard, themeStyles.card]}>
                <View style={styles.cardHeaderRow}>
                  <Text style={[styles.cardHeaderTitle, themeStyles.cardTitle]}>Identitas Unit AC</Text>
                  {qrVerified || role === "administrator" || isSelesai ? (
                    <TouchableOpacity
                      style={styles.btnShortcut}
                      onPress={() => onOpenHistory && onOpenHistory(lap)}
                    >
                      <MaterialCommunityIcons name="history" size={14} color="#0284C7" />
                      <Text style={styles.btnShortcutText}>Riwayat AC</Text>
                    </TouchableOpacity>
                  ) : null}
                </View>

                <Text style={styles.unitCodeBig}>{lap.kode_ac}</Text>
                <Text style={[styles.unitMetaText, themeStyles.mutedText]}>
                  {lap.merk} • {lap.kapasitas} PK • Kondisi Fisik AC: <Text style={{ fontWeight: "700", color: lap.ac_status === "Beroperasi" ? "#10B981" : "#0284C7" }}>{lap.ac_status || "Service"}</Text>
                </Text>
                <Text style={[styles.unitMetaText, themeStyles.mutedText]}>
                  Lokasi: Gedung {lap.gedung}, Lantai {lap.lantai}, Ruang {lap.ruangan}
                </Text>

                {/* VERIFIKASI QR CODE KHUSUS TEKNISI */}
                {role === "petugas" && !isSelesai && (
                  <View style={[styles.qrStatusBox, qrVerified ? styles.qrBoxVerified : styles.qrBoxPending]}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flex: 1 }}>
                      <MaterialCommunityIcons
                        name={qrVerified ? "check-decagram" : "qrcode-scan"}
                        size={22}
                        color={qrVerified ? "#10B981" : "#D97706"}
                      />
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.qrStatusTitle, { color: qrVerified ? "#10B981" : "#D97706" }]}>
                          {qrVerified ? "QR Code Terverifikasi Sesuai Fisik" : "Wajib Verifikasi QR Sebelum Bekerja"}
                        </Text>
                        <Text style={[styles.qrStatusDesc, themeStyles.mutedText]}>
                          {qrVerified
                            ? `Unit fisik ${lap.kode_ac} cocok. Riwayat & tindakan perbaikan telah terbuka.`
                            : "Teknisi wajib scan QR AC di ruangan untuk membuka riwayat dan memulai pekerjaan."}
                        </Text>
                      </View>
                    </View>

                    {!qrVerified && (
                      <View style={{ marginTop: 8, flexDirection: "row", gap: 8 }}>
                        <TouchableOpacity
                          style={styles.btnScanAction}
                          onPress={() => setShowInternalScanner(true)}
                        >
                          <MaterialCommunityIcons name="qrcode-scan" size={16} color="#FFFFFF" />
                          <Text style={styles.btnScanActionText}>Pindai QR AC</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.btnManualAction}
                          onPress={() => setShowManualQrInput(!showManualQrInput)}
                        >
                          <Text style={styles.btnManualActionText}>Input Kode</Text>
                        </TouchableOpacity>
                      </View>
                    )}

                    {showManualQrInput && !qrVerified && (
                      <View style={{ marginTop: 10 }}>
                        <TextInput
                          style={[styles.textInput, themeStyles.input]}
                          placeholder={`Ketik kode AC (Misal: ${lap.kode_ac})`}
                          placeholderTextColor={isDark ? "#64748B" : "#94A3B8"}
                          value={manualQrText}
                          onChangeText={setManualQrText}
                          autoCapitalize="characters"
                        />
                        <TouchableOpacity
                          style={[styles.btnActionPrimary, { marginTop: 6, backgroundColor: "#0284C7" }]}
                          onPress={() => handleVerifyQR(manualQrText)}
                          disabled={submitting}
                        >
                          <Text style={styles.btnActionText}>
                            {submitting ? "Memverifikasi..." : "Cek Kesesuaian QR"}
                          </Text>
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                )}
              </View>

              {/* CARD ADUAN PELAPOR */}
              <View style={[styles.infoCard, themeStyles.card]}>
                <Text style={[styles.cardHeaderTitle, themeStyles.cardTitle]}>Keluhan Pelapor</Text>
                <Text style={[styles.reporterInfoText, themeStyles.mutedText]}>
                  Pelapor: <Text style={{ fontWeight: "700", color: isDark ? "#F1F5F9" : "#0F172A" }}>{lap.nama_pelapor}</Text> ({lap.nim_pelapor || "Mahasiswa"})
                </Text>
                <View style={[styles.issueBox, { backgroundColor: isDark ? "#0F172A" : "#FFFFFF" }]}>
                  <Text style={styles.issueCategory}>{lap.jenis_masalah}</Text>
                  <Text style={[styles.issueDesc, themeStyles.bodyText]}>{lap.deskripsi || "Tidak ada deskripsi rinci."}</Text>
                </View>

                {lap.instruksi_admin ? (
                  <View style={[styles.instructionBox, { marginTop: 8 }]}>
                    <Text style={{ fontSize: 11, fontWeight: "700", color: "#0284C7" }}>Instruksi Administrator:</Text>
                    <Text style={[styles.issueDesc, themeStyles.bodyText]}>"{lap.instruksi_admin}"</Text>
                  </View>
                ) : null}

                {lap.foto ? (
                  <View style={{ marginTop: 8 }}>
                    <Text style={[styles.photoLabelText, themeStyles.mutedText]}>Foto Bukti Pelapor:</Text>
                    <Image
                      source={{ uri: `http://${SERVER_IP}/MonitoringAC/${lap.foto}` }}
                      style={styles.reportPhoto}
                    />
                  </View>
                ) : null}
              </View>

              {/* ALERT JIKA PERLU PERBAIKAN ULANG (REWORK) */}
              {status === "Perlu Perbaikan Ulang" && (
                <View style={styles.reworkAlertCard}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                    <MaterialCommunityIcons name="alert-decagram" size={20} color="#EF4444" />
                    <Text style={styles.reworkTitle}>Perlu Perbaikan Ulang oleh Teknisi</Text>
                  </View>
                  <Text style={styles.reworkNotes}>"{lap.catatan_revisi_admin}"</Text>
                  <Text style={styles.reworkHint}>
                    Admin meminta perbaikan ulang. Harap lakukan pemeriksaan kembali di lokasi dan kirim laporan hasil perbaikan yang baru.
                  </Text>
                </View>
              )}

              {/* ALERT JIKA DITOLAK */}
              {status === "Ditolak" && (
                <View style={styles.reworkAlertCard}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                    <MaterialCommunityIcons name="close-circle" size={20} color="#EF4444" />
                    <Text style={styles.reworkTitle}>Laporan Ditolak Administrator</Text>
                  </View>
                  <Text style={styles.reworkNotes}>Alasan Penolakan: "{lap.alasan_penolakan || lap.catatan_revisi_admin}"</Text>
                </View>
              )}

              {/* =======================================================
                  ACTION AREA ADMIN: TAHAP 1 (VALIDASI & PENUGASAN)
              ======================================================= */}
              {role === "administrator" && (status === "Menunggu Validasi Admin" || status === "Menunggu") && (
                <View style={[styles.actionCard, themeStyles.card]}>
                  <Text style={[styles.cardHeaderTitle, themeStyles.cardTitle]}>Validasi & Penugasan Teknisi</Text>

                  {!showAssignForm && !showRejectForm && (
                    <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
                      <TouchableOpacity
                        style={[styles.btnActionPrimary, { flex: 1, backgroundColor: "#0284C7" }]}
                        onPress={() => setShowAssignForm(true)}
                      >
                        <MaterialCommunityIcons name="account-check" size={18} color="#FFFFFF" />
                        <Text style={styles.btnActionText}>Tugaskan Teknisi</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.btnActionPrimary, { flex: 1, backgroundColor: "#EF4444" }]}
                        onPress={() => setShowRejectForm(true)}
                      >
                        <MaterialCommunityIcons name="close-circle-outline" size={18} color="#FFFFFF" />
                        <Text style={styles.btnActionText}>Tolak Laporan</Text>
                      </TouchableOpacity>
                    </View>
                  )}

                  {/* FORM PENUGASAN */}
                  {showAssignForm && (
                    <View style={{ marginTop: 8 }}>
                      <Text style={[styles.inputLabel, themeStyles.mutedText]}>Pilih Teknisi:</Text>
                      <View style={styles.pickerBox}>
                        {technicians.map((t) => (
                          <TouchableOpacity
                            key={t.id}
                            style={[
                              styles.pickerItem,
                              selectedTeknisiId === t.id && styles.pickerItemActive,
                            ]}
                            onPress={() => setSelectedTeknisiId(t.id)}
                          >
                            <Text
                              style={[
                                styles.pickerItemText,
                                selectedTeknisiId === t.id && { color: "#FFFFFF", fontWeight: "700" },
                              ]}
                            >
                              👷‍♂️ {t.nama}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </View>

                      <Text style={[styles.inputLabel, themeStyles.mutedText]}>Instruksi Pekerjaan (Opsional):</Text>
                      <TextInput
                        style={[styles.textAreaInput, themeStyles.input]}
                        multiline
                        numberOfLines={2}
                        placeholder="Misal: Periksa kapasitor kompresor dan cek tekanan freon..."
                        placeholderTextColor={isDark ? "#64748B" : "#94A3B8"}
                        value={instruksiAdmin}
                        onChangeText={setInstruksiAdmin}
                      />

                      <View style={styles.formBtnRow}>
                        <TouchableOpacity
                          style={[styles.btnSubmitForm, { backgroundColor: "#0284C7" }]}
                          onPress={handleAdminAssign}
                          disabled={submitting}
                        >
                          <Text style={styles.btnSubmitFormText}>
                            {submitting ? "Menugaskan..." : "Kirim Penugasan"}
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.btnCancelForm}
                          onPress={() => setShowAssignForm(false)}
                        >
                          <Text style={styles.btnCancelFormText}>Batal</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  )}

                  {/* FORM PENOLAKAN */}
                  {showRejectForm && (
                    <View style={{ marginTop: 8 }}>
                      <Text style={[styles.inputLabel, { color: "#EF4444" }]}>Alasan Penolakan Laporan (Wajib):</Text>
                      <TextInput
                        style={[styles.textAreaInput, themeStyles.input, { borderColor: "#EF4444" }]}
                        multiline
                        numberOfLines={3}
                        placeholder="Tuliskan alasan penolakan secara jelas kepada pelapor..."
                        placeholderTextColor={isDark ? "#64748B" : "#94A3B8"}
                        value={alasanTolak}
                        onChangeText={setAlasanTolak}
                      />

                      <View style={styles.formBtnRow}>
                        <TouchableOpacity
                          style={[styles.btnSubmitForm, { backgroundColor: "#EF4444" }]}
                          onPress={handleAdminReject}
                          disabled={submitting}
                        >
                          <Text style={styles.btnSubmitFormText}>
                            {submitting ? "Memproses..." : "Konfirmasi Tolak Laporan"}
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.btnCancelForm}
                          onPress={() => setShowRejectForm(false)}
                        >
                          <Text style={styles.btnCancelFormText}>Batal</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  )}
                </View>
              )}

              {/* CARD TEMUAN KOMPONEN & ESTIMASI BIAYA (KHUSUS ADMIN & TEKNISI) */}
              {role !== "mahasiswa" &&
                role !== "pelapor" &&
                (lap.temuan_komponen || status === "Menunggu Validasi Temuan & Biaya") && (
                <View style={[styles.infoCard, themeStyles.card, { borderColor: "#FCD34D" }]}>
                  <View style={styles.cardHeaderRow}>
                    <Text style={[styles.cardHeaderTitle, themeStyles.cardTitle]}>
                      Temuan Penggantian Komponen & Biaya
                    </Text>
                    <View style={[styles.statusBadge, { backgroundColor: lap.status_validasi_temuan === "Disetujui" ? "#DCFCE7" : lap.status_validasi_temuan === "Ditolak" ? "#FEE2E2" : "#FEF3C7" }]}>
                      <Text style={[styles.statusBadgeText, { color: lap.status_validasi_temuan === "Disetujui" ? "#059669" : lap.status_validasi_temuan === "Ditolak" ? "#DC2626" : "#D97706" }]}>
                        {lap.status_validasi_temuan || "Menunggu Validasi"}
                      </Text>
                    </View>
                  </View>
                  <Text style={[styles.approvalItem, themeStyles.bodyText]}>• Komponen: {lap.temuan_komponen || "-"}</Text>
                  <Text style={[styles.approvalItem, themeStyles.bodyText]}>• Alasan / Temuan: {lap.temuan_alasan || "-"}</Text>
                  <Text style={[styles.approvalItem, { color: "#D97706", fontWeight: "700" }]}>
                    • Estimasi Biaya: {formatRupiah(lap.estimasi_biaya)}
                  </Text>
                  {lap.catatan_validasi_temuan ? (
                    <Text style={[styles.approvalItem, { color: lap.status_validasi_temuan === "Ditolak" ? "#EF4444" : "#059669", marginTop: 4 }]}>
                      Catatan Admin: "{lap.catatan_validasi_temuan}"
                    </Text>
                  ) : null}
                  {lap.foto_temuan ? (
                    <View style={{ marginTop: 8 }}>
                      <Text style={[styles.photoLabelText, themeStyles.mutedText]}>Foto Bukti Temuan:</Text>
                      <Image
                        source={{ uri: `http://${SERVER_IP}/MonitoringAC/${lap.foto_temuan}` }}
                        style={styles.reportPhoto}
                      />
                    </View>
                  ) : null}

                  {/* VALIDASI ADMIN ATAS TEMUAN & BIAYA */}
                  {role === "administrator" && status === "Menunggu Validasi Temuan & Biaya" && (
                    <View style={{ marginTop: 10 }}>
                      {!showTemuanRejectForm ? (
                        <>
                          <TextInput
                            style={[styles.textInput, themeStyles.input, { marginBottom: 8 }]}
                            placeholder="Catatan persetujuan biaya (opsional)..."
                            placeholderTextColor={isDark ? "#64748B" : "#94A3B8"}
                            value={temuanApprovalNotes}
                            onChangeText={setTemuanApprovalNotes}
                          />
                          <View style={styles.btnDecisionRow}>
                            <TouchableOpacity
                              style={styles.btnApproveAction}
                              onPress={handleAdminApproveTemuan}
                              disabled={submitting}
                            >
                              <Text style={styles.btnApproveText}>✓ Setujui Penggantian & Biaya</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                              style={styles.btnReworkAction}
                              onPress={() => setShowTemuanRejectForm(true)}
                              disabled={submitting}
                            >
                              <Text style={styles.btnReworkText}>↺ Tolak / Sesuaikan</Text>
                            </TouchableOpacity>
                          </View>
                        </>
                      ) : (
                        <View style={styles.reworkInputBox}>
                          <Text style={[styles.inputLabel, { color: "#EF4444" }]}>Catatan Penyesuaian / Penolakan (Wajib):</Text>
                          <TextInput
                            style={[styles.textAreaInput, themeStyles.input]}
                            multiline
                            numberOfLines={3}
                            placeholder="Tuliskan alasan penolakan atau penyesuaian biaya untuk teknisi..."
                            placeholderTextColor={isDark ? "#64748B" : "#94A3B8"}
                            value={temuanRejectNotes}
                            onChangeText={setTemuanRejectNotes}
                          />
                          <View style={styles.formBtnRow}>
                            <TouchableOpacity
                              style={[styles.btnSubmitForm, { backgroundColor: "#EF4444" }]}
                              onPress={handleAdminRejectTemuan}
                              disabled={submitting}
                            >
                              <Text style={styles.btnSubmitFormText}>Kirim Penyesuaian</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                              style={styles.btnCancelForm}
                              onPress={() => setShowTemuanRejectForm(false)}
                            >
                              <Text style={styles.btnCancelFormText}>Batal</Text>
                            </TouchableOpacity>
                          </View>
                        </View>
                      )}
                    </View>
                  )}
                </View>
              )}

              {/* =======================================================
                  ACTION AREA TEKNISI: PEMERIKSAAN & PERBAIKAN
              ======================================================= */}
              {(role === "petugas" || role === "administrator") &&
                (status === "Ditugaskan" ||
                  status === "Dalam Perjalanan" ||
                  status === "Dalam Pemeriksaan" ||
                  status === "Menunggu Validasi Temuan & Biaya" ||
                  status === "Dalam Perbaikan" ||
                  status === "Perlu Perbaikan Ulang") && (
                <View style={[styles.actionCard, themeStyles.card]}>
                  <Text style={[styles.cardHeaderTitle, themeStyles.cardTitle]}>Tindakan Teknisi</Text>

                  {/* Tahap 0: Dalam Perjalanan ke Lokasi */}
                  {status === "Ditugaskan" && !showPemeriksaanForm && (
                    <TouchableOpacity
                      style={[styles.btnActionPrimary, { backgroundColor: "#0EA5E9", marginBottom: 8 }]}
                      onPress={handleStartTravel}
                      disabled={submitting}
                    >
                      <MaterialCommunityIcons name="navigation-variant-outline" size={18} color="#FFFFFF" />
                      <Text style={styles.btnActionText}>Menuju Lokasi (Dalam Perjalanan)</Text>
                    </TouchableOpacity>
                  )}

                  {/* Tahap 1: Mulai Pemeriksaan (Wajib Scan QR) */}
                  {(status === "Ditugaskan" || status === "Dalam Perjalanan" || status === "Perlu Perbaikan Ulang") && !showPemeriksaanForm && (
                    <TouchableOpacity
                      style={[styles.btnActionPrimary, { backgroundColor: qrVerified ? "#0284C7" : "#94A3B8" }]}
                      onPress={() => {
                        if (!qrVerified) {
                          Alert.alert("Scan QR Diperlukan", "Silakan pindai QR Code pada unit AC terlebih dahulu.");
                          setShowInternalScanner(true);
                        } else {
                          setShowPemeriksaanForm(true);
                        }
                      }}
                      disabled={submitting}
                    >
                      <MaterialCommunityIcons name="clipboard-pulse-outline" size={18} color="#FFFFFF" />
                      <Text style={styles.btnActionText}>Catat Diagnosis & Mulai Pemeriksaan</Text>
                    </TouchableOpacity>
                  )}

                  {/* Form Diagnosis & Kondisi Sebelum Perbaikan */}
                  {showPemeriksaanForm && (
                    <View style={{ marginTop: 8 }}>
                      <Text style={[styles.inputLabel, themeStyles.mutedText]}>
                        Hasil Diagnosis / Kondisi Kerusakan Awal: *
                      </Text>
                      <TextInput
                        style={[styles.textAreaInput, themeStyles.input]}
                        multiline
                        numberOfLines={3}
                        placeholder="Contoh: Kompresor tidak menyala, kapasitor melemah / pipa evaporator bocor..."
                        placeholderTextColor={isDark ? "#64748B" : "#94A3B8"}
                        value={catatanPemeriksaan}
                        onChangeText={setCatatanPemeriksaan}
                      />

                      <TouchableOpacity
                        style={[styles.uploadPhotoBtn, { borderColor: isDark ? "#334155" : "#CBD5E1", marginTop: 8, width: "100%" }]}
                        onPress={() => pickPhoto("sebelum")}
                      >
                        {fotoSebelum ? (
                          <Image source={{ uri: fotoSebelum.uri }} style={styles.thumbPhoto} />
                        ) : (
                          <>
                            <MaterialCommunityIcons name="camera-plus-outline" size={18} color="#0284C7" />
                            <Text style={[styles.uploadPhotoText, themeStyles.mutedText]}>Foto Kondisi Awal (Opsional)</Text>
                          </>
                        )}
                      </TouchableOpacity>

                      <View style={styles.formBtnRow}>
                        <TouchableOpacity
                          style={[styles.btnSubmitForm, { backgroundColor: "#0284C7" }]}
                          onPress={handleStartInspection}
                          disabled={submitting}
                        >
                          <Text style={styles.btnSubmitFormText}>Simpan Diagnosis & Periksa</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.btnCancelForm}
                          onPress={() => setShowPemeriksaanForm(false)}
                        >
                          <Text style={styles.btnCancelFormText}>Batal</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  )}

                  {/* Info menunggu validasi biaya oleh Admin */}
                  {status === "Menunggu Validasi Temuan & Biaya" && (
                    <View style={[styles.qrStatusBox, styles.qrBoxPending]}>
                      <Text style={[styles.qrStatusTitle, { color: "#D97706" }]}>
                        Menunggu Persetujuan Biaya oleh Admin
                      </Text>
                      <Text style={[styles.qrStatusDesc, themeStyles.mutedText]}>
                        Pengajuan penggantian komponen & estimasi biaya sedang ditinjau Admin sebelum perbaikan dilanjutkan.
                      </Text>
                    </View>
                  )}

                  {/* Tahap 2: Mulai Perbaikan atau Ajukan Temuan & Biaya Komponen (Opsional) */}
                  {status === "Dalam Pemeriksaan" && !showTemuanForm && (
                    <>
                      <TouchableOpacity
                        style={[styles.btnActionPrimary, { backgroundColor: "#D97706", marginTop: 8 }]}
                        onPress={handleStartRepair}
                        disabled={submitting}
                      >
                        <MaterialCommunityIcons name="wrench-outline" size={18} color="#FFFFFF" />
                        <Text style={styles.btnActionText}>Mulai Tindakan Perbaikan</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.btnActionPrimary, { backgroundColor: "#7C3AED", marginTop: 8 }]}
                        onPress={() => setShowTemuanForm(true)}
                        disabled={submitting}
                      >
                        <MaterialCommunityIcons name="cash-plus" size={18} color="#FFFFFF" />
                        <Text style={styles.btnActionText}>Ajukan Temuan & Biaya Komponen (Opsional)</Text>
                      </TouchableOpacity>
                    </>
                  )}

                  {/* Form Ajukan Temuan Kerusakan & Estimasi Biaya Komponen */}
                  {showTemuanForm && status === "Dalam Pemeriksaan" && (
                    <View style={styles.techFormContainer}>
                      <Text style={[styles.formTitle, themeStyles.cardTitle]}>
                        Pengajuan Temuan & Biaya Penggantian Komponen
                      </Text>

                      <Text style={[styles.inputLabel, themeStyles.mutedText]}>Komponen yang Perlu Diganti: *</Text>
                      <TextInput
                        style={[styles.textInput, themeStyles.input]}
                        placeholder="Contoh: Kapasitor 35uF + Thermistor Evaporator"
                        placeholderTextColor={isDark ? "#64748B" : "#94A3B8"}
                        value={temuanKomponen}
                        onChangeText={setTemuanKomponen}
                      />

                      <Text style={[styles.inputLabel, themeStyles.mutedText]}>Alasan / Hasil Pemeriksaan: *</Text>
                      <TextInput
                        style={[styles.textAreaInput, themeStyles.input]}
                        multiline
                        numberOfLines={3}
                        placeholder="Jelaskan hasil pengecekan dan alasan komponen harus diganti..."
                        placeholderTextColor={isDark ? "#64748B" : "#94A3B8"}
                        value={temuanAlasan}
                        onChangeText={setTemuanAlasan}
                      />

                      <Text style={[styles.inputLabel, themeStyles.mutedText]}>Estimasi Biaya (Rupiah): *</Text>
                      <TextInput
                        style={[styles.textInput, themeStyles.input]}
                        keyboardType="numeric"
                        placeholder="Contoh: 250000"
                        placeholderTextColor={isDark ? "#64748B" : "#94A3B8"}
                        value={estimasiBiaya}
                        onChangeText={setEstimasiBiaya}
                      />

                      <TouchableOpacity
                        style={[styles.uploadPhotoBtn, { borderColor: isDark ? "#334155" : "#CBD5E1", marginTop: 8, width: "100%" }]}
                        onPress={() => pickPhoto("temuan")}
                      >
                        {fotoTemuan ? (
                          <Image source={{ uri: fotoTemuan.uri }} style={styles.thumbPhoto} />
                        ) : (
                          <>
                            <MaterialCommunityIcons name="camera-plus-outline" size={18} color="#7C3AED" />
                            <Text style={[styles.uploadPhotoText, themeStyles.mutedText]}>Foto Bukti Pendukung Temuan</Text>
                          </>
                        )}
                      </TouchableOpacity>

                      <View style={styles.formBtnRow}>
                        <TouchableOpacity
                          style={[styles.btnSubmitForm, { backgroundColor: "#7C3AED" }]}
                          onPress={handleSubmitTemuanBiaya}
                          disabled={submitting}
                        >
                          <Text style={styles.btnSubmitFormText}>
                            {submitting ? "Mengirim..." : "Kirim ke Admin untuk Validasi"}
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.btnCancelForm}
                          onPress={() => setShowTemuanForm(false)}
                        >
                          <Text style={styles.btnCancelFormText}>Batal</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  )}

                  {/* Tahap 3: Kirim Laporan Hasil Pekerjaan */}
                  {(status === "Dalam Perbaikan" || status === "Dalam Pemeriksaan" || status === "Perlu Perbaikan Ulang") && !showTechForm && (
                    <TouchableOpacity
                      style={[styles.btnActionPrimary, { backgroundColor: "#0284C7", marginTop: 8 }]}
                      onPress={() => {
                        if (!qrVerified) {
                          Alert.alert("Verifikasi QR Diperlukan", "Wajib verifikasi QR Code sebelum kirim hasil pekerjaan.");
                        } else {
                          setShowTechForm(true);
                        }
                      }}
                    >
                      <MaterialCommunityIcons name="clipboard-check-outline" size={18} color="#FFFFFF" />
                      <Text style={styles.btnActionText}>Kirim Laporan Hasil Pekerjaan</Text>
                    </TouchableOpacity>
                  )}

                  {/* FORM HASIL PEKERJAAN TEKNISI */}
                  {showTechForm && (
                    <View style={styles.techFormContainer}>
                      <Text style={[styles.formTitle, themeStyles.cardTitle]}>Form Laporan Hasil Pekerjaan</Text>

                      <Text style={[styles.inputLabel, themeStyles.mutedText]}>Tindakan Perbaikan yang Dilakukan: *</Text>
                      <TextInput
                        style={[styles.textAreaInput, themeStyles.input]}
                        multiline
                        numberOfLines={3}
                        placeholder="Misal: Pembersihan evaporator, penggantian kapasitor kompresor 35uF, penambahan freon R32..."
                        placeholderTextColor={isDark ? "#64748B" : "#94A3B8"}
                        value={tindakan}
                        onChangeText={setTindakan}
                      />

                      <Text style={[styles.inputLabel, themeStyles.mutedText]}>Komponen yang Diganti (jika ada):</Text>
                      <TextInput
                        style={[styles.textInput, themeStyles.input]}
                        placeholder="Misal: Kapasitor Fan 1.5uF, Motor Swing (kosongkan jika tidak ada)"
                        placeholderTextColor={isDark ? "#64748B" : "#94A3B8"}
                        value={komponen}
                        onChangeText={setKomponen}
                      />

                      <Text style={[styles.inputLabel, themeStyles.mutedText]}>Kondisi Akhir AC:</Text>
                      <TextInput
                        style={[styles.textInput, themeStyles.input]}
                        placeholder="Misal: Normal, Dingin 18°C stabil"
                        placeholderTextColor={isDark ? "#64748B" : "#94A3B8"}
                        value={kondisiSetelah}
                        onChangeText={setKondisiSetelah}
                      />

                      <Text style={[styles.inputLabel, themeStyles.mutedText]}>Catatan Teknisi:</Text>
                      <TextInput
                        style={[styles.textAreaInput, themeStyles.input]}
                        multiline
                        numberOfLines={2}
                        placeholder="Catatan tambahan teknisi..."
                        placeholderTextColor={isDark ? "#64748B" : "#94A3B8"}
                        value={catatanTeknisi}
                        onChangeText={setCatatanTeknisi}
                      />

                      {/* FOTO SEBELUM & SESUDAH */}
                      <Text style={[styles.inputLabel, themeStyles.mutedText]}>Dokumentasi Foto Sebelum & Sesudah:</Text>
                      <View style={styles.photoUploadRow}>
                        <TouchableOpacity
                          style={[styles.uploadPhotoBtn, { borderColor: isDark ? "#334155" : "#CBD5E1" }]}
                          onPress={() => pickPhoto("sebelum")}
                        >
                          {fotoSebelum ? (
                            <Image source={{ uri: fotoSebelum.uri }} style={styles.thumbPhoto} />
                          ) : (
                            <>
                              <MaterialCommunityIcons name="camera-plus-outline" size={20} color="#0284C7" />
                              <Text style={[styles.uploadPhotoText, themeStyles.mutedText]}>Foto Sebelum</Text>
                            </>
                          )}
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={[styles.uploadPhotoBtn, { borderColor: isDark ? "#334155" : "#CBD5E1" }]}
                          onPress={() => pickPhoto("sesudah")}
                        >
                          {fotoSesudah ? (
                            <Image source={{ uri: fotoSesudah.uri }} style={styles.thumbPhoto} />
                          ) : (
                            <>
                              <MaterialCommunityIcons name="camera-plus-outline" size={20} color="#0284C7" />
                              <Text style={[styles.uploadPhotoText, themeStyles.mutedText]}>Foto Sesudah</Text>
                            </>
                          )}
                        </TouchableOpacity>
                      </View>

                      <View style={styles.formBtnRow}>
                        <TouchableOpacity
                          style={[styles.btnSubmitForm, { backgroundColor: "#0284C7" }]}
                          onPress={handleSubmitHasilTeknisi}
                          disabled={submitting}
                        >
                          <Text style={styles.btnSubmitFormText}>
                            {submitting ? "Mengirim..." : "Kirim Hasil ke Admin"}
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.btnCancelForm}
                          onPress={() => setShowTechForm(false)}
                        >
                          <Text style={styles.btnCancelFormText}>Batal</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  )}
                </View>
              )}

              {/* =======================================================
                  ACTION AREA ADMIN: VALIDASI HASIL PEKERJAAN
              ======================================================= */}
              {role === "administrator" && status === "Menunggu Validasi Hasil Perbaikan" && (
                <View style={[styles.adminApprovalCard, themeStyles.card]}>
                  <Text style={[styles.cardHeaderTitle, themeStyles.cardTitle]}>Validasi Hasil Perbaikan oleh Admin</Text>
                  <Text style={[styles.approvalDesc, themeStyles.mutedText]}>
                    Teknisi <Text style={{ fontWeight: "700", color: isDark ? "#F1F5F9" : "#0F172A" }}>{lap.nama_teknisi}</Text> telah mengajukan laporan hasil pekerjaan:
                  </Text>
                  <Text style={[styles.approvalItem, themeStyles.bodyText]}>• Tindakan: {lap.tindakan_perbaikan}</Text>
                  <Text style={[styles.approvalItem, themeStyles.bodyText]}>• Komponen: {lap.komponen_diganti || "Tidak ada"}</Text>
                  <Text style={[styles.approvalItem, themeStyles.bodyText]}>• Kondisi Akhir: {lap.kondisi_setelah_perbaikan || "Normal"}</Text>

                  {!showReworkForm ? (
                    <View style={styles.btnDecisionRow}>
                      <TouchableOpacity
                        style={styles.btnApproveAction}
                        onPress={handleAdminApprove}
                        disabled={submitting}
                      >
                        <Text style={styles.btnApproveText}>{"✓ Setujui (AC -> Beroperasi)"}</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.btnReworkAction}
                        onPress={() => setShowReworkForm(true)}
                        disabled={submitting}
                      >
                        <Text style={styles.btnReworkText}>↺ Minta Revisi Ulang</Text>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <View style={styles.reworkInputBox}>
                      <Text style={[styles.inputLabel, { color: "#EF4444" }]}>Catatan Revisi untuk Teknisi:</Text>
                      <TextInput
                        style={[styles.textAreaInput, themeStyles.input]}
                        multiline
                        numberOfLines={3}
                        placeholder="Tuliskan catatan perbaikan ulang yang harus dilakukan..."
                        placeholderTextColor={isDark ? "#64748B" : "#94A3B8"}
                        value={revisiAdmin}
                        onChangeText={setRevisiAdmin}
                      />
                      <View style={styles.formBtnRow}>
                        <TouchableOpacity
                          style={[styles.btnSubmitForm, { backgroundColor: "#EF4444" }]}
                          onPress={handleAdminRework}
                          disabled={submitting}
                        >
                          <Text style={styles.btnSubmitFormText}>Kirim Revisi ke Teknisi</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.btnCancelForm}
                          onPress={() => setShowReworkForm(false)}
                        >
                          <Text style={styles.btnCancelFormText}>Batal</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  )}
                </View>
              )}

              {/* TIMELINE AUDIT TRAIL & DISKUSI 2 ARAH (KHUSUS ADMIN & TEKNISI; PELAPOR CUKUP MELIHAT ALUR STEPPER) */}
              {(role === "administrator" || role === "petugas") && (
              <View style={[styles.infoCard, themeStyles.card]}>
                <Text style={[styles.cardHeaderTitle, themeStyles.cardTitle]}>
                  Riwayat & Diskusi Admin ↔ Teknisi
                </Text>
                {timeline.length === 0 ? (
                  <Text style={[styles.emptyText, themeStyles.mutedText]}>Belum ada catatan log aktivitas.</Text>
                ) : (
                  timeline.map((item, idx) => (
                    <View key={item.id || idx} style={[styles.timelineLogItem, { borderColor: isDark ? "rgba(255, 255, 255, 0.08)" : "#E2E8F0" }]}>
                      <View style={styles.logHeader}>
                        <Text style={[styles.logUser, themeStyles.cardTitle]}>
                          {item.role === "administrator" || item.role_pengirim === "administrator"
                            ? "🛡️ Admin"
                            : item.role === "petugas" || item.role_pengirim === "petugas"
                            ? "👷‍♂️ Teknisi"
                            : "👤 Pelapor"}{" "}
                          {item.nama_user || ""}
                        </Text>
                        <Text style={styles.logStage}>{item.tahap || item.aksi || ""}</Text>
                      </View>
                      <Text style={[styles.logMessage, themeStyles.bodyText]}>{item.pesan}</Text>
                      <Text style={[styles.logDate, themeStyles.mutedText]}>
                        {new Date(item.created_at).toLocaleString("id-ID", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })} WIB
                      </Text>
                    </View>
                  ))
                )}

                {(role === "administrator" || role === "petugas") && (
                  <View style={styles.chatComposerRow}>
                    <TextInput
                      style={[styles.chatInput, themeStyles.input]}
                      placeholder={
                        role === "administrator"
                          ? "Kirim pesan ke teknisi ditugaskan..."
                          : "Balas atau kirim catatan ke Admin..."
                      }
                      placeholderTextColor={isDark ? "#64748B" : "#94A3B8"}
                      value={newComment}
                      onChangeText={setNewComment}
                      multiline
                    />
                    <TouchableOpacity
                      style={[
                        styles.chatSendBtn,
                        (!newComment.trim() || sendingComment) && { opacity: 0.55 },
                      ]}
                      onPress={handleSendComment}
                      disabled={!newComment.trim() || sendingComment}
                    >
                      <MaterialCommunityIcons
                        name="send"
                        size={17}
                        color="#FFFFFF"
                      />
                    </TouchableOpacity>
                  </View>
                )}
              </View>
              )}
            </ScrollView>
          )}

          {/* FOOTER */}
          <TouchableOpacity style={styles.btnBottomClose} onPress={onClose}>
            <Text style={styles.btnBottomCloseText}>Tutup</Text>
          </TouchableOpacity>

          {/* INTERNAL QR SCANNER MODAL */}
          {showInternalScanner && (
            <QRScannerModal
              visible={showInternalScanner}
              onClose={() => setShowInternalScanner(false)}
              targetAC={lap}
              role={role}
              onScanSuccess={(scannedAC) => {
                setShowInternalScanner(false);
                const code = scannedAC.kode_ac || scannedAC.kode || scannedAC.id;
                handleVerifyQR(code);
              }}
            />
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  container: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 16,
    maxHeight: "92%",
    borderWidth: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 2,
  },
  title: {
    fontSize: 15,
    fontWeight: "600",
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: "700",
  },
  subtitle: {
    fontSize: 11,
    fontWeight: "500",
  },
  closeBtn: {
    padding: 4,
  },
  bodyScroll: {
    marginBottom: 8,
  },
  loadingBox: {
    padding: 30,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    marginTop: 8,
    fontSize: 12,
  },
  emptyBox: {
    padding: 30,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 12,
  },
  progressCard: {
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 8,
  },
  stepperRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 6,
  },
  stepDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#CBD5E1",
    alignItems: "center",
    justifyContent: "center",
  },
  stepNum: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "600",
  },
  stepLine: {
    flex: 1,
    height: 2,
    backgroundColor: "#CBD5E1",
  },
  stepLabelsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
  },
  stepLbl: {
    fontSize: 9,
    fontWeight: "600",
    textAlign: "center",
    width: 48,
  },
  infoCard: {
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
  },
  cardHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  cardHeaderTitle: {
    fontSize: 12,
    fontWeight: "700",
  },
  btnShortcut: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(2, 132, 199, 0.12)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  btnShortcutText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#0284C7",
  },
  unitCodeBig: {
    fontSize: 15,
    fontWeight: "600",
    color: "#0284C7",
  },
  unitMetaText: {
    fontSize: 11,
    marginTop: 2,
  },
  qrStatusBox: {
    marginTop: 10,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  qrBoxPending: {
    backgroundColor: "rgba(217, 119, 6, 0.1)",
    borderColor: "rgba(217, 119, 6, 0.3)",
  },
  qrBoxVerified: {
    backgroundColor: "rgba(16, 185, 129, 0.1)",
    borderColor: "rgba(16, 185, 129, 0.3)",
  },
  qrStatusTitle: {
    fontSize: 11,
    fontWeight: "700",
  },
  qrStatusDesc: {
    fontSize: 10,
    marginTop: 1,
  },
  btnScanAction: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#0284C7",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    flex: 1,
  },
  btnScanActionText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
  },
  btnManualAction: {
    borderWidth: 1,
    borderColor: "#0284C7",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  btnManualActionText: {
    color: "#0284C7",
    fontSize: 11,
    fontWeight: "600",
  },
  reporterInfoText: {
    fontSize: 11,
    marginBottom: 6,
  },
  issueBox: {
    borderRadius: 8,
    padding: 10,
    marginBottom: 6,
  },
  issueCategory: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0284C7",
  },
  issueDesc: {
    fontSize: 11,
    marginTop: 2,
  },
  instructionBox: {
    backgroundColor: "rgba(2, 132, 199, 0.08)",
    padding: 8,
    borderRadius: 8,
  },
  photoLabelText: {
    fontSize: 10,
    marginBottom: 4,
  },
  reportPhoto: {
    width: "100%",
    height: 140,
    borderRadius: 8,
  },
  reworkAlertCard: {
    backgroundColor: "rgba(239, 68, 68, 0.12)",
    borderWidth: 1,
    borderColor: "rgba(239, 68, 68, 0.3)",
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
  },
  reworkTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#EF4444",
  },
  reworkNotes: {
    fontSize: 11,
    fontWeight: "600",
    color: "#EF4444",
    marginTop: 4,
  },
  reworkHint: {
    fontSize: 10,
    color: "#EF4444",
    marginTop: 4,
    opacity: 0.85,
  },
  actionCard: {
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
  },
  btnActionPrimary: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#0284C7",
    paddingVertical: 9,
    borderRadius: 8,
  },
  btnActionText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
  pickerBox: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 8,
  },
  pickerItem: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#CBD5E1",
  },
  pickerItemActive: {
    backgroundColor: "#0284C7",
    borderColor: "#0284C7",
  },
  pickerItemText: {
    fontSize: 11,
    color: "#64748B",
  },
  adminApprovalCard: {
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
  },
  approvalDesc: {
    fontSize: 11,
    marginTop: 4,
  },
  approvalItem: {
    fontSize: 11,
    marginTop: 2,
  },
  btnDecisionRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 10,
  },
  btnApproveAction: {
    flex: 1.2,
    backgroundColor: "#10B981",
    paddingVertical: 9,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  btnApproveText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
  },
  btnReworkAction: {
    flex: 1,
    backgroundColor: "#EF4444",
    paddingVertical: 9,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  btnReworkText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
  },
  reworkInputBox: {
    marginTop: 10,
  },
  techFormContainer: {
    marginTop: 8,
  },
  formTitle: {
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 6,
  },
  inputLabel: {
    fontSize: 10,
    fontWeight: "600",
    marginTop: 6,
    marginBottom: 3,
  },
  textInput: {
    height: 38,
    borderRadius: 6,
    borderWidth: 1,
    paddingHorizontal: 10,
    fontSize: 11,
  },
  textAreaInput: {
    borderRadius: 6,
    borderWidth: 1,
    padding: 8,
    fontSize: 11,
    textAlignVertical: "top",
  },
  photoUploadRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 4,
  },
  uploadPhotoBtn: {
    flex: 1,
    height: 60,
    borderRadius: 8,
    borderWidth: 1,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
  },
  uploadPhotoText: {
    fontSize: 10,
    marginTop: 2,
  },
  thumbPhoto: {
    width: "100%",
    height: "100%",
    borderRadius: 8,
  },
  formBtnRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 10,
  },
  btnSubmitForm: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  btnSubmitFormText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
  },
  btnCancelForm: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#94A3B8",
    alignItems: "center",
    justifyContent: "center",
  },
  btnCancelFormText: {
    color: "#64748B",
    fontSize: 11,
  },
  timelineLogItem: {
    borderBottomWidth: 1,
    paddingVertical: 8,
  },
  logHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  logUser: {
    fontSize: 11,
    fontWeight: "700",
  },
  logStage: {
    fontSize: 10,
    fontWeight: "600",
    color: "#0284C7",
  },
  logMessage: {
    fontSize: 11,
    marginTop: 2,
  },
  logDate: {
    fontSize: 9,
    marginTop: 2,
  },
  btnBottomClose: {
    backgroundColor: "#0284C7",
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  btnBottomCloseText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
  chatComposerRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "rgba(148, 163, 184, 0.25)",
  },
  chatInput: {
    flex: 1,
    minHeight: 38,
    maxHeight: 90,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 12,
  },
  chatSendBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: "#059669",
    alignItems: "center",
    justifyContent: "center",
  },
});
