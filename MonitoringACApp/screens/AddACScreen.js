import React, { useState, useMemo } from "react";

import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  Keyboard,
  Platform,
  StatusBar,
} from "react-native";

import { MaterialCommunityIcons } from "@expo/vector-icons";

import { getStyles } from "../styles/addACStyle";
import API from "../services/api";
import { useAppTheme } from "../context/ThemeContext";


// ==================================================
// INPUT COMPONENT
// ==================================================
// PENTING:
// InputField dibuat DI LUAR AddACScreen.
// Jangan dipindahkan kembali ke dalam AddACScreen,
// karena dapat menyebabkan TextInput kehilangan focus
// setiap kali state berubah.

const InputField = ({
  icon,
  label,
  placeholder,
  value,
  onChangeText,
  keyboardType = "default",
  returnKeyType = "next",
  onSubmitEditing,
  inputRef,
}) => {
  const { isDark } = useAppTheme();
  const styles = useMemo(() => getStyles(isDark), [isDark]);

  return (
    <View style={styles.field}>

      {/* LABEL */}

      <Text style={styles.label}>
        {label}
      </Text>


      {/* INPUT */}

      <View style={styles.inputContainer}>

        <MaterialCommunityIcons
          name={icon}
          size={18}
          color="#0284C7"
          style={styles.inputIcon}
        />

        <TextInput
          ref={inputRef}
          style={styles.input}

          placeholder={placeholder}
          placeholderTextColor={isDark ? "#64748B" : "#94A3B8"}

          value={value}
          onChangeText={onChangeText}

          keyboardType={keyboardType}

          returnKeyType={returnKeyType}

          onSubmitEditing={onSubmitEditing}

          // Jangan langsung menghilangkan keyboard
          // ketika menekan tombol keyboard.
          blurOnSubmit={false}

          autoCorrect={false}
          autoCapitalize="none"

          // Supaya TextInput tetap bisa digunakan
          // secara normal setelah state berubah.
          editable={true}

        />

      </View>

    </View>
  );
};


// ==================================================
// ADD AC SCREEN
// ==================================================

