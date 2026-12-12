import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StatusBar,
  Image,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { BlurView } from "expo-blur";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import API, { SERVER_IP } from "../services/api";
import styles from "../styles/loginStyle";

// ==================================================
// LOGIN SCREEN (BLUE GLASSMORPHISM DENGAN PILIHAN MASUK)
// ==================================================

export default function LoginScreen({ navigation }) {
  // Pilihan peran sebelum memasukkan username & password
  const [selectedRole, setSelectedRole] = useState("admin"); // 'admin' | 'teknisi' | 'pelapor'
  const [loginValue, setLoginValue] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Keterangan & placeholder dinamis berdasarkan pilihan masuk
  const getRoleMeta = () => {
    switch (selectedRole) {
      case "teknisi":
        return {
          title: "Teknisi",
          hint: "Masuk sebagai Petugas / Teknisi AC",
          placeholder: "Username / ID Teknisi",
          icon: "tools",
          targetRole: "petugas",
        };
      case "pelapor":
        return {
          title: "Pelapor",
          hint: "Masuk sebagai Pelapor / Mahasiswa",
          placeholder: "NIM / Username Pelapor",
          icon: "account-school-outline",
          targetRole: "mahasiswa",
        };
      default:
        return {
          title: "Admin",
          hint: "Masuk sebagai Administrator Sistem",
          placeholder: "Username Admin",
          icon: "shield-account-outline",
          targetRole: "administrator",
        };
    }
  };

  const roleMeta = getRoleMeta();

  // ==================================================
  // VALIDASI & PROSES LOGIN
  // ==================================================

  const handleLogin = async () => {
    const login = loginValue.trim();
    const pass = password;

    if (login === "") {
      Alert.alert("Peringatan", `${roleMeta.placeholder} harus diisi!`);
      return;
    }

    if (pass.trim() === "") {
      Alert.alert("Peringatan", "Password harus diisi!");
      return;
    }

    try {
      setLoading(true);

      const response = await API.post(
        "login.php",
        {
          login: login,
          username: login,
          nim: login,
          password: pass,
          selected_role: selectedRole,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (response?.data?.success) {
        const user = response.data.user;

        if (!user) {
          Alert.alert("Login Gagal", "Data pengguna tidak diterima dari server.");
          return;
        }

        // Simpan sesi user ke local storage
        AsyncStorage.setItem("@current_user", JSON.stringify(user)).catch(() => {});

        let roleText = "Pengguna";
        if (user?.role === "administrator") roleText = "Administrator";
        if (user?.role === "petugas") roleText = "Teknisi AC";
        if (user?.role === "mahasiswa") roleText = "Pelapor (Mahasiswa)";

        // Cek kesesuaian role yang dipilih jika tidak cocok
        if (selectedRole === "admin" && user?.role !== "administrator") {
          Alert.alert(
            "Peran Tidak Sesuai",
            `Akun ini terdaftar sebagai ${roleText}, bukan Administrator.\n\nApakah Anda ingin tetap melanjutkan?`,
            [
              { text: "Batal", style: "cancel" },
              {
                text: "Lanjutkan",
                onPress: () => navigation.replace("Main", { user }),
              },
            ]
          );
          return;
        }

        if (selectedRole === "teknisi" && user?.role !== "petugas") {
          Alert.alert(
            "Peran Tidak Sesuai",
            `Akun ini terdaftar sebagai ${roleText}, bukan Teknisi.\n\nApakah Anda ingin tetap melanjutkan?`,
            [
              { text: "Batal", style: "cancel" },
              {
                text: "Lanjutkan",
                onPress: () => navigation.replace("Main", { user }),
              },
            ]
          );
          return;
        }

        if (selectedRole === "pelapor" && user?.role !== "mahasiswa") {
          Alert.alert(
            "Peran Tidak Sesuai",
            `Akun ini terdaftar sebagai ${roleText}, bukan Pelapor (Mahasiswa).\n\nApakah Anda ingin tetap melanjutkan?`,
            [
              { text: "Batal", style: "cancel" },
              {
                text: "Lanjutkan",
                onPress: () => navigation.replace("Main", { user }),
              },
            ]
          );
          return;
        }

        Alert.alert(
          "Login Berhasil",
          `Selamat datang, ${user?.nama || "Pengguna"}\n\nPeran: ${roleText}`,
          [
            {
              text: "Lanjut",
              onPress: () => {
                navigation.replace("Main", { user });
              },
            },
          ]
        );
      } else {
        Alert.alert(
          "Login Gagal",
          response?.data?.message || "Username atau password salah."
        );
      }
    } catch (error) {
      let errorMessage = "Tidak dapat terhubung ke server database.";
      if (error?.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error?.message) {
        errorMessage = `${error.message}\n(Server: http://${SERVER_IP}/MonitoringAC/api/)`;
      }

      Alert.alert("Koneksi Server", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // ==================================================
  // SCREEN RENDER (REKTORAT + BLUE GLASSMORPHISM CARD)
  // ==================================================

  return (
    <ImageBackground
      source={require("../assets/rektorat.jpg")}
      style={styles.background}
      imageStyle={styles.backgroundImage}
      resizeMode="cover"
    >
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />

      <View style={styles.overlay}>
        <KeyboardAvoidingView
          behavior={Platform?.OS === "ios" ? "padding" : undefined}
          style={{ width: "100%", alignItems: "center" }}
        >
          <ScrollView
            contentContainerStyle={{
              flexGrow: 1,
              justifyContent: "center",
              alignItems: "center",
              paddingVertical: 20,
              width: "100%",
            }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* BLUE GLASSMORPHISM PANEL (BLUR & TRANSPARANSI BIRU) */}
            <BlurView
              intensity={Platform?.OS === "ios" ? 75 : 85}
              tint="dark"
              style={styles.cardBlur}
            >
              <View style={styles.cardContent}>
                {/* LOGO UNIMUS */}
                <View style={styles.logoBox}>
                  <Image
                    source={require("../assets/logo_unimus.png")}
                    style={styles.logoImage}
                  />
                  <Text style={styles.logo}>LOGIN MONITORING AC</Text>
                  <Text style={styles.institution}>
                    UNIVERSITAS MUHAMMADIYAH SEMARANG
                  </Text>
                </View>

                {/* ==================================================
                    PILIHAN MASUK: TEKNISI, ADMIN, PELAPOR
                ================================================== */}
                <View style={styles.roleContainer}>
                  <Text style={styles.roleLabel}>PILIH AKSES MASUK</Text>
                  <View style={styles.roleTabsWrapper}>
                    <TouchableOpacity
                      style={[
                        styles.roleTab,
                        selectedRole === "teknisi" && styles.roleTabActive,
                      ]}
                      onPress={() => setSelectedRole("teknisi")}
                      activeOpacity={0.8}
                    >
                      <Text
                        style={[
                          styles.roleTabText,
                          selectedRole === "teknisi" && styles.roleTabTextActive,
                        ]}
                      >
                        Teknisi
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.roleTab,
                        selectedRole === "admin" && styles.roleTabActive,
                      ]}
                      onPress={() => setSelectedRole("admin")}
                      activeOpacity={0.8}
                    >
                      <Text
                        style={[
                          styles.roleTabText,
                          selectedRole === "admin" && styles.roleTabTextActive,
                        ]}
                      >
                        Admin
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.roleTab,
                        selectedRole === "pelapor" && styles.roleTabActive,
                      ]}
                      onPress={() => setSelectedRole("pelapor")}
                      activeOpacity={0.8}
                    >
                      <Text
                        style={[
                          styles.roleTabText,
                          selectedRole === "pelapor" && styles.roleTabTextActive,
                        ]}
                      >
                        Pelapor
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {/* USERNAME INPUT */}
                <View style={styles.inputContainer}>
                  <MaterialCommunityIcons
                    name={
                      selectedRole === "teknisi"
                        ? "tools"
                        : selectedRole === "pelapor"
                        ? "school-outline"
                        : "account-outline"
                    }
                    size={20}
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder={roleMeta.placeholder}
                    placeholderTextColor="#94A3B8"
                    value={loginValue}
                    onChangeText={setLoginValue}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>

                {/* PASSWORD INPUT */}
                <View style={styles.inputContainer}>
                  <MaterialCommunityIcons
                    name="lock-outline"
                    size={20}
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="Password"
                    placeholderTextColor="#94A3B8"
                    secureTextEntry={!showPassword}
                    value={password}
                    onChangeText={setPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                  <TouchableOpacity
                    style={styles.eyeButton}
                    onPress={() => setShowPassword(!showPassword)}
                  >
                    <MaterialCommunityIcons
                      name={showPassword ? "eye-off-outline" : "eye-outline"}
                      size={20}
                      color="#FFFFFF"
                    />
                  </TouchableOpacity>
                </View>

                {/* LOGIN BUTTON */}
                <TouchableOpacity
                  style={styles.button}
                  onPress={handleLogin}
                  disabled={loading}
                  activeOpacity={0.85}
                >
                  <Text style={styles.buttonText}>
                    {loading ? "MEMPROSES..." : "LOGIN"}
                  </Text>
                </TouchableOpacity>

                {/* FOOTER */}
                <Text style={styles.footer}>
                  Monitoring AC{"\n"}Universitas Muhammadiyah Semarang
                </Text>
              </View>
            </BlurView>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </ImageBackground>
  );
}
