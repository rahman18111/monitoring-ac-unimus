import React, { useEffect, useState } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ActivityIndicator,
  StyleSheet,
  Image,
  Alert,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import API, { SERVER_IP } from "../services/api";
import { useAppTheme } from "../context/ThemeContext";

const EVENT_OPTIONS = [
  "Servis Rutin Berkala",
  "Pengecekan Rutin",
  "Penggantian Komponen",
  "Perbaikan Ringan",
  "Pembersihan Filter & Evaporator",
];

export default function ACHistoryModal({ visible, onClose, ac, user, onUpdated }) {
  const { isDark } = useAppTheme();
  const [loading, setLoading] = useState(true);
  const [historyData, setHistoryData] = useState(null);

  // FORM CATAT RIWAYAT UNIT
  const [showAddForm, setShowAddForm] = useState(false);
  const [formJenis, setFormJenis] = useState(EVENT_OPTIONS[0]);
  const [formTindakan, setFormTindakan] = useState("");
  const [formKomponen, setFormKomponen] = useState("");
  const [formCatatan, setFormCatatan] = useState("");
  const [saving, setSaving] = useState(false);

  const canEdit = user?.role === "administrator" || user?.role === "petugas" || user?.role === "teknisi";

  useEffect(() => {
    if (visible && (ac?.id || ac?.kode_ac)) {
      loadHistory();
      setShowAddForm(false);
    }
  }, [visible, ac]);

  // LOAD HISTORY DATA
  const loadHistory = async () => {
    try {
      setLoading(true);
      const res = await API.get(
        `get_ac_history.php?ac_id=${ac?.id || ""}&kode_ac=${encodeURIComponent(
          ac?.kode_ac || ""
        )}`
      );
      if (res.data?.success) {
        setHistoryData(res.data.data);
      } else {
        setHistoryData(null);
      }
    } catch (err) {
      console.error("LOAD MOBILE AC HISTORY ERROR:", err);
      setHistoryData(null);
    } finally {
      setLoading(false);
    }
  };

  // SUBMIT RIWAYAT UNIT BARU
  const handleSubmitNewHistory = async () => {
    if (!formTindakan.trim() && !formCatatan.trim()) {
      Alert.alert("Perhatian", "Tuliskan tindakan atau catatan pemeliharaan yang telah dilakukan.");
      return;
    }

    try {
      setSaving(true);
      const res = await API.post("add_ac_history_manual.php", {
        ac_id: ac?.id,
        jenis_peristiwa: formJenis,
        judul: `${formJenis} Unit ${ac?.kode_ac}`,
        tindakan: formTindakan.trim(),
        komponen_diganti: formKomponen.trim(),
        catatan: formCatatan.trim(),
        user_id: user?.id || 1,
        nama_user: user?.nama || "Petugas Sarpras",
        role: user?.role || "petugas",
      });

      if (res.data?.success) {
        Alert.alert("Berhasil ✓", "Catatan pemeliharaan unit AC berhasil disimpan permanen ke riwayat.");
        setShowAddForm(false);
        setFormTindakan("");
        setFormKomponen("");
        setFormCatatan("");
        await loadHistory();
        if (onUpdated) onUpdated();
      } else {
        Alert.alert("Gagal", res.data?.message || "Gagal menyimpan catatan riwayat.");
      }
    } catch (err) {
      Alert.alert("Error", "Terjadi kesalahan saat menyimpan catatan riwayat.");
    } finally {
      setSaving(false);
    }
  };

  if (!visible || !ac) return null;

  const historyList = historyData?.history || [];
  const summary = historyData?.summary || {};
  const acInfo = historyData?.ac || ac;

  const getEventIcon = (type) => {
    const t = String(type || "").toLowerCase();
    if (t.includes("pemasangan")) return "plus-circle-outline";
    if (t.includes("servis")) return "wrench-outline";
    if (t.includes("laporan")) return "alert-circle-outline";
    if (t.includes("penugasan")) return "account-arrow-right-outline";
    if (t.includes("perbaikan")) return "check-circle-outline";
    return "clipboard-text-outline";
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={true} onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={[styles.container, isDark && { backgroundColor: "#0F172A", borderColor: "rgba(56, 189, 248, 0.35)" }]}>
          {/* MODAL HEADER */}
          <View style={styles.header}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <View style={styles.codeRow}>
                <Text style={styles.codeBadge}>{acInfo.kode_ac}</Text>
                <View style={[styles.statusBadge, acInfo.status === "Beroperasi" ? styles.bgGreen : styles.bgAmber]}>
                  <Text style={[styles.statusText, acInfo.status === "Beroperasi" ? { color: "#10B981" } : { color: "#D97706" }]}>
                    {acInfo.status}
                  </Text>
                </View>
              </View>
              <Text style={[styles.title, isDark && { color: "#FFFFFF" }]}>Rekam Jejak Riwayat AC Terpusat</Text>
              <Text style={[styles.subtitle, isDark && { color: "#94A3B8" }]}>
                Gedung {acInfo.gedung} • Lt {acInfo.lantai} • R. {acInfo.ruangan} • {acInfo.merk} ({acInfo.kapasitas} PK)
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={[styles.closeBtn, isDark && { backgroundColor: "rgba(255, 255, 255, 0.1)" }]}>
              <MaterialCommunityIcons name="close" size={22} color={isDark ? "#FFFFFF" : "#64748B"} />
            </TouchableOpacity>
          </View>

          {/* SUMMARY STRIP */}
          <View style={[styles.summaryStrip, isDark && { backgroundColor: "rgba(30, 41, 59, 0.8)", borderColor: "rgba(56, 189, 248, 0.25)" }]}>
            <View style={styles.statItem}>
              <Text style={styles.statLbl}>Total Riwayat</Text>
              <Text style={[styles.statVal, isDark && { color: "#FFFFFF" }]}>{summary.total_riwayat || historyList.length}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLbl}>Servis Rutin</Text>
              <Text style={[styles.statVal, { color: "#0284C7" }]}>{summary.total_servis_rutin || 0}x</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLbl}>Perbaikan</Text>
              <Text style={[styles.statVal, { color: "#F59E0B" }]}>{summary.total_perbaikan || 0}x</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLbl}>Tervalidasi</Text>
              <Text style={[styles.statVal, { color: "#10B981" }]}>{summary.total_tervalidasi || 0}</Text>
            </View>
          </View>

          {/* ACTION BUTTON CATAT RIWAYAT */}
          {canEdit && (
            <View style={{ marginBottom: 10 }}>
              <TouchableOpacity
                style={[styles.btnToggleForm, showAddForm && styles.btnToggleFormActive]}
                onPress={() => setShowAddForm(!showAddForm)}
                activeOpacity={0.8}
              >
                <MaterialCommunityIcons
                  name={showAddForm ? "chevron-up" : "plus-circle-outline"}
                  size={18}
                  color="#FFFFFF"
                />
                <Text style={styles.btnToggleFormText}>
                  {showAddForm ? "Tutup Form Catatan" : "+ Catat Riwayat Pemeliharaan Unit"}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* FORM TAMBAH RIWAYAT */}
          {showAddForm && (
            <View style={[styles.formCard, isDark && { backgroundColor: "#1E293B", borderColor: "rgba(56, 189, 248, 0.3)" }]}>
              <Text style={[styles.formHeading, isDark && { color: "#F8FAFC" }]}>Catat Pemeliharaan / Tindakan Unit</Text>

              {/* FILTER CHIPS JENIS PERISTIWA */}
              <Text style={[styles.inputLabel, isDark && { color: "#94A3B8" }]}>Jenis Pemeliharaan:</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 8 }}>
                <View style={{ flexDirection: "row", gap: 6 }}>
                  {EVENT_OPTIONS.map((opt) => (
                    <TouchableOpacity
                      key={opt}
                      style={[
                        styles.chipOption,
                        formJenis === opt && styles.chipOptionActive,
                      ]}
                      onPress={() => setFormJenis(opt)}
                    >
                      <Text
                        style={[
                          styles.chipOptionText,
                          formJenis === opt && { color: "#FFFFFF", fontWeight: "700" },
                        ]}
                      >
                        {opt}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>

              <Text style={[styles.inputLabel, isDark && { color: "#94A3B8" }]}>Tindakan yang Dilakukan: *</Text>
              <TextInput
                style={[styles.textInput, isDark && styles.inputDark]}
                placeholder="Misal: Pembersihan sirip evaporator, pengecekan tekanan freon..."
                placeholderTextColor={isDark ? "#64748B" : "#94A3B8"}
                value={formTindakan}
                onChangeText={setFormTindakan}
              />

              <Text style={[styles.inputLabel, isDark && { color: "#94A3B8" }]}>Komponen yang Diganti (jika ada):</Text>
              <TextInput
                style={[styles.textInput, isDark && styles.inputDark]}
                placeholder="Misal: Kapasitor Fan 1.5uF (kosongkan jika tidak ada)"
                placeholderTextColor={isDark ? "#64748B" : "#94A3B8"}
                value={formKomponen}
                onChangeText={setFormKomponen}
              />

              <Text style={[styles.inputLabel, isDark && { color: "#94A3B8" }]}>Catatan Tambahan:</Text>
              <TextInput
                style={[styles.textArea, isDark && styles.inputDark]}
                multiline
                numberOfLines={2}
                placeholder="Catatan teknis / kondisi unit setelah pemeliharaan..."
                placeholderTextColor={isDark ? "#64748B" : "#94A3B8"}
                value={formCatatan}
                onChangeText={setFormCatatan}
              />

              <View style={styles.formBtnRow}>
                <TouchableOpacity
                  style={[styles.btnSubmitHistory, saving && { opacity: 0.7 }]}
                  onPress={handleSubmitNewHistory}
                  disabled={saving}
                >
                  <Text style={styles.btnSubmitHistoryText}>
                    {saving ? "Menyimpan..." : "Simpan ke Riwayat Unit"}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.btnCancelHistory}
                  onPress={() => setShowAddForm(false)}
                >
                  <Text style={styles.btnCancelHistoryText}>Batal</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* PARTS REPLACED ALERT */}
          {summary.komponen_pernah_diganti && summary.komponen_pernah_diganti.length > 0 && (
            <View style={styles.partsAlert}>
              <MaterialCommunityIcons name="cog-outline" size={16} color="#F59E0B" />
              <View style={{ flex: 1 }}>
                <Text style={styles.partsAlertTitle}>Komponen pernah diganti:</Text>
                <Text style={styles.partsAlertList}>{summary.komponen_pernah_diganti.join(", ")}</Text>
              </View>
            </View>
          )}

          {/* TIMELINE LIST */}
          {loading ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator size="large" color="#0284C7" />
              <Text style={styles.loadingText}>Memuat riwayat pemeliharaan...</Text>
            </View>
          ) : historyList.length === 0 ? (
            <View style={styles.emptyBox}>
              <MaterialCommunityIcons name="clipboard-text-outline" size={44} color={isDark ? "#475569" : "#64748B"} />
              <Text style={[styles.emptyTitle, isDark && { color: "#FFFFFF" }]}>Belum Ada Riwayat Tercatat</Text>
              <Text style={[styles.emptyText, isDark && { color: "#94A3B8" }]}>
                Seluruh aktivitas servis dan perbaikan unit ini akan tersimpan permanen di sini.
              </Text>
            </View>
          ) : (
            <ScrollView style={styles.timelineScroll} showsVerticalScrollIndicator={false}>
              {historyList.map((item, idx) => (
                <View
                  key={item.id || idx}
                  style={[
                    styles.timelineCard,
                    isDark && {
                      backgroundColor: "rgba(30, 41, 59, 0.85)",
                      borderColor: "rgba(56, 189, 248, 0.25)",
                    },
                  ]}
                >
                  <View style={styles.cardTopRow}>
                    <View style={styles.badgeRow}>
                      <MaterialCommunityIcons name={getEventIcon(item.jenis_peristiwa)} size={15} color="#0284C7" />
                      <Text style={styles.eventBadgeText}>{item.jenis_peristiwa}</Text>
                    </View>
                    <Text style={[styles.cardDate, isDark && { color: "#94A3B8" }]}>
                      {new Date(item.created_at).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </Text>
                  </View>

                  <Text style={[styles.cardTitle, isDark && { color: "#FFFFFF" }]}>{item.judul}</Text>
                  <Text style={[styles.cardDesc, isDark && { color: "#CBD5E1" }]}>{item.deskripsi}</Text>

                  {item.tindakan && (
                    <View style={styles.metaRow}>
                      <Text style={[styles.metaLbl, isDark && { color: "#94A3B8" }]}>Tindakan:</Text>
                      <Text style={[styles.metaVal, isDark && { color: "#E2E8F0" }]}>{item.tindakan}</Text>
                    </View>
                  )}

                  {item.komponen_diganti && item.komponen_diganti !== "Tidak ada" && item.komponen_diganti !== "-" && (
                    <View style={styles.metaRow}>
                      <Text style={[styles.metaLbl, isDark && { color: "#94A3B8" }]}>Komponen:</Text>
                      <Text style={[styles.metaVal, { color: "#F59E0B", fontWeight: "700" }]}>{item.komponen_diganti}</Text>
                    </View>
                  )}

                  <View style={[styles.footerRow, isDark && { borderTopColor: "rgba(51, 65, 85, 0.6)" }]}>
                    {item.nama_teknisi ? (
                      <Text style={styles.footerTech}>👷‍♂️ {item.nama_teknisi}</Text>
                    ) : null}
                    {item.nama_admin ? (
                      <Text style={[styles.footerAdmin, isDark && { color: "#94A3B8" }]}>🛡️ Validasi: {item.nama_admin}</Text>
                    ) : null}
                  </View>

                  {/* FOTO DOKUMENTASI */}
                  {(item.foto_sebelum || item.foto_sesudah) && (
                    <View style={styles.photosGrid}>
                      {item.foto_sebelum ? (
                        <View style={styles.photoBox}>
                          <Image
                            source={{ uri: `http://${SERVER_IP}/MonitoringAC/${item.foto_sebelum}` }}
                            style={styles.photoImg}
                          />
                          <Text style={styles.photoTag}>Sebelum</Text>
                        </View>
                      ) : null}
                      {item.foto_sesudah ? (
                        <View style={styles.photoBox}>
                          <Image
                            source={{ uri: `http://${SERVER_IP}/MonitoringAC/${item.foto_sesudah}` }}
                            style={styles.photoImg}
                          />
                          <Text style={styles.photoTag}>Sesudah</Text>
                        </View>
                      ) : null}
                    </View>
                  )}
                </View>
              ))}
            </ScrollView>
          )}

          {/* FOOTER BUTTON */}
          <TouchableOpacity style={styles.btnBottomClose} onPress={onClose}>
            <Text style={styles.btnBottomCloseText}>Tutup Riwayat</Text>
          </TouchableOpacity>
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
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 16,
    maxHeight: "92%",
    borderWidth: 1,
    borderColor: "rgba(186, 230, 253, 0.9)",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  codeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 3,
  },
  codeBadge: {
    backgroundColor: "#E0F2FE",
    color: "#0284C7",
    fontSize: 12,
    fontWeight: "800",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  statusBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  bgGreen: { backgroundColor: "rgba(16, 185, 129, 0.15)" },
  bgAmber: { backgroundColor: "rgba(245, 158, 11, 0.15)" },
  statusText: {
    fontSize: 10.5,
    fontWeight: "700",
  },
  title: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0F172A",
    marginTop: 2,
  },
  subtitle: {
    fontSize: 10.5,
    color: "#64748B",
    marginTop: 1,
  },
  closeBtn: {
    padding: 4,
    borderRadius: 16,
    backgroundColor: "#F1F5F9",
  },
  summaryStrip: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 10,
  },
  statItem: {
    alignItems: "center",
  },
  statLbl: {
    fontSize: 9.5,
    fontWeight: "600",
    color: "#64748B",
  },
  statVal: {
    fontSize: 13,
    fontWeight: "800",
    color: "#0F172A",
    marginTop: 1,
  },
  btnToggleForm: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#0284C7",
    paddingVertical: 9,
    borderRadius: 8,
  },
  btnToggleFormActive: {
    backgroundColor: "#475569",
  },
  btnToggleFormText: {
    color: "#FFFFFF",
    fontSize: 11.5,
    fontWeight: "700",
  },
  formCard: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
  },
  formHeading: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 8,
  },
  inputLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: "#475569",
    marginBottom: 3,
    marginTop: 4,
  },
  chipOption: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    backgroundColor: "#FFFFFF",
  },
  chipOptionActive: {
    backgroundColor: "#0284C7",
    borderColor: "#0284C7",
  },
  chipOptionText: {
    fontSize: 10,
    color: "#64748B",
  },
  textInput: {
    height: 36,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 6,
    paddingHorizontal: 10,
    fontSize: 11,
    backgroundColor: "#FFFFFF",
    color: "#0F172A",
  },
  textArea: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 6,
    padding: 8,
    fontSize: 11,
    backgroundColor: "#FFFFFF",
    color: "#0F172A",
    textAlignVertical: "top",
  },
  inputDark: {
    backgroundColor: "#0F172A",
    borderColor: "rgba(255, 255, 255, 0.15)",
    color: "#FFFFFF",
  },
  formBtnRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 10,
  },
  btnSubmitHistory: {
    flex: 1,
    backgroundColor: "#0284C7",
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  btnSubmitHistoryText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
  },
  btnCancelHistory: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#94A3B8",
    alignItems: "center",
    justifyContent: "center",
  },
  btnCancelHistoryText: {
    color: "#64748B",
    fontSize: 11,
  },
  partsAlert: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(245, 158, 11, 0.1)",
    borderWidth: 1,
    borderColor: "rgba(245, 158, 11, 0.3)",
    padding: 8,
    borderRadius: 8,
    marginBottom: 8,
  },
  partsAlertTitle: {
    fontSize: 10.5,
    fontWeight: "700",
    color: "#B45309",
  },
  partsAlertList: {
    fontSize: 10.5,
    color: "#D97706",
  },
  loadingBox: {
    padding: 24,
    alignItems: "center",
  },
  loadingText: {
    fontSize: 11.5,
    color: "#64748B",
    marginTop: 8,
  },
  emptyBox: {
    padding: 24,
    alignItems: "center",
  },
  emptyTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#0F172A",
    marginTop: 6,
  },
  emptyText: {
    fontSize: 11,
    color: "#64748B",
    textAlign: "center",
    marginTop: 2,
  },
  timelineScroll: {
    maxHeight: 380,
  },
  timelineCard: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 10,
    padding: 10,
    marginBottom: 8,
  },
  cardTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(2, 132, 199, 0.12)",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
  },
  eventBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#0284C7",
  },
  cardDate: {
    fontSize: 9.5,
    color: "#64748B",
  },
  cardTitle: {
    fontSize: 12,
    fontWeight: "800",
    color: "#0F172A",
  },
  cardDesc: {
    fontSize: 11,
    color: "#475569",
    marginTop: 2,
    lineHeight: 15,
  },
  metaRow: {
    flexDirection: "row",
    gap: 4,
    marginTop: 3,
  },
  metaLbl: {
    fontSize: 10.5,
    fontWeight: "600",
    color: "#64748B",
  },
  metaVal: {
    fontSize: 10.5,
    color: "#0F172A",
    flex: 1,
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    paddingTop: 4,
    marginTop: 6,
  },
  footerTech: {
    fontSize: 10,
    color: "#0284C7",
    fontWeight: "700",
  },
  footerAdmin: {
    fontSize: 10,
    color: "#64748B",
  },
  photosGrid: {
    flexDirection: "row",
    gap: 8,
    marginTop: 6,
  },
  photoBox: {
    flex: 1,
    height: 70,
    borderRadius: 6,
    overflow: "hidden",
  },
  photoImg: {
    width: "100%",
    height: "100%",
  },
  photoTag: {
    position: "absolute",
    bottom: 2,
    left: 2,
    backgroundColor: "rgba(0,0,0,0.6)",
    color: "#FFF",
    fontSize: 8,
    paddingHorizontal: 4,
    borderRadius: 3,
  },
  btnBottomClose: {
    backgroundColor: "#0284C7",
    paddingVertical: 9,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  btnBottomCloseText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
});