export default function AddACScreen({
  user,
  onAddAC,
}) {
  const { isDark } = useAppTheme();
  const styles = useMemo(() => getStyles(isDark), [isDark]);

  // ==================================================
  // FORM STATE
  // ==================================================

  const [kode, setKode] = useState("");
  const [gedung, setGedung] = useState("");
  const [lantai, setLantai] = useState("");
  const [ruangan, setRuangan] = useState("");
  const [merk, setMerk] = useState("");
  const [pk, setPk] = useState("");

  const [status, setStatus] = useState("Beroperasi");


  // ==================================================
  // LOADING
  // ==================================================

  const [loading, setLoading] = useState(false);


  // ==================================================
  // RESET FORM
  // ==================================================

  const resetForm = () => {

    setKode("");
    setGedung("");
    setLantai("");
    setRuangan("");
    setMerk("");
    setPk("");

    setStatus("Beroperasi");

  };


  // ==================================================
  // TAMBAH DATA AC
  // ==================================================

  const handleTambah = async () => {

    // ==================================================
    // VALIDASI
    // ==================================================

    if (
      kode.trim() === "" ||
      gedung.trim() === "" ||
      lantai.trim() === "" ||
      ruangan.trim() === "" ||
      merk.trim() === "" ||
      pk.trim() === ""
    ) {

      Alert.alert(
        "Data Belum Lengkap",
        "Silakan isi semua data AC terlebih dahulu."
      );

      return;
    }


    // ==================================================
    // TUTUP KEYBOARD
    // ==================================================

    Keyboard.dismiss();


    // ==================================================
    // DATA AC
    // ==================================================

    const newAC = {

      kode_ac: kode.trim().toUpperCase(),

      gedung: gedung.trim(),

      lantai: lantai.trim(),

      ruangan: ruangan.trim(),

      merk: merk.trim(),

      kapasitas: pk.trim(),

      status: status,

    };


    try {

      setLoading(true);


      // ==================================================
      // KIRIM KE API
      // ==================================================

      const response = await API.post(
        "add_ac.php",
        newAC
      );


      // ==================================================
      // CEK RESPONSE
      // ==================================================

      if (response.data?.success) {

        // Data lokal untuk MainScreen
        const localAC = {

          id:
            response.data?.data?.id ||
            Date.now(),

          kode:
            newAC.kode_ac,

          nama:
            newAC.kode_ac,

          gedung:
            newAC.gedung,

          lantai:
            newAC.lantai,

          ruangan:
            newAC.ruangan,

          lokasi:
            `${newAC.gedung} • Lantai ${newAC.lantai} • Ruang ${newAC.ruangan}`,

          merk:
            newAC.merk,

          pk:
            newAC.kapasitas,

          status:
            newAC.status,

          service:
            "-",

          catatan:
            "-",

        };


        // ==================================================
        // KIRIM KE MAINSCREEN
        // ==================================================

        if (onAddAC) {

          onAddAC(localAC);

        }


        // ==================================================
        // BERHASIL
        // ==================================================

        Alert.alert(
          "Berhasil",
          "Data AC berhasil ditambahkan ke database.",
          [
            {
              text: "OK",
              onPress: resetForm,
            },
          ]
        );

      } else {

        Alert.alert(
          "Gagal",
          response.data?.message ||
            "Data AC gagal disimpan."
        );

      }

    } catch (error) {

      console.log(
        "ERROR ADD AC:",
        error?.response?.data || error.message
      );


      Alert.alert(
        "Koneksi Gagal",
        "Tidak dapat terhubung ke server. Pastikan XAMPP dan API sedang berjalan."
      );

    } finally {

      setLoading(false);

    }

  };


  // ==================================================
  // SCREEN
  // ==================================================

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

        showsVerticalScrollIndicator={false}

        contentContainerStyle={
          styles.scrollContainer
        }

        // PENTING UNTUK KEYBOARD
        keyboardShouldPersistTaps="always"

      >


        {/* ==================================================
            FORM CARD
        ================================================== */}

        <View style={styles.formCard}>


          {/* FORM HEADER */}

          <View style={styles.formHeader}>

            <View style={styles.formHeaderIcon}>

              <MaterialCommunityIcons
                name="hvac"
                size={20}
                color="#0284C7"
              />

            </View>


            <View>

              <Text style={styles.formTitle}>
                Informasi Unit AC
              </Text>

              <Text style={styles.formSubtitle}>
                Masukkan informasi AC dengan benar
              </Text>

            </View>

          </View>


          {/* ==================================================
              KODE AC
          ================================================== */}

          <InputField

            icon="barcode"

            label="Kode AC"

            placeholder="Contoh: AC-FT301"

            value={kode}

            onChangeText={setKode}

            returnKeyType="next"

          />


          {/* ==================================================
              GEDUNG
          ================================================== */}

          <InputField

            icon="office-building-outline"

            label="Nama Gedung"

            placeholder="Contoh: Gedung FT"

            value={gedung}

            onChangeText={setGedung}

            returnKeyType="next"

          />


          {/* ==================================================
              LANTAI
          ================================================== */}

          <InputField

            icon="stairs"

            label="Lantai"

            placeholder="Contoh: 3"

            value={lantai}

            onChangeText={setLantai}

            keyboardType="numeric"

            returnKeyType="next"

          />


          {/* ==================================================
              RUANGAN
          ================================================== */}

          <InputField

            icon="door"

            label="Nomor Ruangan"

            placeholder="Contoh: 301"

            value={ruangan}

            onChangeText={setRuangan}

            keyboardType="numeric"

            returnKeyType="next"

          />


          {/* ==================================================
              MERK
          ================================================== */}

          <InputField

            icon="tag-outline"

            label="Merk AC"

            placeholder="Contoh: Daikin"

            value={merk}

            onChangeText={setMerk}

            returnKeyType="next"

          />


          {/* ==================================================
              KAPASITAS / PK
          ================================================== */}

          <InputField

            icon="snowflake"

            label="Kapasitas AC"

            placeholder="Contoh: 2"

            value={pk}

            onChangeText={setPk}

            keyboardType="decimal-pad"

            returnKeyType="done"

            onSubmitEditing={() => {
              Keyboard.dismiss();
            }}

          />


          {/* ==================================================
              STATUS AC
          ================================================== */}

          <View style={styles.field}>

            <Text style={styles.label}>
              Status AC
            </Text>


            <View style={styles.statusContainer}>


              {/* BEROPERASI */}

              <TouchableOpacity

                style={[
                  styles.statusButton,

                  status === "Beroperasi" &&
                    styles.statusButtonActiveGreen,
                ]}

                onPress={() =>
                  setStatus("Beroperasi")
                }

                activeOpacity={0.8}

              >

                <View
                  style={[
                    styles.statusDot,
                    styles.dotGreen,
                  ]}
                />

                <Text
                  style={[
                    styles.statusText,

                    status === "Beroperasi" &&
                      styles.statusTextActive,
                  ]}
                >
                  Beroperasi
                </Text>

              </TouchableOpacity>


              {/* SERVICE */}

              <TouchableOpacity

                style={[
                  styles.statusButton,

                  status === "Service" &&
                    styles.statusButtonActiveOrange,
                ]}

                onPress={() =>
                  setStatus("Service")
                }

                activeOpacity={0.8}

              >

                <View
                  style={[
                    styles.statusDot,
                    styles.dotOrange,
                  ]}
                />

                <Text
                  style={[
                    styles.statusText,

                    status === "Service" &&
                      styles.statusTextActive,
                  ]}
                >
                  Service
                </Text>

              </TouchableOpacity>


              {/* RUSAK */}

              <TouchableOpacity

                style={[
                  styles.statusButton,

                  status === "Rusak" &&
                    styles.statusButtonActiveRed,
                ]}

                onPress={() =>
                  setStatus("Rusak")
                }

                activeOpacity={0.8}

              >

                <View
                  style={[
                    styles.statusDot,
                    styles.dotRed,
                  ]}
                />

                <Text
                  style={[
                    styles.statusText,

                    status === "Rusak" &&
                      styles.statusTextActive,
                  ]}
                >
                  Rusak
                </Text>

              </TouchableOpacity>


            </View>

          </View>


          {/* ==================================================
              SIMPAN
          ================================================== */}

          <TouchableOpacity

            style={[
              styles.saveButton,

              loading && {
                opacity: 0.6,
              },
            ]}

            onPress={handleTambah}

            activeOpacity={0.8}

            disabled={loading}

          >

            <MaterialCommunityIcons

              name={
                loading
                  ? "loading"
                  : "content-save-outline"
              }

              size={19}

              color="#FFFFFF"

            />


            <Text style={styles.saveButtonText}>

              {loading
                ? "MENYIMPAN..."
                : "SIMPAN DATA AC"}

            </Text>

          </TouchableOpacity>


          {/* ==================================================
              INFO
          ================================================== */}

          <View style={styles.infoBox}>

            <MaterialCommunityIcons

              name="information-outline"

              size={17}

              color="#0284C7"

            />


            <Text style={styles.infoText}>

              Pastikan kode AC, lokasi, merk, dan
              kapasitas sudah sesuai sebelum menyimpan.

            </Text>

          </View>


        </View>


        {/* ==================================================
            BOTTOM SPACE
        ================================================== */}

        <View style={styles.bottomSpace} />


      </ScrollView>

    </SafeAreaView>

  );

}